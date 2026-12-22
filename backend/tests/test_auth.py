from datetime import UTC, datetime, timedelta
from unittest.mock import patch

import jwt
from clerk_backend_api.security.types import TokenCategory
from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric import rsa
from httpx import AsyncClient

from app.auth.clerk import ClerkTokenVerifier


def _generate_rsa_keypair() -> tuple[rsa.RSAPrivateKey, str]:
    """Generate a test RSA private key and matching PEM public key."""
    private_key = rsa.generate_private_key(public_exponent=65537, key_size=2048)
    public_pem = (
        private_key.public_key()
        .public_bytes(
            serialization.Encoding.PEM,
            serialization.PublicFormat.SubjectPublicKeyInfo,
        )
        .decode()
    )
    return private_key, public_pem


def _sign_token(
    private_key: rsa.RSAPrivateKey,
    *,
    sub: str,
    email: str | None = None,
) -> str:
    """Sign a Clerk-compatible RS256 session JWT with test claims."""
    now = datetime.now(UTC)
    payload: dict[str, object] = {
        "sub": sub,
        "iat": int(now.timestamp()),
        "exp": int((now + timedelta(minutes=15)).timestamp()),
    }
    if email is not None:
        payload["email"] = email
    return jwt.encode(
        payload,
        private_key,
        algorithm="RS256",
        headers={"cat": TokenCategory.SESSION_TOKEN.value},
    )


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
) -> None:
    """Valid Clerk JWT lazily creates User on first request and is idempotent on repeat."""
    private_key, public_pem = _generate_rsa_keypair()
    token_1 = _sign_token(private_key, sub="user_clerk_123", email="maren@example.com")
    token_2 = _sign_token(private_key, sub="user_clerk_123", email="maren.new@example.com")
    test_verifier = ClerkTokenVerifier(jwt_key=public_pem)

    with patch("app.auth.dependencies.clerk_token_verifier", test_verifier):
        first = await client.get(
            "/api/v1/users/me",
            headers={"Authorization": f"Bearer {token_1}"},
        )
        assert first.status_code == 200
        first_body = first.json()
        assert first_body["clerk_user_id"] == "user_clerk_123"
        assert first_body["email"] == "maren@example.com"
        assert first_body["id"]

        second = await client.get(
            "/api/v1/users/me",
            headers={"Authorization": f"Bearer {token_2}"},
        )
        assert second.status_code == 200
        second_body = second.json()
        assert second_body["id"] == first_body["id"]
        assert second_body["clerk_user_id"] == "user_clerk_123"
        assert second_body["email"] == "maren.new@example.com"
