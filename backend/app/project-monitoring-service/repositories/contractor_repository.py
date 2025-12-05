"""Contractor repository for database operations."""

from typing import Optional, List
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update, delete
from sqlalchemy.orm import selectinload
from models import Contractor
from uuid import UUID


class ContractorRepository:
    """Repository for contractor database operations."""
    
    def __init__(self, session: AsyncSession):
        self.session = session
    
    async def create(self, contractor_data: dict) -> Contractor:
        """Create a new contractor."""
        contractor = Contractor(**contractor_data)
        self.session.add(contractor)
        await self.session.commit()
        await self.session.refresh(contractor)
        return contractor
    
    async def get_by_id(self, contractor_id: UUID) -> Optional[Contractor]:
        """Get contractor by ID."""
        result = await self.session.execute(
            select(Contractor)
            .options(selectinload(Contractor.projects))
            .where(Contractor.id == contractor_id)
        )
        return result.scalar_one_or_none()
    
    async def get_all(
        self,
        skip: int = 0,
        limit: int = 100,
        agency_id: Optional[UUID] = None
    ) -> List[Contractor]:
        """Get all contractors with optional filters."""
        query = select(Contractor)
        
        # Filter by agency through projects if needed
        if agency_id:
            query = query.join(Contractor.projects).where(
                Contractor.projects.any(agency_id=agency_id)
            ).distinct()
        
        query = query.offset(skip).limit(limit)
        result = await self.session.execute(query)
        return list(result.scalars().all())
    
    async def update(self, contractor_id: UUID, contractor_data: dict) -> Optional[Contractor]:
        """Update contractor."""
        await self.session.execute(
            update(Contractor)
            .where(Contractor.id == contractor_id)
            .values(**contractor_data)
        )
        await self.session.commit()
        return await self.get_by_id(contractor_id)
    
    async def delete(self, contractor_id: UUID) -> bool:
        """Delete contractor."""
        await self.session.execute(
            delete(Contractor).where(Contractor.id == contractor_id)
        )
        await self.session.commit()
        return True

