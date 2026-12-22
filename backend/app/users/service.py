from app.users.models import User
from app.users.uow import UserUnitOfWork


class UserService:
    """Business logic for User provisioning and lookup."""

    def __init__(self, uow: UserUnitOfWork) -> None:
        """Initialize the service with a UserUnitOfWork."""
        self._uow = uow

    async def upsert_from_clerk(
        self,
        *,
        clerk_user_id: str,
        email: str | None,
    ) -> User:
        """Idempotently provision or update a User from verified Clerk JWT claims."""
        async with self._uow as uow:
            user = await uow.users.upsert_by_clerk_id(
                clerk_user_id=clerk_user_id,
                email=email,
            )
            await uow.commit()
            return user
