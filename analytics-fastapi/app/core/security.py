from fastapi import Header, HTTPException, status

from .config import settings


def verify_internal_key(
    x_internal_key: str | None = Header(default=None, alias="X-Internal-Key"),
) -> None:
    if not settings.internal_key:
        return
    if x_internal_key != settings.internal_key:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="X-Internal-Key invalida o ausente",
        )
