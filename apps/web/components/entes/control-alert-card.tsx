import { ExternalLink } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { RelevanceBadge } from "@/components/dashboard/sentiment-badge";
import { formatRelativeTime } from "@/lib/utils";
import type { MockControlAlert } from "@/lib/data/mock-data";

export const ENTITY_LABELS: Record<MockControlAlert["entity"], string> = {
  procuraduria: "Procuraduría",
  contraloria: "Contraloría",
  fiscalia: "Fiscalía",
  defensoria: "Defensoría del Pueblo",
  ipl: "Instituto de Pensamiento Liberal",
  fedesarrollo: "Fedesarrollo",
  dejusticia: "Dejusticia",
  anif: "ANIF",
  banrep: "Banco de la República",
  otro: "Otro",
};

const ALERT_TYPE_LABELS: Record<MockControlAlert["alert_type"], string> = {
  investigacion: "Investigación",
  fallo: "Fallo",
  contratacion: "Contratación",
  informe: "Informe",
};

export function ControlAlertCard({ alert }: { alert: MockControlAlert }) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
          <Badge>{ENTITY_LABELS[alert.entity]}</Badge>
          <Badge variant="outline">{ALERT_TYPE_LABELS[alert.alert_type]}</Badge>
          <RelevanceBadge relevance={alert.political_impact} />
          <span className="ml-auto text-[11px] text-muted-foreground">
            {formatRelativeTime(alert.published_at)}
          </span>
        </div>
        <p className="text-sm font-medium leading-snug">{alert.title}</p>
        <p className="mt-1 text-xs text-muted-foreground">{alert.ai_summary}</p>
        <a
          href={alert.source_url}
          target="_blank"
          rel="noreferrer"
          className="mt-2 inline-flex items-center gap-1 text-[11px] text-primary hover:underline"
        >
          <ExternalLink className="size-3" /> {alert.source_name}
        </a>
      </CardContent>
    </Card>
  );
}
