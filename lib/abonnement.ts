import "server-only";
import { cookies } from "next/headers";
import { modeDemo } from "./config.ts";
import { supabaseAdmin, utilisateurConnecte } from "./supabase.ts";

export const COOKIE_DEMO = "macs_demo_abonne";

export type EtatCompte = {
  connecte: boolean;
  email: string | null;
  premium: boolean;
  modeDemo: boolean;
  statut: string;
};

export async function etatCompte(): Promise<EtatCompte> {
  const demo = modeDemo();
  const user = await utilisateurConnecte();
  if (demo) {
    const premium = (await cookies()).get(COOKIE_DEMO)?.value === "1";
    return { connecte: Boolean(user), email: user?.email ?? null, premium, modeDemo: true, statut: premium ? "demo" : "aucun" };
  }
  if (!user) return { connecte: false, email: null, premium: false, modeDemo: false, statut: "aucun" };
  const admin = supabaseAdmin();
  const { data } = admin
    ? await admin.from("profils").select("abonnement_statut").eq("id", user.id).maybeSingle()
    : { data: null };
  const statut = (data?.abonnement_statut as string | undefined) ?? "aucun";
  return { connecte: true, email: user.email ?? null, premium: statut === "active" || statut === "trialing", modeDemo: false, statut };
}
