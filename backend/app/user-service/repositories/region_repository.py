"""Region repository for database operations."""

from typing import Optional, List
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update, delete
from models import Region
from uuid import UUID


class RegionRepository:
    """Repository for region database operations."""
    
    def __init__(self, session: AsyncSession):
        self.session = session
    
    async def create(self, region_data: dict) -> Region:
        """Create a new region."""
        region = Region(**region_data)
        self.session.add(region)
        await self.session.commit()
        await self.session.refresh(region)
        return region
    
    async def get_by_id(self, region_id: UUID) -> Optional[Region]:
        """Get region by ID."""
        result = await self.session.execute(
            select(Region).where(Region.id == region_id)
        )
        return result.scalar_one_or_none()
    
    async def get_by_code(self, code: str) -> Optional[Region]:
        """Get region by code."""
        result = await self.session.execute(
            select(Region).where(Region.code == code)
        )
        return result.scalar_one_or_none()
    
    async def get_all(
        self,
        skip: int = 0,
        limit: int = 100
    ) -> List[Region]:
        """Get all regions."""
        query = select(Region).offset(skip).limit(limit).order_by(Region.name)
        result = await self.session.execute(query)
        return list(result.scalars().all())
    
    async def update(self, region_id: UUID, region_data: dict) -> Optional[Region]:
        """Update region."""
        await self.session.execute(
            update(Region)
            .where(Region.id == region_id)
            .values(**region_data)
        )
        await self.session.commit()
        return await self.get_by_id(region_id)
    
    async def delete(self, region_id: UUID) -> bool:
        """Delete region."""
        await self.session.execute(
            delete(Region).where(Region.id == region_id)
        )
        await self.session.commit()
        return True

