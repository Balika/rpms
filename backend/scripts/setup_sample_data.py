#!/usr/bin/env python3
"""
Setup script for initializing sample data in the RPMS database.

This script creates:
- Road agencies (MRH, GHA, DUR, DFR, GRFS, RMTF)
- 16 regions of Ghana (independent of agencies)
- Towns within regions
- Districts within regions
- A super admin user for MRH

Note: Regions are no longer associated with agencies. Only users are associated
with both agencies and regions.

Usage:
    python setup_sample_data.py
"""

import asyncio
import sys
import os
from pathlib import Path

# Check for required dependencies
try:
    import greenlet
except ImportError:
    print("ERROR: 'greenlet' library is required for async SQLAlchemy operations.")
    print("Please install it using: pip install greenlet")
    sys.exit(1)

# Add backend root to path (from backend/scripts -> backend)
backend_root = Path(__file__).parent.parent
sys.path.insert(0, str(backend_root))

from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine, async_sessionmaker
from sqlalchemy import select, text
from datetime import datetime
import uuid
import hashlib
import secrets

# Import models from user-service
user_service_dir = backend_root / "app" / "user-service"
sys.path.insert(0, str(user_service_dir))

# Import models from user-service
try:
    from models import Agency, Region, Town, District, User
except ImportError as e:
    # Fallback if running from different location
    import importlib.util
    models_path = user_service_dir / "models.py"
    if not models_path.exists():
        print(f"ERROR: Could not find models.py at {models_path}")
        print(f"Import error: {e}")
        sys.exit(1)
    spec = importlib.util.spec_from_file_location("models", models_path)
    models = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(models)
    Agency = models.Agency
    Region = models.Region
    Town = models.Town
    District = models.District
    User = models.User

# Database URL
DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql+asyncpg://postgres:postgres@localhost:5432/rpms"
)

# Create engine and session
engine = create_async_engine(DATABASE_URL, echo=False)
AsyncSessionLocal = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)


def get_password_hash(password: str) -> str:
    """Hash password using bcrypt if available, otherwise use passlib."""
    try:
        # Try using bcrypt directly first
        import bcrypt
        salt = bcrypt.gensalt()
        return bcrypt.hashpw(password.encode('utf-8'), salt).decode('utf-8')
    except ImportError:
        try:
            # Fallback to passlib
            from passlib.context import CryptContext
            pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
            return pwd_context.hash(password)
        except Exception:
            # Last resort: use a simple hash (not recommended for production)
            # This should not happen if dependencies are installed correctly
            print("WARNING: Using simple hash. Please install bcrypt or passlib[bcrypt]")
            salt = secrets.token_hex(16)
            return hashlib.sha256((password + salt).encode()).hexdigest()


# Sample data
AGENCIES = [
    {
        "name": "Ministry of Roads and Highways",
        "code": "MRH",
        "type": "MINISTRY",
        "description": "Oversight and coordination of all road infrastructure projects"
    },
    {
        "name": "Ghana Highway Authority",
        "code": "GHA",
        "type": "GHA",
        "description": "Major trunk roads and highways, international corridors"
    },
    {
        "name": "Department of Urban Roads",
        "code": "DUR",
        "type": "DUR",
        "description": "Urban road networks and city infrastructure"
    },
    {
        "name": "Department of Feeder Roads",
        "code": "DFR",
        "type": "DFR",
        "description": "Rural and feeder roads, agricultural access roads"
    },
    {
        "name": "Ghana Road Fund Secretariat",
        "code": "GRFS",
        "type": "FUND",
        "description": "Road fund management and financing"
    },
    {
        "name": "Road Maintenance Trust Fund",
        "code": "RMTF",
        "type": "FUND",
        "description": "Road maintenance funding and management"
    }
]

