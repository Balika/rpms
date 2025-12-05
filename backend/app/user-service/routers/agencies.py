"""Agency management routes."""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List, Optional
from uuid import UUID

from shared.database.connection import get_db
from shared.auth.dependencies import get_current_user
from repositories.agency_repository import AgencyRepository
from schemas.admin_schemas import (
    AgencyResponse,
    AgencyCreate,
    AgencyUpdate
)
from auth import verify_super_admin_access


router = APIRouter()


@router.post("", response_model=AgencyResponse, status_code=status.HTTP_201_CREATED)
async def create_agency(
    agency_data: AgencyCreate,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(verify_super_admin_access)
):
    """Create a new agency. Only super admins can create agencies."""
    try:
        repository = AgencyRepository(db)
        
        # Check if agency with code already exists
        existing = await repository.get_by_code(agency_data.code)
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Agency with code '{agency_data.code}' already exists"
            )
        
        agency_dict = agency_data.model_dump()
        agency = await repository.create(agency_dict)
        return agency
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
            detail=f"Failed to create agency: {str(e)}"
        )


@router.get("", response_model=List[AgencyResponse])
async def get_agencies(
    skip: int = 0,
    limit: int = 100,
    is_active: Optional[bool] = None,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Get all agencies with optional filters."""
    try:
        repository = AgencyRepository(db)
        agencies = await repository.get_all(
            skip=skip,
            limit=limit,
            is_active=is_active
        )
        return agencies
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to retrieve agencies: {str(e)}"
        )


@router.get("/{agency_id}", response_model=AgencyResponse)
async def get_agency(
    agency_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Get agency by ID."""
    try:
        repository = AgencyRepository(db)
        agency = await repository.get_by_id(agency_id)
        if not agency:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Agency not found"
            )
        return agency
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to retrieve agency: {str(e)}"
        )


@router.put("/{agency_id}", response_model=AgencyResponse)
async def update_agency(
    agency_id: UUID,
    agency_data: AgencyUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(verify_super_admin_access)
):
    """Update agency. Only super admins can update agencies."""
    try:
        repository = AgencyRepository(db)
        
        # Check if agency exists
        agency = await repository.get_by_id(agency_id)
        if not agency:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Agency not found"
            )
        
        # Check if code is being changed and if new code already exists
        update_dict = agency_data.model_dump(exclude_unset=True)
        if 'code' in update_dict and update_dict['code'] != agency.code:
            existing = await repository.get_by_code(update_dict['code'])
            if existing:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Agency with code '{update_dict['code']}' already exists"
                )
        
        updated_agency = await repository.update(agency_id, update_dict)
        return updated_agency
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
            detail=f"Failed to update agency: {str(e)}"
        )


@router.delete("/{agency_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_agency(
    agency_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(verify_super_admin_access)
):
    """Delete agency. Only super admins can delete agencies."""
    try:
        repository = AgencyRepository(db)
        
        # Check if agency exists
        agency = await repository.get_by_id(agency_id)
        if not agency:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Agency not found"
            )
        
        await repository.delete(agency_id)
        return None
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to delete agency: {str(e)}"
        )

