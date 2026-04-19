from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    mongodb_uri: str = "mongodb://localhost:27017"
    mongodb_db_name: str = "factify"
    allowed_origins: str = "http://localhost:5173"
    model_path: str = "app/models/fake_news_model.joblib"
    jwt_secret_key: str = "change-this-secret-in-env"
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 1440
    reset_token_expire_minutes: int = 30
    default_credits: int = 25
    hf_model_id: str = "hamzab/roberta-fake-news-classification"
    hf_task: str = "text-classification"
    hf_fake_labels: str = "fake,false,misleading,clickbait,label_1"

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")

    @property
    def cors_origins(self) -> list[str]:
        return [origin.strip() for origin in self.allowed_origins.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
