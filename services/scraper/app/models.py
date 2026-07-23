from datetime import datetime

from pydantic import BaseModel, HttpUrl


class RawArticle(BaseModel):
    title: str
    summary: str | None = None
    content: str | None = None
    source_name: str
    source_url: str
    author: str | None = None
    published_at: datetime


class ClassifiedArticle(RawArticle):
    ai_summary: str | None = None
    category: str = "general"
    sentiment: str = "neutro"
    relevance: str = "media"
    entities: list[str] = []
    topic_tags: list[str] = []
    content_hash: str


class ControlAlertItem(BaseModel):
    entity: str
    alert_type: str = "informe"
    title: str
    summary: str | None = None
    ai_summary: str | None = None
    political_impact: str = "media"
    source_name: str
    source_url: str
    published_at: datetime
    content_hash: str


class RssSource(BaseModel):
    name: str
    feed_url: HttpUrl
    entity: str | None = None  # para control_alerts: procuraduria, contraloria, ipl, etc.
    category: str = "general"  # para coyuntura_news
