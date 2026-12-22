from typing import Protocol, Self

from app.core.uow import SqlAlchemyUnitOfWork, UnitOfWork
from app.health.repository import HealthRepository


class HealthUnitOfWork(UnitOfWork, Protocol):
    """Unit of Work interface exposing database health probes."""

    health: HealthRepository


class SqlAlchemyHealthUnitOfWork(SqlAlchemyUnitOfWork):
    """SQLAlchemy-backed Unit of Work for read-only health probes."""

    health: HealthRepository

    async def __aenter__(self) -> Self:
        """Open a session and bind a scoped HealthRepository."""
        await super().__aenter__()
        assert self._session is not None
        self.health = HealthRepository(self._session)
        return self
