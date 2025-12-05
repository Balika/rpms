"""Related project management routes."""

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
from repositories.related_project_repository import RelatedProjectRepository
from schemas.project_schemas import RelatedProjectCreate, RelatedProjectResponse
from auth import (
    verify_related_project_access,
    verify_related_project_creation_permission,
    is_ministry_user
)

router = APIRouter()


@router.post("", response_model=RelatedProjectResponse, status_code=status.HTTP_201_CREATED)
async def create_related_project(
    related_project_data: RelatedProjectCreate,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Create a new related project relationship.
    
    Only agency admins and field staff can create related projects.
    User must have access to the main project.
    """
    try:
        # Verify user has permission to create related project
        await verify_related_project_creation_permission(
            related_project_data.main_project_id,
            related_project_data.related_project_id,
            current_user,
            db
        )
        
        repository = RelatedProjectRepository(db)
        related_project_dict = related_project_data.model_dump()
        if not related_project_dict.get("user_id"):
            related_project_dict["user_id"] = UUID(current_user["userId"])
        else:
            related_project_dict["user_id"] = UUID(related_project_dict["user_id"])
        
        related_project = await repository.create(related_project_dict)
        return related_project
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
            detail=f"Failed to create related project: {str(e)}"
        )


@router.get("", response_model=List[RelatedProjectResponse])
async def get_related_projects(
    skip: int = 0,
    limit: int = 100,
    project_id: UUID = None,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Get all related projects with optional filters.
    
    Users can only see related projects involving their agency's projects.
    Ministry officials can see all related projects.
    """
    try:
        repository = RelatedProjectRepository(db)
        related_projects = await repository.get_all(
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
                for rp in related_projects:
                    # Check if either project belongs to user's agency
                    main_result = await db.execute(
                        select(Project).where(Project.id == rp.main_project_id)
                    )
                    main_project = main_result.scalar_one_or_none()
                    related_result = await db.execute(
                        select(Project).where(Project.id == rp.related_project_id)
                    )
                    related_proj = related_result.scalar_one_or_none()
                    
                    if (main_project and str(main_project.agency_id) == user_agency_id) or \
                       (related_proj and str(related_proj.agency_id) == user_agency_id):
                        filtered.append(rp)
                return filtered
        
        return related_projects
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to retrieve related projects: {str(e)}"
        )


@router.get("/{related_project_id}", response_model=RelatedProjectResponse)
async def get_related_project(
    related_project_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(verify_related_project_access)
):
    """Get related project by ID.
    
    Users can only access related projects involving their agency's projects.
    Ministry officials can access all related projects.
    """
    try:
        repository = RelatedProjectRepository(db)
        related_project = await repository.get_by_id(related_project_id)
        
        if related_project is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Related project relationship not found"
            )
        
        return related_project
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to retrieve related project: {str(e)}"
        )


@router.put("/{related_project_id}", response_model=RelatedProjectResponse)
async def update_related_project(
    related_project_id: UUID,
    related_project_data: RelatedProjectCreate,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(verify_related_project_access)
):
    """Update related project relationship.
    
    Users can only update related projects involving their agency's projects.
    Ministry officials can update any related project.
    """
    try:
        repository = RelatedProjectRepository(db)
        update_data = related_project_data.model_dump(exclude_unset=True)
        if "user_id" in update_data and update_data["user_id"]:
            update_data["user_id"] = UUID(update_data["user_id"])
        related_project = await repository.update(related_project_id, update_data)
        
        if related_project is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Related project relationship not found"
            )
        
        return related_project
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
            detail=f"Failed to update related project: {str(e)}"
        )


@router.delete("/{related_project_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_related_project(
    related_project_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(verify_related_project_access)
):
    """Delete related project relationship.
    
    Users can only delete related projects involving their agency's projects.
    Ministry officials can delete any related project.
    """
    try:
        repository = RelatedProjectRepository(db)
        await repository.delete(related_project_id)
        return None
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to delete related project: {str(e)}"
        )

