import { NextResponse } from "next/server";
import { COOKIE_DEMO } from "@/lib/abonnement";
import { modeDemo } from "@/lib/config";

/** Mode démo uniquement : active/désactive un faux abonnement pour tester le site sans paiement. */
export async function POST(req: Request) {
  if (!modeDemo()) return NextResponse.json({ erreur: "Le paiement réel est activé : le mode démo est coupé." }, { status: 403 });
  const { actif } = (await req.json().catch(() => ({}))) as { actif?: boolean };
  const res = NextResponse.json({ ok: true, actif: actif !== false });
  if (actif === false) res.cookies.delete(COOKIE_DEMO);
  else res.cookies.set(COOKIE_DEMO, "1", { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
  return res;
}
