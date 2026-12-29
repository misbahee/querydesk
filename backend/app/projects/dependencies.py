from typing import Annotated

from fastapi import Depends
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker

from app.core.database import get_session_factory
from app.projects.service import ProjectService
from app.projects.uow import ProjectUnitOfWork, SqlAlchemyProjectUnitOfWork


def get_project_uow(
    session_factory: Annotated[async_sessionmaker[AsyncSession], Depends(get_session_factory)],
) -> ProjectUnitOfWork:
    """Provide a ProjectUnitOfWork backed by the configured async session factory."""
    return SqlAlchemyProjectUnitOfWork(session_factory)


def get_project_service(
    uow: Annotated[ProjectUnitOfWork, Depends(get_project_uow)],
) -> ProjectService:
    """Provide a ProjectService wired with a ProjectUnitOfWork."""
    return ProjectService(uow=uow)
