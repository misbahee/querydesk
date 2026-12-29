from collections.abc import AsyncIterator

import pytest
from httpx import ASGITransport, AsyncClient
from sqlalchemy import text
from sqlalchemy.ext.asyncio import async_sessionmaker, create_async_engine
from sqlalchemy.pool import NullPool

from app.core.base import Base
from app.core.config import settings
from app.core.database import get_session_factory
from app.main import app
from app.projects import models as _projects_models  # noqa: F401
from app.users import models as _users_models  # noqa: F401


@pytest.fixture(autouse=True)
async def _prepare_database() -> AsyncIterator[None]:
    """Ensure schema exists, truncate tables per test, and override session factory."""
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
    async with AsyncClient(
        transport=ASGITransport(app=app),
        base_url="http://testserver",
    ) as ac:
        yield ac
