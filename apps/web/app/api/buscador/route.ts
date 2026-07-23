import { NextResponse } from "next/server";

import { mockBills, mockControlAlerts, mockNews, mockTweets } from "@/lib/data/mock-data";

export interface SearchResult {
  source_table: "coyuntura_news" | "x_tweets" | "control_alerts" | "bills_tracker";
  id: string;
  title: string;
  snippet: string;
  source_url: string;
  published_at: string;
  similarity: number;
}

/**
 * GET /api/buscador?q=...
 *
 * Modo demo: realiza una búsqueda léxica simple sobre los datos mock y
 * devuelve el mismo contrato que expondrá la búsqueda semántica real
 * (función SQL `match_documents`, ver supabase/migrations/0002_rag_search.sql).
 *
 * En producción este handler debe:
 *   1. Generar el embedding de `q` (Anthropic / modelo de embeddings).
 *   2. Invocar `supabase.rpc('match_documents', { query_embedding, ... })`.
 *   3. Devolver los resultados ordenados por similitud de coseno.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") ?? "").trim().toLowerCase();

  if (!q) {
    return NextResponse.json({ query: q, results: [] satisfies SearchResult[] });
  }

  const terms = q.split(/\s+/).filter(Boolean);
  const score = (text: string) => {
    const t = text.toLowerCase();
    return terms.reduce((acc, term) => acc + (t.includes(term) ? 1 : 0), 0) / terms.length;
  };

  const results: SearchResult[] = [
    ...mockNews.map((n) => ({
      source_table: "coyuntura_news" as const,
      id: n.id,
      title: n.title,
      snippet: n.ai_summary,
      source_url: n.source_url,
      published_at: n.published_at,
      similarity: score(`${n.title} ${n.ai_summary} ${n.entities.join(" ")}`),
    })),
    ...mockTweets.map((t) => ({
      source_table: "x_tweets" as const,
      id: t.id,
      title: t.author_name,
      snippet: t.content,
      source_url: t.tweet_url,
      published_at: t.published_at,
      similarity: score(`${t.author_name} ${t.content}`),
    })),
    ...mockControlAlerts.map((c) => ({
      source_table: "control_alerts" as const,
      id: c.id,
      title: c.title,
      snippet: c.ai_summary,
      source_url: c.source_url,
      published_at: c.published_at,
      similarity: score(`${c.title} ${c.ai_summary}`),
    })),
    ...mockBills.map((b) => ({
      source_table: "bills_tracker" as const,
      id: b.id,
      title: `${b.bill_number} — ${b.title}`,
      snippet: b.ai_summary,
      source_url: b.source_url,
      published_at: b.filed_at,
      similarity: score(`${b.title} ${b.ai_summary} ${b.topic_tags.join(" ")}`),
    })),
  ]
    .filter((r) => r.similarity > 0)
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, 15);

  return NextResponse.json({ query: q, results });
}
