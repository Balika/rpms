"""Project management routes."""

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
from repositories.project_repository import ProjectRepository
from schemas.project_schemas import ProjectCreate, ProjectUpdate, ProjectResponse
from auth import (
    verify_project_access,
    verify_project_creation_permission,
    is_ministry_user
)

router = APIRouter()


@router.post("", response_model=ProjectResponse, status_code=status.HTTP_201_CREATED)
async def create_project(
    project_data: ProjectCreate,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(verify_project_creation_permission)
):
    """Create a new project.
    
    Only agency admins and field staff can create projects.
    Projects are automatically assigned to the user's agency.
    """
    try:
        user_agency_id = current_user.get("agencyId")
        if not user_agency_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="User agency information is missing"
            )
        
        repository = ProjectRepository(db)
        project_dict = project_data.model_dump()
        project_dict["created_by"] = UUID(current_user["userId"])
        # Ensure agency_id matches user's agency
        project_dict["agency_id"] = UUID(user_agency_id)
        
        funding_source_ids = project_dict.pop("funding_source_ids", None)
        project = await repository.create(project_dict, funding_source_ids)
        return project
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
            detail=f"Failed to create project: {str(e)}"
        )


@router.get("", response_model=List[ProjectResponse])
async def get_projects(
    skip: int = 0,
    limit: int = 100,
    agency_id: UUID = None,
    region_id: UUID = None,
    status: str = None,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Get all projects with optional filters.
    
    Users can only see projects from their agency.
    Ministry officials can see all projects.
    """
    try:
        user_role = current_user.get("role")
        user_agency_id = current_user.get("agencyId")
        
        # If not ministry user, filter by agency
        if not is_ministry_user(user_role):
            if not user_agency_id:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="User agency information is missing"
                )
            # Override agency_id filter to user's agency
            agency_id = UUID(user_agency_id)
        
        repository = ProjectRepository(db)
        projects = await repository.get_all(
            skip=skip,
            limit=limit,
            agency_id=agency_id,
            region_id=region_id,
            status=status
        )
        return projects
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to retrieve projects: {str(e)}"
        )


@router.get("/{project_id}", response_model=ProjectResponse)
async def get_project(
    project_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(verify_project_access)
):
    """Get project by ID.
    
    Users can only access projects from their agency.
    Ministry officials can access all projects.
    """
    try:
        repository = ProjectRepository(db)
        project = await repository.get_by_id(project_id)
        
        if project is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Project not found"
            )
        
        return project
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to retrieve project: {str(e)}"
        )


@router.put("/{project_id}", response_model=ProjectResponse)
async def update_project(
    project_id: UUID,
    project_data: ProjectUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(verify_project_access)
):
    """Update project.
    
    Users can only update projects from their agency.
    Ministry officials can update any project.
    """
    try:
        repository = ProjectRepository(db)
        update_data = project_data.model_dump(exclude_unset=True)
        # Don't allow changing agency_id
        update_data.pop("agency_id", None)
        funding_source_ids = update_data.pop("funding_source_ids", None)
        project = await repository.update(project_id, update_data, funding_source_ids)
        
        if project is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Project not found"
            )
        
        return project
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
            detail=f"Failed to update project: {str(e)}"
        )


@router.delete("/{project_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_project(
    project_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(verify_project_access)
):
    """Delete project.
    
    Users can only delete projects from their agency.
    Ministry officials can delete any project.
    """
    try:
        repository = ProjectRepository(db)
        await repository.delete(project_id)
        return None
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to delete project: {str(e)}"
        )

