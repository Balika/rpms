"""Funding source management routes."""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List
from uuid import UUID

import sys
import os

# Add parent directories to path for shared modules
backend_root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
sys.path.insert(0, backend_root)

from shared.database.connection import get_db
from shared.auth.dependencies import get_current_user
from repositories.funding_source_repository import FundingSourceRepository
from schemas.project_schemas import FundingSourceCreate, FundingSourceResponse
from auth import verify_funding_source_write_permission

router = APIRouter()


@router.post("", response_model=FundingSourceResponse, status_code=status.HTTP_201_CREATED)
async def create_funding_source(
    funding_source_data: FundingSourceCreate,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(verify_funding_source_write_permission)
):
    """Create a new funding source.
    
    Only agency admins and ministry officials can create funding sources.
    """
    try:
        repository = FundingSourceRepository(db)
        funding_source_dict = funding_source_data.model_dump()
        funding_source = await repository.create(funding_source_dict)
        return funding_source
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid input: {str(e)}"
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to create funding source: {str(e)}"
        )


@router.get("", response_model=List[FundingSourceResponse])
async def get_funding_sources(
    skip: int = 0,
    limit: int = 100,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Get all funding sources.
    
    All authenticated users can view funding sources.
    """
    try:
        repository = FundingSourceRepository(db)
        funding_sources = await repository.get_all(skip=skip, limit=limit)
        return funding_sources
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to retrieve funding sources: {str(e)}"
        )


@router.get("/{funding_source_id}", response_model=FundingSourceResponse)
async def get_funding_source(
    funding_source_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Get funding source by ID.
    
    All authenticated users can view funding sources.
    """
    try:
        repository = FundingSourceRepository(db)
        funding_source = await repository.get_by_id(funding_source_id)
        
        if funding_source is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Funding source not found"
            )
        
        return funding_source
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to retrieve funding source: {str(e)}"
        )


@router.put("/{funding_source_id}", response_model=FundingSourceResponse)
async def update_funding_source(
    funding_source_id: UUID,
    funding_source_data: FundingSourceCreate,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(verify_funding_source_write_permission)
):
    """Update funding source.
    
    Only agency admins and ministry officials can update funding sources.
    """
    try:
        repository = FundingSourceRepository(db)
        update_data = funding_source_data.model_dump(exclude_unset=True)
        funding_source = await repository.update(funding_source_id, update_data)
        
        if funding_source is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Funding source not found"
            )
        
        return funding_source
    except HTTPException:
        raise
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid input: {str(e)}"
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to update funding source: {str(e)}"
        )


@router.delete("/{funding_source_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_funding_source(
    funding_source_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(verify_funding_source_write_permission)
):
    """Delete funding source.
    
    Only agency admins and ministry officials can delete funding sources.
    """
    try:
        repository = FundingSourceRepository(db)
        await repository.delete(funding_source_id)
        return None
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to delete funding source: {str(e)}"
        )

