"""User Service main application."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import sys
import os

# Add backend root to path for shared modules
# In Docker: /app/main.py -> /app
# Locally: backend/app/user-service/main.py -> backend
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
from routers import auth, users, agencies, regions, towns, districts


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Lifespan context manager for startup and shutdown."""
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield
    await engine.dispose()


app = FastAPI(
    title="User Service",
    description="Microservice for user management and authentication",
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
app.include_router(auth.router, prefix="/api/v1/auth", tags=["authentication"])
app.include_router(users.router, prefix="/api/v1/users", tags=["users"])
app.include_router(agencies.router, prefix="/api/v1/agencies", tags=["agencies"])
app.include_router(regions.router, prefix="/api/v1/regions", tags=["regions"])
app.include_router(towns.router, prefix="/api/v1/towns", tags=["towns"])
app.include_router(districts.router, prefix="/api/v1/districts", tags=["districts"])


@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {"status": "healthy", "service": "user-service"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8002)

