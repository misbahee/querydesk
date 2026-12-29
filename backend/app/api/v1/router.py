from fastapi import APIRouter

from app.health.router import router as health_router
from app.projects.router import router as projects_router
from app.users.router import router as users_router

v1_router = APIRouter(prefix="/v1")
v1_router.include_router(health_router)
v1_router.include_router(projects_router)
v1_router.include_router(users_router)
