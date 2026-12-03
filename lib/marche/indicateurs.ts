// Indicateurs simples calculés à partir des bougies : moyennes mobiles et statistiques de période.
// Pédagogie uniquement : ce ne sont pas des signaux d'achat ou de vente.
import type { Bougie, TypeInstrument } from "./instruments.ts";

/** Moyenne mobile simple sur n points (null tant qu'il n'y a pas assez d'historique). */
export function moyenneMobile(valeurs: number[], n: number): (number | null)[] {
  const res: (number | null)[] = [];
  let somme = 0;
  for (let i = 0; i < valeurs.length; i++) {
    somme += valeurs[i];
    if (i >= n) somme -= valeurs[i - n];
    res.push(i >= n - 1 ? somme / n : null);
  }
  return res;
}

export type StatsPeriode = {
  debut: number;
  fin: number;
  perf: number; // %
  ecartPoints: number;
  haut: { v: number; t: number };
  bas: { v: number; t: number };
  amplitude: number; // % entre plus bas et plus haut
  ecartAuHaut: number; // % du dernier cours par rapport au plus haut
  volatilite: number | null; // % annualisé
  hausses: number; // part des séances / intervalles en hausse, en %
};

const JOUR = 86_400_000;

/** Statistiques de la période affichée. */
export function statsPeriode(bougies: Bougie[], type: TypeInstrument, reference?: number | null): StatsPeriode | null {
  if (bougies.length < 2) return null;
  const premier = reference ?? bougies[0].c;
  const dernier = bougies[bougies.length - 1].c;
  let haut = { v: -Infinity, t: 0 };
  let bas = { v: Infinity, t: 0 };
  for (const b of bougies) {
    if (b.h > haut.v) haut = { v: b.h, t: b.t };
    if (b.l < bas.v) bas = { v: b.l, t: b.t };
  }
  // Volatilité : écart-type des rendements logarithmiques, ramené à l'année.
  const rendements: number[] = [];
  let hausses = 0;
  for (let i = 1; i < bougies.length; i++) {
    const r = Math.log(bougies[i].c / bougies[i - 1].c);
    if (Number.isFinite(r)) rendements.push(r);
    if (bougies[i].c > bougies[i - 1].c) hausses++;
  }
  const ecarts = bougies.slice(1).map((b, i) => b.t - bougies[i].t).sort((a, b) => a - b);
  const pas = ecarts[Math.floor(ecarts.length / 2)] || JOUR;
  const crypto = type === "crypto";
  const parAn = pas >= 0.8 * JOUR ? (crypto ? 365 : 252) / Math.max(1, Math.round(pas / JOUR) * (crypto ? 1 : 5 / 7)) : ((crypto ? 365 * 24 : 252 * 8.5) * 3600_000) / pas;
  let volatilite: number | null = null;
  if (rendements.length > 5) {
    const m = rendements.reduce((s, r) => s + r, 0) / rendements.length;
    const v = rendements.reduce((s, r) => s + (r - m) ** 2, 0) / (rendements.length - 1);
    volatilite = Math.sqrt(v) * Math.sqrt(parAn) * 100;
  }
  return {
    debut: premier,
    fin: dernier,
    perf: ((dernier - premier) / premier) * 100,
    ecartPoints: dernier - premier,
    haut,
    bas,
    amplitude: ((haut.v - bas.v) / bas.v) * 100,
    ecartAuHaut: ((dernier - haut.v) / haut.v) * 100,
    volatilite,
    hausses: (hausses / (bougies.length - 1)) * 100,
  };
}

/** Variation en % entre deux valeurs. */
export const ecartPct = (de: number, a: number) => ((a - de) / de) * 100;
