-- Migration: Add updated_at column to districts table
-- This migration adds the missing updated_at column to the districts table

-- Add updated_at column if it doesn't exist
ALTER TABLE districts 
ADD COLUMN IF NOT EXISTS updated_at DATE DEFAULT CURRENT_DATE;

-- Update existing rows to set updated_at to created_at if it's NULL
UPDATE districts 
SET updated_at = created_at 
WHERE updated_at IS NULL;

-- Set default and on update behavior (PostgreSQL doesn't support ON UPDATE, so we'll handle this in application code)
ALTER TABLE districts 
ALTER COLUMN updated_at SET DEFAULT CURRENT_DATE;

