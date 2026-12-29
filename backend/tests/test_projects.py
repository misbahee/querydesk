import uuid
from collections.abc import Callable, Iterator
from datetime import UTC, datetime, timedelta
from unittest.mock import patch

import jwt
import pytest
from clerk_backend_api.security.types import TokenCategory
from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric import rsa
from httpx import AsyncClient
from sqlalchemy import select

from app.auth.clerk import ClerkTokenVerifier
from app.core.database import get_session_factory
from app.main import app
from app.projects.models import Project, ProjectSettings
from app.users.models import User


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


@pytest.fixture
def make_auth_headers() -> Iterator[Callable[[str, str], dict[str, str]]]:
    """Patch ClerkTokenVerifier and return a helper producing Bearer auth headers."""
    private_key, public_pem = _generate_rsa_keypair()
    test_verifier = ClerkTokenVerifier(jwt_key=public_pem)

    def _build(sub: str, email: str) -> dict[str, str]:
        token = _sign_token(private_key, sub=sub, email=email)
        return {"Authorization": f"Bearer {token}"}

    with patch("app.auth.dependencies.clerk_token_verifier", test_verifier):
        yield _build


async def test_create_project_requires_auth(client: AsyncClient) -> None:
    """POST /api/v1/projects returns 401 when Authorization header is missing."""
    response = await client.post("/api/v1/projects", json={"name": "Unauthorized"})
    assert response.status_code == 401


async def test_create_project_rejects_blank_name(
    client: AsyncClient,
    make_auth_headers: Callable[[str, str], dict[str, str]],
) -> None:
    """POST /api/v1/projects rejects whitespace-only Project names with 422."""
    response = await client.post(
        "/api/v1/projects",
        headers=make_auth_headers("clerk_user_alice", "alice@example.com"),
        json={"name": "   "},
    )
    assert response.status_code == 422


async def test_create_project_provisions_recommended_settings(
    client: AsyncClient,
    make_auth_headers: Callable[[str, str], dict[str, str]],
) -> None:
    """POST /api/v1/projects creates a Project and atomically provisions Recommended settings."""
    response = await client.post(
        "/api/v1/projects",
        headers=make_auth_headers("clerk_user_alice", "alice@example.com"),
        json={"name": "Q4 Earnings", "description": "Annual filings"},
    )

    assert response.status_code == 201
    body = response.json()
    assert body["name"] == "Q4 Earnings"
    assert body["description"] == "Annual filings"
    assert body["id"]
    assert body["owner_id"]
    assert body["settings"]["preset"] == "recommended"
    assert body["settings"]["rag_strategy"] == "hybrid"
    assert body["settings"]["agent_type"] == "simple_rag"
    assert body["settings"]["embedding_model"] == "text-embedding-3-small"
    assert body["settings"]["extraction_strategy"] == "hi_res"
    assert body["settings"]["chunk_strategy"] == "by_title"
    assert body["settings"]["max_characters"] == 1500
    assert body["settings"]["overlap"] == 200
    assert body["settings"]["chunks_per_search"] == 10
    assert body["settings"]["final_context_size"] == 5
    assert body["settings"]["similarity_threshold"] == 0.3
    assert body["settings"]["num_queries"] == 1
    assert body["settings"]["reranking_enabled"] is False
    assert body["settings"]["reranking_model"] == "cohere"
    assert body["settings"]["vector_weight"] == 0.7
    assert body["settings"]["keyword_weight"] == 0.3


async def test_list_projects_returns_only_owned_projects(
    client: AsyncClient,
    make_auth_headers: Callable[[str, str], dict[str, str]],
) -> None:
    """GET /api/v1/projects returns only Projects owned by the authenticated User."""
    alice_headers = make_auth_headers("clerk_alice", "alice@example.com")
    bob_headers = make_auth_headers("clerk_bob", "bob@example.com")

    await client.post(
        "/api/v1/projects",
        headers=alice_headers,
        json={"name": "Alice Project"},
    )
    await client.post(
        "/api/v1/projects",
        headers=bob_headers,
        json={"name": "Bob Project"},
    )

    alice_list = await client.get("/api/v1/projects", headers=alice_headers)

    assert alice_list.status_code == 200
    items = alice_list.json()
    assert [item["name"] for item in items] == ["Alice Project"]


