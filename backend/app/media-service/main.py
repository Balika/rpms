"""Media Service main application."""

from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from contextlib import asynccontextmanager
import sys
import os

# Add backend root to path for shared modules
# In Docker: /app/main.py -> /app
# Locally: backend/app/media-service/main.py -> backend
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

from routers import media


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Lifespan context manager for startup and shutdown."""
    # Create storage directory if it doesn't exist
    storage_path = os.getenv("MEDIA_STORAGE_PATH", "/app/storage")
    os.makedirs(storage_path, exist_ok=True)
    yield


app = FastAPI(
    title="Media Service",
    description="Microservice for media file management",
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
app.include_router(media.router, prefix="/api/v1/media", tags=["media"])


@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {"status": "healthy", "service": "media-service"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8003)

