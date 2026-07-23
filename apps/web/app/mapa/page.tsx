import { Building2, MapPin, Users, Vote } from "lucide-react";

import { Header } from "@/components/layout/header";
import { DemoBanner } from "@/components/dashboard/demo-banner";
import { StatCard } from "@/components/dashboard/stat-card";
import { MapaView } from "@/components/mapa/mapa-view";
import { TOTALS } from "@/lib/data/mock-data";

// react-leaflet accede a `window` en el cliente; se evita el intento de
// prerenderizado estático de esta ruta durante el build.
export const dynamic = "force-dynamic";

export default function MapaPage() {
  return (
    <>
      <Header
        title="Mapa del Poder Territorial Liberal"
        description="Gobernaciones, alcaldías, concejales y diputados departamentales"
      />
      <DemoBanner />
      <main className="flex-1 space-y-4 overflow-y-auto p-4 md:p-6">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard label="Gobernaciones" value={String(TOTALS.governorships)} icon={MapPin} accent="red" />
          <StatCard label="Alcaldías" value={String(TOTALS.mayorships)} icon={Building2} accent="amber" />
          <StatCard label="Concejales" value={String(TOTALS.councilors)} icon={Users} accent="green" />
          <StatCard label="Diputados" value={String(TOTALS.deputies)} icon={Vote} />
        </div>
        <MapaView />
      </main>
    </>
  );
}
