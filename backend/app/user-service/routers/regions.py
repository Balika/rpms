"""Region management routes."""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List
from uuid import UUID

from shared.database.connection import get_db
from shared.auth.dependencies import get_current_user
from repositories.region_repository import RegionRepository
from schemas.admin_schemas import (
    RegionResponse,
    RegionCreate,
    RegionUpdate
)
from auth import verify_super_admin_access


router = APIRouter()


@router.post("", response_model=RegionResponse, status_code=status.HTTP_201_CREATED)
async def create_region(
    region_data: RegionCreate,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(verify_super_admin_access)
):
    """Create a new region. Only super admins can create regions."""
    try:
        repository = RegionRepository(db)
        
        # Check if region with code already exists
        existing = await repository.get_by_code(region_data.code)
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Region with code '{region_data.code}' already exists"
            )
        
        region_dict = region_data.model_dump()
        region = await repository.create(region_dict)
        return region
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
            detail=f"Failed to create region: {str(e)}"
        )


@router.get("", response_model=List[RegionResponse])
async def get_regions(
    skip: int = 0,
    limit: int = 100,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Get all regions."""
    try:
        repository = RegionRepository(db)
        regions = await repository.get_all(skip=skip, limit=limit)
        return regions
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to retrieve regions: {str(e)}"
        )


@router.get("/{region_id}", response_model=RegionResponse)
async def get_region(
    region_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Get region by ID."""
    try:
        repository = RegionRepository(db)
        region = await repository.get_by_id(region_id)
        if not region:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Region not found"
            )
        return region
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to retrieve region: {str(e)}"
        )


@router.put("/{region_id}", response_model=RegionResponse)
async def update_region(
    region_id: UUID,
    region_data: RegionUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(verify_super_admin_access)
):
    """Update region. Only super admins can update regions."""
    try:
        repository = RegionRepository(db)
        
        # Check if region exists
        region = await repository.get_by_id(region_id)
        if not region:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Region not found"
            )
        
        # Check if code is being changed and if new code already exists
        update_dict = region_data.model_dump(exclude_unset=True)
        if 'code' in update_dict and update_dict['code'] != region.code:
            existing = await repository.get_by_code(update_dict['code'])
            if existing:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Region with code '{update_dict['code']}' already exists"
                )
        
        updated_region = await repository.update(region_id, update_dict)
        return updated_region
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
            detail=f"Failed to update region: {str(e)}"
        )


@router.delete("/{region_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_region(
    region_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(verify_super_admin_access)
):
    """Delete region. Only super admins can delete regions."""
    try:
        repository = RegionRepository(db)
        
        # Check if region exists
        region = await repository.get_by_id(region_id)
        if not region:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Region not found"
            )
        
        await repository.delete(region_id)
        return None
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to delete region: {str(e)}"
        )

