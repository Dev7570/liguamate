"""
LinguaMate AI - Main FastAPI Application
"Your AI family member who helps you become fluent in English."
"""

import logging
import traceback
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import get_settings
from app.database import engine, Base
import app.models  # Ensures all ORM models are registered
from app.routers import auth, conversations, tasks, progress, activities
from app.routers import pronunciation, flashcards, exchange, tests, insights, exam, contact

logger = logging.getLogger("linguamate")
settings = get_settings()

# Store startup schema info for debugging
_startup_info = {"status": "pending", "errors": [], "tables": [], "columns": {}}


def _ensure_schema(conn):
    """Inspect the live DB and add any columns/tables the ORM models expect."""
    from sqlalchemy import inspect as sa_inspect, text

    inspector = sa_inspect(conn)
    existing_tables = inspector.get_table_names()
    _startup_info["tables"] = list(existing_tables)

    # ── Add missing columns to existing tables ───────────────────────────
    # PostgreSQL-safe: DEFAULT must come before NOT NULL
    desired_columns = {
        "users": {
            "companion": "VARCHAR(20) DEFAULT 'mira'",
            "xp": "INTEGER DEFAULT 0",
            "target_language": "VARCHAR(50) DEFAULT 'English'",
            "auth_provider": "VARCHAR(20) DEFAULT 'local'",
            "google_id": "VARCHAR(255)",
        },
        "vocabulary_progress": {
            "next_review_at": "TIMESTAMP WITH TIME ZONE",
            "interval": "INTEGER DEFAULT 1",
            "ease_factor": "DOUBLE PRECISION DEFAULT 2.5",
        },
        "test_results": {
            "exam_session_id": "VARCHAR(36)",
        },
    }

    for table_name, columns in desired_columns.items():
        if table_name not in existing_tables:
            logger.info(f"Table {table_name} does not exist yet, skipping ALTER")
            continue
        existing_cols = {c["name"] for c in inspector.get_columns(table_name)}
        _startup_info["columns"][table_name] = list(existing_cols)
        for col_name, col_def in columns.items():
            if col_name not in existing_cols:
                sql = f'ALTER TABLE {table_name} ADD COLUMN {col_name} {col_def}'
                try:
                    conn.execute(text(sql))
                    logger.info(f"Added column: {sql}")
                    _startup_info["errors"].append(f"OK: {sql}")
                except Exception as e:
                    msg = f"WARN ALTER: {sql} -> {e}"
                    logger.warning(msg)
                    _startup_info["errors"].append(msg)

    # ── Create any completely new tables ──────────────────────────────────
    try:
        Base.metadata.create_all(bind=conn)
        _startup_info["status"] = "ok"
    except Exception as e:
        msg = f"create_all failed: {e}"
        logger.error(msg)
        _startup_info["status"] = f"error: {msg}"
        _startup_info["errors"].append(msg)


@asynccontextmanager
async def lifespan(app: FastAPI):
    try:
        async with engine.begin() as conn:
            await conn.run_sync(_ensure_schema)
    except Exception as e:
        _startup_info["status"] = f"pg_error: {e}"
        _startup_info["errors"].append(traceback.format_exc())
        logger.error(f"PostgreSQL failed: {e}")
        logger.info("Attempting SQLite fallback...")

        # Hot-swap to SQLite
        from app.database import fallback_to_sqlite
        fallback_to_sqlite()

        # Re-import the swapped engine
        from app import database as db_mod
        try:
            async with db_mod.engine.begin() as conn:
                await conn.run_sync(_ensure_schema)
            _startup_info["status"] = "ok_sqlite_fallback"
            logger.info("✅ SQLite fallback succeeded — app is running with local DB")
        except Exception as e2:
            _startup_info["status"] = f"fallback_also_failed: {e2}"
            _startup_info["errors"].append(traceback.format_exc())
            logger.error(f"SQLite fallback also failed: {e2}")
    yield


app = FastAPI(
    title=settings.app_name,
    description="AI-powered English learning companion that talks like a caring family member",
    version="1.0.0",
    docs_url="/docs" if settings.debug else None,
    redoc_url="/redoc" if settings.debug else None,
    lifespan=lifespan,
)

# ─── CORS ────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        settings.frontend_url,
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "https://liguamate.vercel.app",
    ],
    allow_origin_regex=r"(http://(localhost|127\.0\.0\.1)(:\d+)?|https://.*\.vercel\.app)",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Include Routers ─────────────────────────────────────────────────────────
app.include_router(auth.router)
app.include_router(conversations.router)
app.include_router(tasks.router)
app.include_router(progress.router)
app.include_router(activities.router)
app.include_router(pronunciation.router)
app.include_router(flashcards.router)
app.include_router(exchange.router)
app.include_router(tests.router)
app.include_router(insights.router)
app.include_router(exam.router)
app.include_router(contact.router)


# ─── Health Check ────────────────────────────────────────────────────────────
@app.get("/", tags=["Health"])
async def root():
    return {
        "app": settings.app_name,
        "status": "running",
        "message": "Welcome to LinguaMate AI! 🌟 Your AI family member for English fluency.",
    }


@app.get("/health", tags=["Health"])
async def health_check():
    return {"status": "healthy"}


@app.get("/debug/info", tags=["Health"])
async def debug_info():
    """Diagnostic endpoint to troubleshoot deployment issues."""
    import os
    from sqlalchemy import text
    from app import database as db_mod
    current_engine = db_mod.engine

    db_info = {"tables": [], "error": None}
    try:
        async with current_engine.begin() as conn:
            if "sqlite" in str(current_engine.url):
                result = await conn.execute(text("SELECT name FROM sqlite_master WHERE type='table'"))
            else:
                result = await conn.execute(text("SELECT tablename FROM pg_tables WHERE schemaname='public'"))
            db_info["tables"] = [row[0] for row in result.fetchall()]
    except Exception as e:
        db_info["error"] = str(e)

    return {
        "startup_info": _startup_info,
        "db_url_masked": str(current_engine.url).split("@")[-1] if "@" in str(current_engine.url) else str(current_engine.url),
        "db_tables": db_info,
        "cwd": os.getcwd(),
        "env_file_exists": os.path.exists(".env"),
        "db_file_exists": os.path.exists("linguamate_fallback.db") if "sqlite" in str(current_engine.url) else "N/A",
        "has_gemini_key": bool(settings.gemini_api_key),
        "has_groq_key": bool(settings.groq_api_key),
        "has_openai_key": bool(settings.openai_api_key and settings.openai_api_key != "sk-your-openai-api-key-here"),
        "has_google_oauth": bool(settings.google_client_id and settings.google_client_secret),
        "debug_mode": settings.debug,
        "frontend_url": settings.frontend_url,
        "using_fallback_sqlite": db_mod.is_sqlite and "fallback" in str(current_engine.url),
    }


