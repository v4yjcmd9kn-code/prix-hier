import { NextResponse } from "next/server";
import { SITE_URL } from "@/lib/config";
import { supabaseServeur } from "@/lib/supabase";

export async function POST() {
  const sb = await supabaseServeur();
  if (sb) await sb.auth.signOut();
  return NextResponse.redirect(`${SITE_URL}/`, 303);
}
