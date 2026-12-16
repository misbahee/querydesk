from redis.asyncio import Redis
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.logging import get_logger
from app.health.repository import HealthRepository
from app.health.schemas import HealthResponse, ServiceStatus

logger = get_logger(__name__)


class HealthService:
    """Checks connectivity to PostgreSQL and Redis."""

    def __init__(self, db: AsyncSession) -> None:
        """Initialize the service with an async database session."""
        self._repository = HealthRepository(db)

    async def check(self) -> HealthResponse:
        """Verify PostgreSQL and Redis connectivity and return their statuses."""
        postgres_status = await self._check_postgres()
        redis_status = await self._check_redis()
        overall = "ok" if postgres_status == "ok" and redis_status == "ok" else "degraded"
        return HealthResponse(
            status=overall,
            postgres=postgres_status,
            redis=redis_status,
        )

    async def _check_postgres(self) -> ServiceStatus:
        try:
            await self._repository.ping()
            return "ok"
        except Exception:
            logger.exception("health_check_postgres_failed")
            return "error"

    async def _check_redis(self) -> ServiceStatus:
        client = Redis.from_url(settings.redis_url)
        try:
            await client.ping()
            return "ok"
        except Exception:
            logger.exception("health_check_redis_failed")
            return "error"
        finally:
            await client.aclose()
