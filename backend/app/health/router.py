from typing import Annotated

from fastapi import APIRouter, Depends, Response, status

from app.health.dependencies import get_health_service
from app.health.schemas import HealthResponse
from app.health.service import HealthService

router = APIRouter(tags=["health"])


@router.get("/health", response_model=HealthResponse)
async def get_health(
    response: Response,
    service: Annotated[HealthService, Depends(get_health_service)],
) -> HealthResponse:
    """Check PostgreSQL and Redis connectivity."""
    result = await service.check()
    if result.status != "ok":
        response.status_code = status.HTTP_503_SERVICE_UNAVAILABLE
    return result
