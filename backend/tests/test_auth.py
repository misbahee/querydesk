from collections.abc import Callable

from httpx import AsyncClient


async def test_protected_route_requires_bearer_token(client: AsyncClient) -> None:
    """GET /api/v1/users/me returns 401 when Authorization header is missing."""
    response = await client.get("/api/v1/users/me")
    assert response.status_code == 401


async def test_protected_route_rejects_invalid_token(client: AsyncClient) -> None:
    """GET /api/v1/users/me returns 401 when Bearer token is invalid."""
    response = await client.get(
        "/api/v1/users/me",
        headers={"Authorization": "Bearer not-a-valid-jwt"},
    )
    assert response.status_code == 401


async def test_protected_route_verifies_jwt_and_lazily_upserts_user(
    client: AsyncClient,
    make_auth_headers: Callable[..., dict[str, str]],
) -> None:
    """Valid Clerk JWT lazily creates User on first request and is idempotent on repeat."""
    first = await client.get(
        "/api/v1/users/me",
        headers=make_auth_headers("user_clerk_123", "maren@example.com"),
    )
    assert first.status_code == 200
    first_body = first.json()
    assert first_body["clerk_user_id"] == "user_clerk_123"
    assert first_body["email"] == "maren@example.com"
    assert first_body["id"]

    second = await client.get(
        "/api/v1/users/me",
        headers=make_auth_headers("user_clerk_123", "maren.new@example.com"),
    )
    assert second.status_code == 200
    second_body = second.json()
    assert second_body["id"] == first_body["id"]
    assert second_body["clerk_user_id"] == "user_clerk_123"
    assert second_body["email"] == "maren.new@example.com"
