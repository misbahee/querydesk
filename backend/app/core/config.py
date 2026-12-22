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
    clerk_secret_key: str = ""
    clerk_jwt_key: str = ""
    cors_origins: list[str] = ["http://localhost:3000"]
    log_level: str = "INFO"


settings = Settings()
