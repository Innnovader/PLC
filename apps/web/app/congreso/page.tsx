import { Header } from "@/components/layout/header";
import { DemoBanner } from "@/components/dashboard/demo-banner";
import { StatCard } from "@/components/dashboard/stat-card";
import { CongresoList } from "@/components/congreso/congreso-list";
import { Landmark, Users, FileText, Award } from "lucide-react";
import { mockParliamentarians, mockBills, TOTALS } from "@/lib/data/mock-data";

export default function CongresoPage() {
  const senators = mockParliamentarians.filter((p) => p.chamber === "senado").length;
  const representatives = mockParliamentarians.filter((p) => p.chamber === "camara").length;

  return (
    <>
      <Header
        title="Bancada Liberal en el Congreso"
        description="Periodo legislativo 2026–2030 · Senado y Cámara de Representantes"
      />
      <DemoBanner />
      <main className="flex-1 space-y-4 overflow-y-auto p-4 md:p-6">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard label="Senadores" value={String(senators)} icon={Landmark} accent="red" />
          <StatCard
            label="Representantes (muestra)"
            value={`${representatives} / ~${TOTALS.representatives_total_estimate}`}
            icon={Users}
          />
          <StatCard label="Proyectos de ley radicados" value={String(mockBills.length)} icon={FileText} accent="amber" />
          <StatCard
            label="Alineación promedio DNL"
            value={`${Math.round(
              mockParliamentarians.reduce((s, p) => s + p.dnl_alignment_index, 0) / mockParliamentarians.length
            )}%`}
            icon={Award}
            accent="green"
          />
        </div>
        <CongresoList />
      </main>
    </>
  );
}
