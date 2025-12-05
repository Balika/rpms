"""Media management routes."""

from fastapi import APIRouter, Depends, UploadFile, File, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List
from uuid import UUID
import os
import shutil
from pathlib import Path

from shared.database.connection import get_db
from shared.auth.dependencies import get_current_user
from repositories.media_repository import MediaRepository
from schemas.media_schemas import MediaResponse

router = APIRouter()

STORAGE_PATH = os.getenv("MEDIA_STORAGE_PATH", "/app/storage")
MAX_FILE_SIZE = int(os.getenv("MAX_FILE_SIZE", "104857600"))  # 100MB


@router.post("", response_model=MediaResponse, status_code=status.HTTP_201_CREATED)
async def upload_media(
    project_id: UUID,
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Upload media file."""
    # Validate file size
    file_content = await file.read()
    if len(file_content) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"File size exceeds maximum allowed size of {MAX_FILE_SIZE} bytes"
        )
    
    # Save file
    file_extension = Path(file.filename).suffix
    file_id = UUID()
    filename = f"{file_id}{file_extension}"
    file_path = os.path.join(STORAGE_PATH, filename)
    
    os.makedirs(STORAGE_PATH, exist_ok=True)
    with open(file_path, "wb") as f:
        f.write(file_content)
    
    # Create media record
    repository = MediaRepository(db)
    media_data = {
        "id": file_id,
        "project_id": project_id,
        "filename": filename,
        "original_filename": file.filename,
        "file_path": file_path,
        "file_type": file.content_type.split("/")[0] if file.content_type else "unknown",
        "mime_type": file.content_type or "application/octet-stream",
        "file_size": len(file_content),
        "uploaded_by": current_user["userId"],
    }
    
    media = await repository.create(media_data)
    return media


@router.get("/project/{project_id}", response_model=List[MediaResponse])
async def get_project_media(
    project_id: UUID,
    skip: int = 0,
    limit: int = 100,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Get all media for a project."""
    repository = MediaRepository(db)
    media_list = await repository.get_by_project_id(project_id, skip, limit)
    return media_list


@router.get("/{media_id}/download")
async def download_media(
    media_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Download media file."""
    repository = MediaRepository(db)
    media = await repository.get_by_id(media_id)
    
    if media is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Media not found"
        )
    
    if not os.path.exists(media.file_path):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Media file not found on disk"
        )
    
    return FileResponse(
        media.file_path,
        filename=media.original_filename,
        media_type=media.mime_type
    )

