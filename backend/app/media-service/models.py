"""Media Service database models."""

from sqlalchemy import Column, String, Integer, Numeric, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from datetime import datetime
import uuid
from shared.database.connection import Base


class Media(Base):
    """Media model."""
    __tablename__ = "media"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    project_id = Column(UUID(as_uuid=True), nullable=False)  # References projects (managed by project-monitoring-service)
    filename = Column(String(255), nullable=False)
    original_filename = Column(String(255), nullable=False)
    file_path = Column(String(500), nullable=False)
    file_type = Column(String(20), nullable=False)
    mime_type = Column(String(100), nullable=False)
    file_size = Column(Integer, nullable=False)
    width = Column(Integer)
    height = Column(Integer)
    duration = Column(Numeric(10, 2))
    file_metadata = Column(String)  # JSON stored as string (renamed from 'metadata' - reserved in SQLAlchemy)
    thumbnail_path = Column(String(500))
    uploaded_by = Column(UUID(as_uuid=True), nullable=False)  # References users (managed by user-service)
    created_at = Column(String, default=datetime.utcnow)

