from typing import Annotated

from fastapi import Depends
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker

from app.core.database import get_session_factory
from app.users.service import UserService
from app.users.uow import SqlAlchemyUserUnitOfWork, UserUnitOfWork


def get_user_uow(
    session_factory: Annotated[async_sessionmaker[AsyncSession], Depends(get_session_factory)],
) -> UserUnitOfWork:
    """Provide a UserUnitOfWork backed by the configured async session factory."""
    return SqlAlchemyUserUnitOfWork(session_factory)


def get_user_service(
    uow: Annotated[UserUnitOfWork, Depends(get_user_uow)],
) -> UserService:
    """Provide a UserService wired with a UserUnitOfWork."""
    return UserService(uow=uow)
