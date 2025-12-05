"""User repository for database operations."""

from typing import Optional, List
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update
from models import User
from uuid import UUID


class UserRepository:
    """Repository for user database operations."""
    
    def __init__(self, session: AsyncSession):
        self.session = session
    
    async def create(self, user_data: dict) -> User:
        """Create a new user."""
        user = User(**user_data)
        self.session.add(user)
        await self.session.commit()
        await self.session.refresh(user)
        return user
    
    async def get_by_id(self, user_id: UUID) -> Optional[User]:
        """Get user by ID."""
        result = await self.session.execute(
            select(User).where(User.id == user_id)
        )
        return result.scalar_one_or_none()
    
    async def get_by_email(self, email: str) -> Optional[User]:
        """Get user by email."""
        result = await self.session.execute(
            select(User).where(User.email == email)
        )
        return result.scalar_one_or_none()
    
    async def get_all(
        self,
        skip: int = 0,
        limit: int = 100,
        agency_id: Optional[UUID] = None,
        role: Optional[str] = None,
        is_active: Optional[bool] = None,
        region_id: Optional[UUID] = None
    ) -> List[User]:
        """Get all users with optional filters."""
        query = select(User)
        if agency_id:
            query = query.where(User.agency_id == agency_id)
        if role:
            query = query.where(User.role == role)
        if is_active is not None:
            query = query.where(User.is_active == is_active)
        if region_id:
            query = query.where(User.region_id == region_id)
        query = query.offset(skip).limit(limit)
        result = await self.session.execute(query)
        return list(result.scalars().all())
    
    async def update_password(self, user_id: UUID, password_hash: str) -> Optional[User]:
        """Update user password."""
        await self.session.execute(
            update(User)
            .where(User.id == user_id)
            .values(password_hash=password_hash)
        )
        await self.session.commit()
        return await self.get_by_id(user_id)
    
    async def suspend_user(self, user_id: UUID, is_active: bool) -> Optional[User]:
        """Suspend or activate a user."""
        await self.session.execute(
            update(User)
            .where(User.id == user_id)
            .values(is_active=is_active)
        )
        await self.session.commit()
        return await self.get_by_id(user_id)
    
    async def update_role(self, user_id: UUID, role: str) -> Optional[User]:
        """Update user role."""
        await self.session.execute(
            update(User)
            .where(User.id == user_id)
            .values(role=role)
        )
        await self.session.commit()
        return await self.get_by_id(user_id)
    
    async def update(self, user_id: UUID, user_data: dict) -> Optional[User]:
        """Update user."""
        await self.session.execute(
            update(User)
            .where(User.id == user_id)
            .values(**user_data)
        )
        await self.session.commit()
        return await self.get_by_id(user_id)

