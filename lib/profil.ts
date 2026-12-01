import type { Champ, Concerne, Epargne, Profil } from "./types.ts";

export const PROFIL_VIDE: Profil = {
  logement: null,
  bailleur: false,
  credit: null,
  epargne: [],
  statut: null,
  enfants: 0,
  voiture: null,
  chauffage: null,
  montants: {},
};

type MetaChamp = {
  label: string;
  court: string;
  min: number;
  max: number;
  pas: number;
  defaut: number;
  unite: "€" | "€/mois" | "%" | "ans" | "km" | "L/100";
  pertinent: (p: Profil) => boolean;
};

const aEpargne = (e: Epargne) => (p: Profil) => p.epargne.includes(e);

/** Montants utilisés par les calculs. Les valeurs par défaut sont des ordres de grandeur moyens, modifiables par chacun. */
export const CHAMPS_META: Record<Champ, MetaChamp> = {
  livretA: { label: "Somme sur ton Livret A", court: "Livret A", min: 0, max: 22950, pas: 50, defaut: 6000, unite: "€", pertinent: aEpargne("livretA") },
  ldds: { label: "Somme sur ton LDDS", court: "LDDS", min: 0, max: 12000, pas: 50, defaut: 3000, unite: "€", pertinent: aEpargne("ldds") },
  lep: { label: "Somme sur ton LEP", court: "LEP", min: 0, max: 10000, pas: 50, defaut: 4000, unite: "€", pertinent: aEpargne("lep") },
  pel: { label: "Somme sur ton PEL", court: "PEL", min: 0, max: 61200, pas: 100, defaut: 10000, unite: "€", pertinent: aEpargne("pel") },
  assuranceVie: { label: "Encours en fonds euros (assurance vie)", court: "Fonds euros", min: 0, max: 300000, pas: 500, defaut: 25000, unite: "€", pertinent: aEpargne("assuranceVie") },
  loyer: { label: "Ton loyer hors charges", court: "Loyer", min: 200, max: 3000, pas: 10, defaut: 750, unite: "€/mois", pertinent: (p) => p.logement === "locataire" },
  loyerPercu: { label: "Loyer que tu perçois", court: "Loyer perçu", min: 200, max: 5000, pas: 10, defaut: 700, unite: "€/mois", pertinent: (p) => p.bailleur },
  capitalRestant: { label: "Capital restant dû sur ton crédit", court: "Capital restant", min: 5000, max: 800000, pas: 1000, defaut: 150000, unite: "€", pertinent: (p) => p.credit === "fixe" || p.credit === "variable" },
  dureeRestante: { label: "Durée restante du crédit", court: "Durée restante", min: 1, max: 30, pas: 1, defaut: 17, unite: "ans", pertinent: (p) => p.credit === "variable" },
  tauxCredit: { label: "Taux actuel de ton crédit", court: "Taux", min: 0.5, max: 7, pas: 0.05, defaut: 3.4, unite: "%", pertinent: (p) => p.credit === "variable" },
  revenuNet: { label: "Revenu net annuel du foyer", court: "Revenu", min: 0, max: 200000, pas: 500, defaut: 30000, unite: "€", pertinent: () => false }, // réservé à de futurs calculs (impôts…) : n'apparaît que si une actu l'utilise
  factureElec: { label: "Facture d'électricité annuelle", court: "Électricité", min: 200, max: 6000, pas: 50, defaut: 1300, unite: "€", pertinent: (p) => p.logement !== "heberge" },
  factureGaz: { label: "Facture de gaz annuelle", court: "Gaz", min: 200, max: 5000, pas: 50, defaut: 1100, unite: "€", pertinent: (p) => p.chauffage === "gaz" },
  pension: { label: "Ta pension de base", court: "Pension", min: 300, max: 5000, pas: 10, defaut: 1500, unite: "€/mois", pertinent: (p) => p.statut === "retraite" },
  kmAnnuels: { label: "Kilomètres parcourus par an", court: "Km/an", min: 1000, max: 60000, pas: 500, defaut: 12000, unite: "km", pertinent: (p) => p.voiture === "thermique" },
  consoL100: { label: "Consommation de ta voiture", court: "Conso", min: 3, max: 12, pas: 0.1, defaut: 6.5, unite: "L/100", pertinent: (p) => p.voiture === "thermique" },
};

