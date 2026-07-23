import { NextResponse } from "next/server";

import { mockControlAlerts } from "@/lib/data/mock-data";
import { createClient } from "@/lib/supabase/server";

const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK_DATA !== "false";

/**
 * GET /api/entes-control?entity=&impact=
 * Alertas de organismos de control (Procuraduría, Contraloría, Fiscalía,
 * Defensoría) y centros de pensamiento (IPL, Fedesarrollo, Dejusticia,
 * ANIF, Banrep), clasificadas por impacto político.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const entity = searchParams.get("entity");
  const impact = searchParams.get("impact");

  if (USE_MOCK) {
    let items = mockControlAlerts;
    if (entity) items = items.filter((a) => a.entity === entity);
    if (impact) items = items.filter((a) => a.political_impact === impact);
    return NextResponse.json({ source: "mock", items });
  }

  const supabase = await createClient();
  let query = supabase
    .from("control_alerts")
    .select("*")
    .order("published_at", { ascending: false });
  if (entity) query = query.eq("entity", entity);
  if (impact) query = query.eq("political_impact", impact);

  const { data, error } = await query;
  if (error) {
    return NextResponse.json({ source: "supabase", error: error.message }, { status: 500 });
  }
  return NextResponse.json({ source: "supabase", items: data });
}
