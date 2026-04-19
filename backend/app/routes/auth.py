from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from bson import ObjectId

from app.config import get_settings
from app.database import get_reset_tokens_collection, get_users_collection
from app.models.schemas import (
    AuthResponse,
    ForgotPasswordRequest,
    LoginRequest,
    MessageResponse,
    ResetPasswordRequest,
    SignupRequest,
    ResetTokenResponse,
    UserOut,
)
from app.security import (
    create_access_token,
    create_reset_token,
    decode_access_token,
    hash_password,
    hash_reset_token,
    verify_password,
)


router = APIRouter(prefix="/api/auth", tags=["auth"])
security = HTTPBearer(auto_error=False)
settings = get_settings()


def _serialize_user(user: dict) -> UserOut:
    return UserOut(
        id=str(user["_id"]),
        name=user["name"],
        email=user["email"],
        credits=int(user.get("credits", settings.default_credits)),
    )


async def get_current_user(credentials: HTTPAuthorizationCredentials | None = Depends(security)) -> dict:
    if credentials is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Not authenticated")

    try:
        payload = decode_access_token(credentials.credentials)
        user_id = payload.get("sub")
    except Exception:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid or expired token")

    if not user_id:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")

    user = await get_users_collection().find_one({"_id": ObjectId(user_id)})
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found")
    return user


@router.post("/signup", response_model=AuthResponse)
async def signup(payload: SignupRequest) -> AuthResponse:
    email = payload.email.strip().lower()
    existing = await get_users_collection().find_one({"email": email})
    if existing:
        raise HTTPException(status_code=400, detail="Email is already registered")

    user_document = {
        "name": payload.name.strip(),
        "email": email,
        "password_hash": hash_password(payload.password),
        "credits": settings.default_credits,
        "created_at": datetime.now(timezone.utc),
    }
    result = await get_users_collection().insert_one(user_document)
    user_document["_id"] = result.inserted_id
    token = create_access_token(str(result.inserted_id))
    return AuthResponse(access_token=token, user=_serialize_user(user_document))


@router.post("/login", response_model=AuthResponse)
async def login(payload: LoginRequest) -> AuthResponse:
    email = payload.email.strip().lower()
    user = await get_users_collection().find_one({"email": email})
    if not user or not verify_password(payload.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    token = create_access_token(str(user["_id"]))
    return AuthResponse(access_token=token, user=_serialize_user(user))


@router.get("/me", response_model=UserOut)
async def me(current_user: dict = Depends(get_current_user)) -> UserOut:
    return _serialize_user(current_user)


@router.post("/forgot-password", response_model=ResetTokenResponse)
async def forgot_password(payload: ForgotPasswordRequest) -> dict:
    email = payload.email.strip().lower()
    user = await get_users_collection().find_one({"email": email})
    if not user:
        return MessageResponse(message="If the account exists, a reset token was generated.")

    raw_token, hashed_token = create_reset_token()
    await get_reset_tokens_collection().insert_one(
        {
            "user_id": user["_id"],
            "token_hash": hashed_token,
            "expires_at": datetime.now(timezone.utc) + timedelta(minutes=settings.reset_token_expire_minutes),
            "created_at": datetime.now(timezone.utc),
            "used": False,
        }
    )
    return {
        "message": "Reset token generated. In a production app, email this token to the user.",
        "reset_token": raw_token,
    }


@router.post("/reset-password", response_model=MessageResponse)
async def reset_password(payload: ResetPasswordRequest) -> MessageResponse:
    token_hash = hash_reset_token(payload.token)
    reset_record = await get_reset_tokens_collection().find_one({"token_hash": token_hash, "used": False})
    if not reset_record:
        raise HTTPException(status_code=400, detail="Invalid or expired reset token")

    if reset_record["expires_at"] < datetime.now(timezone.utc):
        raise HTTPException(status_code=400, detail="Reset token expired")

    await get_users_collection().update_one(
        {"_id": reset_record["user_id"]},
        {"$set": {"password_hash": hash_password(payload.new_password)}},
    )
    await get_reset_tokens_collection().update_one(
        {"_id": reset_record["_id"]},
        {"$set": {"used": True}},
    )
    return MessageResponse(message="Password updated successfully")
