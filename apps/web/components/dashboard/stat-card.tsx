import type { LucideIcon } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  icon: Icon,
  trend,
  trendLabel,
  accent,
}: {
  label: string;
  value: string;
  icon: LucideIcon;
  trend?: "up" | "down" | "neutral";
  trendLabel?: string;
  accent?: "red" | "green" | "amber";
}) {
  return (
    <Card>
      <CardContent className="flex items-center gap-3 p-4">
        <div
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-lg",
            accent === "red" && "bg-sentiment-negative/15 text-sentiment-negative",
            accent === "green" && "bg-sentiment-positive/15 text-sentiment-positive",
            accent === "amber" && "bg-impact-media/15 text-impact-media",
            !accent && "bg-primary/10 text-primary"
          )}
        >
          <Icon className="size-5" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-xs text-muted-foreground">{label}</p>
          <div className="flex items-baseline gap-1.5">
            <p className="text-xl font-bold">{value}</p>
            {trendLabel ? (
              <span
                className={cn(
                  "text-xs font-medium",
                  trend === "up" && "text-sentiment-positive",
                  trend === "down" && "text-sentiment-negative",
                  trend === "neutral" && "text-muted-foreground"
                )}
              >
                {trendLabel}
              </span>
            ) : null}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
