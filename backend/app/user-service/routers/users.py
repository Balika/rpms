"""User management routes."""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List, Optional
from uuid import UUID

from shared.database.connection import get_db
from shared.auth.dependencies import get_current_user
from repositories.user_repository import UserRepository
from schemas.user_schemas import (
    UserResponse,
    UserUpdate,
    UserCreate,
    PasswordResetRequest,
    UserRoleUpdate,
    UserSuspendRequest
)
from auth import (
    verify_admin_access,
    verify_super_admin_access,
    verify_user_creation_permission,
    verify_user_management_permission,
    is_agency_admin,
    is_super_admin
)
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def get_password_hash(password: str) -> str:
    """Hash password."""
    return pwd_context.hash(password)

router = APIRouter()


@router.post("", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def create_user(
    user_data: UserCreate,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(verify_admin_access)
):
    """Create a new user.
    
    Rules:
    - Super admins can create users for any agency
    - Agency admins can only create users for their own agency
    - Only admins can create users
    """
    try:
        # Verify user has permission to create users for this agency
        await verify_user_creation_permission(
            user_data.agency_id,
            current_user,
            db
        )
        
        repository = UserRepository(db)
        
        # Check if user already exists
        existing_user = await repository.get_by_email(user_data.email)
        if existing_user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="User with this email already exists"
            )
        
        # Hash password
        user_dict = user_data.model_dump()
        user_dict["password_hash"] = get_password_hash(user_dict.pop("password"))
        
        user = await repository.create(user_dict)
        return user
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
            detail=f"Failed to create user: {str(e)}"
        )


@router.get("", response_model=List[UserResponse])
async def get_users(
    skip: int = 0,
    limit: int = 100,
    agency_id: Optional[UUID] = None,
    role: Optional[str] = None,
    is_active: Optional[bool] = None,
    region_id: Optional[UUID] = None,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Get all users with optional filters.
    
    Rules:
    - Super admins can see all users
    - Agency admins can only see users from their own agency
    - Other users can only see users from their own agency
    """
    try:
        user_role = current_user.get("role")
        user_agency_id = current_user.get("agencyId")
        
        # If not super admin, filter by agency
        if not is_super_admin(user_role):
            if not user_agency_id:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="User agency information is missing"
                )
            # Override agency_id filter to user's agency
            agency_id = UUID(user_agency_id)
        
        repository = UserRepository(db)
        users = await repository.get_all(
            skip=skip,
            limit=limit,
            agency_id=agency_id,
            role=role,
            is_active=is_active,
            region_id=region_id
        )
        return users
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to retrieve users: {str(e)}"
        )


@router.get("/{user_id}", response_model=UserResponse)
async def get_user(
    user_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Get user by ID."""
    repository = UserRepository(db)
    user = await repository.get_by_id(user_id)
    
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    return user


@router.put("/{user_id}", response_model=UserResponse)
async def update_user(
    user_id: UUID,
    user_data: UserUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(verify_user_management_permission)
):
    """Update user.
    
    Rules:
    - Super admins can update any user
    - Agency admins can only update users from their own agency
    """
    try:
        repository = UserRepository(db)
        update_data = user_data.model_dump(exclude_unset=True)
        user = await repository.update(user_id, update_data)
        
        if user is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )
        
        return user
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to update user: {str(e)}"
        )


@router.post("/{user_id}/reset-password", response_model=UserResponse)
async def reset_user_password(
    user_id: UUID,
    password_data: PasswordResetRequest,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(verify_user_management_permission)
):
    """Reset user password.
    
    Rules:
    - Super admins can reset any user's password
    - Agency admins can only reset passwords for users from their own agency
    """
    try:
        repository = UserRepository(db)
        password_hash = get_password_hash(password_data.new_password)
        user = await repository.update_password(user_id, password_hash)
        
        if user is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )
        
        return user
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to reset password: {str(e)}"
        )


@router.post("/{user_id}/suspend", response_model=UserResponse)
async def suspend_user(
    user_id: UUID,
    suspend_data: UserSuspendRequest,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(verify_user_management_permission)
):
    """Suspend or activate a user.
    
    Rules:
    - Super admins can suspend/activate any user
    - Agency admins can only suspend/activate users from their own agency
    """
    try:
        repository = UserRepository(db)
        user = await repository.suspend_user(user_id, suspend_data.is_active)
        
        if user is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )
        
        return user
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to update user status: {str(e)}"
        )


@router.put("/{user_id}/role", response_model=UserResponse)
async def update_user_role(
    user_id: UUID,
    role_data: UserRoleUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(verify_user_management_permission)
):
    """Update user role.
    
    Rules:
    - Super admins can update any user's role
    - Agency admins can only update roles for users from their own agency
    - Cannot change super_admin role (only super admins can do this)
    """
    try:
        # Check if trying to change super_admin role
        repository = UserRepository(db)
        target_user = await repository.get_by_id(user_id)
        
        if not target_user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )
        
        # Only super admins can change super_admin role
        if target_user.role == "super_admin" and not is_super_admin(current_user.get("role")):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Only super admins can modify super admin roles"
            )
        
        # Only super admins can assign super_admin role
        if role_data.role == "super_admin" and not is_super_admin(current_user.get("role")):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Only super admins can assign super admin role"
            )
        
        user = await repository.update_role(user_id, role_data.role)
        return user
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to update user role: {str(e)}"
        )


@router.delete("/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_user(
    user_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(verify_user_management_permission)
):
    """Delete a user.
    
    Rules:
    - Super admins can delete any user
    - Agency admins can only delete users from their own agency
    - Cannot delete super_admin users (only super admins can do this)
    """
    try:
        repository = UserRepository(db)
        target_user = await repository.get_by_id(user_id)
        
        if not target_user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )
        
        # Only super admins can delete super_admin users
        if target_user.role == "super_admin" and not is_super_admin(current_user.get("role")):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Only super admins can delete super admin users"
            )
        
        # Prevent self-deletion
        if str(target_user.id) == current_user.get("userId"):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="You cannot delete your own account"
            )
        
        from sqlalchemy import delete
        await db.execute(delete(User).where(User.id == user_id))
        await db.commit()
        return None
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to delete user: {str(e)}"
        )

