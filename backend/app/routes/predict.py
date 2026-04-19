from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException

from app.config import get_settings
from app.database import get_predictions_collection, get_users_collection
from app.models.schemas import PredictRequest, PredictResponse
from app.routes.auth import get_current_user
from app.services.classifier import classifier


router = APIRouter(prefix="/api", tags=["prediction"])
settings = get_settings()


@router.post("/predict", response_model=PredictResponse)
async def predict_news(payload: PredictRequest, current_user: dict = Depends(get_current_user)) -> PredictResponse:
    text = payload.text.strip()
    if len(text) < 20:
        raise HTTPException(status_code=400, detail="Text is too short for reliable prediction.")

    user_credits = int(current_user.get("credits", settings.default_credits))
    if user_credits <= 0:
        raise HTTPException(status_code=403, detail="No credits remaining. Please replenish credits to continue.")

    label, confidence, reason = classifier.predict(text)

    document = {
        "user_id": current_user["_id"],
        "text": text,
        "label": label,
        "confidence": confidence,
        "reason": reason,
        "created_at": datetime.now(timezone.utc),
    }
    await get_predictions_collection().insert_one(document)
    await get_users_collection().update_one(
        {"_id": current_user["_id"]},
        {"$inc": {"credits": -1}},
    )

    return PredictResponse(label=label, confidence=confidence, reason=reason)


@router.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok"}
