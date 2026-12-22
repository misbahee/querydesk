from app.core.logging import get_logger
from app.health.redis import RedisHealthClient
from app.health.schemas import HealthResponse, ServiceStatus
from app.health.uow import HealthUnitOfWork

logger = get_logger(__name__)


class HealthService:
    """Checks connectivity to PostgreSQL and Redis."""

    def __init__(
        self,
        uow: HealthUnitOfWork,
        redis_client: RedisHealthClient,
    ) -> None:
        """Initialize the service with Postgres UoW and Redis health probes."""
        self._uow = uow
        self._redis_client = redis_client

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
            async with self._uow as uow:
                await uow.health.ping()
            return "ok"
        except Exception:
            logger.exception("health_check_postgres_failed")
            return "error"

    async def _check_redis(self) -> ServiceStatus:
        try:
            await self._redis_client.ping()
            return "ok"
        except Exception:
            logger.exception("health_check_redis_failed")
            return "error"
