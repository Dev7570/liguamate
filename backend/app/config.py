"""LinguaMate AI - Configuration"""

from pydantic_settings import BaseSettings
from functools import lru_cache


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
    return Settings()
