import { NextResponse } from "next/server";
import { SITE_URL } from "@/lib/config";
import { stripe } from "@/lib/stripe";
import { supabaseAdmin, utilisateurConnecte } from "@/lib/supabase";

/** Espace client Stripe : changer de carte, de formule, résilier. */
export async function POST() {
  const user = await utilisateurConnecte();
  const admin = supabaseAdmin();
  const s = stripe();
  if (!user || !admin || !s) return NextResponse.redirect(`${SITE_URL}/compte`, 303);
  const { data } = await admin.from("profils").select("stripe_customer_id").eq("id", user.id).maybeSingle();
  if (!data?.stripe_customer_id) return NextResponse.redirect(`${SITE_URL}/tarifs`, 303);
  const portail = await s.billingPortal.sessions.create({ customer: data.stripe_customer_id as string, return_url: `${SITE_URL}/compte`, locale: "fr" });
  return NextResponse.redirect(portail.url, 303);
}
