"""Radar de X (Twitter): monitoreo de cuentas clave.

Estrategia de dos vías, según el prompt maestro:
  1. API v2 de X (endpoint de búsqueda reciente / filtered stream) para
     las cuentas configuradas en `TRACKED_ACCOUNTS`, si hay credenciales.
  2. Fallback vía Tavily Search API (búsqueda + extracción) cuando no
     se dispone de acceso a la API de X o se alcanzan límites de cuota.

Ambas vías devuelven el mismo contrato `RawTweet` para simplificar la
clasificación y el insert posterior en `x_tweets`.
"""

from __future__ import annotations

import logging
import os
from datetime import datetime, timezone

import httpx
from pydantic import BaseModel

logger = logging.getLogger(__name__)

X_API_BASE = "https://api.x.com/2"
TAVILY_API_BASE = "https://api.tavily.com"


class RawTweet(BaseModel):
    tweet_id: str
    author_handle: str
    author_name: str | None = None
    author_category: str  # presidencia | gobierno | oposicion | aliados | dnl
    content: str
    likes_count: int = 0
    reposts_count: int = 0
    replies_count: int = 0
    tweet_url: str
    published_at: datetime


TRACKED_ACCOUNTS: list[dict] = [
    {"handle": "PresidenciaCol", "category": "presidencia"},
    {"handle": "MinHacienda", "category": "gobierno"},
    {"handle": "MinDefensa", "category": "gobierno"},
    {"handle": "DNLColombia", "category": "dnl"},
    # Añadir aquí los handles reales de senadores/representantes liberales
    # y de las cuentas de oposición/aliados a monitorear.
]


async def fetch_via_x_api(handle: str, category: str, bearer_token: str) -> list[RawTweet]:
    url = f"{X_API_BASE}/tweets/search/recent"
    params = {
        "query": f"from:{handle} -is:retweet",
        "max_results": "20",
        "tweet.fields": "created_at,public_metrics",
    }
    headers = {"Authorization": f"Bearer {bearer_token}"}

    async with httpx.AsyncClient(timeout=15.0) as client:
        response = await client.get(url, params=params, headers=headers)
        response.raise_for_status()
        data = response.json()

    tweets: list[RawTweet] = []
    for item in data.get("data", []):
        metrics = item.get("public_metrics", {})
        tweets.append(
            RawTweet(
                tweet_id=item["id"],
                author_handle=f"@{handle}",
                author_category=category,
                content=item["text"],
                likes_count=metrics.get("like_count", 0),
                reposts_count=metrics.get("retweet_count", 0),
                replies_count=metrics.get("reply_count", 0),
                tweet_url=f"https://x.com/{handle}/status/{item['id']}",
                published_at=datetime.fromisoformat(item["created_at"].replace("Z", "+00:00")),
            )
        )
    return tweets


async def fetch_via_tavily(handle: str, category: str, api_key: str) -> list[RawTweet]:
    """Fallback usando Tavily Search cuando la API de X no está disponible."""
    async with httpx.AsyncClient(timeout=15.0) as client:
        response = await client.post(
            f"{TAVILY_API_BASE}/search",
            json={
                "api_key": api_key,
                "query": f"site:x.com {handle}",
                "search_depth": "basic",
                "max_results": 10,
            },
        )
        response.raise_for_status()
        data = response.json()

    tweets: list[RawTweet] = []
    for result in data.get("results", []):
        tweets.append(
            RawTweet(
                tweet_id=result["url"].rsplit("/", 1)[-1],
                author_handle=f"@{handle}",
                author_category=category,
                content=result.get("content", result.get("title", "")),
                tweet_url=result["url"],
                published_at=datetime.now(timezone.utc),
            )
        )
    return tweets


async def collect_tracked_tweets() -> list[RawTweet]:
    x_bearer = os.getenv("X_API_BEARER_TOKEN")
    tavily_key = os.getenv("TAVILY_API_KEY")

    all_tweets: list[RawTweet] = []
    for account in TRACKED_ACCOUNTS:
        try:
            if x_bearer:
                all_tweets += await fetch_via_x_api(account["handle"], account["category"], x_bearer)
            elif tavily_key:
                all_tweets += await fetch_via_tavily(account["handle"], account["category"], tavily_key)
            else:
                logger.warning(
                    "Sin credenciales X_API_BEARER_TOKEN ni TAVILY_API_KEY: "
                    "se omite el radar de X para @%s",
                    account["handle"],
                )
        except Exception:
            logger.exception("Error obteniendo tweets de @%s", account["handle"])

    return all_tweets
