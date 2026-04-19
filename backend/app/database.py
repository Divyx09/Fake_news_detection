from motor.motor_asyncio import AsyncIOMotorClient

from app.config import get_settings


settings = get_settings()
client = AsyncIOMotorClient(settings.mongodb_uri)
db = client[settings.mongodb_db_name]


def get_predictions_collection():
    return db["predictions"]


def get_users_collection():
    return db["users"]


def get_reset_tokens_collection():
    return db["reset_tokens"]


def get_collection(name: str):
    return db[name]
