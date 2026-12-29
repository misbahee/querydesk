class DomainError(Exception):
    """Base class for domain errors mapped to HTTP status codes in main.py."""

    def __init__(self, message: str) -> None:
        """Initialize the domain error with a human-readable message."""
        self.message = message
        super().__init__(message)


class AuthenticationError(DomainError):
    """Raised when authentication credentials are missing, invalid, or expired."""


class NotFoundError(DomainError):
    """Raised when a requested resource does not exist or is not owned by the User."""
