from datetime import datetime

from pydantic import BaseModel, Field


class PredictRequest(BaseModel):
    text: str = Field(..., min_length=20, description="News content to classify")


class PredictResponse(BaseModel):
    label: str
    confidence: float
    reason: str


class PredictionLog(BaseModel):
    text: str
    label: str
    confidence: float
    reason: str
    created_at: datetime


class SignupRequest(BaseModel):
    name: str = Field(..., min_length=2)
    email: str = Field(..., min_length=5)
    password: str = Field(..., min_length=6)


class LoginRequest(BaseModel):
    email: str
    password: str


class ForgotPasswordRequest(BaseModel):
    email: str


class ResetPasswordRequest(BaseModel):
    token: str
    new_password: str = Field(..., min_length=6)


class UserOut(BaseModel):
    id: str
    name: str
    email: str
    credits: int


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class MessageResponse(BaseModel):
    message: str


class ResetTokenResponse(MessageResponse):
    reset_token: str


class DashboardHistoryItem(BaseModel):
    id: str
    text: str
    label: str
    confidence: float
    reason: str
    created_at: datetime


class DashboardSummary(BaseModel):
    total_searches: int
    fake_count: int
    real_count: int
    credits_remaining: int
    recent_searches: list[DashboardHistoryItem]
    chart_labels: list[str]
    chart_values: list[int]


class DashboardHistoryResponse(BaseModel):
    items: list[DashboardHistoryItem]
    total: int
    page: int
    page_size: int
