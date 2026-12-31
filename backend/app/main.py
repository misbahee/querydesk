from contextlib import asynccontextmanager

from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api.v1.router import v1_router
from app.core.config import settings
from app.core.exceptions import AuthenticationError, DomainError, NotFoundError
from app.core.logging import configure_logging, get_logger
from app.core.middleware import LoggingMiddleware
from app.core.redis import close_redis_client

configure_logging(settings.log_level)
logger = get_logger(__name__)

EXCEPTION_STATUS_MAP: dict[type[DomainError], int] = {
    AuthenticationError: status.HTTP_401_UNAUTHORIZED,
    NotFoundError: status.HTTP_404_NOT_FOUND,
}


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Manage FastAPI application startup and shutdown lifecycle."""
    logger.info("application_started")
    try:
        yield
    finally:
        await close_redis_client()
        logger.info("application_shutdown")


app = FastAPI(lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.add_middleware(LoggingMiddleware)


@app.exception_handler(DomainError)
async def domain_error_handler(request: Request, exc: DomainError) -> JSONResponse:
    """Map DomainError exceptions to HTTP JSON responses."""
    status_code = EXCEPTION_STATUS_MAP.get(type(exc), status.HTTP_400_BAD_REQUEST)
    return JSONResponse(status_code=status_code, content={"detail": exc.message})


app.include_router(v1_router, prefix="/api")