export function valeur(p: Profil, c: Champ): number {
  const v = p.montants[c];
  return typeof v === "number" && Number.isFinite(v) ? v : CHAMPS_META[c].defaut;
}

export function correspond(p: Profil, c: Concerne): boolean {
  if (c.logement && (!p.logement || !c.logement.includes(p.logement))) return false;
  if (c.bailleur !== undefined && p.bailleur !== c.bailleur) return false;
  if (c.credit && (!p.credit || !c.credit.includes(p.credit))) return false;
  if (c.epargne && !c.epargne.some((e) => p.epargne.includes(e))) return false;
  if (c.statut && (!p.statut || !c.statut.includes(p.statut))) return false;
  if (c.enfantsMin !== undefined && p.enfants < c.enfantsMin) return false;
  if (c.voiture && (!p.voiture || !c.voiture.includes(p.voiture))) return false;
  if (c.chauffage && (!p.chauffage || !c.chauffage.includes(p.chauffage))) return false;
  return true;
}

/** Nettoie un profil venu du navigateur (on ne fait jamais confiance à une entrée). */
export function normaliser(brut: unknown): Profil {
  const p = { ...PROFIL_VIDE, montants: {} } as Profil;
  if (!brut || typeof brut !== "object") return p;
  const b = brut as Record<string, unknown>;
  const dans = <T extends string>(v: unknown, liste: readonly T[]): T | null =>
    typeof v === "string" && (liste as readonly string[]).includes(v) ? (v as T) : null;
  p.logement = dans(b.logement, ["locataire", "proprietaire", "heberge"] as const);
  p.bailleur = b.bailleur === true;
  p.credit = dans(b.credit, ["aucun", "fixe", "variable"] as const);
  p.epargne = Array.isArray(b.epargne)
    ? (b.epargne.filter((e) => dans(e, ["livretA", "ldds", "lep", "pel", "assuranceVie", "pea", "per", "crypto"] as const)) as Epargne[])
    : [];
  p.statut = dans(b.statut, ["salarie", "fonctionnaire", "independant", "retraite", "etudiant", "sansEmploi"] as const);
  p.enfants = typeof b.enfants === "number" ? Math.max(0, Math.min(10, Math.round(b.enfants))) : 0;
  p.voiture = dans(b.voiture, ["aucune", "thermique", "electrique"] as const);
  p.chauffage = dans(b.chauffage, ["electricite", "gaz", "autre"] as const);
  if (b.montants && typeof b.montants === "object") {
    for (const [k, v] of Object.entries(b.montants as Record<string, unknown>)) {
      if (k in CHAMPS_META && typeof v === "number" && Number.isFinite(v)) {
        const m = CHAMPS_META[k as Champ];
        p.montants[k as Champ] = Math.max(m.min, Math.min(m.max, v));
      }
    }
  }
  return p;
}

export function profilComplet(p: Profil): boolean {
  return p.logement !== null && p.credit !== null && p.statut !== null && p.voiture !== null && p.chauffage !== null;
}

/** Phrase lisible « qui est concerné », pour les pages publiques. */
export function decrireConcerne(c: Concerne): string {
  const morceaux: string[] = [];
  const L: Record<string, string> = {
    locataire: "locataires", proprietaire: "propriétaires", heberge: "personnes hébergées",
    fixe: "crédit immobilier à taux fixe", variable: "crédit immobilier à taux variable", aucun: "sans crédit",
    livretA: "Livret A", ldds: "LDDS", lep: "LEP", pel: "PEL", assuranceVie: "assurance vie", pea: "PEA", per: "PER", crypto: "cryptoactifs",
    salarie: "salariés", fonctionnaire: "fonctionnaires", independant: "indépendants", retraite: "retraités", etudiant: "étudiants", sansEmploi: "personnes en recherche d'emploi",
    thermique: "voiture essence ou diesel", electrique: "voiture électrique ou hybride", aucune: "sans voiture",
    electricite: "chauffage électrique", gaz: "chauffage au gaz", autre: "autre chauffage",
  };
  const liste = (xs: string[]) => xs.map((x) => L[x] ?? x).join(" ou ");
  if (c.logement) morceaux.push(liste(c.logement));
  if (c.bailleur) morceaux.push("propriétaires bailleurs");
  if (c.credit) morceaux.push(liste(c.credit));
  if (c.epargne) morceaux.push("détenteurs de " + liste(c.epargne));
  if (c.statut) morceaux.push(liste(c.statut));
  if (c.enfantsMin) morceaux.push(c.enfantsMin === 1 ? "foyers avec enfant" : `foyers avec ${c.enfantsMin} enfants ou plus`);
  if (c.voiture) morceaux.push(liste(c.voiture));
  if (c.chauffage) morceaux.push(liste(c.chauffage));
  return morceaux.length ? morceaux.join(", ") : "tout le monde";
}

