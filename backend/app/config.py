"""LinguaMate AI - Configuration"""

import os
from functools import lru_cache
from pathlib import Path
from pydantic_settings import BaseSettings

_RENDER_SECRET_KEYS = (
    "DATABASE_URL",
    "SYNC_DATABASE_URL",
    "REDIS_URL",
    "SECRET_KEY",
    "GOOGLE_CLIENT_ID",
    "GOOGLE_CLIENT_SECRET",
    "GOOGLE_REDIRECT_URI",
    "GITHUB_CLIENT_ID",
    "GITHUB_CLIENT_SECRET",
    "GITHUB_REDIRECT_URI",
    "OPENAI_API_KEY",
    "GROQ_API_KEY",
    "GEMINI_API_KEY",
    "FRONTEND_URL",
)


def load_render_secret_files(secrets_dir: Path = Path("/etc/secrets")) -> None:
    """Populate missing env vars from Render Secret Files (/etc/secrets/<KEY>)."""
    if not secrets_dir.is_dir():
        return
    for key in _RENDER_SECRET_KEYS:
        if os.environ.get(key):
            continue
        secret_path = secrets_dir / key
        if not secret_path.is_file():
            continue
        raw = secret_path.read_text(encoding="utf-8", errors="ignore").strip()
        if not raw:
            continue
        if raw.startswith(f"{key}="):
            raw = raw.split("=", 1)[1].strip()
        val = raw.strip('"').strip("'").strip()
        if val:
            os.environ[key] = val


class Settings(BaseSettings):
    # Database
    database_url: str = "sqlite+aiosqlite:///./linguamate.db"
    sync_database_url: str = "sqlite:///./linguamate.db"

    # Redis (Optional)
    redis_url: str = "redis://localhost:6379/0"

    # Auth
    secret_key: str = "CHANGE-ME-IN-PRODUCTION"  # Override via SECRET_KEY env var
    access_token_expire_minutes: int = 1440
    refresh_token_expire_days: int = 7
    algorithm: str = "HS256"

    # OAuth (Google / GitHub)
    google_client_id: str = ""
    google_client_secret: str = ""
    google_redirect_uri: str = "http://localhost:8000/auth/google/callback"
    github_client_id: str = ""
    github_client_secret: str = ""
    github_redirect_uri: str = "http://localhost:8000/auth/github/callback"

    # AI Provider Settings (Supports OpenAI, Groq, or Gemini)
    openai_api_key: str = ""
    groq_api_key: str = ""
    gemini_api_key: str = ""
    openai_model: str = "llama-3.3-70b-versatile"  # Overridden by ai_service based on provider

    # App
    app_name: str = "LinguaMate AI"
    debug: bool = False  # Set DEBUG=true in .env for local development
    frontend_url: str = "http://localhost:5173"

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"
        extra = "ignore"


@lru_cache()
def get_settings() -> Settings:
    load_render_secret_files()
    return Settings()
