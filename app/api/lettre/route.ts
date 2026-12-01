import { NextResponse } from "next/server";
import { emailValide } from "@/lib/jeton";
import { supabaseAdmin } from "@/lib/supabase";

/** Inscription à la lettre gratuite du lundi. */
export async function POST(req: Request) {
  const corps = (await req.json().catch(() => ({}))) as { email?: unknown; site?: unknown };
  // Champ piège invisible : les robots le remplissent, les humains non.
  if (corps.site) return NextResponse.json({ ok: true });
  const email = typeof corps.email === "string" ? corps.email.trim().toLowerCase() : "";
  if (!emailValide(email)) return NextResponse.json({ erreur: "Cette adresse e-mail ne semble pas valide." }, { status: 400 });

  const admin = supabaseAdmin();
  if (!admin) return NextResponse.json({ ok: true, demo: true });
  const { error } = await admin.from("inscrits_lettre").upsert({ email, desinscrit: false }, { onConflict: "email" });
  if (error) return NextResponse.json({ erreur: "Inscription impossible pour le moment, réessaie plus tard." }, { status: 500 });
  return NextResponse.json({ ok: true });
}
