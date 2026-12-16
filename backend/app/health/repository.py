from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession


class HealthRepository:
    """Data-access repository for database health probes."""

    def __init__(self, db: AsyncSession) -> None:
        """Initialize the repository with an async database session."""
        self._db = db

    async def ping(self) -> None:
        """Execute a lightweight query to verify PostgreSQL connectivity."""
        await self._db.execute(text("SELECT 1"))
