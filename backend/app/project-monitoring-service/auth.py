"""Authentication utilities for Project Monitoring Service."""

from fastapi import Depends, HTTPException, status
from shared.auth.dependencies import get_current_user
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import Optional
from uuid import UUID
import sys
import os

# Add parent directories to path for shared modules
backend_root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, backend_root)

from shared.database.connection import get_db
from models import Project, Contractor, VariationOrder, RelatedProject


def is_ministry_user(role: str) -> bool:
    """Check if user is a ministry official."""
    return role in ["ministry_official", "super_admin"]


def is_agency_admin(role: str) -> bool:
    """Check if user is an agency admin."""
    return role in ["agency_admin", "super_admin"]


async def verify_project_access(
    project_id: UUID,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
) -> dict:
    """Verify user has access to the project.
    
    Rules:
    - Ministry officials can access all projects
    - Agency users can only access projects from their agency
    """
    user_role = current_user.get("role")
    user_agency_id = current_user.get("agencyId")
    
    if not user_agency_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User agency information is missing"
        )
    
    # Ministry officials have access to all projects
    if is_ministry_user(user_role):
        return current_user
    
    # Get project to check agency
    result = await db.execute(
        select(Project).where(Project.id == project_id)
    )
    project = result.scalar_one_or_none()
    
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    
    # Check if user's agency matches project's agency
    if str(project.agency_id) != user_agency_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied: You can only access projects from your agency"
        )
    
    return current_user


async def verify_project_creation_permission(
    current_user: dict = Depends(get_current_user)
) -> dict:
    """Verify user can create projects.
    
    Rules:
    - Only agency admins and field staff can create projects
    """
    allowed_roles = ["field_staff", "agency_admin", "ministry_official", "super_admin"]
    if current_user.get("role") not in allowed_roles:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Insufficient permissions to create projects"
        )
    
    if not current_user.get("agencyId"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User agency information is missing"
        )
    
    return current_user


async def verify_contractor_read_access(
    contractor_id: UUID,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
) -> dict:
    """Verify user can read contractor.
    
    Rules:
    - All authenticated users can read contractors (shared across agencies)
    """
    result = await db.execute(
        select(Contractor).where(Contractor.id == contractor_id)
    )
    contractor = result.scalar_one_or_none()
    
    if not contractor:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Contractor not found"
        )
    
    return current_user


async def verify_contractor_write_access(
    contractor_id: UUID,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
) -> dict:
    """Verify user can modify contractor.
    
    Rules:
    - Only the agency that created the contractor can modify it
    - Ministry officials can modify any contractor
    """
    user_role = current_user.get("role")
    user_agency_id = current_user.get("agencyId")
    
    if not user_agency_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User agency information is missing"
        )
    
    # Ministry officials can modify any contractor
    if is_ministry_user(user_role):
        return current_user
    
    # Get contractor to check creator's agency
    result = await db.execute(
        select(Contractor).where(Contractor.id == contractor_id)
    )
    contractor = result.scalar_one_or_none()
    
    if not contractor:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Contractor not found"
        )
    
    # Get the user who created the contractor to check their agency
    # Query users table directly using text SQL since User model is in user-service
    from sqlalchemy import text
    user_result = await db.execute(
        text("SELECT agency_id FROM users WHERE id = :user_id"),
        {"user_id": str(contractor.user_id)}
    )
    user_row = user_result.fetchone()
    
    if not user_row or str(user_row[0]) != user_agency_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied: You can only modify contractors created by your agency"
        )
    
    return current_user


async def verify_contractor_creation_permission(
    current_user: dict = Depends(get_current_user)
) -> dict:
    """Verify user can create contractors.
    
    Rules:
    - Only agency admins can create contractors
    """
    if not is_agency_admin(current_user.get("role")):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Insufficient permissions to create contractors"
        )
    
    if not current_user.get("agencyId"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User agency information is missing"
        )
    
    return current_user


async def verify_funding_source_access(
    funding_source_id: UUID,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
) -> dict:
    """Verify user can access funding source.
    
    Rules:
    - All authenticated users can read funding sources
    - Only agency admins and ministry officials can modify
    """
    # For read access, all authenticated users are allowed
    # For write access, check permissions
    return current_user


async def verify_funding_source_write_permission(
    current_user: dict = Depends(get_current_user)
) -> dict:
    """Verify user can create/update funding sources.
    
    Rules:
    - Only agency admins and ministry officials can create/update funding sources
    """
    if not is_agency_admin(current_user.get("role")):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Insufficient permissions to create or update funding sources"
        )
    
    return current_user


