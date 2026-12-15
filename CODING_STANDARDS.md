# QueryDesk Coding Standards

## 1. Domain Vocabulary
- Use the canonical terms defined in `GLOSSARY.md` (`User`, `Project`, `Chat Session`, `Source`, `Ingestion Job`, `Chunk`, `Preset`) across code, schemas, API routes, and docs.
- `GLOSSARY.md` is authoritative over any differing wording in `docs/prototypes/` or UI mocks.

## 2. Domain-Based Service Layer Architecture (Backend)
- **Domain Packaging:** Organize backend code by domain (`auth/`, `users/`, `projects/`, `sources/`, `ingestion/`, `retrieval/`, `chat/`, `storage/`), with shared infrastructure in `core/`.
- **Thin Routers (`router.py`):** FastAPI route handlers only validate input schemas, resolve dependencies via `Depends()`, call a Service method, and return the response (or wrap a `chat/service.py` async event generator in `StreamingResponse` for SSE). Keep SQLAlchemy queries, `db.commit()`, `boto3` calls, and document/LLM processing out of routers.
- **Transport-Agnostic Services (`service.py`):** Services orchestrate use cases using plain Python primitives, Pydantic schemas, or plain Python async event generators (for streaming chat) — never FastAPI `Request`, `Response`, `StreamingResponse`, or `HTTPException`.
- **Domain Exceptions (`core/exceptions.py`):** Services raise plain Python `DomainError` subclasses, and every `DomainError` subclass must be explicitly mapped in `EXCEPTION_STATUS_MAP` in `main.py` (never raise `HTTPException` in services or leak raw infrastructure exceptions like `ClientError` in `main.py`).
- **Data Access & Adapters (`repository.py`):** SQLAlchemy queries belong in repositories; external I/O (S3/RustFS, Unstructured, ScrapingBee, OpenAI, Cohere, Tavily) belongs in dedicated adapter/storage modules so Celery tasks and FastAPI routes share the same services.
- **Shared `Base` (`core/base.py`):** Every domain `models.py` imports `Base` from `app.core.base`, and all domain `models.py` modules are imported in `alembic/env.py` and `tests/conftest.py`.
- **Schema Naming (`schemas.py`):** Every endpoint with a request body must use a Pydantic `*Request` schema and every non-`204` or non-SSE endpoint must declare a `*Response` `response_model` (no untyped `dict` returns; e.g., `ProjectCreateRequest`, `ProjectResponse`).
- **Docstrings:** Every new class and public method/function must include a concise docstring explaining what it does.

## 3. Security, Privacy & Isolation Invariants
- **Strict Ownership:** Every protected route requires Clerk JWT verification + idempotent lazy `User` upsert, and every `Project`, `Source`, `Ingestion Job`, and `Chat Session` query must filter by the authenticated `user_id`.
- **Credential Hygiene:** Never expose S3/RustFS credentials, internal service URLs, or third-party API keys (`OpenAI`, `Cohere`, `Tavily`, `ScrapingBee`, `Clerk`) in API responses or logs.
- **Log Hygiene:** Never log raw `Source` content or full `Chunk` text in `structlog`; log IDs, counts, statuses, and timings only.

## 4. Testing
- Test through high-level public seams (FastAPI ASGI HTTP endpoints and Celery task entrypoints) against **real PostgreSQL + pgvector**, while mocking external APIs (`Clerk`, `S3/RustFS`, `OpenAI`, `Cohere`, `Tavily`, `ScrapingBee`) rather than mocking SQLAlchemy or repositories.

## 5. Frontend (Next.js App Router)
- **Thin Route Shells:** Keep `frontend/src/app/` strictly for folder-based routing (`page.tsx`, `layout.tsx`) that composes feature components.
- **Feature-Sliced Layers:** Follow `Component → Feature Hook → Feature api.ts → shared/api/client.ts`; keep feature code in `frontend/src/features/projects/`, `frontend/src/features/sources/`, or `frontend/src/features/chat/`.
- **Design Tokens:** Preserve the Nocturnal Editorial Archive tokens from `docs/prototypes/` (`#141110` paper, `#1B1715` sheet, `#EDE6DC` ink, `#D2372A` signal red accent, `Newsreader` + `Inter Tight`).
- **Responsive Layouts:** Build mobile-first across phone, tablet, and desktop breakpoints (`sm:`, `md:`, `lg:`, `xl:`) without horizontal overflow.
- **Test Location:** Keep all frontend tests under `frontend/src/test/` (never inside `features/` or `app/`).
