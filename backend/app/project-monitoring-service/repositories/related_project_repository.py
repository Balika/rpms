"""Related project repository for database operations."""

from typing import Optional, List
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update, delete
from sqlalchemy.orm import selectinload
from models import RelatedProject
from uuid import UUID


class RelatedProjectRepository:
    """Repository for related project database operations."""
    
    def __init__(self, session: AsyncSession):
        self.session = session
    
    async def create(self, related_project_data: dict) -> RelatedProject:
        """Create a new related project relationship."""
        related_project = RelatedProject(**related_project_data)
        self.session.add(related_project)
        await self.session.commit()
        await self.session.refresh(related_project)
        return related_project
    
    async def get_by_id(self, related_project_id: UUID) -> Optional[RelatedProject]:
        """Get related project by ID."""
        result = await self.session.execute(
            select(RelatedProject)
            .options(
                selectinload(RelatedProject.main_project),
                selectinload(RelatedProject.related_project)
            )
            .where(RelatedProject.id == related_project_id)
        )
        return result.scalar_one_or_none()
    
    async def get_by_main_project_id(self, main_project_id: UUID) -> List[RelatedProject]:
        """Get all related projects for a main project."""
        result = await self.session.execute(
            select(RelatedProject)
            .options(selectinload(RelatedProject.related_project))
            .where(RelatedProject.main_project_id == main_project_id)
        )
        return list(result.scalars().all())
    
    async def get_by_related_project_id(self, related_project_id: UUID) -> List[RelatedProject]:
        """Get all projects that relate to a given project."""
        result = await self.session.execute(
            select(RelatedProject)
            .options(selectinload(RelatedProject.main_project))
            .where(RelatedProject.related_project_id == related_project_id)
        )
        return list(result.scalars().all())
    
    async def get_all(
        self,
        skip: int = 0,
        limit: int = 100,
        project_id: Optional[UUID] = None
    ) -> List[RelatedProject]:
        """Get all related projects with optional filters."""
        query = select(RelatedProject)
        
        if project_id:
            query = query.where(
                (RelatedProject.main_project_id == project_id) |
                (RelatedProject.related_project_id == project_id)
            )
        
        query = query.offset(skip).limit(limit)
        result = await self.session.execute(query)
        return list(result.scalars().all())
    
    async def update(self, related_project_id: UUID, related_project_data: dict) -> Optional[RelatedProject]:
        """Update related project."""
        await self.session.execute(
            update(RelatedProject)
            .where(RelatedProject.id == related_project_id)
            .values(**related_project_data)
        )
        await self.session.commit()
        return await self.get_by_id(related_project_id)
    
    async def delete(self, related_project_id: UUID) -> bool:
        """Delete related project relationship."""
        await self.session.execute(
            delete(RelatedProject).where(RelatedProject.id == related_project_id)
        )
        await self.session.commit()
        return True

