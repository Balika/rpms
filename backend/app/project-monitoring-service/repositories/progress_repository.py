"""Progress repository for database operations."""

from typing import Optional, List
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from models import ProgressUpdate
from uuid import UUID


class ProgressRepository:
    """Repository for progress update database operations."""
    
    def __init__(self, session: AsyncSession):
        self.session = session
    
    async def create(self, progress_data: dict) -> ProgressUpdate:
        """Create a new progress update."""
        progress = ProgressUpdate(**progress_data)
        self.session.add(progress)
        await self.session.commit()
        await self.session.refresh(progress)
        return progress
    
    async def get_by_id(self, progress_id: UUID) -> Optional[ProgressUpdate]:
        """Get progress update by ID."""
        result = await self.session.execute(
            select(ProgressUpdate).where(ProgressUpdate.id == progress_id)
        )
        return result.scalar_one_or_none()
    
    async def get_by_project_id(
        self,
        project_id: UUID,
        skip: int = 0,
        limit: int = 100
    ) -> List[ProgressUpdate]:
        """Get all progress updates for a project."""
        result = await self.session.execute(
            select(ProgressUpdate)
            .where(ProgressUpdate.project_id == project_id)
            .order_by(ProgressUpdate.created_at.desc())
            .offset(skip)
            .limit(limit)
        )
        return list(result.scalars().all())

