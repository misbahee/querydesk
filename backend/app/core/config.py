from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application configuration loaded from environment variables."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    database_url: str = "postgresql+asyncpg://querydesk:querydesk@localhost:5432/querydesk_test"
    redis_url: str = "redis://localhost:6379/0"
    clerk_jwks_url: str = ""
    clerk_issuer: str = ""
    cors_origins: list[str] = ["http://localhost:3000"]
    log_level: str = "INFO"


settings = Settings()
