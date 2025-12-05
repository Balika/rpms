"""Financial Service database models."""

from sqlalchemy import Column, String, Date, Numeric, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from datetime import datetime
import uuid
from shared.database.connection import Base


class IPC(Base):
    """Interim Payment Certificate model."""
    __tablename__ = "ipcs"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    project_id = Column(UUID(as_uuid=True), ForeignKey("projects.id"), nullable=False)
    ipc_number = Column(String(50), unique=True, nullable=False)
    work_description = Column(String, nullable=False)
    work_period_start = Column(Date, nullable=False)
    work_period_end = Column(Date, nullable=False)
    amount = Column(Numeric(15, 2), nullable=False)
    currency = Column(String(3), default="GHS")
    status = Column(String(20), default="pending")
    submitted_by = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    approved_by = Column(UUID(as_uuid=True), ForeignKey("users.id"))
    submitted_at = Column(Date, default=datetime.utcnow)
    approved_at = Column(Date)
    payment_date = Column(Date)
    supporting_documents = Column(String)  # JSON stored as string
    created_at = Column(Date, default=datetime.utcnow)


class Payment(Base):
    """Payment model."""
    __tablename__ = "payments"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    project_id = Column(UUID(as_uuid=True), ForeignKey("projects.id"), nullable=False)
    ipc_id = Column(UUID(as_uuid=True), ForeignKey("ipcs.id"))
    amount_paid = Column(Numeric(20, 3), nullable=False)
    payment_category = Column(String(255), nullable=False)
    date_paid = Column(Date, nullable=False)
    remarks = Column(String)
    created_by = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    created_at = Column(Date, default=datetime.utcnow)
    updated_at = Column(Date, default=datetime.utcnow, onupdate=datetime.utcnow)


class Budget(Base):
    """Budget model."""
    __tablename__ = "budgets"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    project_id = Column(UUID(as_uuid=True), ForeignKey("projects.id"), nullable=False)
    total_budget = Column(Numeric(15, 2), nullable=False)
    allocated_amount = Column(Numeric(15, 2), nullable=False)
    spent_amount = Column(Numeric(15, 2), default=0)
    currency = Column(String(3), default="GHS")
    budget_breakdown = Column(String)  # JSON stored as string
    created_at = Column(Date, default=datetime.utcnow)
    updated_at = Column(Date, default=datetime.utcnow, onupdate=datetime.utcnow)

