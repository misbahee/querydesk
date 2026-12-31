from collections.abc import AsyncIterator, Callable, Iterator
from datetime import UTC, datetime, timedelta

import jwt
import pytest
from clerk_backend_api.security.types import TokenCategory
from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric import rsa
from httpx import ASGITransport, AsyncClient
from sqlalchemy import text
from sqlalchemy.engine import make_url
from sqlalchemy.ext.asyncio import async_sessionmaker, create_async_engine
from sqlalchemy.pool import NullPool

from app.auth.clerk import ClerkTokenVerifier
from app.auth.dependencies import get_token_verifier
from app.core.base import Base
from app.core.config import settings
from app.core.database import get_session_factory
from app.core.redis import close_redis_client
from app.main import app
from app.projects import models as _projects_models  # noqa: F401
from app.users import models as _users_models  # noqa: F401


@pytest.fixture(scope="session")
def test_rsa_keypair() -> tuple[rsa.RSAPrivateKey, str]:
    """Generate one RSA keypair per test session for Clerk-compatible RS256 JWTs."""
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


@pytest.fixture
def make_token(
    test_rsa_keypair: tuple[rsa.RSAPrivateKey, str],
) -> Callable[..., str]:
    """Return a helper signing Clerk-compatible RS256 session JWTs."""
    private_key, _ = test_rsa_keypair

    def _sign(sub: str, email: str | None = None) -> str:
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

    return _sign


@pytest.fixture
def make_auth_headers(
    test_rsa_keypair: tuple[rsa.RSAPrivateKey, str],
    make_token: Callable[..., str],
) -> Iterator[Callable[..., dict[str, str]]]:
    """Override get_token_verifier with a real verifier and return Bearer header builder."""
    _, public_pem = test_rsa_keypair
    test_verifier = ClerkTokenVerifier(jwt_key=public_pem)

    def _build(sub: str, email: str | None = None) -> dict[str, str]:
        return {"Authorization": f"Bearer {make_token(sub=sub, email=email)}"}

    app.dependency_overrides[get_token_verifier] = lambda: test_verifier
    try:
        yield _build
    finally:
        app.dependency_overrides.pop(get_token_verifier, None)


@pytest.fixture(autouse=True)
async def _prepare_database() -> AsyncIterator[None]:
    """Ensure schema exists, truncate tables per test, and override session factory."""
    db_name = make_url(settings.database_url).database or ""
    if not db_name.endswith("_test"):
        raise RuntimeError(
            f"Refusing to run destructive test fixtures against non-test database {db_name!r}. "
            "Set DATABASE_URL to a database ending in '_test' (e.g. querydesk_test)."
        )
    test_engine = create_async_engine(settings.database_url, poolclass=NullPool)
    test_session_factory = async_sessionmaker(test_engine, expire_on_commit=False)

    async with test_engine.begin() as conn:
        await conn.execute(text("CREATE EXTENSION IF NOT EXISTS vector"))
        await conn.run_sync(Base.metadata.create_all)
        await conn.execute(text("TRUNCATE TABLE users CASCADE"))

    app.dependency_overrides[get_session_factory] = lambda: test_session_factory
    try:
        yield
    finally:
        app.dependency_overrides.pop(get_session_factory, None)
        await test_engine.dispose()


@pytest.fixture
async def client() -> AsyncIterator[AsyncClient]:
    """Provide an AsyncClient wired directly to the FastAPI ASGI application."""
    try:
        async with AsyncClient(
            transport=ASGITransport(app=app),
            base_url="http://testserver",
        ) as ac:
            yield ac
    finally:
        await close_redis_client()
