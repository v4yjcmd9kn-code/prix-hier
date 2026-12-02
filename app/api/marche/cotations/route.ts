import { NextResponse } from "next/server";
export const dynamic = "force-dynamic";
import { cotations } from "@/lib/marche/sources";

export async function GET() {
  const data = await cotations();
  const simule = data.some((c) => c.simule);
  return NextResponse.json(data, {
    // Mis en cache par le CDN de Vercel : un seul appel aux sources toutes les 15 s, quel que soit le trafic.
    headers: { "Cache-Control": simule ? "public, s-maxage=5, stale-while-revalidate=10" : "public, s-maxage=15, stale-while-revalidate=45" },
  });
}
