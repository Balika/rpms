"""Authentication utilities for User Service."""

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
from models import User


def is_super_admin(role: str) -> bool:
    """Check if user is a super admin."""
    return role == "super_admin"


def is_ministry_user(role: str) -> bool:
    """Check if user is a ministry official."""
    return role in ["ministry_official", "super_admin"]


def is_agency_admin(role: str) -> bool:
    """Check if user is an agency admin."""
    return role in ["agency_admin", "ministry_official", "super_admin"]


async def verify_admin_access(
    current_user: dict = Depends(get_current_user)
) -> dict:
    """Verify user has admin access."""
    allowed_roles = ["agency_admin", "ministry_official", "super_admin"]
    if current_user.get("role") not in allowed_roles:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Insufficient permissions"
        )
    return current_user


async def verify_super_admin_access(
    current_user: dict = Depends(get_current_user)
) -> dict:
    """Verify user is a super admin."""
    if not is_super_admin(current_user.get("role")):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Super admin access required"
        )
    return current_user


async def verify_user_creation_permission(
    target_agency_id: UUID,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
) -> dict:
    """Verify user can create users for the specified agency.
    
    Rules:
    - Super admins can create users for any agency
    - Agency admins can only create users for their own agency
    """
    user_role = current_user.get("role")
    user_agency_id = current_user.get("agencyId")
    
    if not user_agency_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User agency information is missing"
        )
    
    # Super admins can create users for any agency
    if is_super_admin(user_role):
        return current_user
    
    # Agency admins can only create users for their own agency
    if is_agency_admin(user_role):
        if str(target_agency_id) != user_agency_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You can only create users for your own agency"
            )
        return current_user
    
    raise HTTPException(
        status_code=status.HTTP_403_FORBIDDEN,
        detail="Insufficient permissions to create users"
    )


async def verify_user_management_permission(
    target_user_id: UUID,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
) -> dict:
    """Verify user can manage the target user.
    
    Rules:
    - Super admins can manage any user
    - Agency admins can only manage users from their own agency
    """
    user_role = current_user.get("role")
    user_agency_id = current_user.get("agencyId")
    
    if not user_agency_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User agency information is missing"
        )
    
    # Super admins can manage any user
    if is_super_admin(user_role):
        return current_user
    
    # Get target user to check agency
    result = await db.execute(
        select(User).where(User.id == target_user_id)
    )
    target_user = result.scalar_one_or_none()
    
    if not target_user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    # Agency admins can only manage users from their own agency
    if is_agency_admin(user_role):
        if str(target_user.agency_id) != user_agency_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You can only manage users from your own agency"
            )
        return current_user
    
    raise HTTPException(
        status_code=status.HTTP_403_FORBIDDEN,
        detail="Insufficient permissions to manage users"
    )

