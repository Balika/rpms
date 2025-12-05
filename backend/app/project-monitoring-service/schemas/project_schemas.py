"""Project Pydantic schemas."""

from pydantic import BaseModel, Field
from typing import Optional, Dict, Any, List
from datetime import date
from uuid import UUID


class ContractorBase(BaseModel):
    """Base contractor schema."""
    name: str = Field(..., min_length=1, max_length=255)
    primary_mobile: str = Field(..., min_length=1, max_length=255)
    secondary_mobile: Optional[str] = None
    primary_telephone: Optional[str] = None
    secondary_telephone: Optional[str] = None
    email: Optional[str] = None
    website: Optional[str] = None
    year_established: Optional[int] = None
    registration_date: Optional[date] = None
    head_office_region_id: Optional[UUID] = None
    head_office_town_id: Optional[UUID] = None


class ContractorCreate(ContractorBase):
    """Schema for creating a contractor."""
    user_id: UUID


class ContractorResponse(ContractorBase):
    """Schema for contractor response."""
    id: UUID
    user_id: UUID
    created_at: date
    updated_at: date
    
    class Config:
        from_attributes = True


class FundingSourceBase(BaseModel):
    """Base funding source schema."""
    name: str = Field(..., min_length=1, max_length=255)
    short_name: Optional[str] = None
    description: Optional[str] = None


class FundingSourceCreate(FundingSourceBase):
    """Schema for creating a funding source."""
    pass


class FundingSourceResponse(FundingSourceBase):
    """Schema for funding source response."""
    id: UUID
    
    class Config:
        from_attributes = True


class RelatedProjectBase(BaseModel):
    """Base related project schema."""
    main_project_id: UUID
    related_project_id: UUID
    relation_type: str = Field(..., min_length=1, max_length=255)


class RelatedProjectCreate(RelatedProjectBase):
    """Schema for creating a related project."""
    user_id: Optional[UUID] = None


class RelatedProjectResponse(RelatedProjectBase):
    """Schema for related project response."""
    id: UUID
    user_id: Optional[UUID] = None
    created_at: date
    updated_at: date
    
    class Config:
        from_attributes = True


class VODetailBase(BaseModel):
    """Base VO detail schema."""
    item_name: str = Field(..., min_length=1, max_length=255)
    item_value: str = Field(..., min_length=1, max_length=255)


class VODetailCreate(VODetailBase):
    """Schema for creating a VO detail."""
    pass


class VODetailResponse(VODetailBase):
    """Schema for VO detail response."""
    id: UUID
    
    class Config:
        from_attributes = True


class VariationOrderBase(BaseModel):
    """Base variation order schema."""
    title: Optional[str] = None
    details: Optional[str] = None
    revised_completion_date: Optional[date] = None
    variation_amount: Optional[float] = None
    reasons_for_variation: Optional[str] = None
    date_approved: Optional[date] = None


class VariationOrderCreate(VariationOrderBase):
    """Schema for creating a variation order."""
    project_id: UUID
    user_id: UUID
    details_items: Optional[List[VODetailCreate]] = None


class VariationOrderResponse(VariationOrderBase):
    """Schema for variation order response."""
    id: UUID
    project_id: UUID
    user_id: UUID
    created_at: date
    updated_at: date
    details_items: Optional[List[VODetailResponse]] = None
    
    class Config:
        from_attributes = True


class ProjectBase(BaseModel):
    """Base project schema."""
    name: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = None
    project_code: str = Field(..., min_length=1, max_length=50)
    agency_id: UUID
    region_id: UUID
    district_id: Optional[UUID] = None
    contractor_id: Optional[UUID] = None
    project_type: str
    road_classification: str
    priority: str
    status: str = "planning"
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    estimated_duration_days: Optional[int] = None
    estimated_budget: Optional[float] = None
    location: Dict[str, Any]
    specifications: Optional[Dict[str, Any]] = None
    funding_source_ids: Optional[List[UUID]] = None


class ProjectCreate(ProjectBase):
    """Schema for creating a project."""
    pass


class ProjectUpdate(BaseModel):
    """Schema for updating a project."""
    name: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None
    end_date: Optional[date] = None
    actual_budget: Optional[float] = None
    location: Optional[Dict[str, Any]] = None
    specifications: Optional[Dict[str, Any]] = None
    contractor_id: Optional[UUID] = None
    funding_source_ids: Optional[List[UUID]] = None


class ProjectResponse(ProjectBase):
    """Schema for project response."""
    id: UUID
    created_by: UUID
    created_at: date
    updated_at: date
    contractor: Optional[ContractorResponse] = None
    funding_sources: Optional[List[FundingSourceResponse]] = None
    
    class Config:
        from_attributes = True

