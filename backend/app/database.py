"""LinguaMate AI - Database setup with SQLAlchemy (with auto-fallback)"""

import logging
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy import event
from app.config import get_settings

logger = logging.getLogger("linguamate")
settings = get_settings()

# Auto-fix: convert sync sqlite URL to async aiosqlite if needed
db_url = settings.database_url
if db_url.startswith("sqlite:///") and "aiosqlite" not in db_url:
    db_url = db_url.replace("sqlite:///", "sqlite+aiosqlite:///", 1)

is_sqlite = db_url.startswith("sqlite")

connect_args = {"check_same_thread": False, "timeout": 30.0} if is_sqlite else {}

engine = create_async_engine(
    db_url,
    echo=settings.debug,
    connect_args=connect_args,
)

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
    """Hot-swap the engine + session to a local SQLite DB when PostgreSQL fails."""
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
