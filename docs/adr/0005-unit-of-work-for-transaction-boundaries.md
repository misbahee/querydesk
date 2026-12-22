# Use Unit of Work for explicit transaction boundaries

## Status

Accepted

## Context

QueryDesk initially managed database transactions at the FastAPI dependency boundary via `get_db()` (`async with async_session_factory() as session, session.begin(): yield session`), injecting repositories directly into services.

While simple for basic CRUD, request-scoped `session.begin()` surfaced three architectural problems:
1. **Unnecessary `COMMIT` on read-only operations and caught-error failures:** Every `GET` endpoint executing a query opened a transaction and issued `COMMIT` on exit. On `/api/v1/health`, catching a failed `SELECT 1` inside `HealthService._check_postgres()` returned `"error"` from the route, causing `session.begin()` teardown to attempt `COMMIT` on an aborted transaction and turn a degraded health response into an unhandled `500`.
2. **Connection and transaction pinning across external I/O:** QueryDesk workflows (Clerk verification, S3/RustFS uploads, OpenAI/Cohere/Tavily calls, SSE streaming) perform slow network I/O. Holding a single request-scoped `AsyncSession` transaction open across external HTTP calls pins a pooled PostgreSQL connection (`idle in transaction`) for the entire request duration.
3. **Celery worker parity:** Background ingestion jobs and FastAPI services should share the same service-layer transaction semantics without coupling services to SQLAlchemy's `AsyncSession`.

## Decision

Adopt the **Unit of Work (`UnitOfWork`)** pattern (`app/core/uow.py`) with feature-scoped `Protocol` interfaces (e.g. `UserUnitOfWork`, `HealthUnitOfWork`) and SQLAlchemy implementations (`SqlAlchemyUnitOfWork`):

- **Services stay transport- and ORM-agnostic:** Services depend only on a feature `UnitOfWork` `Protocol` (never importing `AsyncSession`) and wrap database work in short-lived `async with self._uow as uow:` blocks.
- **Safe-by-default rollback:** `SqlAlchemyUnitOfWork.__aexit__` always rolls back uncommitted work and closes the session immediately, returning the connection to the pool.
- **Explicit `commit()` for writes only:** Mutating use cases call `await uow.commit()`; read-only operations simply exit the `async with` block with zero `COMMIT` round-trip.
- **Multi-phase workflows:** Services calling slow external APIs can open one short `async with self._uow` block to read, release the connection before network I/O, and open a second `async with self._uow` block to persist and commit results.
- **`expire_on_commit=False`:** Configured on `async_sessionmaker` so ORM objects returned after `await uow.commit()` remain readable in async handlers without triggering lazy-load `MissingGreenlet` errors.

## Alternatives Considered

- **Split `get_db()` + `get_readonly_db()`:** Eliminates `COMMIT` on read-only endpoints, but still pins a database connection and transaction for the lifetime of an HTTP request when external APIs are called.
- **Direct `AsyncSession` in services:** Gives fine-grained transaction control, but leaks SQLAlchemy infrastructure directly into the service layer.

## Consequences

- Each domain that persists or queries state defines a small `*UnitOfWork` `Protocol` and `SqlAlchemy*UnitOfWork` in `uow.py`, wired in `dependencies.py` via `get_session_factory()`.
- `CODING_STANDARDS.md` is updated to document `UnitOfWork` as the standard transaction boundary across both FastAPI routes and Celery tasks.
