"""Auth Router - Signup, Login, Logout, Profile & Google OAuth 2.0 (Authorization Code Flow)"""

import secrets
from datetime import timedelta
from urllib.parse import urlencode

import httpx
from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from fastapi.responses import RedirectResponse
from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import get_settings
from app.database import get_db
from app.models.user import User
from app.schemas.auth import (
    LoginRequest,
    SignupRequest,
    TokenResponse,
    UserProfile,
    UserProfileUpdate,
)
from app.utils.auth import (
    OAUTH_STATE_COOKIE_NAME,
    create_access_token,
    delete_session_cookie,
    get_current_user,
    hash_password,
    is_https_context,
    set_session_cookie,
    verify_password,
)

router = APIRouter(prefix="/auth", tags=["Authentication"])
settings = get_settings()

GOOGLE_AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth"
GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token"
GOOGLE_USERINFO_URL = "https://www.googleapis.com/oauth2/v3/userinfo"


def _profile_response(user: User) -> UserProfile:
    """Serialize a User ORM instance to UserProfile."""
    return UserProfile(
        id=str(user.id),
        name=user.name,
        email=user.email,
        english_level=user.english_level,
        goal=user.goal,
        companion=user.companion,
        target_language=getattr(user, "target_language", "English"),
        avatar_emoji=user.avatar_emoji,
        auth_provider=getattr(user, "auth_provider", "local") or "local",
        created_at=str(user.created_at),
    )


def _oauth_error_redirect(frontend_base: str, error_code: str, request: Request) -> RedirectResponse:
    """Redirect back to frontend login page with an OAuth error code and clear state cookie."""
    is_https = is_https_context(request)
    redirect = RedirectResponse(
        url=f"{frontend_base}/login?{urlencode({'oauth_error': error_code})}",
        status_code=status.HTTP_302_FOUND,
    )
    redirect.delete_cookie(
        key=OAUTH_STATE_COOKIE_NAME,
        httponly=True,
        secure=is_https,
        samesite="none" if is_https else "lax",
        path="/",
    )
    return redirect


@router.post("/signup", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
async def signup(
    request: SignupRequest,
    req: Request,
    response: Response,
    db: AsyncSession = Depends(get_db),
):
    """Register a new user account and store the session in an httpOnly cookie."""
    email_norm = request.email.strip().lower()
    result = await db.execute(select(User).where(func.lower(User.email) == email_norm))
    if result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered",
        )

    user = User(
        name=request.name.strip(),
        email=email_norm,
        password_hash=hash_password(request.password),
        english_level=request.english_level,
        goal=request.goal,
        companion=request.companion,
        target_language=request.target_language,
        auth_provider="local",
    )
    db.add(user)
    await db.commit()

    access_token = create_access_token(data={"sub": str(user.id)})
    set_session_cookie(
        response,
        access_token,
        max_age_seconds=settings.access_token_expire_minutes * 60,
        request=req,
    )

    return TokenResponse(
        access_token="",
        token_type="cookie",
        user_id=str(user.id),
        name=user.name,
    )


@router.post("/login", response_model=TokenResponse)
async def login(
    request: LoginRequest,
    req: Request,
    response: Response,
    db: AsyncSession = Depends(get_db),
):
    """Login with email and password and store the session in an httpOnly cookie."""
    email_norm = request.email.strip().lower()
    result = await db.execute(select(User).where(func.lower(User.email) == email_norm))
    user = result.scalar_one_or_none()

    if user and getattr(user, "auth_provider", "local") == "google" and not (
        user.password_hash or ""
    ).startswith("$2"):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="This account uses Google Sign-In. Please continue with Google.",
        )

    if not user or not verify_password(request.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )

    ttl_minutes = (
        settings.refresh_token_expire_days * 24 * 60
        if request.remember_me
        else settings.access_token_expire_minutes
    )
    access_token = create_access_token(
        data={"sub": str(user.id)},
        expires_delta=timedelta(minutes=ttl_minutes),
    )
    set_session_cookie(
        response,
        access_token,
        max_age_seconds=ttl_minutes * 60,
        request=req,
    )

    return TokenResponse(
        access_token="",
        token_type="cookie",
        user_id=str(user.id),
        name=user.name,
    )


@router.post("/logout")
async def logout(req: Request, response: Response):
    """Clear the httpOnly session cookie."""
    delete_session_cookie(response, request=req)
    return {"ok": True, "message": "Logged out"}


