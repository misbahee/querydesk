from httpx import AsyncClient


async def test_health_returns_ok_for_postgres_and_redis(client: AsyncClient) -> None:
    """GET /api/v1/health verifies Postgres and Redis connectivity and sets X-Request-ID."""
    response = await client.get("/api/v1/health")

    assert response.status_code == 200
    assert response.json() == {
        "status": "ok",
        "postgres": "ok",
        "redis": "ok",
    }
    assert response.headers.get("X-Request-ID")
