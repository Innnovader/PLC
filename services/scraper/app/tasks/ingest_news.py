"""Ciclo de ingestión de coyuntura nacional (`coyuntura_news`) y
proyectos/feeds del Congreso, a partir de las fuentes RSS configuradas.
"""

from __future__ import annotations

import logging

from app.classify import classify_content
from app.db import get_supabase
from app.dedup import content_hash
from app.sources.news_scraper import fetch_source
from app.sources.rss_sources import CONGRESO_SOURCES, NEWS_SOURCES

logger = logging.getLogger(__name__)


async def run_news_ingest() -> int:
    """Ejecuta un ciclo de scraping + clasificación + insert deduplicado.

    Devuelve el número de artículos nuevos insertados.
    """
    supabase = get_supabase()
    inserted = 0

    for source in [*NEWS_SOURCES, *CONGRESO_SOURCES]:
        articles = await fetch_source(source)

        for article in articles:
            hash_ = content_hash(article.title, article.source_url)

            existing = (
                supabase.table("coyuntura_news")
                .select("id")
                .eq("content_hash", hash_)
                .limit(1)
                .execute()
            )
            if existing.data:
                continue  # duplicado exacto, se omite

            classification = await classify_content(article.title, article.summary or article.title)

            row = {
                "title": article.title,
                "summary": article.summary,
                "ai_summary": classification.get("ai_summary"),
                "content": article.content,
                "category": classification.get("category", source.category),
                "sentiment": classification.get("sentiment", "neutro"),
                "relevance": classification.get("relevance", "media"),
                "entities": classification.get("entities", []),
                "topic_tags": classification.get("topic_tags", []),
                "source_name": article.source_name,
                "source_url": article.source_url,
                "author": article.author,
                "published_at": article.published_at.isoformat(),
                "content_hash": hash_,
            }

            try:
                supabase.table("coyuntura_news").insert(row).execute()
                inserted += 1
            except Exception:
                logger.exception("Error insertando noticia '%s'", article.title)

    logger.info("Ciclo de ingestión de noticias: %d artículos nuevos", inserted)
    return inserted