# Ghana regions data (16 regions)
REGIONS_DATA = [
    {"name": "Greater Accra", "code": "GA"},
    {"name": "Ashanti", "code": "AS"},
    {"name": "Western", "code": "WE"},
    {"name": "Eastern", "code": "EA"},
    {"name": "Central", "code": "CE"},
    {"name": "Volta", "code": "VO"},
    {"name": "Northern", "code": "NO"},
    {"name": "Upper East", "code": "UE"},
    {"name": "Upper West", "code": "UW"},
    {"name": "Western North", "code": "WN"},
    {"name": "Ahafo", "code": "AH"},
    {"name": "Bono", "code": "BO"},
    {"name": "Bono East", "code": "BE"},
    {"name": "Oti", "code": "OT"},
    {"name": "Savannah", "code": "SA"},
    {"name": "North East", "code": "NE"}
]

# Sample towns for major regions
TOWNS_DATA = {
    "Greater Accra": ["Accra", "Tema", "Madina", "Teshie", "Nungua"],
    "Ashanti": ["Kumasi", "Obuasi", "Ejisu", "Mampong", "Konongo"],
    "Western": ["Takoradi", "Sekondi", "Tarkwa", "Axim", "Elubo"],
    "Eastern": ["Koforidua", "Nkawkaw", "Akropong", "Aburi", "Suhum"],
    "Central": ["Cape Coast", "Winneba", "Elmina", "Saltpond", "Kasoa"],
    "Volta": ["Ho", "Hohoe", "Keta", "Aflao", "Kpando"],
    "Northern": ["Tamale", "Yendi", "Savelugu", "Bimbilla", "Walewale"]
}

# Sample districts (using major districts per region)
DISTRICTS_DATA = {
    "Greater Accra": ["Accra Metropolitan", "Tema Metropolitan", "La Nkwantanang Madina", "Ga South", "Ga East"],
    "Ashanti": ["Kumasi Metropolitan", "Obuasi Municipal", "Ejisu Municipal", "Mampong Municipal", "Atwima Nwabiagya"],
    "Western": ["Sekondi-Takoradi Metropolitan", "Tarkwa-Nsuaem Municipal", "Ahanta West", "Nzema East", "Ellembelle"],
    "Eastern": ["New Juaben Municipal", "Kwahu West", "Akuapim North", "Suhum Municipal", "Lower Manya Krobo"],
    "Central": ["Cape Coast Metropolitan", "Komenda Edina Eguafo Abirem", "Mfantseman", "Gomoa East", "Awutu Senya"],
    "Volta": ["Ho Municipal", "Hohoe Municipal", "Keta Municipal", "Ketu North", "Adaklu"],
    "Northern": ["Tamale Metropolitan", "Yendi Municipal", "Savelugu Municipal", "Nanton", "Tolon"]
}


async def create_agencies(session: AsyncSession):
    """Create agencies."""
    print("Creating agencies...")
    agencies_map = {}
    
    for agency_data in AGENCIES:
        # Check if agency already exists
        result = await session.execute(
            select(Agency).where(Agency.code == agency_data["code"])
        )
        existing = result.scalar_one_or_none()
        
        if existing:
            print(f"  Agency {agency_data['code']} already exists, skipping...")
            agencies_map[agency_data["code"]] = existing
        else:
            agency = Agency(
                id=uuid.uuid4(),
                name=agency_data["name"],
                code=agency_data["code"],
                type=agency_data["type"],
                description=agency_data["description"],
                is_active=True,
                created_at=datetime.utcnow(),
                updated_at=datetime.utcnow()
            )
            session.add(agency)
            agencies_map[agency_data["code"]] = agency
            print(f"  Created agency: {agency_data['name']} ({agency_data['code']})")
    
    await session.commit()
    return agencies_map


