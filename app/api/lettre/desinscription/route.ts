import { NextResponse } from "next/server";
import { jetonValide } from "@/lib/jeton";
import { supabaseAdmin } from "@/lib/supabase";
import { SITE_URL } from "@/lib/config";

/** Lien « Se désinscrire » présent en bas de chaque lettre. */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const email = (url.searchParams.get("email") || "").toLowerCase();
  const jeton = url.searchParams.get("jeton") || "";
  const admin = supabaseAdmin();
  if (admin && email && jetonValide(email, jeton)) {
    await admin.from("inscrits_lettre").update({ desinscrit: true }).eq("email", email);
    return NextResponse.redirect(`${SITE_URL}/desinscrit`, 303);
  }
  return NextResponse.redirect(`${SITE_URL}/desinscrit?erreur=1`, 303);
}

// Désinscription en un clic depuis les messageries (en-tête List-Unsubscribe-Post).
export const POST = GET;
