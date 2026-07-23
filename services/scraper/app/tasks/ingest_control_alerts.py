"""Ciclo de ingestión de entes de control y centros de pensamiento
(`control_alerts`), a partir de las fuentes RSS configuradas.
"""

from __future__ import annotations

import logging

from app.classify import classify_content
from app.db import get_supabase
from app.dedup import content_hash
from app.sources.news_scraper import fetch_source
from app.sources.rss_sources import CONTROL_ENTITY_SOURCES, THINKTANK_SOURCES

logger = logging.getLogger(__name__)


async def run_control_alerts_ingest() -> int:
    supabase = get_supabase()
    inserted = 0

    for source in [*CONTROL_ENTITY_SOURCES, *THINKTANK_SOURCES]:
        articles = await fetch_source(source)

        for article in articles:
            hash_ = content_hash(article.title, article.source_url)

            existing = (
                supabase.table("control_alerts")
                .select("id")
                .eq("content_hash", hash_)
                .limit(1)
                .execute()
            )
            if existing.data:
                continue

            classification = await classify_content(article.title, article.summary or article.title)

            row = {
                "entity": source.entity,
                "alert_type": "informe",
                "title": article.title,
                "summary": article.summary,
                "ai_summary": classification.get("ai_summary"),
                "political_impact": classification.get("relevance", "media"),
                "topic_tags": classification.get("topic_tags", []),
                "source_name": article.source_name,
                "source_url": article.source_url,
                "published_at": article.published_at.isoformat(),
                "content_hash": hash_,
            }

            try:
                supabase.table("control_alerts").insert(row).execute()
                inserted += 1
            except Exception:
                logger.exception("Error insertando alerta '%s'", article.title)

    logger.info("Ciclo de ingestión de entes de control: %d alertas nuevas", inserted)
    return inserted
