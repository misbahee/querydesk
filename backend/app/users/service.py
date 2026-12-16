from sqlalchemy.ext.asyncio import AsyncSession

from app.users.models import User
from app.users.repository import UserRepository


class UserService:
    """Business logic for User provisioning and lookup."""

    def __init__(self, db: AsyncSession) -> None:
        """Initialize the service with an async database session."""
        self._repository = UserRepository(db)

    async def upsert_from_clerk(
        self,
        *,
        clerk_user_id: str,
        email: str | None,
    ) -> User:
        """Idempotently provision or update a User from verified Clerk JWT claims."""
        return await self._repository.upsert_by_clerk_id(
            clerk_user_id=clerk_user_id,
            email=email,
        )
