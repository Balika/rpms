"""Agency repository for database operations."""

from typing import Optional, List
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update, delete
from models import Agency
from uuid import UUID


class AgencyRepository:
    """Repository for agency database operations."""
    
    def __init__(self, session: AsyncSession):
        self.session = session
    
    async def create(self, agency_data: dict) -> Agency:
        """Create a new agency."""
        agency = Agency(**agency_data)
        self.session.add(agency)
        await self.session.commit()
        await self.session.refresh(agency)
        return agency
    
    async def get_by_id(self, agency_id: UUID) -> Optional[Agency]:
        """Get agency by ID."""
        result = await self.session.execute(
            select(Agency).where(Agency.id == agency_id)
        )
        return result.scalar_one_or_none()
    
    async def get_by_code(self, code: str) -> Optional[Agency]:
        """Get agency by code."""
        result = await self.session.execute(
            select(Agency).where(Agency.code == code)
        )
        return result.scalar_one_or_none()
    
    async def get_all(
        self,
        skip: int = 0,
        limit: int = 100,
        is_active: Optional[bool] = None
    ) -> List[Agency]:
        """Get all agencies with optional filters."""
        query = select(Agency)
        if is_active is not None:
            query = query.where(Agency.is_active == is_active)
        query = query.offset(skip).limit(limit).order_by(Agency.name)
        result = await self.session.execute(query)
        return list(result.scalars().all())
    
    async def update(self, agency_id: UUID, agency_data: dict) -> Optional[Agency]:
        """Update agency."""
        await self.session.execute(
            update(Agency)
            .where(Agency.id == agency_id)
            .values(**agency_data)
        )
        await self.session.commit()
        return await self.get_by_id(agency_id)
    
    async def delete(self, agency_id: UUID) -> bool:
        """Delete agency."""
        await self.session.execute(
            delete(Agency).where(Agency.id == agency_id)
        )
        await self.session.commit()
        return True

