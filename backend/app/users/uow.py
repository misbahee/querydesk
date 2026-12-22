from typing import Protocol, Self

from app.core.uow import SqlAlchemyUnitOfWork, UnitOfWork
from app.users.repository import UserRepository


class UserUnitOfWork(UnitOfWork, Protocol):
    """Unit of Work interface exposing User persistence."""

    users: UserRepository


class SqlAlchemyUserUnitOfWork(SqlAlchemyUnitOfWork):
    """SQLAlchemy-backed Unit of Work for User operations."""

    users: UserRepository

    async def __aenter__(self) -> Self:
        """Open a session and bind a scoped UserRepository."""
        await super().__aenter__()
        assert self._session is not None
        self.users = UserRepository(self._session)
        return self
