"""Project Monitoring Service main application."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import sys
import os

# Add backend root to path for shared modules
# In Docker: /app/main.py -> /app
# Locally: backend/app/project-monitoring-service/main.py -> backend
backend_root = os.path.dirname(os.path.abspath(__file__))
# Go up to backend root (works for both Docker and local)
if not os.path.exists(os.path.join(backend_root, 'shared')):
    # Try going up one level (local development)
    backend_root = os.path.dirname(backend_root)
    if not os.path.exists(os.path.join(backend_root, 'shared')):
        # Try going up another level (if in app/ subdirectory)
        backend_root = os.path.dirname(backend_root)
if os.path.exists(os.path.join(backend_root, 'shared')):
    sys.path.insert(0, backend_root)

from shared.database.connection import engine, Base
from routers import (
    projects,
    progress,
    milestones,
    contractors,
    funding_sources,
    related_projects,
    variation_orders
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Lifespan context manager for startup and shutdown."""
    # Startup: Initialize database tables
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield
    # Shutdown: Close database connections
    await engine.dispose()


app = FastAPI(
    title="Project Monitoring Service",
    description="Microservice for project and progress monitoring",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv("CORS_ORIGINS", "http://localhost:3000").split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(projects.router, prefix="/api/v1/projects", tags=["projects"])
app.include_router(progress.router, prefix="/api/v1/progress", tags=["progress"])
app.include_router(milestones.router, prefix="/api/v1/milestones", tags=["milestones"])
app.include_router(contractors.router, prefix="/api/v1/contractors", tags=["contractors"])
app.include_router(funding_sources.router, prefix="/api/v1/funding-sources", tags=["funding-sources"])
app.include_router(related_projects.router, prefix="/api/v1/related-projects", tags=["related-projects"])
app.include_router(variation_orders.router, prefix="/api/v1/variation-orders", tags=["variation-orders"])


@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {"status": "healthy", "service": "project-monitoring-service"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)

