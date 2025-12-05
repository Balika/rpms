# RPMS Backend

Road Project Monitoring System - Backend Microservices

## Architecture

The backend follows a microservices architecture with the following services:

- **API Gateway** (Port 8000) - Routes requests to appropriate microservices
- **Project Monitoring Service** (Port 8001) - Project and progress management
- **User Service** (Port 8002) - User management and authentication
- **Media Service** (Port 8003) - Media file management
- **Financial Service** (Port 8004) - IPC, payments, and budget management

## Tech Stack

- **FastAPI** - Python web framework
- **PostgreSQL** - Primary database
- **Redis** - Caching and session management
- **SQLAlchemy** - ORM
- **Pydantic** - Data validation
- **Docker** - Containerization

## Getting Started

### Prerequisites

- Docker and Docker Compose
- Python 3.11+

### Running with Docker Compose

1. Navigate to the backend directory:
```bash
cd backend
```

2. Start all services:
```bash
docker-compose up -d
```

3. Check service health:
```bash
curl http://localhost:8000/health
```

### Running Services Individually

Each service can be run independently:

```bash
cd app/project-monitoring-service
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8001
```

## Project Structure

```
backend/
├── app/                      # Microservices
│   ├── api-gateway/         # API Gateway service
│   ├── project-monitoring-service/
│   ├── user-service/
│   ├── media-service/
│   └── financial-service/
├── shared/                   # Shared modules
│   ├── database/            # Database connection and init
│   ├── auth/                # Authentication utilities
│   └── config/              # Configuration
└── docker-compose.yml       # Docker Compose configuration
```

## Environment Variables

Each service uses environment variables for configuration. See individual service Dockerfiles and docker-compose.yml for details.

## API Documentation

Once services are running, API documentation is available at:
- API Gateway: http://localhost:8000/docs
- Project Service: http://localhost:8001/docs
- User Service: http://localhost:8002/docs
- Media Service: http://localhost:8003/docs
- Financial Service: http://localhost:8004/docs

