from typing import Annotated

from fastapi import Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from app.auth.clerk import ClerkTokenVerifier, clerk_token_verifier
from app.auth.service import AuthService
from app.core.logging import user_id_var
from app.users.dependencies import get_user_uow
from app.users.schemas import UserResponse
from app.users.uow import UserUnitOfWork

_bearer_scheme = HTTPBearer(auto_error=False)


def get_token_verifier() -> ClerkTokenVerifier:
    """Provide the configured Clerk token verifier."""
    return clerk_token_verifier


def get_auth_service(
    user_uow: Annotated[UserUnitOfWork, Depends(get_user_uow)],
    token_verifier: Annotated[ClerkTokenVerifier, Depends(get_token_verifier)],
) -> AuthService:
    """Provide an AuthService wired with UserUnitOfWork and ClerkTokenVerifier."""
    return AuthService(user_uow=user_uow, token_verifier=token_verifier)


async def get_current_user(
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(_bearer_scheme)],
    auth_service: Annotated[AuthService, Depends(get_auth_service)],
) -> UserResponse:
    """Authenticate the Bearer token via AuthService and bind user_id for logging."""
    user = await auth_service.authenticate_bearer(
        scheme=credentials.scheme if credentials else None,
        token=credentials.credentials if credentials else None,
    )
    user_id_var.set(str(user.id))
    return user
