"use client";

import * as React from "react";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ControlAlertCard } from "@/components/entes/control-alert-card";
import { mockControlAlerts } from "@/lib/data/mock-data";

const CONTROL_ENTITIES = new Set(["procuraduria", "contraloria", "fiscalia", "defensoria"]);
const THINKTANK_ENTITIES = new Set(["ipl", "fedesarrollo", "dejusticia", "anif", "banrep"]);

export function EntesControlView() {
  const [group, setGroup] = React.useState<"todos" | "control" | "pensamiento">("todos");
  const [impact, setImpact] = React.useState<"todos" | "alta" | "media" | "baja">("todos");

  const filtered = mockControlAlerts.filter((a) => {
    const matchesGroup =
      group === "todos" ||
      (group === "control" && CONTROL_ENTITIES.has(a.entity)) ||
      (group === "pensamiento" && THINKTANK_ENTITIES.has(a.entity));
    const matchesImpact = impact === "todos" || a.political_impact === impact;
    return matchesGroup && matchesImpact;
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs value={group} onValueChange={(v) => setGroup(v as typeof group)}>
          <TabsList>
            <TabsTrigger value="todos">Todos</TabsTrigger>
            <TabsTrigger value="control">Entes de Control</TabsTrigger>
            <TabsTrigger value="pensamiento">Centros de Pensamiento</TabsTrigger>
          </TabsList>
        </Tabs>
        <Tabs value={impact} onValueChange={(v) => setImpact(v as typeof impact)}>
          <TabsList>
            <TabsTrigger value="todos">Impacto: Todos</TabsTrigger>
            <TabsTrigger value="alta">Alto</TabsTrigger>
            <TabsTrigger value="media">Medio</TabsTrigger>
            <TabsTrigger value="baja">Bajo</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((alert) => (
          <ControlAlertCard key={alert.id} alert={alert} />
        ))}
      </div>
    </div>
  );
}
