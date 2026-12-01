import { NextResponse } from "next/server";
import { etatCompte } from "@/lib/abonnement";
import { editionParSlug, toutesLesEditions } from "@/lib/editions";
import { personnaliser } from "@/lib/personnaliser";
import { normaliser } from "@/lib/profil";

export async function POST(req: Request) {
  let corps: { profil?: unknown; slug?: unknown } = {};
  try {
    corps = await req.json();
  } catch {
    return NextResponse.json({ erreur: "Requête invalide" }, { status: 400 });
  }
  const editions = toutesLesEditions();
  if (!editions.length) return NextResponse.json({ erreur: "Aucune édition publiée" }, { status: 404 });

  const compte = await etatCompte();
  // Les archives personnalisées sont réservées aux abonnés.
  const demandee = typeof corps.slug === "string" && compte.premium ? editionParSlug(corps.slug) : undefined;
  const edition = demandee ?? editions[0];
  const disponibles = (compte.premium ? editions : editions.slice(0, 1)).map((e) => ({ slug: e.slug, titre: e.titre }));

  const reponse = personnaliser(edition, normaliser(corps.profil), {
    premium: compte.premium,
    modeDemo: compte.modeDemo,
    editionsDisponibles: disponibles,
  });
  return NextResponse.json(reponse, { headers: { "Cache-Control": "private, no-store" } });
}
