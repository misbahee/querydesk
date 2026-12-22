#stage1 : Builder
FROM ghcr.io/astral-sh/uv:python3.13-bookworm-slim AS builder

WORKDIR /app

COPY pyproject.toml uv.lock ./
RUN uv sync --locked --no-dev

COPY . .


# stage2 : Final Runtime Image
FROM python:3.13-slim

WORKDIR /app

COPY --from=builder /app/.venv/ /app/.venv

COPY . .

CMD ["/app/.venv/bin/uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]