from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    supabase_url: str = ""
    supabase_service_role_key: str = ""
    anthropic_api_key: str = ""

    # Ciclo de ingestión en minutos (recomendado: 5-15 min por el prompt maestro)
    ingest_interval_minutes: int = 10

    environment: str = "development"


@lru_cache
def get_settings() -> Settings:
    return Settings()
