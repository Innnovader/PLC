import { NextResponse } from "next/server";

import { mockNews } from "@/lib/data/mock-data";
import { createClient } from "@/lib/supabase/server";

const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK_DATA !== "false";

/**
 * GET /api/coyuntura?category=&sentiment=&limit=
 * Live feed de noticias de coyuntura. Con Supabase conectado, lee de
 * `coyuntura_news` ordenado por `published_at desc` (alimentado por
 * services/scraper cada 5-15 min); en modo demo sirve datos mock.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");
  const sentiment = searchParams.get("sentiment");
  const limit = Number(searchParams.get("limit") ?? 50);

  if (USE_MOCK) {
    let items = mockNews;
    if (category) items = items.filter((n) => n.category === category);
    if (sentiment) items = items.filter((n) => n.sentiment === sentiment);
    return NextResponse.json({ source: "mock", items: items.slice(0, limit) });
  }

  const supabase = await createClient();
  let query = supabase
    .from("coyuntura_news")
    .select("*")
    .order("published_at", { ascending: false })
    .limit(limit);

  if (category) query = query.eq("category", category);
  if (sentiment) query = query.eq("sentiment", sentiment);

  const { data, error } = await query;
  if (error) {
    return NextResponse.json({ source: "supabase", error: error.message }, { status: 500 });
  }
  return NextResponse.json({ source: "supabase", items: data });
}
