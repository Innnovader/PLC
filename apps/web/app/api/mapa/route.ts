import { NextResponse } from "next/server";

import { DEPARTMENTS_SUMMARY, mockTerritorialPower } from "@/lib/data/mock-data";
import { createClient } from "@/lib/supabase/server";

const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK_DATA !== "false";

/**
 * GET /api/mapa?department=&office_type=
 * Mapa del poder territorial: gobernaciones, alcaldías, concejales y
 * diputados departamentales liberales o en coalición.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const department = searchParams.get("department");
  const officeType = searchParams.get("office_type");

  if (USE_MOCK) {
    let items = mockTerritorialPower;
    if (department) items = items.filter((t) => t.department === department);
    if (officeType) items = items.filter((t) => t.office_type === officeType);
    return NextResponse.json({ source: "mock", summary: DEPARTMENTS_SUMMARY, items });
  }

  const supabase = await createClient();
  let query = supabase.from("territorial_power").select("*").eq("active", true);
  if (department) query = query.eq("department", department);
  if (officeType) query = query.eq("office_type", officeType);

  const { data, error } = await query;
  if (error) {
    return NextResponse.json({ source: "supabase", error: error.message }, { status: 500 });
  }
  return NextResponse.json({ source: "supabase", items: data });
}
