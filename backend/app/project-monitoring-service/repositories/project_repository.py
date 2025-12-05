"""Project repository for database operations."""

from typing import Optional, List
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update, delete
from sqlalchemy.orm import selectinload
from models import Project, FundingSource, Contractor
from uuid import UUID


class ProjectRepository:
    """Repository for project database operations."""
    
    def __init__(self, session: AsyncSession):
        self.session = session
    
    async def create(self, project_data: dict, funding_source_ids: Optional[List[UUID]] = None) -> Project:
        """Create a new project."""
        # Extract funding_source_ids if present
        funding_source_ids = project_data.pop("funding_source_ids", funding_source_ids) or []
        
        project = Project(**project_data)
        
        # Add funding sources if provided
        if funding_source_ids:
            funding_sources = await self.session.execute(
                select(FundingSource).where(FundingSource.id.in_(funding_source_ids))
            )
            project.funding_sources = list(funding_sources.scalars().all())
        
        self.session.add(project)
        await self.session.commit()
        await self.session.refresh(project)
        return project
    
    async def get_by_id(self, project_id: UUID) -> Optional[Project]:
        """Get project by ID."""
        result = await self.session.execute(
            select(Project)
            .options(
                selectinload(Project.progress_updates),
                selectinload(Project.milestones),
                selectinload(Project.contractor),
                selectinload(Project.funding_sources),
                selectinload(Project.variation_orders).selectinload("details_items"),
                selectinload(Project.main_related_projects),
                selectinload(Project.related_to_projects)
            )
            .where(Project.id == project_id)
        )
        return result.scalar_one_or_none()
    
    async def get_all(
        self,
        skip: int = 0,
        limit: int = 100,
        agency_id: Optional[UUID] = None,
        region_id: Optional[UUID] = None,
        status: Optional[str] = None
    ) -> List[Project]:
        """Get all projects with optional filters."""
        query = select(Project)
        
        if agency_id:
            query = query.where(Project.agency_id == agency_id)
        if region_id:
            query = query.where(Project.region_id == region_id)
        if status:
            query = query.where(Project.status == status)
        
        query = query.offset(skip).limit(limit)
        result = await self.session.execute(query)
        return list(result.scalars().all())
    
    async def update(self, project_id: UUID, project_data: dict, funding_source_ids: Optional[List[UUID]] = None) -> Optional[Project]:
        """Update project."""
        # Extract funding_source_ids if present
        funding_source_ids = project_data.pop("funding_source_ids", funding_source_ids)
        
        # Get the project first
        project = await self.get_by_id(project_id)
        if not project:
            return None
        
        # Update basic fields
        for key, value in project_data.items():
            if value is not None:
                setattr(project, key, value)
        
        # Update funding sources if provided
        if funding_source_ids is not None:
            funding_sources = await self.session.execute(
                select(FundingSource).where(FundingSource.id.in_(funding_source_ids))
            )
            project.funding_sources = list(funding_sources.scalars().all())
        
        await self.session.commit()
        await self.session.refresh(project)
        return project
    
    async def delete(self, project_id: UUID) -> bool:
        """Delete project."""
        await self.session.execute(
            delete(Project).where(Project.id == project_id)
        )
        await self.session.commit()
        return True

