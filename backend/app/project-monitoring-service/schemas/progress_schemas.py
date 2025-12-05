"""Progress update Pydantic schemas."""

from pydantic import BaseModel, Field
from typing import Optional
from datetime import date
from uuid import UUID


class ProgressUpdateBase(BaseModel):
    """Base progress update schema."""
    physical_progress: Optional[float] = Field(None, ge=0, le=100)
    financial_progress: Optional[float] = Field(None, ge=0, le=100)
    description: str = Field(..., min_length=1)
    work_completed: Optional[str] = None
    challenges: Optional[str] = None
    next_phase: Optional[str] = None
    weather_conditions: Optional[str] = None


class ProgressUpdateCreate(ProgressUpdateBase):
    """Schema for creating a progress update."""
    project_id: UUID


class ProgressUpdateResponse(ProgressUpdateBase):
    """Schema for progress update response."""
    id: UUID
    project_id: UUID
    updated_by: UUID
    created_at: date
    
    class Config:
        from_attributes = True

