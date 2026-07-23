-- =====================================================================
-- Radar Liberal DNL — Esquema inicial de base de datos
-- Dirección Nacional Liberal · Plataforma de Inteligencia Política
-- =====================================================================
-- Convenciones:
--   * Todas las tablas usan uuid como PK (default gen_random_uuid()).
--   * Toda tabla de contenido ingerido lleva: source_url, source_name,
--     published_at, ingested_at, content_hash (dedup) y embedding (RAG).
--   * RLS está habilitado en todas las tablas. Los roles de aplicación
--     (super_admin / analista / lector) se resuelven contra profiles.role,
--     que a su vez referencia auth.users.
-- =====================================================================

create extension if not exists "pgcrypto";
create extension if not exists "vector";

-- ---------------------------------------------------------------------
-- 0. Roles de usuario y perfiles
-- ---------------------------------------------------------------------
create type app_role as enum ('super_admin', 'analista', 'lector');

create table if not exists profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  email text,
  role app_role not null default 'lector',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table profiles is 'Perfiles de usuario y rol de acceso dentro de Radar Liberal DNL.';

-- Helper: rol del usuario autenticado actual
create or replace function current_user_role()
returns app_role
language sql
stable
security definer
set search_path = public
as $$
  select role from profiles where id = auth.uid();
$$;

create or replace function is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((select role = 'super_admin' from profiles where id = auth.uid()), false);
$$;

create or replace function is_analyst_or_above()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((select role in ('super_admin', 'analista') from profiles where id = auth.uid()), false);
$$;

-- ---------------------------------------------------------------------
-- 1. Congreso: parlamentarios, proyectos de ley, votaciones
-- ---------------------------------------------------------------------
create type chamber_type as enum ('senado', 'camara');
create type bill_status as enum (
  'radicado',
  'primer_debate',
  'segundo_debate',
  'tercer_debate',
  'cuarto_debate',
  'conciliacion',
  'sancionado',
  'archivado',
  'retirado'
);
create type alignment_type as enum ('alineado', 'parcial', 'disidente', 'sin_posicion');

