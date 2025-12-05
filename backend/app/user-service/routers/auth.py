"""Authentication routes."""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from uuid import UUID
from shared.database.connection import get_db
from shared.auth.jwt_handler import create_access_token, create_refresh_token, decode_token
from repositories.user_repository import UserRepository
from schemas.user_schemas import LoginRequest, LoginResponse, UserCreate, UserResponse, RefreshTokenRequest

router = APIRouter()

# Use bcrypt directly instead of passlib to avoid compatibility issues
try:
    import bcrypt
    USE_BCRYPT_DIRECTLY = True
except ImportError:
    # Fallback to passlib if bcrypt is not available
    from passlib.context import CryptContext
    pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
    USE_BCRYPT_DIRECTLY = False


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify password against hash."""
    if not plain_password or not hashed_password:
        return False
    
    # Try bcrypt directly first (faster)
    if USE_BCRYPT_DIRECTLY:
        try:
            # Ensure password is bytes
            password_bytes = plain_password.encode('utf-8') if isinstance(plain_password, str) else plain_password
            hash_bytes = hashed_password.encode('utf-8') if isinstance(hashed_password, str) else hashed_password
            
            # Truncate password to 72 bytes if necessary (bcrypt limit)
            if len(password_bytes) > 72:
                password_bytes = password_bytes[:72]
            
            # Verify the password
            return bcrypt.checkpw(password_bytes, hash_bytes)
        except (ValueError, TypeError):
            # If bcrypt verification fails (e.g., invalid hash format), try passlib as fallback
            try:
                from passlib.context import CryptContext
                pwd_context_fallback = CryptContext(schemes=["bcrypt"], deprecated="auto")
                return pwd_context_fallback.verify(plain_password, hashed_password)
            except Exception:
                return False
        except Exception:
            # Try passlib as fallback for any other errors
            try:
                from passlib.context import CryptContext
                pwd_context_fallback = CryptContext(schemes=["bcrypt"], deprecated="auto")
                return pwd_context_fallback.verify(plain_password, hashed_password)
            except Exception:
                return False
    else:
        # Use passlib
        try:
            return pwd_context.verify(plain_password, hashed_password)
        except Exception:
            return False


def get_password_hash(password: str) -> str:
    """Hash password."""
    if USE_BCRYPT_DIRECTLY:
        # Ensure password is bytes
        if isinstance(password, str):
            password = password.encode('utf-8')
        # Truncate password to 72 bytes if necessary (bcrypt limit)
        if len(password) > 72:
            password = password[:72]
        salt = bcrypt.gensalt()
        hashed = bcrypt.hashpw(password, salt)
        return hashed.decode('utf-8')
    else:
        return pwd_context.hash(password)


@router.post("/login", response_model=LoginResponse)
async def login(
    login_data: LoginRequest,
    db: AsyncSession = Depends(get_db)
):
    """User login endpoint."""
    repository = UserRepository(db)
    user = await repository.get_by_email(login_data.email)
    
    if not user or not verify_password(login_data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password"
        )
    
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User account is inactive"
        )
    
    # Create tokens
    token_data = {
        "userId": str(user.id),
        "email": user.email,
        "role": user.role,
        "agencyId": str(user.agency_id),
    }
    if user.region_id:
        token_data["regionId"] = str(user.region_id)
    
    access_token = create_access_token(token_data)
    refresh_token = create_refresh_token(token_data)
    
    return LoginResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        user=UserResponse.model_validate(user)
    )


@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def register(
    user_data: UserCreate,
    db: AsyncSession = Depends(get_db)
):
    """User registration endpoint."""
    repository = UserRepository(db)
    
    # Check if user already exists
    existing_user = await repository.get_by_email(user_data.email)
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User with this email already exists"
        )
    
    # Hash password
    user_dict = user_data.model_dump()
    user_dict["password_hash"] = get_password_hash(user_dict.pop("password"))
    
    user = await repository.create(user_dict)
    return user


@router.post("/refresh", response_model=LoginResponse)
async def refresh(
    refresh_data: RefreshTokenRequest,
    db: AsyncSession = Depends(get_db)
):
    """Refresh access token using refresh token."""
    refresh_token = refresh_data.refresh_token
    
    # Decode and verify refresh token
    payload = decode_token(refresh_token)
    if not payload:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired refresh token"
        )
    
    # Verify it's a refresh token
    if payload.get("type") != "refresh":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token type"
        )
    
    # Get user from database
    repository = UserRepository(db)
    user_id = payload.get("userId")
    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token payload"
        )
    
    try:
        user = await repository.get_by_id(UUID(user_id))
    except (ValueError, TypeError):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid user ID in token"
        )
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found"
        )
    
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User account is inactive"
        )
    
    # Create new tokens
    token_data = {
        "userId": str(user.id),
        "email": user.email,
        "role": user.role,
        "agencyId": str(user.agency_id),
    }
    if user.region_id:
        token_data["regionId"] = str(user.region_id)
    
    access_token = create_access_token(token_data)
    new_refresh_token = create_refresh_token(token_data)
    
    return LoginResponse(
        access_token=access_token,
        refresh_token=new_refresh_token,
        user=UserResponse.model_validate(user)
    )

