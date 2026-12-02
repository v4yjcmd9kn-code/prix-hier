// Rédige un BROUILLON d'édition avec Claude, à partir des sources officielles.
// Le brouillon n'est jamais publié tout seul : il arrive avec "relu": false dans contenu/brouillons/.
//
// Usage :
//   npm run rediger                       → édition du lundi de cette semaine
//   npm run rediger -- 2026-12-07         → édition d'une semaine précise (date du lundi)
//   npm run rediger -- 2026-12-07 notes.md → en ajoutant tes propres notes / liens
//   npm run rediger -- --dans-editions    → écrit directement dans contenu/editions/ (toujours avec "relu": false) :
//                                           c'est ce que fait la rédaction automatique du lundi (.github/workflows/edition-hebdo.yml)
//
// Il faut une clé API Anthropic dans .env.local (ANTHROPIC_API_KEY=...).
import fs from "node:fs";
import path from "node:path";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { SchemaEdition } from "../lib/schema.ts";

try {
  process.loadEnvFile(".env.local");
} catch {}

const MODELE = "claude-opus-5-5";
const BETAS = ["server-side-fallback-2026-07-01"];
const DOMAINES_OFFICIELS = [
  "legifrance.gouv.fr",
  "bofip.impots.gouv.fr",
  "impots.gouv.fr",
  "urssaf.fr",
  "banque-france.fr",
  "insee.fr",
  "service-public.fr",
  "economie.gouv.fr",
  "cre.fr",
  "lassuranceretraite.fr",
  "caf.fr",
  "prix-carburants.gouv.fr",
  "amf-france.org",
  "info.gouv.fr",
];

function lundi(d = new Date()): string {
  const x = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const jour = (x.getUTCDay() + 6) % 7;
  x.setUTCDate(x.getUTCDate() - jour);
  return x.toISOString().slice(0, 10);
}

const args = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const dansEditions = process.argv.includes("--dans-editions");
const slug = args[0] && /^\d{4}-\d{2}-\d{2}$/.test(args[0]) ? args[0] : lundi();
const notes = [args[1] && fs.existsSync(args[1]) ? fs.readFileSync(args[1], "utf8") : "", process.env.NOTES_REDACTION ?? ""].filter((x) => x.trim()).join("\n\n");

if (!process.env.ANTHROPIC_API_KEY && !process.env.ANTHROPIC_AUTH_TOKEN) {
  console.error("Il manque ANTHROPIC_API_KEY dans .env.local (voir le README, étape « Rédaction IA »).");
  process.exit(1);
}

const client = new Anthropic();

const REGLES = `Tu prépares l'édition hebdomadaire de « Mon Argent Cette Semaine », un média français qui explique aux particuliers ce que l'actualité économique, fiscale et réglementaire change pour leur argent.

Règles impératives :
- Uniquement des faits vérifiables, tirés de sources officielles françaises ou européennes (Journal officiel/Légifrance, BOFiP, Urssaf, Banque de France, Insee, service-public.fr, CRE, caisses de retraite, CAF…). Chaque actu cite au moins une source avec son adresse exacte.
- Jamais de recommandation d'investissement : ne cite aucune action, aucun émetteur, aucune cryptomonnaie particulière, ne dis jamais d'acheter, vendre ou conserver un produit. On explique, on chiffre, on ne conseille pas.
- Si une information n'est pas encore officielle, mets certitude "prevu" ou "a_confirmer" et dis-le dans le texte. N'invente jamais un chiffre : sans chiffre fiable, utilise un calcul de type "info".
- Ton : clair, chaleureux, tutoiement, phrases courtes, aucun jargon non expliqué. Français impeccable.`;

async function rechercher(): Promise<string> {
  const messages: Anthropic.Beta.BetaMessageParam[] = [
    {
      role: "user",
      content: `${REGLES}

Étape 1, recherche. Nous sommes la semaine du ${slug}. Trouve les 6 à 12 nouveautés de la semaine écoulée et des semaines à venir qui changent concrètement le budget des ménages français : taux des livrets réglementés, crédit immobilier, loyers et IRL, énergie, carburants, impôts, cotisations, prestations sociales, retraites, salaires (SMIC…), frais bancaires, assurance, etc.
Pour chacune, note : ce qui change, les chiffres exacts, la date d'effet, qui est concerné, le niveau de certitude, et l'adresse exacte de la ou des sources consultées.
${notes ? `\nNotes de la rédaction à prendre en compte :\n${notes}\n` : ""}
Réponds par une liste de notes factuelles, sans mise en forme élaborée.`,
    },
  ];
  const outils: Anthropic.Beta.BetaToolUnion[] = [
    { type: "web_search_20260209", name: "web_search", max_uses: 15, allowed_domains: DOMAINES_OFFICIELS, user_location: { type: "approximate", country: "FR", timezone: "Europe/Paris" } },
    { type: "web_fetch_20260209", name: "web_fetch", max_uses: 20, allowed_domains: DOMAINES_OFFICIELS },
  ];

  for (let tour = 0; tour < 6; tour++) {
    const flux = client.beta.messages.stream({
      model: MODELE,
      max_tokens: 64000,
      betas: BETAS,
      fallbacks: "default",
      output_config: { effort: "high" },
      tools: outils,
      messages,
    });
    flux.on("text", (t) => process.stdout.write(t));
    const reponse = await flux.finalMessage();
    if (reponse.stop_reason === "refusal") throw new Error("Claude a refusé la demande de recherche.");
    if (reponse.stop_reason === "pause_turn") {
      // Recherche longue : on relance pour qu'il continue là où il s'est arrêté.
      messages.push({ role: "assistant", content: reponse.content });
      continue;
    }
    return reponse.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("\n");
  }
  throw new Error("La recherche n'a pas abouti après plusieurs reprises.");
}

