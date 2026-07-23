"""Programador de ciclos de ingestión (cada 5-15 minutos).

Alternativas de despliegue documentadas en el README:
  - Este APScheduler embebido (adecuado para un contenedor siempre activo).
  - Un cron job externo (GitHub Actions / Supabase Edge Functions con
    `pg_cron`) que invoque los endpoints `/ingest/*` de este servicio.
"""

from __future__ import annotations

import logging

from apscheduler.schedulers.asyncio import AsyncIOScheduler

from app.config import get_settings
from app.tasks.ingest_control_alerts import run_control_alerts_ingest
from app.tasks.ingest_news import run_news_ingest
from app.tasks.ingest_tweets import run_tweets_ingest

logger = logging.getLogger(__name__)


async def run_full_ingest_cycle() -> None:
    logger.info("Iniciando ciclo de ingestión completo...")
    for job in (run_news_ingest, run_control_alerts_ingest, run_tweets_ingest):
        try:
            await job()
        except Exception:
            logger.exception("Fallo en el job de ingestión %s", job.__name__)
    logger.info("Ciclo de ingestión completo finalizado.")


def create_scheduler() -> AsyncIOScheduler:
    settings = get_settings()
    scheduler = AsyncIOScheduler()
    scheduler.add_job(
        run_full_ingest_cycle,
        "interval",
        minutes=settings.ingest_interval_minutes,
        id="full_ingest_cycle",
    )
    return scheduler
