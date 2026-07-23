import { AtSign, Landmark, Newspaper, ShieldAlert } from "lucide-react";

import { Header } from "@/components/layout/header";
import { DemoBanner } from "@/components/dashboard/demo-banner";
import { StatCard } from "@/components/dashboard/stat-card";
import { LiveFeed } from "@/components/coyuntura/live-feed";
import { XRadar } from "@/components/coyuntura/x-radar";
import { AnalyticsCharts } from "@/components/coyuntura/analytics-charts";
import { mockNews, mockTweets, mockControlAlerts, mockBills } from "@/lib/data/mock-data";

export default function CoyunturaPage() {
  return (
    <>
      <Header
        title="Centro de Control de Coyuntura Nacional"
        description="Monitoreo en tiempo real de la coyuntura política y económica de Colombia"
      />
      <DemoBanner />
      <main className="flex-1 space-y-4 overflow-y-auto p-4 md:p-6">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard label="Noticias últimas 24h" value={String(mockNews.length)} icon={Newspaper} trend="up" trendLabel="+12%" />
          <StatCard label="Tweets relevantes" value={String(mockTweets.filter((t) => t.is_dnl_relevant).length)} icon={AtSign} trend="neutral" trendLabel="hoy" accent="amber" />
          <StatCard label="Alertas entes de control" value={String(mockControlAlerts.filter((c) => c.political_impact === "alta").length)} icon={ShieldAlert} trend="down" trendLabel="impacto alto" accent="red" />
          <StatCard label="Proyectos en trámite" value={String(mockBills.filter((b) => !["sancionado", "archivado"].includes(b.status)).length)} icon={Landmark} trend="up" trendLabel="bancada DNL" accent="green" />
        </div>

        <AnalyticsCharts news={mockNews} />

        <div className="grid gap-4 lg:grid-cols-2">
          <div className="h-[560px]">
            <LiveFeed news={mockNews} />
          </div>
          <div className="h-[560px]">
            <XRadar tweets={mockTweets} />
          </div>
        </div>
      </main>
    </>
  );
}
