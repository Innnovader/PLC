import { Building2, User } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DEPARTMENTS_SUMMARY, mockTerritorialPower } from "@/lib/data/mock-data";

const OFFICE_LABELS = {
  gobernacion: "Gobernación",
  alcaldia: "Alcaldía",
  concejal: "Concejales",
  diputado: "Diputados",
};

export function DepartmentPanel({ department }: { department: string | null }) {
  if (!department) {
    return (
      <Card className="flex h-full items-center justify-center">
        <CardContent className="p-6 text-center text-sm text-muted-foreground">
          <Building2 className="mx-auto mb-2 size-6" />
          Selecciona un departamento en el mapa para ver el detalle de gestión local.
        </CardContent>
      </Card>
    );
  }

  const summary = DEPARTMENTS_SUMMARY.find((d) => d.department === department);
  const entries = mockTerritorialPower.filter((t) => t.department === department);

  return (
    <Card className="flex h-full flex-col">
      <CardHeader>
        <CardTitle>{department}</CardTitle>
        {summary ? (
          <div className="flex flex-wrap gap-1.5 pt-1">
            <Badge variant="outline">{summary.governorships} gobernación(es)</Badge>
            <Badge variant="outline">{summary.mayorships} alcaldías</Badge>
            <Badge variant="outline">{summary.councilors} concejales</Badge>
            <Badge variant="outline">{summary.deputies} diputados</Badge>
          </div>
        ) : null}
      </CardHeader>
      <CardContent className="flex-1 space-y-2 overflow-y-auto pt-0">
        {entries.length === 0 ? (
          <p className="text-sm text-muted-foreground">Sin registros detallados para este departamento en la muestra.</p>
        ) : (
          entries.map((e) => (
            <div key={e.id} className="rounded-lg border border-border p-3">
              <div className="mb-1 flex items-center gap-1.5">
                <Badge>{OFFICE_LABELS[e.office_type]}</Badge>
                {e.is_coalition ? <Badge variant="warning">Coalición</Badge> : null}
                {e.municipality ? <Badge variant="outline">{e.municipality}</Badge> : null}
              </div>
              <p className="flex items-center gap-1.5 text-sm font-medium">
                <User className="size-3.5" /> {e.holder_name}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Índice de gestión local: <span className="font-semibold">{e.management_score}/10</span>
              </p>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
