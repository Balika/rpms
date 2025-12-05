"""Funding source repository for database operations."""

from typing import Optional, List
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update, delete
from sqlalchemy.orm import selectinload
from models import FundingSource
from uuid import UUID


class FundingSourceRepository:
    """Repository for funding source database operations."""
    
    def __init__(self, session: AsyncSession):
        self.session = session
    
    async def create(self, funding_source_data: dict) -> FundingSource:
        """Create a new funding source."""
        funding_source = FundingSource(**funding_source_data)
        self.session.add(funding_source)
        await self.session.commit()
        await self.session.refresh(funding_source)
        return funding_source
    
    async def get_by_id(self, funding_source_id: UUID) -> Optional[FundingSource]:
        """Get funding source by ID."""
        result = await self.session.execute(
            select(FundingSource)
            .options(selectinload(FundingSource.projects))
            .where(FundingSource.id == funding_source_id)
        )
        return result.scalar_one_or_none()
    
    async def get_all(
        self,
        skip: int = 0,
        limit: int = 100
    ) -> List[FundingSource]:
        """Get all funding sources."""
        query = select(FundingSource).offset(skip).limit(limit)
        result = await self.session.execute(query)
        return list(result.scalars().all())
    
    async def update(self, funding_source_id: UUID, funding_source_data: dict) -> Optional[FundingSource]:
        """Update funding source."""
        await self.session.execute(
            update(FundingSource)
            .where(FundingSource.id == funding_source_id)
            .values(**funding_source_data)
        )
        await self.session.commit()
        return await self.get_by_id(funding_source_id)
    
    async def delete(self, funding_source_id: UUID) -> bool:
        """Delete funding source."""
        await self.session.execute(
            delete(FundingSource).where(FundingSource.id == funding_source_id)
        )
        await self.session.commit()
        return True

