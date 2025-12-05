# Setup Sample Data Script

This script initializes the RPMS database with sample data including:

- **Agencies**: MRH, GHA, DUR, DFR, GRFS, RMTF
- **Regions**: 16 regions of Ghana (independent of agencies)
- **Towns**: Major towns within regions
- **Districts**: Major districts within regions
- **Super Admin User**: Initial super administrator account

## Prerequisites

1. PostgreSQL database must be running and accessible
2. Database must be initialized (tables created via SQLAlchemy)
3. Python 3.8+ with required dependencies installed

### Installing Dependencies

Install the required dependencies for the script:

```bash
cd backend/scripts
pip install -r requirements.txt
```

Or install the dependencies globally:

```bash
pip install sqlalchemy[asyncio] asyncpg greenlet passlib[bcrypt]
```

## Usage

### Option 1: Using the Shell Script (Recommended)

```bash
cd backend
chmod +x scripts/setup_sample_data.sh
./scripts/setup_sample_data.sh
```

### Option 2: Using Python Directly

```bash
cd backend
python3 scripts/setup_sample_data.py
```

### Option 3: Using Docker

If running in Docker, execute the script inside the container:

```bash
docker exec -it rpms-user-service python3 /app/scripts/setup_sample_data.py
```

## Environment Variables

The script uses the following environment variable (optional):

- `DATABASE_URL`: PostgreSQL connection string
  - Default: `postgresql+asyncpg://postgres:postgres@localhost:5432/rpms`

## Default Super Admin Credentials

After running the script, you can login with:

- **Email**: `admin@mrh.gov.gh`
- **Password**: `Admin@123`
- **Role**: `super_admin`

**⚠️ IMPORTANT**: Change the default password after first login!

## What Gets Created

### Agencies (6)
- Ministry of Roads and Highways (MRH)
- Ghana Highway Authority (GHA)
- Department of Urban Roads (DUR)
- Department of Feeder Roads (DFR)
- Ghana Road Fund Secretariat (GRFS)
- Road Maintenance Trust Fund (RMTF)

### Regions (16 total)
16 regions of Ghana (independent of agencies):
- Greater Accra
- Ashanti
- Western
- Eastern
- Central
- Volta
- Northern
- Upper East
- Upper West
- Western North
- Ahafo
- Bono
- Bono East
- Oti
- Savannah
- North East

### Towns
Major towns are created within their respective regions (e.g., Accra, Kumasi, Takoradi, etc.)

### Districts
Major districts are created within their respective regions

## Notes

- The script is idempotent - it can be run multiple times safely
- Existing records are skipped (not duplicated)
- All data is created with proper foreign key relationships

## Troubleshooting

### Import Errors
If you encounter import errors, ensure you're running the script from the correct directory and that all dependencies are installed:

```bash
cd backend/app/user-service
pip install -r requirements.txt
```

### Database Connection Errors
Verify your database is running and accessible:

```bash
# Check if PostgreSQL is running
psql -U postgres -d rpms -c "SELECT 1;"
```

### Permission Errors
Ensure the database user has CREATE and INSERT permissions.

### Schema Migration Errors
If you encounter errors about `agency_id` in the `regions` table, the script will automatically attempt to migrate the schema. If automatic migration fails, you can manually run:

```sql
-- Connect to your database
psql -U postgres -d rpms

-- Remove agency_id column from regions table
ALTER TABLE regions DROP CONSTRAINT IF EXISTS regions_agency_id_fkey;
ALTER TABLE regions DROP CONSTRAINT IF EXISTS regions_agency_id_code_key;
ALTER TABLE regions DROP COLUMN IF EXISTS agency_id;
```

The script now includes automatic schema migration to handle this.

