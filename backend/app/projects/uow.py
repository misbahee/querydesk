from typing import Protocol, Self

from app.core.uow import SqlAlchemyUnitOfWork, UnitOfWork
from app.projects.repository import ProjectRepository


class ProjectUnitOfWork(UnitOfWork, Protocol):
    """Unit of Work interface exposing Project persistence."""

    projects: ProjectRepository


class SqlAlchemyProjectUnitOfWork(SqlAlchemyUnitOfWork):
    """SQLAlchemy-backed Unit of Work for Project operations."""

    projects: ProjectRepository

    async def __aenter__(self) -> Self:
        """Open a session and bind a scoped ProjectRepository."""
        await super().__aenter__()
        assert self._session is not None
        self.projects = ProjectRepository(self._session)
        return self
