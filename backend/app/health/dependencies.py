from typing import Annotated

from fastapi import Depends
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker

from app.core.config import settings
from app.core.database import get_session_factory
from app.health.redis import RedisHealthClient
from app.health.service import HealthService
from app.health.uow import HealthUnitOfWork, SqlAlchemyHealthUnitOfWork


def get_redis_health_client() -> RedisHealthClient:
    """Provide a RedisHealthClient configured from settings."""
    return RedisHealthClient(settings.redis_url)


def get_health_uow(
    session_factory: Annotated[async_sessionmaker[AsyncSession], Depends(get_session_factory)],
) -> HealthUnitOfWork:
    """Provide a HealthUnitOfWork backed by the configured async session factory."""
    return SqlAlchemyHealthUnitOfWork(session_factory)


def get_health_service(
    uow: Annotated[HealthUnitOfWork, Depends(get_health_uow)],
    redis_client: Annotated[RedisHealthClient, Depends(get_redis_health_client)],
) -> HealthService:
    """Provide a HealthService wired with Postgres UoW and Redis probes."""
    return HealthService(uow=uow, redis_client=redis_client)
