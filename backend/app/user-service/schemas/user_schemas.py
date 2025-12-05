"""User Pydantic schemas."""

from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import date
from uuid import UUID


class UserBase(BaseModel):
    """Base user schema."""
    email: EmailStr
    first_name: str = Field(..., min_length=1, max_length=100)
    last_name: str = Field(..., min_length=1, max_length=100)
    phone: Optional[str] = None
    agency_id: UUID
    region_id: Optional[UUID] = None
    district_id: Optional[UUID] = None
    role: str
    employee_id: Optional[str] = None


class UserCreate(UserBase):
    """Schema for creating a user."""
    password: str = Field(..., min_length=8)


class UserUpdate(BaseModel):
    """Schema for updating a user."""
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    phone: Optional[str] = None
    is_active: Optional[bool] = None
    region_id: Optional[UUID] = None
    district_id: Optional[UUID] = None
    employee_id: Optional[str] = None


class PasswordResetRequest(BaseModel):
    """Schema for password reset request."""
    new_password: str = Field(..., min_length=8)


class UserRoleUpdate(BaseModel):
    """Schema for updating user role."""
    role: str = Field(..., min_length=1)


class UserSuspendRequest(BaseModel):
    """Schema for suspending/activating a user."""
    is_active: bool


class UserResponse(UserBase):
    """Schema for user response."""
    id: UUID
    is_active: bool
    last_login: Optional[date] = None
    created_at: date
    updated_at: date
    
    class Config:
        from_attributes = True


class LoginRequest(BaseModel):
    """Schema for login request."""
    email: EmailStr
    password: str


class LoginResponse(BaseModel):
    """Schema for login response."""
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: UserResponse


class RefreshTokenRequest(BaseModel):
    """Schema for refresh token request."""
    refresh_token: str