async def test_get_project_enforces_ownership_and_404(
    client: AsyncClient,
    make_auth_headers: Callable[[str, str], dict[str, str]],
) -> None:
    """GET /api/v1/projects/{id} returns 200 for owner and 404 for other users or missing IDs."""
    alice_headers = make_auth_headers("clerk_alice", "alice@example.com")
    bob_headers = make_auth_headers("clerk_bob", "bob@example.com")

    created = await client.post(
        "/api/v1/projects",
        headers=alice_headers,
        json={"name": "Alice Detail"},
    )
    project_id = created.json()["id"]

    owner_get = await client.get(f"/api/v1/projects/{project_id}", headers=alice_headers)
    other_get = await client.get(f"/api/v1/projects/{project_id}", headers=bob_headers)
    missing_get = await client.get(
        "/api/v1/projects/00000000-0000-0000-0000-000000000000",
        headers=alice_headers,
    )

    assert owner_get.status_code == 200
    assert owner_get.json()["id"] == project_id
    assert owner_get.json()["settings"]["preset"] == "recommended"
    assert other_get.status_code == 404
    assert missing_get.status_code == 404


async def test_delete_project_enforces_ownership_and_cascades(
    client: AsyncClient,
    make_auth_headers: Callable[[str, str], dict[str, str]],
) -> None:
    """DELETE /api/v1/projects/{id} rejects non-owners with 404 and cascades settings."""
    alice_headers = make_auth_headers("clerk_alice", "alice@example.com")
    bob_headers = make_auth_headers("clerk_bob", "bob@example.com")

    created = await client.post(
        "/api/v1/projects",
        headers=alice_headers,
        json={"name": "Disposable Project"},
    )
    project_id = created.json()["id"]

    bob_delete = await client.delete(f"/api/v1/projects/{project_id}", headers=bob_headers)
    still_there = await client.get(f"/api/v1/projects/{project_id}", headers=alice_headers)
    alice_delete = await client.delete(f"/api/v1/projects/{project_id}", headers=alice_headers)
    after_delete = await client.get(f"/api/v1/projects/{project_id}", headers=alice_headers)

    assert bob_delete.status_code == 404
    assert still_there.status_code == 200
    assert alice_delete.status_code == 204
    assert after_delete.status_code == 404

    session_factory = app.dependency_overrides[get_session_factory]()
    async with session_factory() as session:
        remaining = await session.scalar(
            select(ProjectSettings).where(ProjectSettings.project_id == uuid.UUID(project_id))
        )
    assert remaining is None


async def test_delete_user_cascades_projects_and_settings(
    client: AsyncClient,
    make_auth_headers: Callable[[str, str], dict[str, str]],
) -> None:
    """Deleting a User cascades to owned Projects and their ProjectSettings rows."""
    headers = make_auth_headers("clerk_cascade_user", "cascade@example.com")
    created = await client.post(
        "/api/v1/projects",
        headers=headers,
        json={"name": "User Cascade Project"},
    )
    assert created.status_code == 201
    owner_id = uuid.UUID(created.json()["owner_id"])
    project_id = uuid.UUID(created.json()["id"])

    session_factory = app.dependency_overrides[get_session_factory]()
    async with session_factory() as session:
        user = await session.get(User, owner_id)
        assert user is not None
        await session.delete(user)
        await session.commit()

    async with session_factory() as session:
        remaining_project = await session.get(Project, project_id)
        remaining_settings = await session.scalar(
            select(ProjectSettings).where(ProjectSettings.project_id == project_id)
        )
    assert remaining_project is None
    assert remaining_settings is None
