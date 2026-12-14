"""LinguaMate AI - Database setup with SQLAlchemy (with auto-fallback)"""

import logging
from datetime import datetime, timezone
from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy import event
from app.config import get_settings

logger = logging.getLogger("linguamate")
settings = get_settings()


def _normalize_db_url(raw_url: str) -> tuple[str, bool, dict]:
    """Normalize SQLite/PostgreSQL URLs for async drivers and return (url, is_sqlite, connect_args)."""
    url = raw_url.strip()
    if url.startswith("sqlite:///") and "aiosqlite" not in url:
        url = url.replace("sqlite:///", "sqlite+aiosqlite:///", 1)
    elif url.startswith("postgres://"):
        url = url.replace("postgres://", "postgresql+asyncpg://", 1)
    elif url.startswith("postgresql://"):
        url = url.replace("postgresql://", "postgresql+asyncpg://", 1)

    is_sqlite_db = url.startswith("sqlite")
    if is_sqlite_db:
        return url, True, {"check_same_thread": False, "timeout": 30.0}

    connect_args: dict = {}
    if url.startswith("postgresql+asyncpg://"):
        parts = urlsplit(url)
        query_items = parse_qsl(parts.query, keep_blank_values=True)
        filtered_items = []
        for k, v in query_items:
            if k == "sslmode":
                if v and v.lower() != "disable":
                    connect_args["ssl"] = "require"
            elif k == "channel_binding":
                continue
            else:
                filtered_items.append((k, v))
        url = urlunsplit(parts._replace(query=urlencode(filtered_items)))

    return url, False, connect_args


db_url, is_sqlite, initial_connect_args = _normalize_db_url(settings.database_url)


def _create_engine_safe(url, is_sqlite_db, connect_args=None):
    """Create an async engine, falling back to SQLite if the URL is invalid."""
    if connect_args is None:
        connect_args = {"check_same_thread": False, "timeout": 30.0} if is_sqlite_db else {}
    try:
        eng = create_async_engine(
            url,
            echo=settings.debug,
            connect_args=connect_args,
        )
        return eng
    except Exception as e:
        logger.error(f"Failed to create engine with URL: {e}")
        logger.warning("Falling back to SQLite at import time")
        fallback_url = "sqlite+aiosqlite:///./linguamate_fallback.db"
        eng = create_async_engine(
            fallback_url,
            echo=settings.debug,
            connect_args={"check_same_thread": False, "timeout": 30.0},
        )
        return eng


engine = _create_engine_safe(db_url, is_sqlite, initial_connect_args)

# Re-check if we ended up with sqlite after potential fallback
is_sqlite = "sqlite" in str(engine.url)

if is_sqlite:
    @event.listens_for(engine.sync_engine, "connect")
    def set_sqlite_pragma(dbapi_connection, connection_record):
        cursor = dbapi_connection.cursor()
        cursor.execute("PRAGMA journal_mode=WAL;")
        cursor.execute("PRAGMA busy_timeout=30000;")
        cursor.execute("PRAGMA synchronous=NORMAL;")
        cursor.close()

async_session = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)


class Base(DeclarativeBase):
    pass


def fallback_to_sqlite():
    """Hot-swap the engine + session to a local SQLite DB when PostgreSQL fails at runtime."""
    global engine, async_session, is_sqlite
    fallback_url = "sqlite+aiosqlite:///./linguamate_fallback.db"
    logger.warning(f"⚠️  Falling back to SQLite: {fallback_url}")

    engine = create_async_engine(
        fallback_url,
        echo=settings.debug,
        connect_args={"check_same_thread": False, "timeout": 30.0},
    )

    @event.listens_for(engine.sync_engine, "connect")
    def _set_sqlite_pragma(dbapi_connection, connection_record):
        cursor = dbapi_connection.cursor()
        cursor.execute("PRAGMA journal_mode=WAL;")
        cursor.execute("PRAGMA busy_timeout=30000;")
        cursor.execute("PRAGMA synchronous=NORMAL;")
        cursor.close()

    async_session = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
    is_sqlite = True
    logger.warning("✅ SQLite fallback engine created successfully")


def ensure_utc(dt: datetime | None) -> datetime | None:
    """Normalize naive datetimes (e.g. from SQLite) to UTC-aware datetimes."""
    if dt is None:
        return None
    return dt.replace(tzinfo=timezone.utc) if dt.tzinfo is None else dt


async def get_db() -> AsyncSession:
    """Dependency that yields a database session."""
    async with async_session() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()
