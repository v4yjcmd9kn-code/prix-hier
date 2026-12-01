import { NextResponse } from "next/server";
import { normaliser } from "@/lib/profil";
import { supabaseAdmin, utilisateurConnecte } from "@/lib/supabase";

/** Sauvegarde le profil sur le compte (si connecté). Sans compte, le profil reste dans le navigateur. */
export async function POST(req: Request) {
  const user = await utilisateurConnecte();
  const admin = supabaseAdmin();
  if (!user || !admin) return NextResponse.json({ enregistre: false });
  let brut: unknown;
  try {
    brut = await req.json();
  } catch {
    return NextResponse.json({ erreur: "Requête invalide" }, { status: 400 });
  }
  const { error } = await admin.from("profils").upsert({ id: user.id, email: user.email, profil: normaliser(brut) });
  return NextResponse.json({ enregistre: !error });
}

export async function GET() {
  const user = await utilisateurConnecte();
  const admin = supabaseAdmin();
  if (!user || !admin) return NextResponse.json({ profil: null });
  const { data } = await admin.from("profils").select("profil").eq("id", user.id).maybeSingle();
  return NextResponse.json({ profil: data?.profil ?? null }, { headers: { "Cache-Control": "private, no-store" } });
}
