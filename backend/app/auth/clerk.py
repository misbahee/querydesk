from typing import Any

from clerk_backend_api.security import verify_token
from clerk_backend_api.security.types import VerifyTokenOptions

from app.core.config import settings
from app.core.exceptions import AuthenticationError


class ClerkTokenVerifier:
    """Verifies Clerk session JWTs using the official clerk-backend-api SDK."""

    def __init__(
        self,
        *,
        secret_key: str = "",
        jwt_key: str = "",
        authorized_parties: list[str] | None = None,
    ) -> None:
        """Initialize the verifier with Clerk secret/JWT keys and optional allowed origins."""
        self._secret_key = secret_key
        self._jwt_key = jwt_key
        self._authorized_parties = authorized_parties

    def verify_token(self, token: str) -> dict[str, Any]:
        """Verify a Clerk JWT and return its decoded claims payload."""
        if not self._secret_key and not self._jwt_key:
            raise AuthenticationError("Clerk authentication is not configured")

        options = VerifyTokenOptions(
            secret_key=self._secret_key or None,
            jwt_key=self._jwt_key or None,
            authorized_parties=self._authorized_parties or None,
        )
        try:
            return verify_token(token, options)
        except Exception as exc:
            raise AuthenticationError("Invalid or expired authentication token") from exc


clerk_token_verifier = ClerkTokenVerifier(
    secret_key=settings.clerk_secret_key,
    jwt_key=settings.clerk_jwt_key,
)
