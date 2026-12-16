# Short polling for ingestion status, SSE for chat streaming

Ingestion jobs run asynchronously in Celery workers and only update discrete stage statuses (`queued`, `partitioning`, `chunking`, `summarizing`, `vectorizing`, `completed`/`failed`), whereas chat responses stream tokens and citations live. We use short polling on the frontend for source ingestion status to avoid unnecessary SSE/WebSocket infrastructure for coarse background progress, while reserving Server-Sent Events (SSE) for chat response streaming.
