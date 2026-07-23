import { Minus, TrendingDown, TrendingUp } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import type { SentimentType, RelevanceType } from "@/lib/supabase/types";

export function SentimentBadge({ sentiment }: { sentiment: SentimentType }) {
  const map = {
    positivo: { variant: "success" as const, icon: TrendingUp, label: "Positivo" },
    neutro: { variant: "secondary" as const, icon: Minus, label: "Neutro" },
    negativo: { variant: "destructive" as const, icon: TrendingDown, label: "Negativo" },
  };
  const { variant, icon: Icon, label } = map[sentiment];
  return (
    <Badge variant={variant}>
      <Icon className="size-3" />
      {label}
    </Badge>
  );
}

export function RelevanceBadge({ relevance }: { relevance: RelevanceType }) {
  const map = {
    alta: { variant: "destructive" as const, label: "Impacto Alto" },
    media: { variant: "warning" as const, label: "Impacto Medio" },
    baja: { variant: "success" as const, label: "Impacto Bajo" },
  };
  const { variant, label } = map[relevance];
  return <Badge variant={variant}>{label}</Badge>;
}
