"""Fallback de scraping para páginas sin RSS o con contenido renderizado
en cliente (JS). Usa Playwright en modo headless.

Se invoca solo cuando `fetch_source` (RSS) no cubre una fuente —
por ejemplo, boletines de alertas de contratación que solo publican
en un portal web dinámico.
"""

from __future__ import annotations

import logging

from playwright.async_api import async_playwright

logger = logging.getLogger(__name__)


async def fetch_rendered_html(url: str, wait_selector: str | None = None, timeout_ms: int = 20_000) -> str:
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        try:
            page = await browser.new_page(user_agent="RadarLiberalDNL/1.0 (+https://liberal.org.co)")
            await page.goto(url, timeout=timeout_ms, wait_until="domcontentloaded")
            if wait_selector:
                await page.wait_for_selector(wait_selector, timeout=timeout_ms)
            html = await page.content()
            return html
        except Exception:
            logger.exception("Error renderizando %s con Playwright", url)
            return ""
        finally:
            await browser.close()
