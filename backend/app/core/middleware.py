import time
import uuid

from starlette.middleware.base import BaseHTTPMiddleware, RequestResponseEndpoint
from starlette.requests import Request
from starlette.responses import Response

from app.core.logging import get_logger, project_id_var, request_id_var, user_id_var

logger = get_logger(__name__)


class LoggingMiddleware(BaseHTTPMiddleware):
    """Bind request ContextVars, propagate X-Request-ID, and log HTTP request timings."""

    async def dispatch(
        self, request: Request, call_next: RequestResponseEndpoint
    ) -> Response:
        """Process an incoming HTTP request and emit a structured access log."""
        request_id = request.headers.get("X-Request-ID") or str(uuid.uuid4())
        req_token = request_id_var.set(request_id)
        user_token = user_id_var.set(None)
        project_token = project_id_var.set(None)

        start = time.perf_counter()
        try:
            response = await call_next(request)
        except Exception:
            duration_seconds = round(time.perf_counter() - start, 6)
            logger.exception(
                "http_request_failed",
                method=request.method,
                path=request.url.path,
                duration_seconds=duration_seconds,
            )
            raise
        else:
            duration_seconds = round(time.perf_counter() - start, 6)
            response.headers["X-Request-ID"] = request_id
            logger.info(
                "http_request",
                method=request.method,
                path=request.url.path,
                status_code=response.status_code,
                duration_seconds=duration_seconds,
            )
            return response
        finally:
            project_id_var.reset(project_token)
            user_id_var.reset(user_token)
            request_id_var.reset(req_token)
