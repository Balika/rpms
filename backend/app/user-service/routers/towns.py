"""Town management routes."""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List, Optional
from uuid import UUID

from shared.database.connection import get_db
from shared.auth.dependencies import get_current_user
from repositories.town_repository import TownRepository
from repositories.region_repository import RegionRepository
from schemas.admin_schemas import (
    TownResponse,
    TownCreate,
    TownUpdate
)
from auth import verify_super_admin_access


router = APIRouter()


@router.post("", response_model=TownResponse, status_code=status.HTTP_201_CREATED)
async def create_town(
    town_data: TownCreate,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(verify_super_admin_access)
):
    """Create a new town. Only super admins can create towns."""
    try:
        town_repo = TownRepository(db)
        region_repo = RegionRepository(db)
        
        # Verify region exists
        region = await region_repo.get_by_id(town_data.region_id)
        if not region:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Region not found"
            )
        
        # Check if town with code already exists
        existing = await town_repo.get_by_code(town_data.code)
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Town with code '{town_data.code}' already exists"
            )
        
        town_dict = town_data.model_dump()
        town = await town_repo.create(town_dict)
        return town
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
            detail=f"Failed to create town: {str(e)}"
        )


@router.get("", response_model=List[TownResponse])
async def get_towns(
    skip: int = 0,
    limit: int = 100,
    region_id: Optional[UUID] = None,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Get all towns with optional filters."""
    try:
        repository = TownRepository(db)
        towns = await repository.get_all(
            skip=skip,
            limit=limit,
            region_id=region_id
        )
        return towns
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to retrieve towns: {str(e)}"
        )


@router.get("/{town_id}", response_model=TownResponse)
async def get_town(
    town_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Get town by ID."""
    try:
        repository = TownRepository(db)
        town = await repository.get_by_id(town_id)
        if not town:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Town not found"
            )
        return town
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to retrieve town: {str(e)}"
        )


@router.put("/{town_id}", response_model=TownResponse)
async def update_town(
    town_id: UUID,
    town_data: TownUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(verify_super_admin_access)
):
    """Update town. Only super admins can update towns."""
    try:
        town_repo = TownRepository(db)
        region_repo = RegionRepository(db)
        
        # Check if town exists
        town = await town_repo.get_by_id(town_id)
        if not town:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Town not found"
            )
        
        update_dict = town_data.model_dump(exclude_unset=True)
        
        # Verify region exists if being updated
        if 'region_id' in update_dict:
            region = await region_repo.get_by_id(update_dict['region_id'])
            if not region:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Region not found"
                )
        
        # Check if code is being changed and if new code already exists
        if 'code' in update_dict and update_dict['code'] != town.code:
            existing = await town_repo.get_by_code(update_dict['code'])
            if existing:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Town with code '{update_dict['code']}' already exists"
                )
        
        updated_town = await town_repo.update(town_id, update_dict)
        return updated_town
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
            detail=f"Failed to update town: {str(e)}"
        )


@router.delete("/{town_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_town(
    town_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(verify_super_admin_access)
):
    """Delete town. Only super admins can delete towns."""
    try:
        repository = TownRepository(db)
        
        # Check if town exists
        town = await repository.get_by_id(town_id)
        if not town:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Town not found"
            )
        
        await repository.delete(town_id)
        return None
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to delete town: {str(e)}"
        )

