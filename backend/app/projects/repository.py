import uuid

from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.projects.models import Project, ProjectSettings
from app.projects.presets import PresetDefaults


class ProjectRepository:
    """Data-access repository for Project and ProjectSettings persistence."""

    def __init__(self, db: AsyncSession) -> None:
        """Initialize the repository with an async database session."""
        self._db = db

    async def list_by_owner(self, *, owner_id: uuid.UUID) -> list[Project]:
        """Return all Projects owned by the given User, newest first."""
        stmt = (
            select(Project)
            .options(selectinload(Project.settings))
            .where(Project.owner_id == owner_id)
            .order_by(Project.created_at.desc())
        )
        result = await self._db.execute(stmt)
        return list(result.scalars().all())

    async def get_by_id_for_owner(
        self,
        *,
        project_id: uuid.UUID,
        owner_id: uuid.UUID,
    ) -> Project | None:
        """Return a single Project owned by the given User, or None."""
        stmt = (
            select(Project)
            .options(selectinload(Project.settings))
            .where(Project.id == project_id, Project.owner_id == owner_id)
        )
        result = await self._db.execute(stmt)
        return result.scalar_one_or_none()

    async def delete_for_owner(
        self,
        *,
        project_id: uuid.UUID,
        owner_id: uuid.UUID,
    ) -> bool:
        """Delete a Project owned by the given User, returning True if deleted."""
        stmt = delete(Project).where(
            Project.id == project_id,
            Project.owner_id == owner_id,
        )
        result = await self._db.execute(stmt)
        return (result.rowcount or 0) > 0

    async def create_with_settings(
        self,
        *,
        owner_id: uuid.UUID,
        name: str,
        description: str | None,
        preset: PresetDefaults,
    ) -> Project:
        """Create a Project and its 1:1 ProjectSettings with explicit preset values."""
        project = Project(owner_id=owner_id, name=name, description=description)
        self._db.add(project)
        await self._db.flush()

        settings = ProjectSettings(project_id=project.id, **preset.model_dump())
        self._db.add(settings)
        await self._db.flush()
        await self._db.refresh(project, attribute_names=["settings"])
        return project
