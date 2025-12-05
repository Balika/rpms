"""API Gateway main application."""

from fastapi import FastAPI, Request, HTTPException, status, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
import httpx
import os
import sys
from contextlib import asynccontextmanager

# Add parent directories to path for shared modules
backend_root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, backend_root)

from shared.auth.dependencies import get_current_user
from shared.auth.jwt_handler import decode_token

# Service URLs
PROJECT_SERVICE_URL = os.getenv("PROJECT_SERVICE_URL", "http://project-monitoring-service:8001")
USER_SERVICE_URL = os.getenv("USER_SERVICE_URL", "http://user-service:8002")
MEDIA_SERVICE_URL = os.getenv("MEDIA_SERVICE_URL", "http://media-service:8003")
FINANCIAL_SERVICE_URL = os.getenv("FINANCIAL_SERVICE_URL", "http://financial-service:8004")

# Service routing map
SERVICE_ROUTES = {
    "/api/v1/projects": PROJECT_SERVICE_URL,
    "/api/v1/progress": PROJECT_SERVICE_URL,
    "/api/v1/users": USER_SERVICE_URL,
    "/api/v1/auth": USER_SERVICE_URL,
    "/api/v1/agencies": USER_SERVICE_URL,
    "/api/v1/regions": USER_SERVICE_URL,
    "/api/v1/towns": USER_SERVICE_URL,
    "/api/v1/districts": USER_SERVICE_URL,
    "/api/v1/media": MEDIA_SERVICE_URL,
    "/api/v1/ipcs": FINANCIAL_SERVICE_URL,
    "/api/v1/payments": FINANCIAL_SERVICE_URL,
    "/api/v1/financial": FINANCIAL_SERVICE_URL,
    "/api/v1/contractors": PROJECT_SERVICE_URL,
    "/api/v1/funding-sources": PROJECT_SERVICE_URL,
    "/api/v1/related-projects": PROJECT_SERVICE_URL,
    "/api/v1/variation-orders": PROJECT_SERVICE_URL,
}

# Public routes that don't require authentication
PUBLIC_ROUTES = [
    "/health",
    "/api/v1/auth/login",
    "/api/v1/auth/register",
]