async def verify_variation_order_access(
    vo_id: UUID,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
) -> dict:
    """Verify user has access to variation order.
    
    Rules:
    - Ministry officials can access all variation orders
    - Agency users can only access variation orders from projects in their agency
    """
    user_role = current_user.get("role")
    user_agency_id = current_user.get("agencyId")
    
    if not user_agency_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User agency information is missing"
        )
    
    # Ministry officials have access to all variation orders
    if is_ministry_user(user_role):
        return current_user
    
    # Get variation order
    result = await db.execute(
        select(VariationOrder).where(VariationOrder.id == vo_id)
    )
    vo = result.scalar_one_or_none()
    
    if not vo:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Variation order not found"
        )
    
    # Get the project to check agency
    project_result = await db.execute(
        select(Project).where(Project.id == vo.project_id)
    )
    project = project_result.scalar_one_or_none()
    
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    
    # Check if user's agency matches project's agency
    if str(project.agency_id) != user_agency_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied: You can only access variation orders from your agency's projects"
        )
    
    return current_user


async def verify_variation_order_creation_permission(
    project_id: UUID,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
) -> dict:
    """Verify user can create variation orders for a project.
    
    Rules:
    - User must have access to the project (agency match or ministry official)
    - Only agency admins and field staff can create variation orders
    """
    user_role = current_user.get("role")
    user_agency_id = current_user.get("agencyId")
    
    if not user_agency_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User agency information is missing"
        )
    
    allowed_roles = ["field_staff", "agency_admin", "ministry_official", "super_admin"]
    if user_role not in allowed_roles:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Insufficient permissions to create variation orders"
        )
    
    # Ministry officials can create for any project
    if is_ministry_user(user_role):
        return current_user
    
    # Verify project access
    result = await db.execute(
        select(Project).where(Project.id == project_id)
    )
    project = result.scalar_one_or_none()
    
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    
    if str(project.agency_id) != user_agency_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied: You can only create variation orders for your agency's projects"
        )
    
    return current_user


async def verify_related_project_access(
    related_project_id: UUID,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
) -> dict:
    """Verify user has access to related project relationship.
    
    Rules:
    - Ministry officials can access all related projects
    - Agency users can only access related projects where at least one project belongs to their agency
    """
    user_role = current_user.get("role")
    user_agency_id = current_user.get("agencyId")
    
    if not user_agency_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User agency information is missing"
        )
    
    # Ministry officials have access to all related projects
    if is_ministry_user(user_role):
        return current_user
    
    # Get related project relationship
    result = await db.execute(
        select(RelatedProject).where(RelatedProject.id == related_project_id)
    )
    related_project = result.scalar_one_or_none()
    
    if not related_project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Related project relationship not found"
        )
    
    # Get both projects to check agency
    main_project_result = await db.execute(
        select(Project).where(Project.id == related_project.main_project_id)
    )
    main_project = main_project_result.scalar_one_or_none()
    
    related_project_result = await db.execute(
        select(Project).where(Project.id == related_project.related_project_id)
    )
    related_proj = related_project_result.scalar_one_or_none()
    
    if not main_project or not related_proj:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    
    # Check if user's agency matches either project's agency
    if str(main_project.agency_id) != user_agency_id and str(related_proj.agency_id) != user_agency_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied: You can only access related projects involving your agency's projects"
        )
    
    return current_user


async def verify_related_project_creation_permission(
    main_project_id: UUID,
    related_project_id: UUID,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
) -> dict:
    """Verify user can create related project relationship.
    
    Rules:
    - User must have access to the main project (agency match or ministry official)
    - Only agency admins and field staff can create related projects
    """
    user_role = current_user.get("role")
    user_agency_id = current_user.get("agencyId")
    
    if not user_agency_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User agency information is missing"
        )
    
    allowed_roles = ["field_staff", "agency_admin", "ministry_official", "super_admin"]
    if user_role not in allowed_roles:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Insufficient permissions to create related projects"
        )
    
    # Ministry officials can create for any project
    if is_ministry_user(user_role):
        return current_user
    
    # Verify main project access
    result = await db.execute(
        select(Project).where(Project.id == main_project_id)
    )
    project = result.scalar_one_or_none()
    
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Main project not found"
        )
    
    if str(project.agency_id) != user_agency_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied: You can only create related projects for your agency's projects"
        )
    
    return current_user

