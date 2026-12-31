import uuid
from typing import Annotated

from fastapi import APIRouter, Depends, status

from app.auth.dependencies import get_current_user
from app.projects.dependencies import get_project_service
from app.projects.schemas import ProjectCreateRequest, ProjectResponse
from app.projects.service import ProjectService
from app.users.schemas import UserResponse

router = APIRouter(prefix="/projects", tags=["projects"])


@router.get("", response_model=list[ProjectResponse])
async def list_projects(
    current_user: Annotated[UserResponse, Depends(get_current_user)],
    service: Annotated[ProjectService, Depends(get_project_service)],
) -> list[ProjectResponse]:
    """List all Projects owned by the current User."""
    return await service.list_projects(owner_id=current_user.id)


@router.get("/{project_id}", response_model=ProjectResponse)
async def get_project(
    project_id: uuid.UUID,
    current_user: Annotated[UserResponse, Depends(get_current_user)],
    service: Annotated[ProjectService, Depends(get_project_service)],
) -> ProjectResponse:
    """Return a single Project owned by the current User."""
    return await service.get_project(project_id=project_id, owner_id=current_user.id)


@router.post("", response_model=ProjectResponse, status_code=status.HTTP_201_CREATED)
async def create_project(
    payload: ProjectCreateRequest,
    current_user: Annotated[UserResponse, Depends(get_current_user)],
    service: Annotated[ProjectService, Depends(get_project_service)],
) -> ProjectResponse:
    """Create a new Project with Recommended Preset defaults for the current User."""
    return await service.create_project(
        owner_id=current_user.id,
        name=payload.name,
        description=payload.description,
    )


@router.delete("/{project_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_project(
    project_id: uuid.UUID,
    current_user: Annotated[UserResponse, Depends(get_current_user)],
    service: Annotated[ProjectService, Depends(get_project_service)],
) -> None:
    """Delete a Project owned by the current User."""
    await service.delete_project(project_id=project_id, owner_id=current_user.id)
