"""Financial Service main application."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import sys
import os

# Add backend root to path for shared modules
# In Docker: /app/main.py -> /app
# Locally: backend/app/financial-service/main.py -> backend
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
from routers import ipcs, payments, budgets


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Lifespan context manager for startup and shutdown."""
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield
    await engine.dispose()


app = FastAPI(
    title="Financial Service",
    description="Microservice for financial management, IPCs, and payments",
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
app.include_router(ipcs.router, prefix="/api/v1/ipcs", tags=["ipcs"])
app.include_router(payments.router, prefix="/api/v1/payments", tags=["payments"])
app.include_router(budgets.router, prefix="/api/v1/budgets", tags=["budgets"])


@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {"status": "healthy", "service": "financial-service"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8004)

