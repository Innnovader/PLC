"""Clasificación de contenido con la API de Anthropic (Claude).

Genera, por cada artículo/tweet/alerta ingerida:
  - sentimiento (positivo/neutro/negativo)
  - relevancia/impacto político (alta/media/baja)
  - entidades clave (NER)
  - resumen ejecutivo (ai_summary)
  - etiquetas temáticas (topic_tags)

Se usa `claude-sonnet-5` con salida estructurada vía tool-use para
garantizar un JSON parseable de forma determinística.
"""

from __future__ import annotations

import logging

from anthropic import AsyncAnthropic

from app.config import get_settings

logger = logging.getLogger(__name__)

CLASSIFY_TOOL = {
    "name": "classify_content",
    "description": "Clasifica una noticia/alerta política colombiana.",
    "input_schema": {
        "type": "object",
        "properties": {
            "sentiment": {"type": "string", "enum": ["positivo", "neutro", "negativo"]},
            "relevance": {"type": "string", "enum": ["alta", "media", "baja"]},
            "category": {
                "type": "string",
                "enum": ["reformas", "economia", "orden_publico", "elecciones", "congreso", "internacional"],
            },
            "entities": {"type": "array", "items": {"type": "string"}},
            "topic_tags": {"type": "array", "items": {"type": "string"}},
            "ai_summary": {"type": "string", "description": "Resumen ejecutivo en 1-2 frases, en español."},
        },
        "required": ["sentiment", "relevance", "category", "entities", "topic_tags", "ai_summary"],
    },
}

SYSTEM_PROMPT = (
    "Eres un analista de inteligencia política para la Dirección Nacional "
    "Liberal de Colombia. Clasifica el contenido de forma objetiva y "
    "neutral, sin sesgo partidista, evaluando su relevancia para la "
    "agenda legislativa y territorial del Partido Liberal Colombiano."
)


async def classify_content(title: str, body: str) -> dict:
    settings = get_settings()
    if not settings.anthropic_api_key:
        logger.warning("ANTHROPIC_API_KEY no configurada: se omite clasificación IA.")
        return {
            "sentiment": "neutro",
            "relevance": "media",
            "category": "reformas",
            "entities": [],
            "topic_tags": [],
            "ai_summary": None,
        }

    client = AsyncAnthropic(api_key=settings.anthropic_api_key)
    response = await client.messages.create(
        model="claude-sonnet-5",
        max_tokens=512,
        system=SYSTEM_PROMPT,
        tools=[CLASSIFY_TOOL],
        tool_choice={"type": "tool", "name": "classify_content"},
        messages=[{"role": "user", "content": f"Título: {title}\n\nContenido: {body}"}],
    )

    for block in response.content:
        if block.type == "tool_use" and block.name == "classify_content":
            return block.input

    logger.error("Claude no devolvió una clasificación estructurada.")
    return {
        "sentiment": "neutro",
        "relevance": "media",
        "category": "reformas",
        "entities": [],
        "topic_tags": [],
        "ai_summary": None,
    }
