"""Catálogo de fuentes RSS a monitorear.

IMPORTANTE: las URLs de feed deben verificarse y ajustarse contra las
fuentes oficiales reales antes de operar en producción — muchas
entidades públicas cambian sus rutas de RSS con frecuencia. Este
catálogo es el punto único de configuración para agregar/quitar
fuentes sin tocar la lógica de scraping.
"""

from app.models import RssSource

NEWS_SOURCES: list[RssSource] = [
    RssSource(name="El Tiempo - Política", feed_url="https://www.eltiempo.com/rss/politica.xml", category="congreso"),
    RssSource(name="El Espectador - Política", feed_url="https://www.elespectador.com/arc/outboundfeeds/rss/category/politica/", category="congreso"),
    RssSource(name="La República - Economía", feed_url="https://www.larepublica.co/economia/rss", category="economia"),
    RssSource(name="Semana - Nación", feed_url="https://www.semana.com/rss/nacion.xml", category="reformas"),
    RssSource(name="Blu Radio - Nacional", feed_url="https://www.bluradio.com/nacion/rss.xml", category="orden_publico"),
]

CONTROL_ENTITY_SOURCES: list[RssSource] = [
    RssSource(name="Procuraduría General de la Nación", feed_url="https://www.procuraduria.gov.co/Paginas/rss.aspx", entity="procuraduria"),
    RssSource(name="Contraloría General de la República", feed_url="https://www.contraloria.gov.co/rss", entity="contraloria"),
    RssSource(name="Fiscalía General de la Nación", feed_url="https://www.fiscalia.gov.co/colombia/feed/", entity="fiscalia"),
    RssSource(name="Defensoría del Pueblo", feed_url="https://www.defensoria.gov.co/rss", entity="defensoria"),
]

THINKTANK_SOURCES: list[RssSource] = [
    RssSource(name="Instituto de Pensamiento Liberal", feed_url="https://www.pensamientoliberal.org/feed/", entity="ipl"),
    RssSource(name="Fedesarrollo", feed_url="https://www.fedesarrollo.org.co/feed", entity="fedesarrollo"),
    RssSource(name="Dejusticia", feed_url="https://www.dejusticia.org/feed/", entity="dejusticia"),
    RssSource(name="ANIF", feed_url="https://www.anif.com.co/feed/", entity="anif"),
    RssSource(name="Banco de la República", feed_url="https://www.banrep.gov.co/es/rss.xml", entity="banrep"),
]

CONGRESO_SOURCES: list[RssSource] = [
    RssSource(name="Congreso Visible", feed_url="https://congresovisible.uniandes.edu.co/feed/", category="congreso"),
    RssSource(name="Senado de la República", feed_url="https://www.senado.gov.co/rss", category="congreso"),
    RssSource(name="Cámara de Representantes", feed_url="https://www.camara.gov.co/rss.xml", category="congreso"),
]


def all_sources() -> list[RssSource]:
    return [*NEWS_SOURCES, *CONTROL_ENTITY_SOURCES, *THINKTANK_SOURCES, *CONGRESO_SOURCES]
