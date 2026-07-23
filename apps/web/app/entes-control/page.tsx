import { Gavel, LineChart, ShieldAlert, TrendingUp } from "lucide-react";

import { Header } from "@/components/layout/header";
import { DemoBanner } from "@/components/dashboard/demo-banner";
import { StatCard } from "@/components/dashboard/stat-card";
import { EntesControlView } from "@/components/entes/entes-control-view";
import { mockControlAlerts } from "@/lib/data/mock-data";

export default function EntesControlPage() {
  const high = mockControlAlerts.filter((a) => a.political_impact === "alta").length;
  const investigations = mockControlAlerts.filter((a) => a.alert_type === "investigacion").length;
  const reports = mockControlAlerts.filter((a) => a.alert_type === "informe").length;

  return (
    <>
      <Header
        title="Vigía de Entes de Control y Centros de Pensamiento"
        description="Procuraduría · Contraloría · Fiscalía · Defensoría · IPL · Fedesarrollo · Dejusticia · ANIF · Banrep"
      />
      <DemoBanner />
      <main className="flex-1 space-y-4 overflow-y-auto p-4 md:p-6">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard label="Alertas totales" value={String(mockControlAlerts.length)} icon={ShieldAlert} />
          <StatCard label="Impacto alto" value={String(high)} icon={TrendingUp} accent="red" />
          <StatCard label="Investigaciones activas" value={String(investigations)} icon={Gavel} accent="amber" />
          <StatCard label="Informes económicos" value={String(reports)} icon={LineChart} accent="green" />
        </div>
        <EntesControlView />
      </main>
    </>
  );
}
