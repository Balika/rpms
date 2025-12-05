"""Town repository for database operations."""

from typing import Optional, List
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update, delete
from models import Town
from uuid import UUID


class TownRepository:
    """Repository for town database operations."""
    
    def __init__(self, session: AsyncSession):
        self.session = session
    
    async def create(self, town_data: dict) -> Town:
        """Create a new town."""
        town = Town(**town_data)
        self.session.add(town)
        await self.session.commit()
        await self.session.refresh(town)
        return town
    
    async def get_by_id(self, town_id: UUID) -> Optional[Town]:
        """Get town by ID."""
        result = await self.session.execute(
            select(Town).where(Town.id == town_id)
        )
        return result.scalar_one_or_none()
    
    async def get_by_code(self, code: str) -> Optional[Town]:
        """Get town by code."""
        result = await self.session.execute(
            select(Town).where(Town.code == code)
        )
        return result.scalar_one_or_none()
    
    async def get_all(
        self,
        skip: int = 0,
        limit: int = 100,
        region_id: Optional[UUID] = None
    ) -> List[Town]:
        """Get all towns with optional filters."""
        query = select(Town)
        if region_id:
            query = query.where(Town.region_id == region_id)
        query = query.offset(skip).limit(limit).order_by(Town.name)
        result = await self.session.execute(query)
        return list(result.scalars().all())
    
    async def update(self, town_id: UUID, town_data: dict) -> Optional[Town]:
        """Update town."""
        await self.session.execute(
            update(Town)
            .where(Town.id == town_id)
            .values(**town_data)
        )
        await self.session.commit()
        return await self.get_by_id(town_id)
    
    async def delete(self, town_id: UUID) -> bool:
        """Delete town."""
        await self.session.execute(
            delete(Town).where(Town.id == town_id)
        )
        await self.session.commit()
        return True

