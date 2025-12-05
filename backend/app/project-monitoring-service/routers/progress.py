"""Progress update routes."""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List
from uuid import UUID

from shared.database.connection import get_db
from shared.auth.dependencies import get_current_user
from repositories.progress_repository import ProgressRepository
from schemas.progress_schemas import ProgressUpdateCreate, ProgressUpdateResponse

router = APIRouter()


@router.post("", response_model=ProgressUpdateResponse, status_code=status.HTTP_201_CREATED)
async def create_progress_update(
    progress_data: ProgressUpdateCreate,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Create a new progress update."""
    repository = ProgressRepository(db)
    progress_dict = progress_data.model_dump()
    progress_dict["updated_by"] = current_user["userId"]
    progress = await repository.create(progress_dict)
    return progress


@router.get("/project/{project_id}", response_model=List[ProgressUpdateResponse])
async def get_project_progress(
    project_id: UUID,
    skip: int = 0,
    limit: int = 100,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Get all progress updates for a project."""
    repository = ProgressRepository(db)
    progress_updates = await repository.get_by_project_id(project_id, skip, limit)
    return progress_updates


@router.get("/{progress_id}", response_model=ProgressUpdateResponse)
async def get_progress_update(
    progress_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Get progress update by ID."""
    repository = ProgressRepository(db)
    progress = await repository.get_by_id(progress_id)
    
    if progress is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Progress update not found"
        )
    
    return progress

