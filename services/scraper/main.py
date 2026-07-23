"""Radar Liberal DNL — Servicio de ingestión (Scraper Service).

Expone:
  - Endpoints manuales `/ingest/*` para disparar un ciclo de scraping
    bajo demanda (útil para pruebas o para orquestarlo desde un cron
    externo como GitHub Actions / Supabase Edge Functions).
  - Un scheduler interno (APScheduler) que ejecuta el ciclo completo
    cada `INGEST_INTERVAL_MINUTES` (default: 10) cuando el servicio
    corre como proceso persistente (ver Dockerfile).
"""

from __future__ import annotations

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI

from app.tasks.ingest_control_alerts import run_control_alerts_ingest
from app.tasks.ingest_news import run_news_ingest
from app.tasks.ingest_tweets import run_tweets_ingest
from app.tasks.scheduler import create_scheduler

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    scheduler = create_scheduler()
    scheduler.start()
    app.state.scheduler = scheduler
    logger.info("Scheduler iniciado — ciclos de ingestión cada N minutos (ver INGEST_INTERVAL_MINUTES).")
    yield
    scheduler.shutdown(wait=False)


app = FastAPI(
    title="Radar Liberal DNL — Scraper Service",
    description="Pipeline de ingestión de coyuntura, entes de control y radar de X para la DNL.",
    version="0.1.0",
    lifespan=lifespan,
)


@app.get("/health")
async def health():
    return {"status": "ok", "service": "radar-liberal-dnl-scraper"}


@app.post("/ingest/news")
async def ingest_news():
    count = await run_news_ingest()
    return {"inserted": count}


@app.post("/ingest/control-alerts")
async def ingest_control_alerts():
    count = await run_control_alerts_ingest()
    return {"inserted": count}


@app.post("/ingest/tweets")
async def ingest_tweets():
    count = await run_tweets_ingest()
    return {"inserted": count}


@app.post("/ingest/all")
async def ingest_all():
    news = await run_news_ingest()
    alerts = await run_control_alerts_ingest()
    tweets = await run_tweets_ingest()
    return {"news_inserted": news, "control_alerts_inserted": alerts, "tweets_inserted": tweets}
