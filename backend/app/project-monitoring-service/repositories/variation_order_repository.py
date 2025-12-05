"""Variation order repository for database operations."""

from typing import Optional, List
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update, delete
from sqlalchemy.orm import selectinload
from models import VariationOrder, VODetail
from uuid import UUID


class VariationOrderRepository:
    """Repository for variation order database operations."""
    
    def __init__(self, session: AsyncSession):
        self.session = session
    
    async def create(self, vo_data: dict, details_items: Optional[List[dict]] = None) -> VariationOrder:
        """Create a new variation order."""
        # Extract details_items if present
        details_items = vo_data.pop("details_items", details_items) or []
        
        vo = VariationOrder(**vo_data)
        
        # Add detail items if provided
        if details_items:
            vo.details_items = [VODetail(**item) for item in details_items]
        
        self.session.add(vo)
        await self.session.commit()
        await self.session.refresh(vo)
        return vo
    
    async def get_by_id(self, vo_id: UUID) -> Optional[VariationOrder]:
        """Get variation order by ID."""
        result = await self.session.execute(
            select(VariationOrder)
            .options(
                selectinload(VariationOrder.project),
                selectinload(VariationOrder.details_items)
            )
            .where(VariationOrder.id == vo_id)
        )
        return result.scalar_one_or_none()
    
    async def get_by_project_id(self, project_id: UUID) -> List[VariationOrder]:
        """Get all variation orders for a project."""
        result = await self.session.execute(
            select(VariationOrder)
            .options(selectinload(VariationOrder.details_items))
            .where(VariationOrder.project_id == project_id)
        )
        return list(result.scalars().all())
    
    async def get_all(
        self,
        skip: int = 0,
        limit: int = 100,
        project_id: Optional[UUID] = None
    ) -> List[VariationOrder]:
        """Get all variation orders with optional filters."""
        query = select(VariationOrder)
        
        if project_id:
            query = query.where(VariationOrder.project_id == project_id)
        
        query = query.offset(skip).limit(limit)
        result = await self.session.execute(query)
        return list(result.scalars().all())
    
    async def update(self, vo_id: UUID, vo_data: dict) -> Optional[VariationOrder]:
        """Update variation order."""
        await self.session.execute(
            update(VariationOrder)
            .where(VariationOrder.id == vo_id)
            .values(**vo_data)
        )
        await self.session.commit()
        return await self.get_by_id(vo_id)
    
    async def delete(self, vo_id: UUID) -> bool:
        """Delete variation order."""
        await self.session.execute(
            delete(VariationOrder).where(VariationOrder.id == vo_id)
        )
        await self.session.commit()
        return True

