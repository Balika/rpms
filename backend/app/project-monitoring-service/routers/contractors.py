"""Contractor management routes."""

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
from repositories.contractor_repository import ContractorRepository
from schemas.project_schemas import ContractorCreate, ContractorResponse
from auth import (
    verify_contractor_read_access,
    verify_contractor_write_access,
    verify_contractor_creation_permission
)

router = APIRouter()


@router.post("", response_model=ContractorResponse, status_code=status.HTTP_201_CREATED)
async def create_contractor(
    contractor_data: ContractorCreate,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(verify_contractor_creation_permission)
):
    """Create a new contractor.
    
    Only agency admins can create contractors.
    """
    try:
        repository = ContractorRepository(db)
        contractor_dict = contractor_data.model_dump()
        # Ensure user_id matches the current user
        contractor_dict["user_id"] = UUID(current_user["userId"])
        contractor = await repository.create(contractor_dict)
        return contractor
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid input: {str(e)}"
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to create contractor: {str(e)}"
        )


@router.get("", response_model=List[ContractorResponse])
async def get_contractors(
    skip: int = 0,
    limit: int = 100,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Get all contractors.
    
    All authenticated users can view contractors (shared across agencies).
    """
    try:
        repository = ContractorRepository(db)
        contractors = await repository.get_all(skip=skip, limit=limit)
        return contractors
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to retrieve contractors: {str(e)}"
        )


@router.get("/{contractor_id}", response_model=ContractorResponse)
async def get_contractor(
    contractor_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(verify_contractor_read_access)
):
    """Get contractor by ID.
    
    All authenticated users can view contractors (shared across agencies).
    """
    try:
        repository = ContractorRepository(db)
        contractor = await repository.get_by_id(contractor_id)
        
        if contractor is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Contractor not found"
            )
        
        return contractor
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to retrieve contractor: {str(e)}"
        )


@router.put("/{contractor_id}", response_model=ContractorResponse)
async def update_contractor(
    contractor_id: UUID,
    contractor_data: ContractorCreate,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(verify_contractor_write_access)
):
    """Update contractor.
    
    Only the agency that created the contractor can modify it.
    Ministry officials can modify any contractor.
    """
    try:
        repository = ContractorRepository(db)
        update_data = contractor_data.model_dump(exclude_unset=True)
        # Don't allow changing user_id
        update_data.pop("user_id", None)
        contractor = await repository.update(contractor_id, update_data)
        
        if contractor is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Contractor not found"
            )
        
        return contractor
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
            detail=f"Failed to update contractor: {str(e)}"
        )


@router.delete("/{contractor_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_contractor(
    contractor_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(verify_contractor_write_access)
):
    """Delete contractor.
    
    Only the agency that created the contractor can delete it.
    Ministry officials can delete any contractor.
    """
    try:
        repository = ContractorRepository(db)
        await repository.delete(contractor_id)
        return None
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to delete contractor: {str(e)}"
        )

