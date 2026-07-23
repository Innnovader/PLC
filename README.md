# Radar Liberal DNL

Plataforma de inteligencia política para la **Dirección Nacional Liberal (DNL)
de Colombia** — monitoreo en tiempo real de la coyuntura nacional, la bancada
liberal en el Congreso (2026–2030), entes de control, centros de pensamiento,
poder territorial y redes sociales.

> **Estado del proyecto:** esqueleto funcional con datos de demostración
> (mock data). La interfaz, el esquema de base de datos y el pipeline de
> ingestión están completos y son operativos; para producción se requiere
> conectar un proyecto real de Supabase y las credenciales de las APIs
> externas listadas más abajo.

---

## 1. Arquitectura

```
/apps/web           Next.js 16 (App Router, React 19, Tailwind v4) — frontend
/services/scraper    FastAPI (Python) — pipeline de ingestión y scraping
/supabase/migrations SQL — esquema de base de datos + RLS + RAG
```

| Capa | Tecnología |
|---|---|
| Frontend | Next.js (App Router, Server Components), Tailwind CSS v4, Recharts, React-Leaflet, Lucide React |
| Base de datos | Supabase (PostgreSQL + Realtime + pgvector) |
| Ingestión | Python / FastAPI + Playwright + BeautifulSoup4 + `feedparser` (RSS) |
| Radar de X | API v2 de X con fallback a Tavily Search API |
| IA / Clasificación | Anthropic Claude (`claude-sonnet-5`) — sentimiento, NER, resúmenes ejecutivos |
| Auth | Supabase Auth (roles: `super_admin`, `analista`, `lector`) |

### Módulos implementados

1. **Centro de Control de Coyuntura Nacional** (`/`) — live feed multifuente, radar de X, analítica de sentimiento y temas.
2. **Bancada Liberal en el Congreso** (`/congreso`, `/congreso/[id]`) — 13 senadores + muestra de representantes, proyectos de ley, votaciones, alertas de declaraciones críticas.
3. **Vigía de Entes de Control y Centros de Pensamiento** (`/entes-control`) — Procuraduría, Contraloría, Fiscalía, Defensoría, IPL, Fedesarrollo, Dejusticia, ANIF, Banco de la República.
4. **Mapa del Poder Territorial** (`/mapa`) — mapa interactivo (React-Leaflet) de gobernaciones, alcaldías, concejales y diputados.
5. **Buscador Inteligente (RAG)** (`/buscador`) — búsqueda semántica unificada sobre noticias, tweets, alertas y proyectos de ley.

---

## 2. Datos de demostración (importante)

Todo el contenido visible por defecto (`apps/web/lib/data/mock-data.ts`) es
**ficticio** y existe únicamente para poblar la interfaz durante el
desarrollo: nombres de congresistas, cifras de poder territorial, alertas de
entes de control y tuits son inventados. Cualquier coincidencia con personas
reales es casual.

Antes de operar en producción:

1. Reemplazar los datos mock por el contenido real ingerido vía
   `services/scraper` hacia Supabase.
2. Verificar y cargar el listado real de congresistas liberales electos
   2026–2030, gobernaciones/alcaldías y handles oficiales de X.
3. Cada registro debe conservar su `source_url` y `published_at` verificables
   (ya contemplado en el esquema SQL).

El flag `NEXT_PUBLIC_USE_MOCK_DATA` (ver `.env.example`) controla si las
rutas `/api/*` del frontend leen de los datos mock o de Supabase.

---

## 3. Puesta en marcha

### 3.1 Base de datos (Supabase)

```bash
# Con la CLI de Supabase, desde la raíz del repo:
supabase link --project-ref <tu-project-ref>
supabase db push   # aplica supabase/migrations/0001_init.sql y 0002_rag_search.sql
```

Esto crea las tablas (`parliamentarians`, `bills_tracker`, `votes_tracker`,
`parliamentarian_statements`, `coyuntura_news`, `x_tweets`, `control_alerts`,
`territorial_power`, `analysis_notes`, `profiles`), sus políticas RLS y la
función `match_documents` para búsqueda semántica.

