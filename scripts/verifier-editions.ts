// Vérifie toutes les éditions (publiées et brouillons) avant publication.
// Usage : npm run verifier
import fs from "node:fs";
import path from "node:path";
import { SchemaEdition } from "../lib/schema.ts";
import { calculer, eurosSigne } from "../lib/impact.ts";
import { PROFIL_VIDE } from "../lib/profil.ts";
import type { Edition, Profil } from "../lib/types.ts";

// Profil « tout coché » avec les montants par défaut, pour montrer chaque calcul.
const profilTest: Profil = {
  ...PROFIL_VIDE,
  logement: "locataire",
  bailleur: true,
  credit: "variable",
  epargne: ["livretA", "ldds", "lep", "pel", "assuranceVie", "pea", "per", "crypto"],
  statut: "salarie",
  enfants: 2,
  voiture: "thermique",
  chauffage: "gaz",
};

let erreurs = 0;
for (const dossier of ["contenu/editions", "contenu/brouillons"]) {
  if (!fs.existsSync(dossier)) continue;
  for (const f of fs.readdirSync(dossier).filter((x) => x.endsWith(".json"))) {
    const chemin = path.join(dossier, f);
    console.log(`\n=== ${chemin}`);
    let brut: unknown;
    try {
      brut = JSON.parse(fs.readFileSync(chemin, "utf8"));
    } catch (e) {
      console.log(`  ✗ JSON illisible : ${(e as Error).message}`);
      erreurs++;
      continue;
    }
    const r = SchemaEdition.safeParse(brut);
    if (!r.success) {
      for (const i of r.error.issues) console.log(`  ✗ ${i.path.join(".")} : ${i.message}`);
      erreurs += r.error.issues.length;
      continue;
    }
    const e = r.data as Edition;
    if (dossier === "contenu/editions" && f !== `${e.slug}.json`) {
      console.log(`  ✗ le fichier doit s'appeler ${e.slug}.json`);
      erreurs++;
    }
    const ids = new Set<string>();
    for (const a of e.actus) {
      if (ids.has(a.id)) {
        console.log(`  ✗ identifiant en double : ${a.id}`);
        erreurs++;
      }
      ids.add(a.id);
      console.log(`  • ${a.titre}`);
      for (const i of a.impacts) {
        const c = calculer(profilTest, i);
        console.log(`      ${i.libelle} → ${c.montant === null ? "à savoir" : eurosSigne(c.montant)}   (${c.formule})`);
      }
      console.log(`      exemple affiché : ${a.exempleGeneral}`);
    }
    console.log(`  ${e.relu ? "✓ relue : sera publiée" : "… pas encore relue (relu: false) : ne sera pas publiée"}`);
  }
}
console.log(erreurs ? `\n${erreurs} problème(s) à corriger.` : "\nTout est bon.");
process.exit(erreurs ? 1 : 0);
