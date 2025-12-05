"""Variation order management routes."""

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
from repositories.variation_order_repository import VariationOrderRepository
from schemas.project_schemas import VariationOrderCreate, VariationOrderResponse
from auth import (
    verify_variation_order_access,
    verify_variation_order_creation_permission,
    is_ministry_user
)

router = APIRouter()


@router.post("", response_model=VariationOrderResponse, status_code=status.HTTP_201_CREATED)
async def create_variation_order(
    vo_data: VariationOrderCreate,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Create a new variation order.
    
    Only agency admins and field staff can create variation orders.
    User must have access to the project.
    """
    try:
        # Verify user has permission to create variation order for this project
        await verify_variation_order_creation_permission(
            vo_data.project_id,
            current_user,
            db
        )
        
        repository = VariationOrderRepository(db)
        vo_dict = vo_data.model_dump()
        # Ensure user_id matches the current user
        vo_dict["user_id"] = UUID(current_user["userId"])
        details_items = vo_dict.pop("details_items", None)
        vo = await repository.create(vo_dict, details_items)
        return vo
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
            detail=f"Failed to create variation order: {str(e)}"
        )


@router.get("", response_model=List[VariationOrderResponse])
async def get_variation_orders(
    skip: int = 0,
    limit: int = 100,
    project_id: UUID = None,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Get all variation orders with optional filters.
    
    Users can only see variation orders from their agency's projects.
    Ministry officials can see all variation orders.
    """
    try:
        repository = VariationOrderRepository(db)
        variation_orders = await repository.get_all(
            skip=skip,
            limit=limit,
            project_id=project_id
        )
        
        # Filter by agency access if not ministry user
        if not is_ministry_user(current_user.get("role")):
            user_agency_id = current_user.get("agencyId")
            if user_agency_id:
                from models import Project
                from sqlalchemy import select
                filtered = []
                for vo in variation_orders:
                    # Check if project belongs to user's agency
                    result = await db.execute(
                        select(Project).where(Project.id == vo.project_id)
                    )
                    project = result.scalar_one_or_none()
                    
                    if project and str(project.agency_id) == user_agency_id:
                        filtered.append(vo)
                return filtered
        
        return variation_orders
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to retrieve variation orders: {str(e)}"
        )


@router.get("/{vo_id}", response_model=VariationOrderResponse)
async def get_variation_order(
    vo_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(verify_variation_order_access)
):
    """Get variation order by ID.
    
    Users can only access variation orders from their agency's projects.
    Ministry officials can access all variation orders.
    """
    try:
        repository = VariationOrderRepository(db)
        vo = await repository.get_by_id(vo_id)
        
        if vo is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Variation order not found"
            )
        
        return vo
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to retrieve variation order: {str(e)}"
        )


@router.put("/{vo_id}", response_model=VariationOrderResponse)
async def update_variation_order(
    vo_id: UUID,
    vo_data: VariationOrderCreate,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(verify_variation_order_access)
):
    """Update variation order.
    
    Users can only update variation orders from their agency's projects.
    Ministry officials can update any variation order.
    """
    try:
        repository = VariationOrderRepository(db)
        update_data = vo_data.model_dump(exclude_unset=True)
        # Don't allow changing project_id or user_id
        update_data.pop("project_id", None)
        update_data.pop("user_id", None)
        details_items = update_data.pop("details_items", None)
        
        # If details_items are provided, we need to handle them separately
        # For now, we'll update the basic fields
        vo = await repository.update(vo_id, update_data)
        
        if vo is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Variation order not found"
            )
        
        # TODO: Handle details_items update if needed
        # This would require additional repository methods
        
        return vo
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
            detail=f"Failed to update variation order: {str(e)}"
        )


@router.delete("/{vo_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_variation_order(
    vo_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(verify_variation_order_access)
):
    """Delete variation order.
    
    Users can only delete variation orders from their agency's projects.
    Ministry officials can delete any variation order.
    """
    try:
        repository = VariationOrderRepository(db)
        await repository.delete(vo_id)
        return None
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to delete variation order: {str(e)}"
        )