async def migrate_regions_schema(session: AsyncSession):
    """Migrate regions table to remove agency_id column if it exists."""
    print("\nChecking regions table schema...")
    
    try:
        # Check if agency_id column exists
        result = await session.execute(text("""
            SELECT column_name 
            FROM information_schema.columns 
            WHERE table_name = 'regions' 
            AND column_name = 'agency_id'
        """))
        column_exists = result.scalar_one_or_none() is not None
        
        if column_exists:
            print("  Found agency_id column in regions table. Removing it...")
            
            # Drop foreign key constraint if it exists (find actual constraint name)
            await session.execute(text("""
                DO $$ 
                DECLARE
                    constraint_name text;
                BEGIN
                    -- Find and drop foreign key constraint
                    SELECT conname INTO constraint_name
                    FROM pg_constraint
                    WHERE conrelid = 'regions'::regclass
                    AND contype = 'f'
                    AND conkey::text LIKE '%agency_id%';
                    
                    IF constraint_name IS NOT NULL THEN
                        EXECUTE format('ALTER TABLE regions DROP CONSTRAINT IF EXISTS %I', constraint_name);
                    END IF;
                    
                    -- Find and drop unique constraint on (agency_id, code)
                    SELECT conname INTO constraint_name
                    FROM pg_constraint
                    WHERE conrelid = 'regions'::regclass
                    AND contype = 'u'
                    AND conkey::text LIKE '%agency_id%';
                    
                    IF constraint_name IS NOT NULL THEN
                        EXECUTE format('ALTER TABLE regions DROP CONSTRAINT IF EXISTS %I', constraint_name);
                    END IF;
                END $$;
            """))
            
            # Drop the column
            await session.execute(text("ALTER TABLE regions DROP COLUMN IF EXISTS agency_id"))
            
            await session.commit()
            print("  ✓ Successfully removed agency_id column from regions table")
        else:
            print("  Regions table schema is up to date (no agency_id column)")
            
    except Exception as e:
        await session.rollback()
        print(f"  Warning: Could not migrate regions schema: {str(e)}")
        print("  You may need to manually run: ALTER TABLE regions DROP COLUMN IF EXISTS agency_id;")


async def create_regions(session: AsyncSession):
    """Create regions (16 regions of Ghana)."""
    print("\nCreating regions...")
    regions_map = {}
    
    for region_data in REGIONS_DATA:
        # Check if region already exists
        result = await session.execute(
            select(Region).where(Region.code == region_data["code"])
        )
        existing = result.scalar_one_or_none()
        
        if existing:
            regions_map[region_data["code"]] = existing
            print(f"  Region {region_data['name']} ({region_data['code']}) already exists, skipping...")
        else:
            region = Region(
                id=uuid.uuid4(),
                name=region_data["name"],
                code=region_data["code"],
                created_at=datetime.utcnow(),
                updated_at=datetime.utcnow()
            )
            session.add(region)
            regions_map[region_data["code"]] = region
            print(f"  Created region: {region_data['name']} ({region_data['code']})")
    
    await session.commit()
    return regions_map


async def create_towns(session: AsyncSession, regions_map: dict):
    """Create towns within regions."""
    print("\nCreating towns...")
    
    for region_code, region in regions_map.items():
        # Find region name
        region_name = None
        for reg_data in REGIONS_DATA:
            if reg_data["code"] == region_code:
                region_name = reg_data["name"]
                break
        
        if region_name and region_name in TOWNS_DATA:
            towns = TOWNS_DATA[region_name]
            print(f"\n  Creating towns for {region_name} ({region_code})...")
            
            for town_name in towns:
                # Check if town already exists
                result = await session.execute(
                    select(Town).where(
                        Town.region_id == region.id,
                        Town.name == town_name
                    )
                )
                existing = result.scalar_one_or_none()
                
                if existing:
                    print(f"    Town {town_name} already exists, skipping...")
                else:
                    town_code = town_name.upper().replace(" ", "_")[:20]
                    town = Town(
                        id=uuid.uuid4(),
                        name=town_name,
                        region_id=region.id,
                        code=town_code,
                        created_at=datetime.utcnow(),
                        updated_at=datetime.utcnow()
                    )
                    session.add(town)
                    print(f"    Created town: {town_name}")
    
    await session.commit()


