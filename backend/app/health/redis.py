from redis.asyncio import Redis


class RedisHealthClient:
    """Adapter for verifying Redis connectivity."""

    def __init__(self, redis_url: str) -> None:
        """Initialize the Redis health client with a connection URL."""
        self._redis_url = redis_url

    async def ping(self) -> None:
        """Ping Redis and close the temporary client connection."""
        client = Redis.from_url(self._redis_url)
        try:
            await client.ping()
        finally:
            await client.aclose()
