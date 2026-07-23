"""Ciclo de ingestión del radar de X (`x_tweets`)."""

from __future__ import annotations

import logging

from app.classify import classify_content
from app.db import get_supabase
from app.dedup import content_hash
from app.sources.twitter_monitor import collect_tracked_tweets

logger = logging.getLogger(__name__)

DNL_RELEVANT_CATEGORIES = {"dnl", "presidencia", "gobierno"}


async def run_tweets_ingest() -> int:
    supabase = get_supabase()
    inserted = 0

    tweets = await collect_tracked_tweets()

    for tweet in tweets:
        hash_ = content_hash(tweet.tweet_id, tweet.content)

        existing = (
            supabase.table("x_tweets").select("id").eq("tweet_id", tweet.tweet_id).limit(1).execute()
        )
        if existing.data:
            continue

        classification = await classify_content(tweet.author_handle, tweet.content)

        row = {
            "tweet_id": tweet.tweet_id,
            "author_handle": tweet.author_handle,
            "author_name": tweet.author_name,
            "author_category": tweet.author_category,
            "content": tweet.content,
            "sentiment": classification.get("sentiment", "neutro"),
            "is_dnl_relevant": tweet.author_category in DNL_RELEVANT_CATEGORIES,
            "likes_count": tweet.likes_count,
            "reposts_count": tweet.reposts_count,
            "replies_count": tweet.replies_count,
            "tweet_url": tweet.tweet_url,
            "published_at": tweet.published_at.isoformat(),
            "content_hash": hash_,
        }

        try:
            supabase.table("x_tweets").insert(row).execute()
            inserted += 1
        except Exception:
            logger.exception("Error insertando tweet %s", tweet.tweet_id)

    logger.info("Ciclo de ingestión de X: %d tweets nuevos", inserted)
    return inserted
