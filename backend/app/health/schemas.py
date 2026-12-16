from typing import Literal

from pydantic import BaseModel

ServiceStatus = Literal["ok", "error"]


class HealthResponse(BaseModel):
    """Response payload for the service health check endpoint."""

    status: Literal["ok", "degraded"]
    postgres: ServiceStatus
    redis: ServiceStatus
