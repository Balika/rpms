"""Admin management Pydantic schemas for agencies, regions, towns, and districts."""

from pydantic import BaseModel, Field
from typing import Optional
from datetime import date
from uuid import UUID


# Agency Schemas
class AgencyBase(BaseModel):
    """Base agency schema."""
    name: str = Field(..., min_length=1, max_length=255)
    code: str = Field(..., min_length=1, max_length=10)
    type: str = Field(..., min_length=1, max_length=20)
    description: Optional[str] = None
    is_active: bool = True


class AgencyCreate(AgencyBase):
    """Schema for creating an agency."""
    pass


class AgencyUpdate(BaseModel):
    """Schema for updating an agency."""
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    code: Optional[str] = Field(None, min_length=1, max_length=10)
    type: Optional[str] = Field(None, min_length=1, max_length=20)
    description: Optional[str] = None
    is_active: Optional[bool] = None


class AgencyResponse(AgencyBase):
    """Schema for agency response."""
    id: UUID
    created_at: date
    updated_at: date
    
    class Config:
        from_attributes = True


# Region Schemas
class RegionBase(BaseModel):
    """Base region schema."""
    name: str = Field(..., min_length=1, max_length=255)
    code: str = Field(..., min_length=1, max_length=20)


class RegionCreate(RegionBase):
    """Schema for creating a region."""
    pass


class RegionUpdate(BaseModel):
    """Schema for updating a region."""
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    code: Optional[str] = Field(None, min_length=1, max_length=20)


class RegionResponse(RegionBase):
    """Schema for region response."""
    id: UUID
    created_at: date
    updated_at: date
    
    class Config:
        from_attributes = True


# Town Schemas
class TownBase(BaseModel):
    """Base town schema."""
    name: str = Field(..., min_length=1, max_length=255)
    region_id: UUID
    code: str = Field(..., min_length=1, max_length=20)


class TownCreate(TownBase):
    """Schema for creating a town."""
    pass


class TownUpdate(BaseModel):
    """Schema for updating a town."""
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    region_id: Optional[UUID] = None
    code: Optional[str] = Field(None, min_length=1, max_length=20)


class TownResponse(TownBase):
    """Schema for town response."""
    id: UUID
    created_at: date
    updated_at: date
    
    class Config:
        from_attributes = True


# District Schemas
class DistrictBase(BaseModel):
    """Base district schema."""
    name: str = Field(..., min_length=1, max_length=255)
    region_id: UUID
    code: str = Field(..., min_length=1, max_length=20)


class DistrictCreate(DistrictBase):
    """Schema for creating a district."""
    pass


class DistrictUpdate(BaseModel):
    """Schema for updating a district."""
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    region_id: Optional[UUID] = None
    code: Optional[str] = Field(None, min_length=1, max_length=20)


class DistrictResponse(DistrictBase):
    """Schema for district response."""
    id: UUID
    created_at: date
    updated_at: date
    
    class Config:
        from_attributes = True