// ---------- Questions du parcours d'inscription ----------

export type Question =
  | { id: string; titre: string; aide?: string; type: "choix"; cle: "logement" | "credit" | "statut" | "voiture" | "chauffage"; options: { v: string; l: string; e: string }[] }
  | { id: string; titre: string; aide?: string; type: "oui-non"; cle: "bailleur" }
  | { id: string; titre: string; aide?: string; type: "multi"; cle: "epargne"; options: { v: Epargne; l: string; e: string }[] }
  | { id: string; titre: string; aide?: string; type: "nombre"; cle: "enfants" };

export const QUESTIONS: Question[] = [
  { id: "logement", type: "choix", cle: "logement", titre: "Tu vis…", options: [
    { v: "locataire", l: "En location", e: "🔑" },
    { v: "proprietaire", l: "Chez moi, propriétaire", e: "🏡" },
    { v: "heberge", l: "Hébergé·e (famille, amis…)", e: "🛋️" },
  ] },
  { id: "credit", type: "choix", cle: "credit", titre: "Un crédit immobilier en cours ?", aide: "Pour ta résidence principale ou un investissement.", options: [
    { v: "aucun", l: "Non", e: "🙅" },
    { v: "fixe", l: "Oui, à taux fixe", e: "📌" },
    { v: "variable", l: "Oui, à taux variable", e: "🎢" },
  ] },
  { id: "bailleur", type: "oui-non", cle: "bailleur", titre: "Tu loues un logement à quelqu'un ?", aide: "Propriétaire bailleur, même un studio." },
  { id: "epargne", type: "multi", cle: "epargne", titre: "Où dort ton épargne ?", aide: "Coche tout ce que tu as. Aucun montant à donner ici.", options: [
    { v: "livretA", l: "Livret A", e: "🅰️" },
    { v: "ldds", l: "LDDS", e: "🌱" },
    { v: "lep", l: "LEP", e: "🛟" },
    { v: "pel", l: "PEL", e: "🏗️" },
    { v: "assuranceVie", l: "Assurance vie", e: "☂️" },
    { v: "pea", l: "PEA", e: "📈" },
    { v: "per", l: "PER", e: "🧓" },
    { v: "crypto", l: "Crypto", e: "🪙" },
  ] },
  { id: "statut", type: "choix", cle: "statut", titre: "Ta situation pro", options: [
    { v: "salarie", l: "Salarié·e du privé", e: "💼" },
    { v: "fonctionnaire", l: "Fonctionnaire", e: "🏛️" },
    { v: "independant", l: "Indépendant·e / micro", e: "🚀" },
    { v: "retraite", l: "Retraité·e", e: "🌅" },
    { v: "etudiant", l: "Étudiant·e", e: "🎓" },
    { v: "sansEmploi", l: "En recherche d'emploi", e: "🔎" },
  ] },
  { id: "enfants", type: "nombre", cle: "enfants", titre: "Combien d'enfants à charge ?" },
  { id: "voiture", type: "choix", cle: "voiture", titre: "Côté voiture ?", options: [
    { v: "aucune", l: "Pas de voiture", e: "🚲" },
    { v: "thermique", l: "Essence ou diesel", e: "⛽" },
    { v: "electrique", l: "Électrique ou hybride", e: "🔌" },
  ] },
  { id: "chauffage", type: "choix", cle: "chauffage", titre: "Tu te chauffes à…", options: [
    { v: "electricite", l: "L'électricité", e: "⚡" },
    { v: "gaz", l: "Au gaz", e: "🔥" },
    { v: "autre", l: "Autre (bois, fioul, réseau…)", e: "🪵" },
  ] },
];
