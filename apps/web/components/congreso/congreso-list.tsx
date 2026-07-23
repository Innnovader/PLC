"use client";

import * as React from "react";

import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ParliamentarianCard } from "@/components/congreso/parliamentarian-card";
import { mockParliamentarians } from "@/lib/data/mock-data";

export function CongresoList() {
  const [chamber, setChamber] = React.useState<"todos" | "senado" | "camara">("todos");
  const [query, setQuery] = React.useState("");

  const filtered = mockParliamentarians.filter((p) => {
    const matchesChamber = chamber === "todos" || p.chamber === chamber;
    const matchesQuery =
      query.trim() === "" ||
      p.full_name.toLowerCase().includes(query.toLowerCase()) ||
      p.department.toLowerCase().includes(query.toLowerCase());
    return matchesChamber && matchesQuery;
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs value={chamber} onValueChange={(v) => setChamber(v as typeof chamber)}>
          <TabsList>
            <TabsTrigger value="todos">Todos ({mockParliamentarians.length})</TabsTrigger>
            <TabsTrigger value="senado">Senado</TabsTrigger>
            <TabsTrigger value="camara">Cámara</TabsTrigger>
          </TabsList>
        </Tabs>
        <Input
          placeholder="Buscar por nombre o departamento..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="sm:w-72"
        />
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {filtered.map((p) => (
          <ParliamentarianCard key={p.id} p={p} />
        ))}
      </div>
    </div>
  );
}
