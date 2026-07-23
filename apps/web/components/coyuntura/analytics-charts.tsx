"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { MockNews } from "@/lib/data/mock-data";

const CATEGORY_LABELS: Record<MockNews["category"], string> = {
  reformas: "Reformas",
  economia: "Economía",
  orden_publico: "Orden Público",
  elecciones: "Elecciones",
  congreso: "Congreso",
  internacional: "Internacional",
};

const SENTIMENT_COLORS: Record<string, string> = {
  Positivo: "var(--color-sentiment-positive)",
  Neutro: "var(--color-sentiment-neutral)",
  Negativo: "var(--color-sentiment-negative)",
};

export function AnalyticsCharts({ news }: { news: MockNews[] }) {
  const topicCounts = Object.entries(
    news.reduce<Record<string, number>>((acc, n) => {
      const label = CATEGORY_LABELS[n.category];
      acc[label] = (acc[label] ?? 0) + 1;
      return acc;
    }, {})
  )
    .map(([topic, count]) => ({ topic, count }))
    .sort((a, b) => b.count - a.count);

  const sentimentCounts = ["Positivo", "Neutro", "Negativo"].map((label) => {
    const key = label.toLowerCase();
    return {
      name: label,
      value: news.filter((n) => n.sentiment === key).length,
    };
  });

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Temas más debatidos hoy</CardTitle>
        </CardHeader>
        <CardContent className="h-56 pt-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={topicCounts} layout="vertical" margin={{ left: 8, right: 16 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" horizontal={false} />
              <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} stroke="var(--color-muted-foreground)" />
              <YAxis
                type="category"
                dataKey="topic"
                width={90}
                tick={{ fontSize: 11 }}
                stroke="var(--color-muted-foreground)"
              />
              <Tooltip
                contentStyle={{
                  background: "var(--color-card)",
                  border: "1px solid var(--color-border)",
                  borderRadius: 8,
                  fontSize: 12,
                }}
              />
              <Bar dataKey="count" fill="var(--color-liberal-red)" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Matriz de sentimiento del entorno político</CardTitle>
        </CardHeader>
        <CardContent className="h-56 pt-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={sentimentCounts}
                dataKey="value"
                nameKey="name"
                innerRadius={45}
                outerRadius={75}
                paddingAngle={2}
              >
                {sentimentCounts.map((entry) => (
                  <Cell key={entry.name} fill={SENTIMENT_COLORS[entry.name]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  background: "var(--color-card)",
                  border: "1px solid var(--color-border)",
                  borderRadius: 8,
                  fontSize: 12,
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
