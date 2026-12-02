import { NextResponse } from "next/server";
import { PERIODES, type Periode } from "@/lib/marche/instruments";
import { historique } from "@/lib/marche/sources";

export async function GET(req: Request) {
  const u = new URL(req.url);
  const id = u.searchParams.get("id") || "";
  const p = (u.searchParams.get("periode") || "1J") as Periode;
  if (!PERIODES.includes(p)) return NextResponse.json({ erreur: "Période inconnue" }, { status: 400 });
  const h = await historique(id, p);
  if (!h) return NextResponse.json({ erreur: "Instrument inconnu" }, { status: 404 });
  const ttl = p === "1J" ? 30 : p === "5J" ? 300 : 3600;
  return NextResponse.json(h, { headers: { "Cache-Control": `public, s-maxage=${h.simule ? 5 : ttl}, stale-while-revalidate=${ttl * 3}` } });
}
