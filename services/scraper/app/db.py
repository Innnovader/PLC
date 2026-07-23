"""Cliente Supabase (service_role) para el pipeline de ingestión.

Usa la service_role key exclusivamente en este servicio backend — nunca
debe exponerse al frontend. Bypasa RLS para poder insertar contenido
crudo scrapeado; la moderación/edición editorial ocurre desde el
frontend con roles analista/super_admin.
"""

from functools import lru_cache

from supabase import Client, create_client

from app.config import get_settings


@lru_cache
def get_supabase() -> Client:
    settings = get_settings()
    if not settings.supabase_url or not settings.supabase_service_role_key:
        raise RuntimeError(
            "SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY deben estar configurados "
            "en el archivo .env del servicio scraper."
        )
    return create_client(settings.supabase_url, settings.supabase_service_role_key)
