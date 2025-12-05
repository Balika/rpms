"""Project Monitoring Service database models."""

from sqlalchemy import Column, String, Text, Date, Integer, Numeric, ForeignKey, JSON, Table
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from datetime import datetime
import uuid
import sys
import os

# Add parent directories to path for shared modules
backend_root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, backend_root)

from shared.database.connection import Base

# Association table for many-to-many relationship between projects and funding sources
project_funding_source = Table(
    "project_funding_source",
    Base.metadata,
    Column("project_id", UUID(as_uuid=True), ForeignKey("projects.id", ondelete="CASCADE"), primary_key=True),
    Column("funding_source_id", UUID(as_uuid=True), ForeignKey("funding_sources.id", ondelete="CASCADE"), primary_key=True),
)


class Contractor(Base):
    """Contractor model."""
    __tablename__ = "contractors"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), nullable=False)  # References users table (managed by user-service)
    head_office_region_id = Column(UUID(as_uuid=True))  # References regions table (managed by user-service)
    head_office_town_id = Column(UUID(as_uuid=True))  # TODO: Add Town model and foreign key when implemented
    name = Column(String(255), nullable=False)
    primary_mobile = Column(String(255), nullable=False)
    secondary_mobile = Column(String(255))
    primary_telephone = Column(String(255))
    secondary_telephone = Column(String(255))
    email = Column(String(255))
    website = Column(String(255))
    year_established = Column(Integer)
    registration_date = Column(Date)
    created_at = Column(Date, default=datetime.utcnow)
    updated_at = Column(Date, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    projects = relationship("Project", back_populates="contractor")


class FundingSource(Base):
    """Funding source model."""
    __tablename__ = "funding_sources"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(255), nullable=False)
    short_name = Column(String(255))
    description = Column(String(255))
    
    # Relationships
    projects = relationship("Project", secondary=project_funding_source, back_populates="funding_sources")


class Project(Base):
    """Project model."""
    __tablename__ = "projects"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(255), nullable=False)
    description = Column(Text)
    project_code = Column(String(50), unique=True, nullable=False)
    agency_id = Column(UUID(as_uuid=True), nullable=False)  # References agencies (managed by user-service)
    region_id = Column(UUID(as_uuid=True), nullable=False)  # References regions (managed by user-service)
    district_id = Column(UUID(as_uuid=True))  # References districts (managed by user-service)
    contractor_id = Column(UUID(as_uuid=True), ForeignKey("contractors.id"))
    project_type = Column(String(50), nullable=False)
    road_classification = Column(String(50), nullable=False)
    priority = Column(String(20), nullable=False)
    status = Column(String(20), default="planning")
    start_date = Column(Date)
    end_date = Column(Date)
    estimated_duration_days = Column(Integer)
    estimated_budget = Column(Numeric(15, 2))
    actual_budget = Column(Numeric(15, 2))
    location = Column(JSON, nullable=False)
    specifications = Column(JSON)
    created_by = Column(UUID(as_uuid=True), nullable=False)  # References users (managed by user-service)
    created_at = Column(Date, default=datetime.utcnow)
    updated_at = Column(Date, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    contractor = relationship("Contractor", back_populates="projects")
    funding_sources = relationship("FundingSource", secondary=project_funding_source, back_populates="projects")
    progress_updates = relationship("ProgressUpdate", back_populates="project", cascade="all, delete-orphan")
    milestones = relationship("ProjectMilestone", back_populates="project", cascade="all, delete-orphan")
    variation_orders = relationship("VariationOrder", back_populates="project", cascade="all, delete-orphan")
    main_related_projects = relationship(
        "RelatedProject",
        foreign_keys="RelatedProject.main_project_id",
        back_populates="main_project",
        cascade="all, delete-orphan"
    )
    related_to_projects = relationship(
        "RelatedProject",
        foreign_keys="RelatedProject.related_project_id",
        back_populates="related_project",
        cascade="all, delete-orphan"
    )


class ProjectMilestone(Base):
    """Project milestone model."""
    __tablename__ = "project_milestones"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    project_id = Column(UUID(as_uuid=True), ForeignKey("projects.id"), nullable=False)
    name = Column(String(255), nullable=False)
    description = Column(Text)
    target_date = Column(Date)
    completion_date = Column(Date)
    percentage_weight = Column(Numeric(5, 2), default=0)
    is_critical = Column(String(10), default="false")
    created_at = Column(Date, default=datetime.utcnow)
    
    # Relationships
    project = relationship("Project", back_populates="milestones")


class ProgressUpdate(Base):
    """Progress update model."""
    __tablename__ = "progress_updates"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    project_id = Column(UUID(as_uuid=True), ForeignKey("projects.id"), nullable=False)
    physical_progress = Column(Numeric(5, 2))
    financial_progress = Column(Numeric(5, 2))
    description = Column(Text, nullable=False)
    work_completed = Column(Text)
    challenges = Column(Text)
    next_phase = Column(Text)
    weather_conditions = Column(String(100))
    updated_by = Column(UUID(as_uuid=True), nullable=False)  # References users (managed by user-service)
    created_at = Column(Date, default=datetime.utcnow)
    
    # Relationships
    project = relationship("Project", back_populates="progress_updates")


class RelatedProject(Base):
    """Related project model for linking related projects."""
    __tablename__ = "related_projects"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    main_project_id = Column(UUID(as_uuid=True), ForeignKey("projects.id"), nullable=False)
    related_project_id = Column(UUID(as_uuid=True), ForeignKey("projects.id"), nullable=False)
    user_id = Column(UUID(as_uuid=True))  # References users (managed by user-service)
    relation_type = Column(String(255), nullable=False)
    created_at = Column(Date, default=datetime.utcnow)
    updated_at = Column(Date, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    main_project = relationship("Project", foreign_keys=[main_project_id], back_populates="main_related_projects")
    related_project = relationship("Project", foreign_keys=[related_project_id], back_populates="related_to_projects")


class VariationOrder(Base):
    """Variation Order (VOS) model."""
    __tablename__ = "variation_orders"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    project_id = Column(UUID(as_uuid=True), ForeignKey("projects.id"), nullable=False)
    user_id = Column(UUID(as_uuid=True), nullable=False)  # References users (managed by user-service)
    title = Column(String(255))
    details = Column(Text)
    revised_completion_date = Column(Date)
    variation_amount = Column(Numeric(20, 3))
    reasons_for_variation = Column(Text)
    date_approved = Column(Date)
    created_at = Column(Date, default=datetime.utcnow)
    updated_at = Column(Date, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    project = relationship("Project", back_populates="variation_orders")
    details_items = relationship("VODetail", back_populates="variation_order", cascade="all, delete-orphan")


class VODetail(Base):
    """Variation Order Detail model."""
    __tablename__ = "vo_details"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    vo_id = Column(UUID(as_uuid=True), ForeignKey("variation_orders.id"), nullable=False)
    item_name = Column(String(255), nullable=False)
    item_value = Column(String(255), nullable=False)
    
    # Relationships
    variation_order = relationship("VariationOrder", back_populates="details_items")

