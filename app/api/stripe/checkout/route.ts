import { NextResponse } from "next/server";
import { NOM_SITE, PRIX, SITE_URL, stripeConfigure } from "@/lib/config";
import { stripe } from "@/lib/stripe";
import { supabaseAdmin, utilisateurConnecte } from "@/lib/supabase";

/** Crée une page de paiement Stripe (abonnement) et renvoie son adresse. */
export async function POST(req: Request) {
  if (!stripeConfigure()) return NextResponse.json({ demo: true });
  const user = await utilisateurConnecte();
  if (!user) return NextResponse.json({ connexion: `/connexion?suite=${encodeURIComponent("/tarifs")}` }, { status: 401 });

  const { formule } = (await req.json().catch(() => ({}))) as { formule?: string };
  const annuel = formule === "annuel";
  // Un prix créé dans Stripe (facultatif) est prioritaire ; sinon le prix est défini ici, sans rien créer dans Stripe.
  const prixStripe = annuel ? process.env.STRIPE_PRICE_ANNUEL : process.env.STRIPE_PRICE_MENSUEL;
  const ligne = prixStripe
    ? { price: prixStripe, quantity: 1 }
    : {
        quantity: 1,
        price_data: {
          currency: "eur",
          unit_amount: annuel ? PRIX.annuel.centimes : PRIX.mensuel.centimes,
          recurring: { interval: annuel ? ("year" as const) : ("month" as const) },
          product_data: { name: `${NOM_SITE} · abonnement ${annuel ? "annuel" : "mensuel"}` },
        },
      };

  const admin = supabaseAdmin();
  const { data } = admin ? await admin.from("profils").select("stripe_customer_id").eq("id", user.id).maybeSingle() : { data: null };

  const session = await stripe()!.checkout.sessions.create({
    mode: "subscription",
    line_items: [ligne],
    client_reference_id: user.id,
    ...(data?.stripe_customer_id ? { customer: data.stripe_customer_id as string } : { customer_email: user.email }),
    subscription_data: { metadata: { user_id: user.id } },
    allow_promotion_codes: true,
    locale: "fr",
    success_url: `${SITE_URL}/ma-semaine?bienvenue=1`,
    cancel_url: `${SITE_URL}/tarifs`,
  });
  return NextResponse.json({ url: session.url });
}
