import uuid

from app.core.exceptions import NotFoundError
from app.projects.presets import RECOMMENDED_PRESET
from app.projects.schemas import ProjectResponse
from app.projects.uow import ProjectUnitOfWork


class ProjectService:
    """Business logic for Project CRUD and default settings provisioning."""

    def __init__(self, uow: ProjectUnitOfWork) -> None:
        """Initialize the service with a ProjectUnitOfWork."""
        self._uow = uow

    async def list_projects(self, *, owner_id: uuid.UUID) -> list[ProjectResponse]:
        """Return all Projects owned by the User."""
        async with self._uow as uow:
            projects = await uow.projects.list_by_owner(owner_id=owner_id)
            return [ProjectResponse.model_validate(project) for project in projects]

    async def get_project(
        self,
        *,
        project_id: uuid.UUID,
        owner_id: uuid.UUID,
    ) -> ProjectResponse:
        """Return a single Project owned by the User or raise NotFoundError."""
        async with self._uow as uow:
            project = await uow.projects.get_by_id_for_owner(
                project_id=project_id,
                owner_id=owner_id,
            )
            if project is None:
                raise NotFoundError("Project not found.")
            return ProjectResponse.model_validate(project)

    async def create_project(
        self,
        *,
        owner_id: uuid.UUID,
        name: str,
        description: str | None,
    ) -> ProjectResponse:
        """Create a Project owned by the User with Recommended Preset defaults."""
        cleaned_description = description.strip() if description else None
        async with self._uow as uow:
            project = await uow.projects.create_with_settings(
                owner_id=owner_id,
                name=name,
                description=cleaned_description or None,
                preset=RECOMMENDED_PRESET,
            )
            await uow.commit()
            return ProjectResponse.model_validate(project)

    async def delete_project(
        self,
        *,
        project_id: uuid.UUID,
        owner_id: uuid.UUID,
    ) -> None:
        """Delete a Project owned by the User or raise NotFoundError."""
        async with self._uow as uow:
            deleted = await uow.projects.delete_for_owner(
                project_id=project_id,
                owner_id=owner_id,
            )
            if not deleted:
                raise NotFoundError("Project not found.")
            await uow.commit()
