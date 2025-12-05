"""Shared configuration settings."""

from pydantic_settings import BaseSettings
from typing import Optional


class Settings(BaseSettings):
    """Application settings."""
    
    # Application
    app_name: str = "RPMS"
    debug: bool = False
    environment: str = "development"
    
    # Database
    database_url: str = "postgresql+asyncpg://postgres:postgres@localhost:5432/rpms"
    
    # JWT
    jwt_secret_key: str = "your-secret-key-change-in-production"
    access_token_expire_minutes: int = 60
    refresh_token_expire_days: int = 7
    
    # Redis
    redis_url: str = "redis://localhost:6379"
    
    # Media Service
    media_service_url: str = "http://media-service:8003"
    media_storage_path: str = "/app/storage"
    max_file_size: int = 100 * 1024 * 1024  # 100MB
    
    # CORS
    cors_origins: list[str] = ["http://localhost:3000", "http://localhost:3001"]
    
    # API Gateway
    api_gateway_url: str = "http://api-gateway:8000"
    
    class Config:
        env_file = ".env"
        case_sensitive = False


settings = Settings()

