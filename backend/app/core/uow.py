from typing import Protocol, Self

from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker


class UnitOfWork(Protocol):
    """Transaction boundary interface for services without SQLAlchemy coupling."""

    async def __aenter__(self) -> Self:
        """Enter the unit of work and initialize scoped repositories."""
        ...

    async def __aexit__(
        self,
        exc_type: object,
        exc_val: object,
        exc_tb: object,
    ) -> None:
        """Exit the unit of work, rolling back any uncommitted work."""
        ...

    async def commit(self) -> None:
        """Commit the current transaction."""
        ...

    async def rollback(self) -> None:
        """Roll back the current transaction."""
        ...


class SqlAlchemyUnitOfWork:
    """Base async SQLAlchemy Unit of Work with safe-by-default rollback."""

    def __init__(self, session_factory: async_sessionmaker[AsyncSession]) -> None:
        """Initialize the unit of work with an async session factory."""
        self._session_factory = session_factory
        self._session: AsyncSession | None = None

    async def __aenter__(self) -> Self:
        """Open a fresh AsyncSession for this unit of work."""
        self._session = self._session_factory()
        return self

    async def __aexit__(
        self,
        exc_type: object,
        exc_val: object,
        exc_tb: object,
    ) -> None:
        """Roll back uncommitted changes and close the session on exit."""
        if self._session is not None:
            await self._session.rollback()
            await self._session.close()
            self._session = None

    async def commit(self) -> None:
        """Commit the current transaction."""
        if self._session is not None:
            await self._session.commit()

    async def rollback(self) -> None:
        """Roll back the current transaction."""
        if self._session is not None:
            await self._session.rollback()