@router.get("/google")
async def google_login(request: Request):
    """Start Google OAuth 2.0 Authorization Code flow with CSRF state protection."""
    frontend_base = settings.frontend_url.rstrip("/")
    if not settings.google_client_id or not settings.google_client_secret:
        return _oauth_error_redirect(frontend_base, "google_not_configured", request)

    state = secrets.token_urlsafe(32)
    params = urlencode({
        "client_id": settings.google_client_id,
        "redirect_uri": settings.google_redirect_uri,
        "response_type": "code",
        "scope": "openid email profile",
        "state": state,
        "access_type": "online",
        "prompt": "select_account",
    })

    is_https = is_https_context(request)
    redirect = RedirectResponse(url=f"{GOOGLE_AUTH_URL}?{params}", status_code=status.HTTP_302_FOUND)
    redirect.set_cookie(
        key=OAUTH_STATE_COOKIE_NAME,
        value=state,
        httponly=True,
        secure=is_https,
        samesite="none" if is_https else "lax",
        max_age=600,
        path="/",
    )
    return redirect


@router.get("/google/callback")
async def google_callback(
    request: Request,
    code: str | None = None,
    state: str | None = None,
    error: str | None = None,
    db: AsyncSession = Depends(get_db),
):
    """Handle Google OAuth callback: exchange code for token, upsert user, set httpOnly session cookie."""
    frontend_base = settings.frontend_url.rstrip("/")

    if error:
        return _oauth_error_redirect(frontend_base, "access_denied", request)

    if not settings.google_client_id or not settings.google_client_secret:
        return _oauth_error_redirect(frontend_base, "google_not_configured", request)

    expected_state = request.cookies.get(OAUTH_STATE_COOKIE_NAME)
    if not code or not state or not expected_state or not secrets.compare_digest(state, expected_state):
        return _oauth_error_redirect(frontend_base, "invalid_state", request)

    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            token_resp = await client.post(
                GOOGLE_TOKEN_URL,
                data={
                    "code": code,
                    "client_id": settings.google_client_id,
                    "client_secret": settings.google_client_secret,
                    "redirect_uri": settings.google_redirect_uri,
                    "grant_type": "authorization_code",
                },
            )
            if token_resp.status_code != 200:
                return _oauth_error_redirect(frontend_base, "token_exchange_failed", request)

            google_access_token = token_resp.json().get("access_token")
            if not google_access_token:
                return _oauth_error_redirect(frontend_base, "token_exchange_failed", request)

            userinfo_resp = await client.get(
                GOOGLE_USERINFO_URL,
                headers={"Authorization": f"Bearer {google_access_token}"},
            )
            if userinfo_resp.status_code != 200:
                return _oauth_error_redirect(frontend_base, "userinfo_failed", request)

            profile = userinfo_resp.json()
    except Exception:
        return _oauth_error_redirect(frontend_base, "oauth_network_error", request)

    email = (profile.get("email") or "").strip().lower()
    google_sub = profile.get("sub")
    if not email or not profile.get("email_verified"):
        return _oauth_error_redirect(frontend_base, "email_not_verified", request)

    filters = [func.lower(User.email) == email]
    if google_sub:
        filters.append(User.google_id == google_sub)

    result = await db.execute(select(User).where(or_(*filters)))
    user = result.scalar_one_or_none()

    if user is None:
        display_name = (profile.get("name") or email.split("@")[0]).strip()[:100]
        user = User(
            name=display_name,
            email=email,
            password_hash="!oauth-google",
            english_level="beginner",
            companion="mira",
            target_language="English",
            auth_provider="google",
            google_id=google_sub,
        )
        db.add(user)
    else:
        if google_sub and not getattr(user, "google_id", None):
            user.google_id = google_sub

    await db.commit()

    access_token = create_access_token(data={"sub": str(user.id)})
    is_https = is_https_context(request)
    redirect = RedirectResponse(url=f"{frontend_base}/auth/callback", status_code=status.HTTP_302_FOUND)
    redirect.delete_cookie(
        key=OAUTH_STATE_COOKIE_NAME,
        httponly=True,
        secure=is_https,
        samesite="none" if is_https else "lax",
        path="/",
    )
    set_session_cookie(
        redirect,
        access_token,
        max_age_seconds=settings.access_token_expire_minutes * 60,
        request=request,
    )
    return redirect


@router.get("/me", response_model=UserProfile)
async def get_profile(current_user: User = Depends(get_current_user)):
    """Get the current user's profile."""
    return _profile_response(current_user)


@router.put("/me", response_model=UserProfile)
async def update_profile(
    request: UserProfileUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Update the current user's profile settings."""
    if request.english_level is not None:
        current_user.english_level = request.english_level
    if request.goal is not None:
        current_user.goal = request.goal
    if request.companion is not None:
        current_user.companion = request.companion
    if request.target_language is not None:
        current_user.target_language = request.target_language

    await db.commit()
    return _profile_response(current_user)
