"""Budget management routes."""

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from shared.database.connection import get_db
from shared.auth.dependencies import get_current_user

router = APIRouter()


@router.get("")
async def get_budgets(
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Get budgets."""
    # TODO: Implement budget endpoints
    return {"message": "Budgets endpoint - to be implemented"}