create table if not exists parliamentarians (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  chamber chamber_type not null,
  department text not null,               -- circunscripción / departamento
  commission text,                         -- Comisión Constitucional 1-7, Legales, Especiales
  party text not null default 'Partido Liberal Colombiano',
  is_dnl_leadership boolean not null default false,
  photo_url text,
  bio text,
  email text,
  x_handle text,
  instagram_handle text,
  term_start date not null default '2026-07-20',
  term_end date not null default '2030-07-20',
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table parliamentarians is 'Bancada Liberal en el Congreso — periodo legislativo 2026-2030.';

create table if not exists bills_tracker (
  id uuid primary key default gen_random_uuid(),
  bill_number text not null,               -- Ej. PL 045/2026 Senado
  title text not null,
  summary text,
  ai_summary text,                         -- resumen ejecutivo generado por Claude
  status bill_status not null default 'radicado',
  chamber chamber_type not null,
  author_id uuid references parliamentarians (id) on delete set null,
  co_authors uuid[] default '{}',
  rapporteur_id uuid references parliamentarians (id) on delete set null,
  dnl_position alignment_type not null default 'sin_posicion',
  topic_tags text[] default '{}',
  filed_at date not null,
  last_action_at date,
  source_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table bills_tracker is 'Proyectos de ley radicados, con estado de trámite y alineación DNL.';

create table if not exists votes_tracker (
  id uuid primary key default gen_random_uuid(),
  bill_id uuid references bills_tracker (id) on delete cascade,
  parliamentarian_id uuid references parliamentarians (id) on delete cascade,
  vote text not null check (vote in ('a_favor', 'en_contra', 'abstencion', 'ausente')),
  session_date date not null,
  aligned_with_dnl boolean,
  source_url text,
  created_at timestamptz not null default now()
);

comment on table votes_tracker is 'Registro de votaciones nominales de la bancada liberal.';

create table if not exists parliamentarian_statements (
  id uuid primary key default gen_random_uuid(),
  parliamentarian_id uuid references parliamentarians (id) on delete cascade,
  platform text not null,                  -- x, instagram, boletin, prensa
  content text not null,
  sentiment text check (sentiment in ('positivo', 'neutro', 'negativo')),
  is_critical_alert boolean not null default false,
  source_url text not null,
  published_at timestamptz not null,
  ingested_at timestamptz not null default now(),
  content_hash text not null unique,
  created_at timestamptz not null default now()
);

comment on table parliamentarian_statements is 'Feed de redes/declaraciones de congresistas + alertas de declaraciones críticas.';

-- ---------------------------------------------------------------------
-- 2. Coyuntura nacional (noticias) y radar de X
-- ---------------------------------------------------------------------
create type sentiment_type as enum ('positivo', 'neutro', 'negativo');
create type relevance_type as enum ('alta', 'media', 'baja');

create table if not exists coyuntura_news (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  summary text,
  ai_summary text,
  content text,
  category text not null default 'general', -- reformas, economia, orden_publico, elecciones, etc.
  sentiment sentiment_type default 'neutro',
  relevance relevance_type default 'media',
  entities text[] default '{}',             -- NER: personas, entidades, lugares
  topic_tags text[] default '{}',
  source_name text not null,
  source_url text not null,
  author text,
  published_at timestamptz not null,
  ingested_at timestamptz not null default now(),
  content_hash text not null unique,
  embedding vector(1536),
  created_at timestamptz not null default now()
);

comment on table coyuntura_news is 'Live feed multifuente de noticias de coyuntura política/económica.';
create index if not exists idx_coyuntura_news_published_at on coyuntura_news (published_at desc);
create index if not exists idx_coyuntura_news_embedding on coyuntura_news using ivfflat (embedding vector_cosine_ops) with (lists = 100);

create table if not exists x_tweets (
  id uuid primary key default gen_random_uuid(),
  tweet_id text not null unique,
  author_handle text not null,
  author_name text,
  author_category text not null default 'otro', -- presidencia, gobierno, oposicion, aliados, dnl
  content text not null,
  sentiment sentiment_type default 'neutro',
  is_dnl_relevant boolean not null default false,
  likes_count integer default 0,
  reposts_count integer default 0,
  replies_count integer default 0,
  tweet_url text not null,
  published_at timestamptz not null,
  ingested_at timestamptz not null default now(),
  content_hash text not null unique,
  embedding vector(1536),
  created_at timestamptz not null default now()
);

comment on table x_tweets is 'Radar de X (Twitter): figuras clave de gobierno, oposición y DNL.';
create index if not exists idx_x_tweets_published_at on x_tweets (published_at desc);

-- ---------------------------------------------------------------------
-- 3. Entes de control y centros de pensamiento
-- ---------------------------------------------------------------------
create type control_entity_type as enum (
  'procuraduria',
  'contraloria',
  'fiscalia',
  'defensoria',
  'ipl',
  'fedesarrollo',
  'dejusticia',
  'anif',
  'banrep',
  'otro'
);

create table if not exists control_alerts (
  id uuid primary key default gen_random_uuid(),
  entity control_entity_type not null,
  alert_type text not null default 'investigacion', -- investigacion, fallo, contratacion, informe
  title text not null,
  summary text,
  ai_summary text,
  political_impact relevance_type not null default 'media',
  related_parliamentarian_id uuid references parliamentarians (id) on delete set null,
  topic_tags text[] default '{}',
  source_name text not null,
  source_url text not null,
  published_at timestamptz not null,
  ingested_at timestamptz not null default now(),
  content_hash text not null unique,
  embedding vector(1536),
  created_at timestamptz not null default now()
);

comment on table control_alerts is 'Monitoreo de entes de control y centros de pensamiento/análisis económico.';
create index if not exists idx_control_alerts_published_at on control_alerts (published_at desc);
create index if not exists idx_control_alerts_entity on control_alerts (entity);

-- ---------------------------------------------------------------------
-- 4. Mapa del poder territorial
-- ---------------------------------------------------------------------
create type territorial_office_type as enum (
  'gobernacion',
  'alcaldia',
  'concejal',
  'diputado'
);

create table if not exists territorial_power (
  id uuid primary key default gen_random_uuid(),
  office_type territorial_office_type not null,
  department text not null,
  municipality text,                       -- null cuando aplica a gobernación/diputado departamental
  holder_name text not null,
  party text not null default 'Partido Liberal Colombiano',
  is_coalition boolean not null default false,
  coalition_partners text[] default '{}',
  contact_email text,
  contact_phone text,
  management_score numeric(3,1),           -- índice de gestión local (0-10)
  term_start date not null default '2024-01-01',
  term_end date not null default '2027-12-31',
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table territorial_power is 'Gobernaciones, alcaldías, concejales y diputados liberales o en coalición.';
create index if not exists idx_territorial_power_department on territorial_power (department);
create index if not exists idx_territorial_power_office_type on territorial_power (office_type);

-- ---------------------------------------------------------------------
-- 5. Notas de análisis (para el rol Analista/Asesor)
-- ---------------------------------------------------------------------
create table if not exists analysis_notes (
  id uuid primary key default gen_random_uuid(),
  author_id uuid references profiles (id) on delete set null,
  linked_table text not null,              -- 'coyuntura_news' | 'control_alerts' | 'bills_tracker' | ...
  linked_id uuid not null,
  note text not null,
  tags text[] default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table analysis_notes is 'Notas de análisis y etiquetado editorial sobre cualquier registro del sistema.';

-- =====================================================================
-- ROW LEVEL SECURITY
-- =====================================================================
alter table profiles enable row level security;
alter table parliamentarians enable row level security;
alter table bills_tracker enable row level security;
alter table votes_tracker enable row level security;
alter table parliamentarian_statements enable row level security;
alter table coyuntura_news enable row level security;
alter table x_tweets enable row level security;
alter table control_alerts enable row level security;
alter table territorial_power enable row level security;
alter table analysis_notes enable row level security;

-- profiles: cada usuario ve/edita el suyo; super_admin ve/edita todos
create policy "profiles_select_own_or_admin" on profiles
  for select using (auth.uid() = id or is_super_admin());
create policy "profiles_update_own_or_admin" on profiles
  for update using (auth.uid() = id or is_super_admin());
create policy "profiles_insert_admin" on profiles
  for insert with check (is_super_admin() or auth.uid() = id);

-- Contenido de lectura general: cualquier usuario autenticado con rol válido puede leer
create policy "parliamentarians_select_all" on parliamentarians
  for select using (auth.role() = 'authenticated');
create policy "bills_tracker_select_all" on bills_tracker
  for select using (auth.role() = 'authenticated');
create policy "votes_tracker_select_all" on votes_tracker
  for select using (auth.role() = 'authenticated');
create policy "parliamentarian_statements_select_all" on parliamentarian_statements
  for select using (auth.role() = 'authenticated');
create policy "coyuntura_news_select_all" on coyuntura_news
  for select using (auth.role() = 'authenticated');
create policy "x_tweets_select_all" on x_tweets
  for select using (auth.role() = 'authenticated');
create policy "control_alerts_select_all" on control_alerts
  for select using (auth.role() = 'authenticated');
create policy "territorial_power_select_all" on territorial_power
  for select using (auth.role() = 'authenticated');

-- Escritura: solo analista/super_admin pueden insertar/editar contenido editorial;
-- el pipeline de ingestión usa la service_role key (bypassa RLS) para insertar datos crudos.
create policy "parliamentarians_write_analyst" on parliamentarians
  for all using (is_analyst_or_above()) with check (is_analyst_or_above());
create policy "bills_tracker_write_analyst" on bills_tracker
  for all using (is_analyst_or_above()) with check (is_analyst_or_above());
create policy "votes_tracker_write_analyst" on votes_tracker
  for all using (is_analyst_or_above()) with check (is_analyst_or_above());
create policy "territorial_power_write_analyst" on territorial_power
  for all using (is_analyst_or_above()) with check (is_analyst_or_above());

-- analysis_notes: analistas/super_admin crean y editan sus propias notas; super_admin ve todas
create policy "analysis_notes_select" on analysis_notes
  for select using (is_analyst_or_above());
create policy "analysis_notes_insert" on analysis_notes
  for insert with check (is_analyst_or_above() and author_id = auth.uid());
create policy "analysis_notes_update_own_or_admin" on analysis_notes
  for update using (author_id = auth.uid() or is_super_admin());
create policy "analysis_notes_delete_own_or_admin" on analysis_notes
  for delete using (author_id = auth.uid() or is_super_admin());

-- =====================================================================
-- TRIGGERS: updated_at automático
-- =====================================================================
create or replace function set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger trg_profiles_updated_at before update on profiles
  for each row execute function set_updated_at();
create trigger trg_parliamentarians_updated_at before update on parliamentarians
  for each row execute function set_updated_at();
create trigger trg_bills_tracker_updated_at before update on bills_tracker
  for each row execute function set_updated_at();
create trigger trg_territorial_power_updated_at before update on territorial_power
  for each row execute function set_updated_at();
create trigger trg_analysis_notes_updated_at before update on analysis_notes
  for each row execute function set_updated_at();

-- Crea automáticamente un profile (rol lector) cuando se registra un usuario nuevo
create or replace function handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into profiles (id, email, full_name, role)
  values (new.id, new.email, new.raw_user_meta_data ->> 'full_name', 'lector')
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger trg_on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- =====================================================================
-- REALTIME: habilita replicación para las tablas de streaming en vivo
-- =====================================================================
alter publication supabase_realtime add table coyuntura_news;
alter publication supabase_realtime add table x_tweets;
alter publication supabase_realtime add table control_alerts;
alter publication supabase_realtime add table parliamentarian_statements;
