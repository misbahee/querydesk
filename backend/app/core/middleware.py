import time
import uuid

from starlette.datastructures import Headers, MutableHeaders
from starlette.types import ASGIApp, Message, Receive, Scope, Send

from app.core.logging import get_logger, project_id_var, request_id_var, user_id_var

logger = get_logger(__name__)


class LoggingMiddleware:
    """Bind request ContextVars, propagate X-Request-ID, and log HTTP request timings."""

    def __init__(self, app: ASGIApp) -> None:
        """Initialize the ASGI middleware with the downstream application."""
        self.app = app

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        """Process an incoming HTTP request in-context and emit a structured access log."""
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        headers = Headers(scope=scope)
        request_id = headers.get("X-Request-ID") or str(uuid.uuid4())
        req_token = request_id_var.set(request_id)
        user_token = user_id_var.set(None)
        project_token = project_id_var.set(None)

        status_code = 500
        start = time.perf_counter()

        async def send_wrapper(message: Message) -> None:
            nonlocal status_code
            if message["type"] == "http.response.start":
                status_code = message["status"]
                response_headers = MutableHeaders(scope=message)
                response_headers["X-Request-ID"] = request_id
            await send(message)

        try:
            await self.app(scope, receive, send_wrapper)
        except Exception:
            duration_seconds = round(time.perf_counter() - start, 6)
            logger.exception(
                "http_request_failed",
                method=scope.get("method", ""),
                path=scope.get("path", ""),
                duration_seconds=duration_seconds,
            )
            raise
        else:
            duration_seconds = round(time.perf_counter() - start, 6)
            logger.info(
                "http_request",
                method=scope.get("method", ""),
                path=scope.get("path", ""),
                status_code=status_code,
                duration_seconds=duration_seconds,
            )
        finally:
            project_id_var.reset(project_token)
            user_id_var.reset(user_token)
            request_id_var.reset(req_token)
