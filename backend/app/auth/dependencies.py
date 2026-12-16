from typing import Annotated

from fastapi import Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.jwks import clerk_jwks_client
from app.core.database import get_db
from app.core.exceptions import AuthenticationError
from app.core.logging import user_id_var
from app.users.models import User
from app.users.service import UserService

_bearer_scheme = HTTPBearer(auto_error=False)


async def get_current_user(
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(_bearer_scheme)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> User:
    """Verify the Clerk Bearer JWT and lazily upsert the authenticated User."""
    if credentials is None or credentials.scheme.lower() != "bearer":
        raise AuthenticationError("Missing bearer token")

    claims = clerk_jwks_client.verify_token(credentials.credentials)
    clerk_user_id = claims.get("sub")
    if not isinstance(clerk_user_id, str) or not clerk_user_id:
        raise AuthenticationError("Token missing subject claim")

    email = claims.get("email")
    email_str = email if isinstance(email, str) else None

    user = await UserService(db).upsert_from_clerk(
        clerk_user_id=clerk_user_id,
        email=email_str,
    )
    user_id_var.set(str(user.id))
    return user
