import { ExternalLink } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SentimentBadge } from "@/components/dashboard/sentiment-badge";
import { formatRelativeTime } from "@/lib/utils";
import type { MockNews } from "@/lib/data/mock-data";

const CATEGORY_LABELS: Record<MockNews["category"], string> = {
  reformas: "Reformas",
  economia: "Economía",
  orden_publico: "Orden Público",
  elecciones: "Elecciones",
  congreso: "Congreso",
  internacional: "Internacional",
};

export function LiveFeed({ news }: { news: MockNews[] }) {
  return (
    <Card className="flex h-full flex-col">
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle>Live Feed Multifuente</CardTitle>
        <Badge variant="outline">{news.length} noticias</Badge>
      </CardHeader>
      <CardContent className="flex-1 space-y-3 overflow-y-auto pt-0">
        {news.map((item) => (
          <a
            key={item.id}
            href={item.source_url}
            target="_blank"
            rel="noreferrer"
            className="block rounded-lg border border-border p-3 transition-colors hover:border-primary/40 hover:bg-secondary/50"
          >
            <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
              <Badge variant="outline">{CATEGORY_LABELS[item.category]}</Badge>
              <SentimentBadge sentiment={item.sentiment} />
              <span className="ml-auto text-[11px] text-muted-foreground">
                {formatRelativeTime(item.published_at)}
              </span>
            </div>
            <p className="text-sm font-medium leading-snug">{item.title}</p>
            <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{item.ai_summary}</p>
            <div className="mt-1.5 flex items-center gap-1 text-[11px] text-muted-foreground">
              <ExternalLink className="size-3" />
              {item.source_name}
            </div>
          </a>
        ))}
      </CardContent>
    </Card>
  );
}
