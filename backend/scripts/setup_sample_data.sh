#!/bin/bash
# Setup script for initializing sample data in the RPMS database
# This script runs the Python setup script

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"

echo "RPMS Database Setup Script"
echo "=========================="
echo ""

# Check if Python is available
if ! command -v python3 &> /dev/null && ! command -v python &> /dev/null; then
    echo "Error: python3 or python is not installed"
    exit 1
fi

# Determine Python command
if command -v python3 &> /dev/null; then
    PYTHON_CMD=python
else
    PYTHON_CMD=python
fi

# Check for required dependencies
echo "Checking dependencies..."
MISSING_DEPS=0

if ! $PYTHON_CMD -c "import greenlet" 2>/dev/null; then
    MISSING_DEPS=1
fi

if ! $PYTHON_CMD -c "import bcrypt" 2>/dev/null; then
    MISSING_DEPS=1
fi

if [ $MISSING_DEPS -eq 1 ]; then
    echo "Warning: Some required libraries are not installed."
    echo "Installing required dependencies..."
    if [ -f "$SCRIPT_DIR/requirements.txt" ]; then
        $PYTHON_CMD -m pip install -r "$SCRIPT_DIR/requirements.txt" --quiet
    else
        $PYTHON_CMD -m pip install greenlet sqlalchemy[asyncio] asyncpg bcrypt --quiet
    fi
    if [ $? -ne 0 ]; then
        echo "Error: Failed to install dependencies. Please install manually:"
        echo "  pip install greenlet sqlalchemy[asyncio] asyncpg bcrypt"
        exit 1
    fi
    echo "Dependencies installed successfully."
fi

# Check if database is accessible
if [ -z "$DATABASE_URL" ]; then
    export DATABASE_URL="postgresql+asyncpg://postgres:postgres@localhost:5432/rpms"
    echo "Using default DATABASE_URL: $DATABASE_URL"
fi

# Change to backend directory
cd "$BACKEND_DIR"

# Run the Python script
$PYTHON_CMD scripts/setup_sample_data.py

echo ""
echo "Setup completed!"

