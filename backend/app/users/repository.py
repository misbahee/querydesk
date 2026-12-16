from sqlalchemy import func
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.ext.asyncio import AsyncSession

from app.users.models import User


class UserRepository:
    """Data-access repository for User persistence."""

    def __init__(self, db: AsyncSession) -> None:
        """Initialize the repository with an async database session."""
        self._db = db

    async def upsert_by_clerk_id(
        self,
        *,
        clerk_user_id: str,
        email: str | None,
    ) -> User:
        """Insert or update a User keyed by clerk_user_id and return the row."""
        stmt = (
            insert(User)
            .values(clerk_user_id=clerk_user_id, email=email)
            .on_conflict_do_update(
                index_elements=[User.clerk_user_id],
                set_={"email": func.coalesce(email, User.email)},
            )
            .returning(User)
        )
        result = await self._db.execute(stmt)
        await self._db.commit()
        return result.scalar_one()
