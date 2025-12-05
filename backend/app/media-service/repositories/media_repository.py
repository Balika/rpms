"""Media repository for database operations."""

from typing import Optional, List
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from models import Media
from uuid import UUID


class MediaRepository:
    """Repository for media database operations."""
    
    def __init__(self, session: AsyncSession):
        self.session = session
    
    async def create(self, media_data: dict) -> Media:
        """Create a new media record."""
        media = Media(**media_data)
        self.session.add(media)
        await self.session.commit()
        await self.session.refresh(media)
        return media
    
    async def get_by_id(self, media_id: UUID) -> Optional[Media]:
        """Get media by ID."""
        result = await self.session.execute(
            select(Media).where(Media.id == media_id)
        )
        return result.scalar_one_or_none()
    
    async def get_by_project_id(
        self,
        project_id: UUID,
        skip: int = 0,
        limit: int = 100
    ) -> List[Media]:
        """Get all media for a project."""
        result = await self.session.execute(
            select(Media)
            .where(Media.project_id == project_id)
            .order_by(Media.created_at.desc())
            .offset(skip)
            .limit(limit)
        )
        return list(result.scalars().all())

