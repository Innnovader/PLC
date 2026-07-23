"""Extracción de artículos a partir de fuentes RSS.

Para fuentes sin RSS disponible, este módulo es el punto de extensión
para añadir scrapers dedicados con Playwright/BeautifulSoup (ver
`fetch_full_text` como ejemplo de fallback con Playwright para
contenido renderizado en cliente).
"""

from __future__ import annotations

import logging
from datetime import datetime, timezone

import feedparser
import httpx
from tenacity import retry, stop_after_attempt, wait_exponential

from app.dedup import content_hash
from app.models import RawArticle, RssSource

logger = logging.getLogger(__name__)

HTTP_TIMEOUT = 15.0


@retry(stop=stop_after_attempt(3), wait=wait_exponential(multiplier=1, min=2, max=10))
async def _fetch(url: str) -> bytes:
    async with httpx.AsyncClient(timeout=HTTP_TIMEOUT, follow_redirects=True) as client:
        response = await client.get(url, headers={"User-Agent": "RadarLiberalDNL/1.0 (+https://liberal.org.co)"})
        response.raise_for_status()
        return response.content


def _parse_entry_date(entry) -> datetime:
    for field in ("published_parsed", "updated_parsed"):
        value = getattr(entry, field, None)
        if value:
            return datetime(*value[:6], tzinfo=timezone.utc)
    return datetime.now(timezone.utc)


async def fetch_source(source: RssSource) -> list[RawArticle]:
    """Descarga y parsea un feed RSS/Atom, devolviendo artículos crudos."""
    try:
        raw = await _fetch(str(source.feed_url))
    except Exception:
        logger.exception("Error obteniendo feed %s (%s)", source.name, source.feed_url)
        return []

    parsed = feedparser.parse(raw)
    articles: list[RawArticle] = []

    for entry in parsed.entries:
        summary = getattr(entry, "summary", None)
        articles.append(
            RawArticle(
                title=entry.get("title", "").strip(),
                summary=summary,
                content=summary,
                source_name=source.name,
                source_url=entry.get("link", str(source.feed_url)),
                author=entry.get("author"),
                published_at=_parse_entry_date(entry),
            )
        )

    logger.info("Fuente '%s': %d artículos obtenidos", source.name, len(articles))
    return articles


def hash_article(article: RawArticle) -> str:
    return content_hash(article.title, article.source_url)
