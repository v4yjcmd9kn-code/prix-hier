import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { stripe } from "@/lib/stripe";
import { supabaseAdmin } from "@/lib/supabase";

/** Stripe nous prévient ici quand un abonnement commence, change ou s'arrête. */
export async function POST(req: Request) {
  const s = stripe();
  const admin = supabaseAdmin();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!s || !admin || !secret) return NextResponse.json({ erreur: "Paiement non configuré" }, { status: 503 });

  const signature = req.headers.get("stripe-signature") || "";
  let event: Stripe.Event;
  try {
    event = s.webhooks.constructEvent(await req.text(), signature, secret);
  } catch {
    return NextResponse.json({ erreur: "Signature invalide" }, { status: 400 });
  }

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object;
      const userId = session.client_reference_id;
      const customer = typeof session.customer === "string" ? session.customer : session.customer?.id;
      if (userId && customer) {
        await admin.from("profils").upsert({ id: userId, stripe_customer_id: customer, abonnement_statut: "active" });
      }
      break;
    }
    case "customer.subscription.created":
    case "customer.subscription.updated":
    case "customer.subscription.deleted": {
      const sub = event.data.object;
      const customer = typeof sub.customer === "string" ? sub.customer : sub.customer.id;
      const statut = event.type === "customer.subscription.deleted" ? "canceled" : sub.status;
      const userId = sub.metadata?.user_id;
      if (userId) {
        await admin.from("profils").upsert({ id: userId, stripe_customer_id: customer, abonnement_statut: statut });
      } else {
        await admin.from("profils").update({ abonnement_statut: statut }).eq("stripe_customer_id", customer);
      }
      break;
    }
  }
  return NextResponse.json({ recu: true });
}
