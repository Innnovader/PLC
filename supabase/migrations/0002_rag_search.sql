-- =====================================================================
-- Radar Liberal DNL — Búsqueda semántica (RAG) unificada
-- =====================================================================
-- Expone una función SQL que busca por similitud de embeddings a través
-- de las tres tablas con columna `embedding` (coyuntura_news, x_tweets,
-- control_alerts) y devuelve un resultado unificado para el buscador
-- inteligente del Módulo 5.
-- =====================================================================

create or replace function match_documents(
  query_embedding vector(1536),
  match_count int default 10,
  match_threshold float default 0.75
)
returns table (
  source_table text,
  id uuid,
  title text,
  snippet text,
  source_url text,
  published_at timestamptz,
  similarity float
)
language sql
stable
as $$
  select * from (
    select
      'coyuntura_news'::text as source_table,
      id,
      title,
      coalesce(ai_summary, summary, left(content, 280)) as snippet,
      source_url,
      published_at,
      1 - (embedding <=> query_embedding) as similarity
    from coyuntura_news
    where embedding is not null

    union all

    select
      'x_tweets'::text as source_table,
      id,
      author_name as title,
      content as snippet,
      tweet_url as source_url,
      published_at,
      1 - (embedding <=> query_embedding) as similarity
    from x_tweets
    where embedding is not null

    union all

    select
      'control_alerts'::text as source_table,
      id,
      title,
      coalesce(ai_summary, summary) as snippet,
      source_url,
      published_at,
      1 - (embedding <=> query_embedding) as similarity
    from control_alerts
    where embedding is not null
  ) unified
  where similarity > match_threshold
  order by similarity desc
  limit match_count;
$$;

comment on function match_documents is 'Búsqueda semántica unificada (RAG) sobre noticias, tweets y alertas de entes de control.';
