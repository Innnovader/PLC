import { NextResponse } from "next/server";

import { mockBills, mockParliamentarians, mockStatements } from "@/lib/data/mock-data";
import { createClient } from "@/lib/supabase/server";

const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK_DATA !== "false";

/**
 * GET /api/parlamentarios?chamber=&id=
 * Bancada Liberal 2026-2030. Con `id`, incluye proyectos de ley y
 * declaraciones asociadas (ficha individual del congresista).
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const chamber = searchParams.get("chamber");
  const id = searchParams.get("id");

  if (USE_MOCK) {
    if (id) {
      const parliamentarian = mockParliamentarians.find((p) => p.id === id);
      if (!parliamentarian) {
        return NextResponse.json({ error: "No encontrado" }, { status: 404 });
      }
      return NextResponse.json({
        source: "mock",
        parliamentarian,
        bills: mockBills.filter((b) => b.author_id === id),
        statements: mockStatements.filter((s) => s.parliamentarian_id === id),
      });
    }

    let items = mockParliamentarians;
    if (chamber) items = items.filter((p) => p.chamber === chamber);
    return NextResponse.json({ source: "mock", items });
  }

  const supabase = await createClient();

  if (id) {
    const [{ data: parliamentarian }, { data: bills }, { data: statements }] = await Promise.all([
      supabase.from("parliamentarians").select("*").eq("id", id).single(),
      supabase.from("bills_tracker").select("*").eq("author_id", id),
      supabase
        .from("parliamentarian_statements")
        .select("*")
        .eq("parliamentarian_id", id)
        .order("published_at", { ascending: false }),
    ]);
    return NextResponse.json({ source: "supabase", parliamentarian, bills, statements });
  }

  let query = supabase.from("parliamentarians").select("*").order("full_name");
  if (chamber) query = query.eq("chamber", chamber);
  const { data, error } = await query;
  if (error) {
    return NextResponse.json({ source: "supabase", error: error.message }, { status: 500 });
  }
  return NextResponse.json({ source: "supabase", items: data });
}
