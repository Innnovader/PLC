import { Badge } from "@/components/ui/badge";
import type { AlignmentType, BillStatus } from "@/lib/supabase/types";

const STATUS_LABELS: Record<BillStatus, string> = {
  radicado: "Radicado",
  primer_debate: "1er Debate",
  segundo_debate: "2do Debate",
  tercer_debate: "3er Debate",
  cuarto_debate: "4to Debate",
  conciliacion: "Conciliación",
  sancionado: "Sancionado",
  archivado: "Archivado",
  retirado: "Retirado",
};

export function BillStatusBadge({ status }: { status: BillStatus }) {
  const variant =
    status === "sancionado"
      ? "success"
      : status === "archivado" || status === "retirado"
        ? "destructive"
        : "warning";
  return <Badge variant={variant}>{STATUS_LABELS[status]}</Badge>;
}

const ALIGNMENT_LABELS: Record<AlignmentType, string> = {
  alineado: "Alineado DNL",
  parcial: "Alineación parcial",
  disidente: "Disidente",
  sin_posicion: "Sin posición",
};

export function AlignmentBadge({ alignment }: { alignment: AlignmentType }) {
  const variant =
    alignment === "alineado" ? "success" : alignment === "disidente" ? "destructive" : "outline";
  return <Badge variant={variant}>{ALIGNMENT_LABELS[alignment]}</Badge>;
}
