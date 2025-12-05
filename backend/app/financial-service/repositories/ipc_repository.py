"""IPC repository for database operations."""

from typing import Optional, List
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from models import IPC
from uuid import UUID


class IPCRepository:
    """Repository for IPC database operations."""
    
    def __init__(self, session: AsyncSession):
        self.session = session
    
    async def create(self, ipc_data: dict) -> IPC:
        """Create a new IPC."""
        ipc = IPC(**ipc_data)
        self.session.add(ipc)
        await self.session.commit()
        await self.session.refresh(ipc)
        return ipc
    
    async def get_by_id(self, ipc_id: UUID) -> Optional[IPC]:
        """Get IPC by ID."""
        result = await self.session.execute(
            select(IPC).where(IPC.id == ipc_id)
        )
        return result.scalar_one_or_none()
    
    async def get_by_project_id(
        self,
        project_id: UUID,
        skip: int = 0,
        limit: int = 100
    ) -> List[IPC]:
        """Get all IPCs for a project."""
        result = await self.session.execute(
            select(IPC)
            .where(IPC.project_id == project_id)
            .order_by(IPC.created_at.desc())
            .offset(skip)
            .limit(limit)
        )
        return list(result.scalars().all())

