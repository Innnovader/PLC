"use client";

import * as React from "react";
import dynamic from "next/dynamic";

import { DepartmentPanel } from "@/components/mapa/department-panel";

const ColombiaMap = dynamic(
  () => import("@/components/mapa/colombia-map").then((m) => m.ColombiaMap),
  { ssr: false, loading: () => <div className="flex h-full items-center justify-center text-sm text-muted-foreground">Cargando mapa...</div> }
);

export function MapaView() {
  const [selected, setSelected] = React.useState<string | null>(null);

  return (
    <div className="grid h-[600px] gap-4 lg:grid-cols-[1fr_360px]">
      <div className="h-full overflow-hidden rounded-xl border border-border">
        <ColombiaMap selected={selected} onSelect={setSelected} />
      </div>
      <DepartmentPanel department={selected} />
    </div>
  );
}
