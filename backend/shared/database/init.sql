-- PostgreSQL Database Initialization Script
-- This script initializes the RPMS database schema

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create database if not exists (handled by docker-compose)
-- CREATE DATABASE rpms;

-- Connect to the database
\c rpms;

-- Create enums for type safety
DO $$ BEGIN
    CREATE TYPE agency_type AS ENUM ('GHA', 'DUR', 'DFR');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE user_role AS ENUM ('field_staff', 'regional_manager', 'agency_admin', 'ministry_official', 'super_admin');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE project_type AS ENUM ('new_construction', 'rehabilitation', 'maintenance', 'upgrade');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE road_class AS ENUM ('trunk', 'urban', 'feeder', 'highway', 'inter_regional');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE priority_level AS ENUM ('critical', 'high', 'medium', 'low');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE project_status AS ENUM ('planning', 'tender', 'construction', 'suspended', 'completed', 'abandoned');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE ipc_status AS ENUM ('pending', 'approved', 'rejected', 'paid');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE media_type AS ENUM ('image', 'video', 'document', 'audio');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Note: Actual table creation will be handled by Alembic migrations
-- This file is for initial database setup only