async function rediger(notesRecherche: string) {
  const reponse = await client.beta.messages.parse({
    model: MODELE,
    max_tokens: 16000,
    betas: BETAS,
    fallbacks: "default",
    output_config: { effort: "high", format: betaZodOutputFormat(SchemaEdition) },
    messages: [
      {
        role: "user",
        content: `${REGLES}

Étape 2, rédaction. À partir des notes de recherche ci-dessous, rédige l'édition au format demandé.

Conventions du format :
- slug = "${slug}", publieLe = "${slug}", titre = "Semaine du <date en toutes lettres>", relu = false, exemple = false.
- edito : 2 ou 3 phrases d'introduction.
- Chaque actu : id en minuscules-avec-tirets ; titre (moins de 110 caractères) ; chapo (1 à 2 phrases) ; explication (un paragraphe : règle, chiffres, conditions, exceptions) ; exempleGeneral (une phrase avec un cas chiffré, du point de vue du lecteur).
- impacts : un ou plusieurs, chacun avec "concerne" (conditions cumulatives ; objet vide = tout le monde) et un "calcul" :
  · "pourcentage" : montant = somme des champs × taux / 100 × multiplicateur. Le SIGNE du taux est l'effet pour le lecteur : positif = il y gagne, négatif = ça lui coûte. Ex. Livret A de 1,5 % à 1,3 % → taux -0.2 sur ["livretA"] ; loyer révisé de +1,1 % → taux -1.1 sur ["loyer"] avec multiplicateur 12 (loyer mensuel) ; facture d'électricité en baisse de 3 % → taux 3 sur ["factureElec"].
  · "fixe" : montant annuel en euros (signé), parEnfant = true pour multiplier par le nombre d'enfants.
  · "credit" : variationPoints = variation du taux d'un crédit à taux variable en points (ex. -0.25).
  · "carburant" : variationCentimesLitre = variation du prix du litre en centimes (ex. -5 pour une baisse).
  · "info" : pas d'effet chiffrable de façon fiable.
- Champs disponibles : livretA, ldds, lep, pel, assuranceVie (fonds euros), loyer (€/mois payé), loyerPercu (€/mois perçu), capitalRestant, dureeRestante, tauxCredit, revenuNet, factureElec, factureGaz, pension (€/mois), kmAnnuels, consoL100.
- Les montants des champs sont annuels sauf loyer, loyerPercu et pension qui sont mensuels (d'où multiplicateur 12).

Notes de recherche :
${notesRecherche}`,
      },
    ],
  });
  if (reponse.stop_reason === "refusal") throw new Error("Claude a refusé la rédaction.");
  if (reponse.stop_reason === "max_tokens") throw new Error("Réponse coupée (trop longue) : relance avec moins d'actus.");
  if (!reponse.parsed_output) throw new Error("La réponse n'a pas pu être lue comme une édition.");
  return reponse.parsed_output;
}

console.log(`Recherche des nouveautés pour la semaine du ${slug}…\n`);
const recherche = await rechercher();
console.log("\n\nRédaction du brouillon…");
const edition = await rediger(recherche);
const verifie = SchemaEdition.safeParse(edition);
if (!verifie.success) {
  console.error("Le brouillon ne respecte pas le format :", verifie.error.issues);
}
if (!verifie.success) process.exitCode = 1;
fs.mkdirSync("contenu/brouillons", { recursive: true });
const dossier = dansEditions ? "contenu/editions" : "contenu/brouillons";
const sortie = path.join(dossier, `${slug}.json`);
if (dansEditions && fs.existsSync(sortie) && JSON.parse(fs.readFileSync(sortie, "utf8")).relu) {
  console.error(`${sortie} existe déjà et a été relue : je n'y touche pas.`);
  process.exit(1);
}
// Jamais publié tout seul : "relu" reste à false et "exemple" à false, quoi que le modèle ait renvoyé.
fs.writeFileSync(sortie, JSON.stringify({ ...edition, slug, relu: false, exemple: false }, null, 2) + "\n");
fs.writeFileSync(path.join("contenu/brouillons", `${slug}-recherche.md`), recherche);
console.log(`\n✓ Brouillon écrit dans ${sortie}`);
if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `slug=${slug}\ntitre=${edition.titre}\nnb=${edition.actus.length}\n`);
if (!dansEditions) console.log("Prochaines étapes : relis-le, corrige-le, mets \"relu\": true, déplace-le dans contenu/editions/, puis lance npm run verifier.");
