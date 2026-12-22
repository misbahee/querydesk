import asyncio

from app.auth.clerk import ClerkTokenVerifier, clerk_token_verifier
from app.core.exceptions import AuthenticationError
from app.users.models import User
from app.users.service import UserService


class AuthService:
    """Business logic for Clerk JWT authentication and lazy User provisioning."""

    def __init__(
        self,
        user_service: UserService,
        token_verifier: ClerkTokenVerifier = clerk_token_verifier,
    ) -> None:
        """Initialize the service with a UserService and ClerkTokenVerifier."""
        self._user_service = user_service
        self._token_verifier = token_verifier

    async def authenticate_bearer(
        self,
        *,
        scheme: str | None,
        token: str | None,
    ) -> User:
        """Verify a Clerk Bearer JWT and lazily upsert the authenticated User."""
        if not token or not scheme or scheme.lower() != "bearer":
            raise AuthenticationError("Missing bearer token")

        claims = await asyncio.to_thread(self._token_verifier.verify_token, token)
        clerk_user_id = claims.get("sub")
        if not isinstance(clerk_user_id, str) or not clerk_user_id:
            raise AuthenticationError("Token missing subject claim")

        email = claims.get("email")
        email_str = email if isinstance(email, str) else None

        return await self._user_service.upsert_from_clerk(
            clerk_user_id=clerk_user_id,
            email=email_str,
        )
