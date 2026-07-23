"""Deduplicación de contenido ingerido.

Estrategia de dos capas, según lo definido en el prompt maestro:
  1. Hash exacto de contenido normalizado (rápido, evita duplicados
     literales entre ciclos de scraping de 5-15 min).
  2. Similitud vectorial (coseno) contra embeddings ya almacenados,
     para detectar reescrituras/replicas entre medios (opcional, se
     ejecuta antes del insert cuando hay `embedding` disponible).
"""

from __future__ import annotations

import hashlib
import re

SIMILARITY_DEDUP_THRESHOLD = 0.97


def normalize_text(text: str) -> str:
    text = text.lower().strip()
    text = re.sub(r"\s+", " ", text)
    text = re.sub(r"[^\w\sáéíóúñ]", "", text)
    return text


def content_hash(*parts: str) -> str:
    """Hash determinístico de contenido para deduplicación exacta.

    Se usa como UNIQUE constraint (`content_hash`) en las tablas de
    ingestión (coyuntura_news, x_tweets, control_alerts,
    parliamentarian_statements) — un insert duplicado falla por
    conflicto de unicidad y se ignora (upsert on_conflict=ignore).
    """
    normalized = normalize_text(" ".join(parts))
    return hashlib.sha256(normalized.encode("utf-8")).hexdigest()


def cosine_similarity(a: list[float], b: list[float]) -> float:
    dot = sum(x * y for x, y in zip(a, b))
    norm_a = sum(x * x for x in a) ** 0.5
    norm_b = sum(y * y for y in b) ** 0.5
    if norm_a == 0 or norm_b == 0:
        return 0.0
    return dot / (norm_a * norm_b)


def is_near_duplicate(embedding: list[float], existing_embeddings: list[list[float]]) -> bool:
    return any(
        cosine_similarity(embedding, existing) >= SIMILARITY_DEDUP_THRESHOLD
        for existing in existing_embeddings
    )
