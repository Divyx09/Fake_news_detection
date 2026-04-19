from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, Query

from app.config import get_settings
from app.database import get_predictions_collection, get_users_collection
from app.models.schemas import DashboardHistoryItem, DashboardHistoryResponse, DashboardSummary
from app.routes.auth import get_current_user


router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])
settings = get_settings()


def _serialize_history_item(item: dict) -> DashboardHistoryItem:
    return DashboardHistoryItem(
        id=str(item["_id"]),
        text=item["text"],
        label=item["label"],
        confidence=float(item["confidence"]),
        reason=item["reason"],
        created_at=item["created_at"],
    )


@router.get("/summary", response_model=DashboardSummary)
async def summary(current_user: dict = Depends(get_current_user)) -> DashboardSummary:
    user_id = current_user["_id"]
    user = await get_users_collection().find_one({"_id": user_id})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    cursor = get_predictions_collection().find({"user_id": user_id}).sort("created_at", -1).limit(8)
    history = [
        _serialize_history_item(item)
        async for item in cursor
    ]

    total_searches = await get_predictions_collection().count_documents({"user_id": user_id})
    fake_count = await get_predictions_collection().count_documents({"user_id": user_id, "label": "Fake"})
    real_count = await get_predictions_collection().count_documents({"user_id": user_id, "label": "Real"})

    chart_labels = []
    chart_values = []
    day_map: dict[str, int] = {}
    start_date = datetime.now(timezone.utc) - timedelta(days=6)
    async for item in get_predictions_collection().find({"user_id": user_id, "created_at": {"$gte": start_date}}):
        day_key = item["created_at"].strftime("%a")
        day_map[day_key] = day_map.get(day_key, 0) + 1

    for offset in range(6, -1, -1):
        day = (datetime.now(timezone.utc) - timedelta(days=offset)).strftime("%a")
        chart_labels.append(day)
        chart_values.append(day_map.get(day, 0))

    return DashboardSummary(
        total_searches=total_searches,
        fake_count=fake_count,
        real_count=real_count,
        credits_remaining=int(user.get("credits", settings.default_credits)),
        recent_searches=history,
        chart_labels=chart_labels,
        chart_values=chart_values,
    )


@router.get("/history", response_model=DashboardHistoryResponse)
async def history(
    current_user: dict = Depends(get_current_user),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=12, ge=1, le=50),
    label: str = Query(default="all"),
) -> DashboardHistoryResponse:
    user_id = current_user["_id"]
    query: dict = {"user_id": user_id}

    normalized_label = label.strip().lower()
    if normalized_label in {"real", "fake"}:
        query["label"] = normalized_label.capitalize()

    total = await get_predictions_collection().count_documents(query)
    skip = (page - 1) * page_size

    cursor = (
        get_predictions_collection()
        .find(query)
        .sort("created_at", -1)
        .skip(skip)
        .limit(page_size)
    )
    items = [_serialize_history_item(item) async for item in cursor]

    return DashboardHistoryResponse(
        items=items,
        total=total,
        page=page,
        page_size=page_size,
    )