security = HTTPBearer(auto_error=False)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Lifespan context manager for startup and shutdown."""
    # Startup
    yield
    # Shutdown


app = FastAPI(
    title="RPMS API Gateway",
    description="API Gateway for Road Project Monitoring System",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Configure based on environment
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


async def forward_request(
    path: str,
    method: str,
    request: Request,
    service_url: str
) -> JSONResponse:
    """Forward request to appropriate microservice.
    
    Args:
        path: The full path to forward (e.g., "/api/v1/auth/login")
        method: HTTP method
        request: Original FastAPI request
        service_url: Base URL of the target microservice
    """
    # Ensure path starts with /
    if not path.startswith("/"):
        path = f"/{path}"
    
    url = f"{service_url}{path}"
    
    # Get request body if present
    # Read body once and reuse it
    body = None
    if method in ["POST", "PUT", "PATCH"]:
        try:
            body = await request.body()
            # If body is empty bytes, set to None
            if body == b"":
                body = None
        except Exception:
            body = None
    
    # Get headers (excluding host and content-length which will be recalculated)
    headers = {k: v for k, v in request.headers.items() 
               if k.lower() not in ["host", "content-length", "connection"]}
    
    # Ensure Content-Type is set for POST/PUT/PATCH with body
    if body and "content-type" not in {k.lower(): v for k, v in headers.items()}:
        headers["Content-Type"] = "application/json"
    
    async with httpx.AsyncClient() as client:
        try:
            response = await client.request(
                method=method,
                url=url,
                content=body,
                headers=headers,
                params=dict(request.query_params),
                timeout=30.0,
                follow_redirects=True,
            )
            
            # Parse response content
            content_type = response.headers.get("content-type", "")
            if content_type.startswith("application/json"):
                try:
                    content = response.json()
                except Exception:
                    content = {"data": response.text, "error": "Invalid JSON response"}
            else:
                content = {"data": response.text}
            
            # Filter response headers
            response_headers = {
                k: v for k, v in response.headers.items() 
                if k.lower() not in ["content-length", "transfer-encoding", "connection"]
            }
            
            return JSONResponse(
                content=content,
                status_code=response.status_code,
                headers=response_headers,
            )
        except httpx.ConnectError as e:
            raise HTTPException(
                status_code=503,
                detail=f"Service connection error: {str(e)}. Service: {service_url}, Path: {path}"
            )
        except httpx.TimeoutException as e:
            raise HTTPException(
                status_code=504,
                detail=f"Service timeout: {str(e)}. Service: {service_url}, Path: {path}"
            )
        except httpx.RequestError as e:
            raise HTTPException(
                status_code=503,
                detail=f"Service unavailable: {str(e)}. Service: {service_url}, Path: {path}"
            )


@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {"status": "healthy", "service": "api-gateway"}


def is_public_route(path: str) -> bool:
    """Check if route is public (doesn't require authentication)."""
    return any(path.startswith(route) for route in PUBLIC_ROUTES)


async def verify_authentication(request: Request):
    """Verify authentication for protected routes."""
    # Get the path from the request
    full_path = request.url.path
    if not full_path.startswith("/"):
        full_path = f"/{full_path}"
    
    # Skip authentication for public routes
    if is_public_route(full_path):
        return
    
    # Check for authorization header
    auth_header = request.headers.get("Authorization")
    if not auth_header:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Extract token
    if not auth_header.startswith("Bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication scheme",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    token = auth_header.split(" ")[1]
    
    # Verify token
    payload = decode_token(token)
    if payload is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        )


@app.api_route("/{path:path}", methods=["GET", "POST", "PUT", "PATCH", "DELETE"])
async def gateway_route(path: str, request: Request):
    """Route requests to appropriate microservices.
    
    All routes except public routes require authentication.
    This catch-all route handles all requests that don't match explicit routes above.
    
    Args:
        path: The path parameter from the route (e.g., "api/v1/auth/login" for "/api/v1/auth/login")
        request: The FastAPI request object
    """
    # Get the full path from the request URL (this is the authoritative source)
    # The path parameter might not include the leading slash, so we use request.url.path
    full_path = request.url.path
    
    # Ensure path starts with /
    if not full_path.startswith("/"):
        full_path = f"/{full_path}"
    
    # Verify authentication for protected routes
    await verify_authentication(request)
    
    # Find matching service (check longest prefix first for more specific routes)
    service_url = None
    service_path = full_path  # Forward full path since services have routes mounted with full prefix
    matched_prefix = ""
    
    # Sort routes by length (longest first) to match more specific routes first
    # This ensures "/api/v1/auth" matches before "/api/v1" if both exist
    sorted_routes = sorted(SERVICE_ROUTES.items(), key=lambda x: len(x[0]), reverse=True)
    
    for route_prefix, url in sorted_routes:
        if full_path.startswith(route_prefix):
            service_url = url
            # Keep the full path since services have routes mounted with full prefix
            # Example: /api/v1/auth/login -> forward as /api/v1/auth/login to user-service
            # The user-service router is mounted at /api/v1/auth, so it expects /api/v1/auth/login
            service_path = full_path
            matched_prefix = route_prefix
            break
    
    if service_url is None:
        available_routes = ", ".join(SERVICE_ROUTES.keys())
        raise HTTPException(
            status_code=404, 
            detail=f"Route not found: {full_path}. Available route prefixes: {available_routes}"
        )
    
    # Forward request to the service with the full path
    # The service_path should be the complete path including the prefix
    # e.g., /api/v1/auth/login -> http://user-service:8002/api/v1/auth/login
    try:
        return await forward_request(service_path, request.method, request, service_url)
    except HTTPException:
        # Re-raise HTTP exceptions (like 503, 504) as-is
        raise
    except Exception as e:
        raise HTTPException(
            status_code=503,
            detail=f"Gateway error: {str(e)}. Service: {service_url}, Path: {service_path}"
        )


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

