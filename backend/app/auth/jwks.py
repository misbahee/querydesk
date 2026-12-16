from typing import Any

import jwt
from jwt import PyJWKClient

from app.core.config import settings
from app.core.exceptions import AuthenticationError


class ClerkJWKSClient:
    """Verifies Clerk RS256 JWTs against Clerk's JWKS endpoint."""

    def __init__(self, jwks_url: str, issuer: str = "") -> None:
        """Initialize the JWKS client with the Clerk JWKS URL and optional issuer."""
        self._jwks_url = jwks_url
        self._issuer = issuer
        self._jwk_client: PyJWKClient | None = (
            PyJWKClient(jwks_url, cache_keys=True) if jwks_url else None
        )

    def get_signing_key(self, token: str) -> Any:
        """Resolve the RSA signing key for the given JWT from JWKS."""
        if self._jwk_client is None:
            raise AuthenticationError("Clerk JWKS URL is not configured")
        return self._jwk_client.get_signing_key_from_jwt(token).key

    def verify_token(self, token: str) -> dict[str, Any]:
        """Verify a Clerk JWT signature and claims and return its decoded payload."""
        try:
            signing_key = self.get_signing_key(token)
            decode_kwargs: dict[str, Any] = {
                "algorithms": ["RS256"],
                "options": {"require": ["sub", "exp"]},
            }
            if self._issuer:
                decode_kwargs["issuer"] = self._issuer
            return jwt.decode(token, signing_key, **decode_kwargs)
        except AuthenticationError:
            raise
        except Exception as exc:
            raise AuthenticationError("Invalid or expired authentication token") from exc


clerk_jwks_client = ClerkJWKSClient(
    jwks_url=settings.clerk_jwks_url,
    issuer=settings.clerk_issuer,
)
