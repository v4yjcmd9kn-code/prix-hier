import { NextResponse } from "next/server";
import { SITE_URL } from "@/lib/config";
import { supabaseServeur } from "@/lib/supabase";

/** Arrivée depuis le lien magique reçu par e-mail. */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const suiteBrute = url.searchParams.get("suite") || "/ma-semaine";
  const suite = suiteBrute.startsWith("/") && !suiteBrute.startsWith("//") ? suiteBrute : "/ma-semaine";
  const sb = await supabaseServeur();
  if (sb && code) {
    const { error } = await sb.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${SITE_URL}${suite}`, 303);
  }
  return NextResponse.redirect(`${SITE_URL}/connexion?erreur=lien`, 303);
}
