"use client";

import * as React from "react";
import { ExternalLink, Loader2, Search, Sparkles } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { formatRelativeTime } from "@/lib/utils";
import type { SearchResult } from "@/app/api/buscador/route";

const EXAMPLES = [
  "proyectos sobre reforma tributaria",
  "últimas declaraciones sobre el presupuesto nacional",
  "alertas de la Contraloría sobre regalías",
  "informes de Fedesarrollo sobre inflación",
];

const SOURCE_LABELS: Record<SearchResult["source_table"], string> = {
  coyuntura_news: "Noticia",
  x_tweets: "Tweet",
  control_alerts: "Ente de control",
  bills_tracker: "Proyecto de ley",
};

export function SearchPanel() {
  const [query, setQuery] = React.useState("");
  const [results, setResults] = React.useState<SearchResult[] | null>(null);
  const [loading, setLoading] = React.useState(false);

  async function runSearch(q: string) {
    if (!q.trim()) return;
    setLoading(true);
    setQuery(q);
    try {
      const res = await fetch(`/api/buscador?q=${encodeURIComponent(q)}`);
      const data = await res.json();
      setResults(data.results);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          runSearch(query);
        }}
        className="flex gap-2"
      >
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ej. proyectos presentados sobre reforma tributaria por el Partido Liberal..."
          className="flex-1"
        />
        <Button type="submit" disabled={loading}>
          {loading ? <Loader2 className="size-4 animate-spin" /> : <Search className="size-4" />}
          Buscar
        </Button>
      </form>

      <div className="flex flex-wrap gap-2">
        <span className="flex items-center gap-1 text-xs text-muted-foreground">
          <Sparkles className="size-3.5" /> Prueba:
        </span>
        {EXAMPLES.map((ex) => (
          <button
            key={ex}
            onClick={() => runSearch(ex)}
            className="rounded-full border border-border px-2.5 py-1 text-xs text-muted-foreground hover:border-primary/40 hover:text-foreground"
          >
            {ex}
          </button>
        ))}
      </div>

      {results !== null ? (
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground">
            {results.length} resultado(s) para &ldquo;{query}&rdquo;
          </p>
          {results.map((r) => (
            <Card key={`${r.source_table}-${r.id}`}>
              <CardContent className="p-4">
                <div className="mb-1.5 flex items-center gap-1.5">
                  <Badge variant="outline">{SOURCE_LABELS[r.source_table]}</Badge>
                  <Badge variant="secondary">{Math.round(r.similarity * 100)}% similitud</Badge>
                  <span className="ml-auto text-[11px] text-muted-foreground">
                    {formatRelativeTime(r.published_at)}
                  </span>
                </div>
                <p className="text-sm font-medium leading-snug">{r.title}</p>
                <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{r.snippet}</p>
                <a
                  href={r.source_url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-flex items-center gap-1 text-[11px] text-primary hover:underline"
                >
                  <ExternalLink className="size-3" /> Ver fuente original
                </a>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : null}
    </div>
  );
}
