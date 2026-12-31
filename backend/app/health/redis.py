from redis.asyncio import Redis


class RedisHealthClient:
    """Adapter for verifying Redis connectivity."""

    def __init__(self, client: Redis) -> None:
        """Initialize the Redis health client with a shared Redis client."""
        self._client = client

    async def ping(self) -> None:
        """Ping Redis using the shared connection pool."""
        await self._client.ping()