**Roles de usuario:** al registrarse, todo usuario nuevo recibe
automáticamente el rol `lector` (trigger `handle_new_user`). Para promover al
primer `super_admin`:

```sql
update profiles set role = 'super_admin' where email = 'admin@liberal.org.co';
```

### 3.2 Frontend (`apps/web`)

```bash
cd apps/web
cp .env.example .env.local   # completar NEXT_PUBLIC_SUPABASE_URL, ANON_KEY, etc.
npm install
npm run dev                  # http://localhost:3000
```

Con `NEXT_PUBLIC_USE_MOCK_DATA=true` (default) la app funciona sin Supabase,
sirviendo los datos de demostración descritos arriba.

### 3.3 Servicio de ingestión (`services/scraper`)

```bash
cd services/scraper
cp .env.example .env         # SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, ANTHROPIC_API_KEY, ...
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
playwright install chromium
uvicorn main:app --reload    # http://localhost:8000
```

Endpoints disponibles:

- `GET  /health`
- `POST /ingest/news` — noticias de coyuntura (RSS)
- `POST /ingest/control-alerts` — entes de control + centros de pensamiento (RSS)
- `POST /ingest/tweets` — radar de X (API v2 o Tavily)
- `POST /ingest/all` — ciclo completo

En proceso persistente (`uvicorn` corriendo o el contenedor Docker), un
scheduler interno (APScheduler) ejecuta el ciclo completo cada
`INGEST_INTERVAL_MINUTES` (por defecto 10, configurable entre 5–15 min según
el prompt maestro). Alternativamente, puede orquestarse con un cron externo
(GitHub Actions, `pg_cron` vía Supabase Edge Functions) que invoque
`POST /ingest/all`.

**Deduplicación:** cada ítem se identifica por `content_hash` (SHA-256 del
título + URL normalizados), con `UNIQUE` a nivel de base de datos; el
pipeline además soporta deduplicación por similitud de embeddings
(`app/dedup.py`) para detectar reescrituras entre medios.

---

## 4. Variables de entorno

Ver `apps/web/.env.example` y `services/scraper/.env.example`. Resumen:

| Variable | Dónde | Descripción |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` | web | Conexión pública a Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | web (server-only) / scraper | Bypassa RLS — solo backend |
| `ANTHROPIC_API_KEY` | web / scraper | Clasificación IA, resúmenes, embeddings |
| `X_API_BEARER_TOKEN` / `TAVILY_API_KEY` | scraper | Radar de X (al menos una) |
| `NEXT_PUBLIC_USE_MOCK_DATA` | web | `true` = usa `lib/data/mock-data.ts`, `false` = consulta Supabase |

---

## 5. Notas de implementación

- **Next.js 16**: el scaffold inicial se generó con `create-next-app@latest`.
  Se intentó fijar Next 15 (según la especificación original), pero la
  combinación Next 15.5.x + React 19.2.x + Radix UI presentaba una
  incompatibilidad de bundling entre las capas RSC/SSR (`createContext` no
  disponible en tiempo de build). Se optó por Next 16 (la versión con la que
  el ecosistema de dependencias fue probado por su propio scaffold) y se
  reemplazaron los primitivos de Radix que disparaban el problema (`Tabs`,
  `Avatar`, `Slot`) por implementaciones ligeras propias sin
  `React.createContext` a nivel de módulo.
- **RLS**: la lectura de contenido (`coyuntura_news`, `x_tweets`,
  `control_alerts`, `parliamentarians`, `bills_tracker`, `territorial_power`)
  está abierta a cualquier usuario autenticado; la escritura editorial
  requiere rol `analista` o `super_admin`. El pipeline de ingestión usa la
  `service_role` key, que bypasa RLS.
- **Realtime**: `coyuntura_news`, `x_tweets`, `control_alerts` y
  `parliamentarian_statements` están añadidas a la publicación
  `supabase_realtime` para que el frontend pueda suscribirse a inserts en
  vivo (`supabase.channel(...).on('postgres_changes', ...)`).
