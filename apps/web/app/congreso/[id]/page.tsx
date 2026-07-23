import { notFound } from "next/navigation";
import Link from "next/link";
import { AlertTriangle, ArrowLeft, AtSign, Camera, ExternalLink, Mail } from "lucide-react";

import { Header } from "@/components/layout/header";
import { DemoBanner } from "@/components/dashboard/demo-banner";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { SentimentBadge } from "@/components/dashboard/sentiment-badge";
import { BillStatusBadge, AlignmentBadge } from "@/components/congreso/badges";
import { formatRelativeTime } from "@/lib/utils";
import { mockParliamentarians, mockBills, mockStatements } from "@/lib/data/mock-data";

export function generateStaticParams() {
  return mockParliamentarians.map((p) => ({ id: p.id }));
}

export default async function ParliamentarianProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const p = mockParliamentarians.find((x) => x.id === id);
  if (!p) notFound();

  const bills = mockBills.filter((b) => b.author_id === p.id);
  const statements = mockStatements.filter((s) => s.parliamentarian_id === p.id);

  return (
    <>
      <Header title="Ficha del Congresista" description={p.full_name} />
      <DemoBanner />
      <main className="flex-1 space-y-4 overflow-y-auto p-4 md:p-6">
        <Link href="/congreso" className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-3.5" /> Volver a la bancada
        </Link>

        <Card>
          <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start">
            <Avatar className="size-16">
              <AvatarFallback className="bg-primary/10 text-lg font-semibold text-primary">
                {p.photo_initials}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-bold">{p.full_name}</h2>
                {p.is_dnl_leadership ? <Badge>Liderazgo DNL</Badge> : null}
                <Badge variant="outline">{p.chamber === "senado" ? "Senado" : "Cámara"}</Badge>
              </div>
              <p className="text-sm text-muted-foreground">{p.department} · {p.commission}</p>
              <p className="mt-2 max-w-2xl text-sm">{p.bio}</p>
              <div className="mt-3 flex flex-wrap gap-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><Mail className="size-3.5" />{p.email}</span>
                <span className="flex items-center gap-1"><AtSign className="size-3.5" />{p.x_handle}</span>
                <span className="flex items-center gap-1"><Camera className="size-3.5" />{p.instagram_handle}</span>
              </div>
            </div>
            <div className="w-full shrink-0 sm:w-40">
              <p className="text-xs text-muted-foreground">Índice de alineación DNL</p>
              <div className="mt-1 flex items-center gap-2">
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-secondary">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${p.dnl_alignment_index}%` }}
                  />
                </div>
                <span className="text-sm font-bold">{p.dnl_alignment_index}%</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Proyectos de ley radicados ({bills.length})</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pt-0">
              {bills.length === 0 ? (
                <p className="text-sm text-muted-foreground">Sin proyectos radicados como autor principal.</p>
              ) : (
                bills.map((b) => (
                  <a
                    key={b.id}
                    href={b.source_url}
                    target="_blank"
                    rel="noreferrer"
                    className="block rounded-lg border border-border p-3 hover:border-primary/40 hover:bg-secondary/50"
                  >
                    <div className="mb-1 flex flex-wrap items-center gap-1.5">
                      <Badge variant="outline">{b.bill_number}</Badge>
                      <BillStatusBadge status={b.status} />
                      <AlignmentBadge alignment={b.dnl_position} />
                    </div>
                    <p className="text-sm font-medium leading-snug">{b.title}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{b.ai_summary}</p>
                    <div className="mt-1.5 flex items-center gap-1 text-[11px] text-muted-foreground">
                      <ExternalLink className="size-3" /> Radicado el {b.filed_at}
                    </div>
                  </a>
                ))
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Feed de redes y declaraciones</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pt-0">
              {statements.length === 0 ? (
                <p className="text-sm text-muted-foreground">Sin declaraciones registradas en el periodo.</p>
              ) : (
                statements.map((s) => (
                  <div key={s.id} className="rounded-lg border border-border p-3">
                    {s.is_critical_alert ? (
                      <div className="mb-1.5 flex items-center gap-1 text-[11px] font-medium text-sentiment-negative">
                        <AlertTriangle className="size-3.5" /> Alerta: declaración crítica
                      </div>
                    ) : null}
                    <div className="mb-1 flex items-center gap-1.5">
                      <Badge variant="outline">{s.platform}</Badge>
                      <SentimentBadge sentiment={s.sentiment} />
                      <span className="ml-auto text-[11px] text-muted-foreground">
                        {formatRelativeTime(s.published_at)}
                      </span>
                    </div>
                    <p className="text-sm leading-snug">{s.content}</p>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        <Separator />
        <p className="text-xs text-muted-foreground">
          En producción, esta ficha se alimenta de <code className="font-mono">bills_tracker</code>,{" "}
          <code className="font-mono">votes_tracker</code> y{" "}
          <code className="font-mono">parliamentarian_statements</code> vía Supabase Realtime.
        </p>
      </main>
    </>
  );
}
