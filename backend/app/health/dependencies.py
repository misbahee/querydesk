from typing import Annotated

from fastapi import Depends
from redis.asyncio import Redis
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker

from app.core.database import get_session_factory
from app.core.redis import get_redis_client
from app.health.redis import RedisHealthClient
from app.health.service import HealthService
from app.health.uow import HealthUnitOfWork, SqlAlchemyHealthUnitOfWork


def get_redis_health_client(
    redis_client: Annotated[Redis, Depends(get_redis_client)],
) -> RedisHealthClient:
    """Provide a RedisHealthClient backed by the shared async Redis client."""
    return RedisHealthClient(redis_client)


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
