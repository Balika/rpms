"""District repository for database operations."""

from typing import Optional, List
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update, delete
from models import District
from uuid import UUID


class DistrictRepository:
    """Repository for district database operations."""
    
    def __init__(self, session: AsyncSession):
        self.session = session
    
    async def create(self, district_data: dict) -> District:
        """Create a new district."""
        district = District(**district_data)
        self.session.add(district)
        await self.session.commit()
        await self.session.refresh(district)
        return district
    
    async def get_by_id(self, district_id: UUID) -> Optional[District]:
        """Get district by ID."""
        result = await self.session.execute(
            select(District).where(District.id == district_id)
        )
        return result.scalar_one_or_none()
    
    async def get_by_code(self, code: str) -> Optional[District]:
        """Get district by code."""
        result = await self.session.execute(
            select(District).where(District.code == code)
        )
        return result.scalar_one_or_none()
    
    async def get_all(
        self,
        skip: int = 0,
        limit: int = 100,
        region_id: Optional[UUID] = None
    ) -> List[District]:
        """Get all districts with optional filters."""
        query = select(District)
        if region_id:
            query = query.where(District.region_id == region_id)
        query = query.offset(skip).limit(limit).order_by(District.name)
        result = await self.session.execute(query)
        return list(result.scalars().all())
    
    async def update(self, district_id: UUID, district_data: dict) -> Optional[District]:
        """Update district."""
        await self.session.execute(
            update(District)
            .where(District.id == district_id)
            .values(**district_data)
        )
        await self.session.commit()
        return await self.get_by_id(district_id)
    
    async def delete(self, district_id: UUID) -> bool:
        """Delete district."""
        await self.session.execute(
            delete(District).where(District.id == district_id)
        )
        await self.session.commit()
        return True

