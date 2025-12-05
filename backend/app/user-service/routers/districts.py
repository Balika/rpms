"""District management routes."""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List, Optional
from uuid import UUID

from shared.database.connection import get_db
from shared.auth.dependencies import get_current_user
from repositories.district_repository import DistrictRepository
from repositories.region_repository import RegionRepository
from schemas.admin_schemas import (
    DistrictResponse,
    DistrictCreate,
    DistrictUpdate
)
from auth import verify_super_admin_access


router = APIRouter()


@router.post("", response_model=DistrictResponse, status_code=status.HTTP_201_CREATED)
async def create_district(
    district_data: DistrictCreate,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(verify_super_admin_access)
):
    """Create a new district. Only super admins can create districts."""
    try:
        district_repo = DistrictRepository(db)
        region_repo = RegionRepository(db)
        
        # Verify region exists
        region = await region_repo.get_by_id(district_data.region_id)
        if not region:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Region not found"
            )
        
        # Check if district with code already exists
        existing = await district_repo.get_by_code(district_data.code)
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"District with code '{district_data.code}' already exists"
            )
        
        district_dict = district_data.model_dump()
        district = await district_repo.create(district_dict)
        return district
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
            detail=f"Failed to create district: {str(e)}"
        )


@router.get("", response_model=List[DistrictResponse])
async def get_districts(
    skip: int = 0,
    limit: int = 100,
    region_id: Optional[UUID] = None,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Get all districts with optional filters."""
    try:
        repository = DistrictRepository(db)
        districts = await repository.get_all(
            skip=skip,
            limit=limit,
            region_id=region_id
        )
        return districts
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to retrieve districts: {str(e)}"
        )


@router.get("/{district_id}", response_model=DistrictResponse)
async def get_district(
    district_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Get district by ID."""
    try:
        repository = DistrictRepository(db)
        district = await repository.get_by_id(district_id)
        if not district:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="District not found"
            )
        return district
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to retrieve district: {str(e)}"
        )


@router.put("/{district_id}", response_model=DistrictResponse)
async def update_district(
    district_id: UUID,
    district_data: DistrictUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(verify_super_admin_access)
):
    """Update district. Only super admins can update districts."""
    try:
        district_repo = DistrictRepository(db)
        region_repo = RegionRepository(db)
        
        # Check if district exists
        district = await district_repo.get_by_id(district_id)
        if not district:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="District not found"
            )
        
        update_dict = district_data.model_dump(exclude_unset=True)
        
        # Verify region exists if being updated
        if 'region_id' in update_dict:
            region = await region_repo.get_by_id(update_dict['region_id'])
            if not region:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Region not found"
                )
        
        # Check if code is being changed and if new code already exists
        if 'code' in update_dict and update_dict['code'] != district.code:
            existing = await district_repo.get_by_code(update_dict['code'])
            if existing:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"District with code '{update_dict['code']}' already exists"
                )
        
        updated_district = await district_repo.update(district_id, update_dict)
        return updated_district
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
            detail=f"Failed to update district: {str(e)}"
        )


@router.delete("/{district_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_district(
    district_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(verify_super_admin_access)
):
    """Delete district. Only super admins can delete districts."""
    try:
        repository = DistrictRepository(db)
        
        # Check if district exists
        district = await repository.get_by_id(district_id)
        if not district:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="District not found"
            )
        
        await repository.delete(district_id)
        return None
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to delete district: {str(e)}"
        )