async def create_districts(session: AsyncSession, regions_map: dict):
    """Create districts within regions."""
    print("\nCreating districts...")
    
    for region_code, region in regions_map.items():
        # Find region name
        region_name = None
        for reg_data in REGIONS_DATA:
            if reg_data["code"] == region_code:
                region_name = reg_data["name"]
                break
        
        if region_name and region_name in DISTRICTS_DATA:
            districts = DISTRICTS_DATA[region_name]
            print(f"\n  Creating districts for {region_name} ({region_code})...")
            
            for district_name in districts:
                # Check if district already exists
                result = await session.execute(
                    select(District).where(
                        District.region_id == region.id,
                        District.name == district_name
                    )
                )
                existing = result.scalar_one_or_none()
                
                if existing:
                    print(f"    District {district_name} already exists, skipping...")
                else:
                    district_code = district_name.upper().replace(" ", "_").replace("-", "_")[:20]
                    district = District(
                        id=uuid.uuid4(),
                        name=district_name,
                        region_id=region.id,
                        code=district_code,
                        created_at=datetime.utcnow()
                    )
                    session.add(district)
                    print(f"    Created district: {district_name}")
    
    await session.commit()


async def create_super_admin(session: AsyncSession, agencies_map: dict):
    """Create super admin user for MRH."""
    print("\nCreating super admin user...")
    
    mrh_agency = agencies_map.get("MRH")
    if not mrh_agency:
        print("  ERROR: MRH agency not found!")
        return
    
    # Check if super admin already exists
    result = await session.execute(
        select(User).where(
            User.email == "admin@mrh.gov.gh",
            User.role == "super_admin"
        )
    )
    existing = result.scalar_one_or_none()
    
    if existing:
        print("  Super admin user already exists, skipping...")
        print(f"  Email: admin@mrh.gov.gh")
        print(f"  Password: (use existing password or reset)")
        return
    
    # Get Greater Accra region
    region_result = await session.execute(
        select(Region).where(Region.code == "GA")
    )
    region = region_result.scalar_one_or_none()
    
    super_admin = User(
        id=uuid.uuid4(),
        email="admin@mrh.gov.gh",
        password_hash=get_password_hash("Admin@123"),
        first_name="Super",
        last_name="Admin",
        phone="+233241234567",
        agency_id=mrh_agency.id,
        region_id=region.id if region else None,
        role="super_admin",
        employee_id="MRH-ADMIN-001",
        is_active=True,
        created_at=datetime.utcnow(),
        updated_at=datetime.utcnow()
    )
    
    session.add(super_admin)
    await session.commit()
    
    print("  ✓ Super admin user created successfully!")
    print(f"  Email: admin@mrh.gov.gh")
    print(f"  Password: Admin@123")
    print(f"  Role: super_admin")
    print(f"  Agency: {mrh_agency.name}")


async def main():
    """Main setup function."""
    print("=" * 60)
    print("RPMS Database Setup Script")
    print("=" * 60)
    print()
    
    async with AsyncSessionLocal() as session:
        try:
            # Migrate regions schema if needed (remove agency_id column)
            await migrate_regions_schema(session)
            
            # Create agencies
            agencies_map = await create_agencies(session)
            
            # Create regions (16 regions, independent of agencies)
            regions_map = await create_regions(session)
            
            # Create towns
            await create_towns(session, regions_map)
            
            # Create districts
            await create_districts(session, regions_map)
            
            # Create super admin
            await create_super_admin(session, agencies_map)
            
            print("\n" + "=" * 60)
            print("Setup completed successfully!")
            print("=" * 60)
            print("\nYou can now login with:")
            print("  Email: admin@mrh.gov.gh")
            print("  Password: Admin@123")
            print()
            
        except Exception as e:
            await session.rollback()
            print(f"\nERROR: {str(e)}")
            import traceback
            traceback.print_exc()
            raise
        finally:
            await engine.dispose()


if __name__ == "__main__":
    asyncio.run(main())

