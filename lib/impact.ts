import { CHAMPS_META, correspond, valeur } from "./profil.ts";
import type { Actu, Calcul, Champ, Impact, ImpactCalcule, Profil } from "./types.ts";

const nf0 = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });
const nf2 = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 2 });

export const euros = (n: number) => `${nf0.format(Math.round(n))} €`;

/** « +12 €/an », « −8 €/an », « 0 €/an » (vrai signe moins typographique). */
export function eurosSigne(n: number, suffixe = "/an"): string {
  const r = Math.round(n);
  const s = r > 0 ? "+" : r < 0 ? "−" : "";
  return `${s}${nf0.format(Math.abs(r))} €${suffixe}`;
}

export function fmtChamp(c: Champ, v: number): string {
  const u = CHAMPS_META[c].unite;
  if (u === "%") return `${nf2.format(v)} %`;
  if (u === "ans") return `${nf0.format(v)} ans`;
  if (u === "km") return `${nf0.format(v)} km`;
  if (u === "L/100") return `${nf2.format(v)} L/100 km`;
  if (u === "€/mois") return `${nf0.format(v)} €/mois`;
  return `${nf0.format(v)} €`;
}

const pts = (n: number) => `${n > 0 ? "+" : n < 0 ? "−" : ""}${nf2.format(Math.abs(n))}`;

function mensualite(capital: number, tauxAnnuelPct: number, annees: number): number {
  const r = tauxAnnuelPct / 100 / 12;
  const n = Math.max(1, Math.round(annees * 12));
  if (r === 0) return capital / n;
  return (capital * r) / (1 - Math.pow(1 + r, -n));
}

export function champsDuCalcul(c: Calcul): Champ[] {
  switch (c.type) {
    case "pourcentage": return c.champs;
    case "credit": return ["capitalRestant", "tauxCredit", "dureeRestante"];
    case "carburant": return ["kmAnnuels", "consoL100"];
    default: return [];
  }
}

/** Calcule un impact pour un profil. Montant en €/an ; positif = bon pour ton portefeuille. */
export function calculer(p: Profil, impact: Impact): ImpactCalcule {
  const c = impact.calcul;
  const champs = champsDuCalcul(c);
  switch (c.type) {
    case "pourcentage": {
      const base = c.champs.reduce((s, ch) => s + valeur(p, ch), 0);
      const montant = (base * c.taux * c.multiplicateur) / 100;
      const termes = c.champs.map((ch) => fmtChamp(ch, valeur(p, ch)));
      const baseTxt = termes.length > 1 ? `(${termes.join(" + ")})` : termes.join("");
      const mult = c.multiplicateur !== 1 ? ` × ${nf2.format(c.multiplicateur)}${c.multiplicateur === 12 ? " mois" : ""}` : "";
      return { libelle: impact.libelle, montant, champs, formule: `${baseTxt}${mult} × ${pts(c.taux)} % = ${eurosSigne(montant)}` };
    }
    case "fixe": {
      const n = c.parEnfant ? p.enfants : 1;
      const montant = c.montant * n;
      const formule = c.parEnfant ? `${eurosSigne(c.montant, "")} × ${n} enfant${n > 1 ? "s" : ""} = ${eurosSigne(montant)}` : `${eurosSigne(montant)} (montant forfaitaire)`;
      return { libelle: impact.libelle, montant, champs, formule };
    }
    case "credit": {
      const C = valeur(p, "capitalRestant");
      const t = valeur(p, "tauxCredit");
      const d = valeur(p, "dureeRestante");
      const avant = mensualite(C, t, d);
      const apres = mensualite(C, Math.max(0, t + c.variationPoints), d);
      const montant = (avant - apres) * 12;
      return {
        libelle: impact.libelle,
        montant,
        champs,
        formule: `Mensualité ${nf2.format(avant)} € → ${nf2.format(apres)} € (${euros(C)} sur ${nf0.format(d)} ans, taux ${nf2.format(t)} % ${pts(c.variationPoints)} pt) × 12 = ${eurosSigne(montant)}`,
      };
    }
    case "carburant": {
      const km = valeur(p, "kmAnnuels");
      const conso = valeur(p, "consoL100");
      const litres = (km * conso) / 100;
      const montant = -(litres * c.variationCentimesLitre) / 100;
      return {
        libelle: impact.libelle,
        montant,
        champs,
        formule: `${nf0.format(km)} km × ${nf2.format(conso)} L/100 = ${nf0.format(litres)} L × ${nf2.format(Math.abs(c.variationCentimesLitre))} c€ de ${c.variationCentimesLitre < 0 ? "baisse" : "hausse"} = ${eurosSigne(montant)}`,
      };
    }
    case "info":
      return { libelle: impact.libelle, montant: null, champs, formule: "Pas d'effet chiffrable pour l'instant : à savoir, c'est tout." };
  }
}

export function impactsPour(p: Profil, actu: Actu): ImpactCalcule[] {
  return actu.impacts.filter((i) => correspond(p, i.concerne)).map((i) => calculer(p, i));
}

export function totalImpacts(xs: ImpactCalcule[]): number | null {
  const chiffres = xs.filter((x) => x.montant !== null);
  if (!chiffres.length) return null;
  return chiffres.reduce((s, x) => s + (x.montant ?? 0), 0);
}
