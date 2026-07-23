"use client";

import * as React from "react";
import { Heart, Repeat2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatRelativeTime } from "@/lib/utils";
import type { MockTweet } from "@/lib/data/mock-data";

const CATEGORY_LABELS: Record<MockTweet["author_category"], string> = {
  presidencia: "Presidencia",
  gobierno: "Gobierno",
  oposicion: "Oposición",
  aliados: "Aliados",
  dnl: "DNL",
};

const CATEGORY_FILTERS: Array<{ value: "todos" | MockTweet["author_category"]; label: string }> = [
  { value: "todos", label: "Todos" },
  { value: "presidencia", label: "Presidencia" },
  { value: "gobierno", label: "Gobierno" },
  { value: "oposicion", label: "Oposición" },
  { value: "dnl", label: "DNL" },
];

export function XRadar({ tweets }: { tweets: MockTweet[] }) {
  const [filter, setFilter] = React.useState<(typeof CATEGORY_FILTERS)[number]["value"]>("todos");

  const filtered = filter === "todos" ? tweets : tweets.filter((t) => t.author_category === filter);

  return (
    <Card className="flex h-full flex-col">
      <CardHeader>
        <CardTitle>Radar de X (Twitter)</CardTitle>
        <Tabs value={filter} onValueChange={(v) => setFilter(v as typeof filter)} className="mt-2">
          <TabsList className="flex-wrap">
            {CATEGORY_FILTERS.map((f) => (
              <TabsTrigger key={f.value} value={f.value}>
                {f.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </CardHeader>
      <CardContent className="flex-1 space-y-3 overflow-y-auto pt-0">
        {filtered.map((tweet) => (
          <a
            key={tweet.id}
            href={tweet.tweet_url}
            target="_blank"
            rel="noreferrer"
            className="block rounded-lg border border-border p-3 transition-colors hover:border-primary/40 hover:bg-secondary/50"
          >
            <div className="mb-1 flex items-center gap-1.5">
              <span className="text-sm font-semibold">{tweet.author_name}</span>
              <span className="text-xs text-muted-foreground">{tweet.author_handle}</span>
              <Badge variant="outline" className="ml-auto">
                {CATEGORY_LABELS[tweet.author_category]}
              </Badge>
            </div>
            <p className="text-sm leading-snug">{tweet.content}</p>
            <div className="mt-1.5 flex items-center gap-3 text-[11px] text-muted-foreground">
              <span className="flex items-center gap-1">
                <Heart className="size-3" /> {tweet.likes_count.toLocaleString("es-CO")}
              </span>
              <span className="flex items-center gap-1">
                <Repeat2 className="size-3" /> {tweet.reposts_count.toLocaleString("es-CO")}
              </span>
              <span className="ml-auto">{formatRelativeTime(tweet.published_at)}</span>
            </div>
          </a>
        ))}
      </CardContent>
    </Card>
  );
}
