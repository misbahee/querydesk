# QueryDesk

A self-hostable document intelligence and retrieval-augmented chat platform. Organize private document collections into **Projects**, configure retrieval presets per Project, ingest sources asynchronously, and chat with grounded answers.

> **Status:** In active development. Authentication, Projects CRUD, the 3D bookshelf UI, and the client-first frontend foundation are implemented; document ingestion and RAG chat are next.

## Roadmap

- [x] Docker Compose stack (`db` with `pgvector`, `valkey`, `rustfs`, `migrate`, `backend`, `celery-worker`, `frontend`)
- [x] Clerk authentication with RS256 JWT verification and lazy User sync
- [x] Projects CRUD with 1:1 `ProjectSettings` (Recommended Preset defaults)
- [x] Endless 3D bookshelf UI & Nocturnal Editorial Archive theme
- [x] Frontend foundation (TanStack Query, `(protected)` layout auth gate, centralized `env.ts`, `error.tsx` / `not-found.tsx`)
- [ ] Source upload & asynchronous ingestion pipeline (`Celery` + `pgvector`)
- [ ] Retrieval-augmented chat sessions with SSE streaming
- [ ] Project settings editor & custom retrieval presets

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | Next.js (App Router), React, TypeScript, TanStack Query, Clerk, Tailwind CSS |
| **Backend** | FastAPI, SQLAlchemy 2.0 (async), `asyncpg`, Pydantic, Alembic, Celery, `structlog` |
| **Infrastructure** | PostgreSQL (`pgvector`), Valkey (Redis-compatible), RustFS (S3-compatible object storage), Docker Compose |

## Architecture Overview

```text
frontend/src/
├── middleware.ts                 # Clerk session handling
├── app/
│   ├── layout.tsx                # Root ClerkProvider + QueryProvider
│   ├── error.tsx / not-found.tsx # App Router boundaries
│   └── (protected)/layout.tsx    # Server-side auth gate for /projects/*
├── shared/
│   ├── config/env.ts             # Single source of public env vars
│   ├── api/                      # apiRequest(), ApiError, useApiClient()
│   ├── providers/                # QueryProvider
│   └── components/               # FullScreenState, auth views
└── features/projects/            # API calls, TanStack Query hooks, bookshelf UI

backend/app/
├── core/                         # Config, async DB, shared Redis client, Celery, exceptions
├── auth/                         # Clerk JWT verification & AuthService
├── users/                        # User model, repository, /users routes
├── projects/                     # Project CRUD, presets, UnitOfWork, repository
└── health/                       # Postgres + Redis health checks
```

## Quick Start

### 1. Environment variables

Create the local env files (gitignored) with your Clerk keys:

- `frontend/.env.local`
  ```env
  NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
  NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=<your-clerk-publishable-key>
  CLERK_SECRET_KEY=<your-clerk-secret-key>
  ```
- `backend/.env`
  ```env
  CLERK_SECRET_KEY=<your-clerk-secret-key>
  ```

### 2. Run with Docker Compose

```bash
docker compose up -d --build
```

The `migrate` service automatically runs `alembic upgrade head` before `backend` and `celery-worker` start.

- **Frontend:** http://localhost:3000
- **API:** http://localhost:8000/api/v1
- **OpenAPI docs:** http://localhost:8000/docs
- **RustFS console:** http://localhost:9001

## Tests & Linting

### Backend

Always run `pytest` against a database whose name ends in `_test` (enforced in `backend/tests/conftest.py`).

```bash
cd backend
.venv/bin/ruff check --no-cache .
DATABASE_URL="postgresql+asyncpg://querydesk_user:1149@localhost:5432/querydesk_test" \
  REDIS_URL="redis://localhost:6379/0" \
  .venv/bin/pytest
```

### Frontend

```bash
cd frontend
./node_modules/.bin/tsc --noEmit
./node_modules/.bin/eslint .
```

## Architecture Decision Records

Key design decisions live in [`docs/adr/`](docs/adr/):

- **0001** — `pgvector` over a dedicated vector database
- **0002** — Lazy User upsert over Clerk webhooks
- **0003** — Polling for ingestion status, SSE for chat streaming
- **0004** — Agent mode on `ProjectSettings`
- **0005** — Explicit `UnitOfWork` for transaction boundaries
- **0006** — Client-first TanStack Query over React Server Components
