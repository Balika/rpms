"""Media Pydantic schemas."""

from pydantic import BaseModel
from typing import Optional
from datetime import date
from uuid import UUID


class MediaResponse(BaseModel):
    """Schema for media response."""
    id: UUID
    project_id: UUID
    filename: str
    original_filename: str
    file_path: str
    file_type: str
    mime_type: str
    file_size: int
    width: Optional[int] = None
    height: Optional[int] = None
    duration: Optional[float] = None
    thumbnail_path: Optional[str] = None
    uploaded_by: UUID
    created_at: date
    
    class Config:
        from_attributes = True

