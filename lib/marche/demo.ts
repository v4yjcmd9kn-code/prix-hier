// Données SIMULÉES, utilisées seulement quand aucune source de marché ne répond.
// Elles sont toujours signalées comme telles à l'écran.
import { instrumentParId, joursDepuisJanvier, marcheOuvert, type Bougie, type Cotation, type Periode } from "./instruments.ts";

function graine(s: string): () => number {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h += 0x6d2b79f5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const normal = (r: () => number) => Math.sqrt(-2 * Math.log(r() + 1e-12)) * Math.cos(2 * Math.PI * r());

const PAS: Record<Periode, { n: number; ms: number }> = {
  "1J": { n: 102, ms: 5 * 60_000 },
  "5J": { n: 170, ms: 15 * 60_000 },
  "1M": { n: 180, ms: 4 * 3600_000 },
  "6M": { n: 126, ms: 86_400_000 },
  YTD: { n: 0, ms: 86_400_000 }, // calculé selon la date du jour
  "1A": { n: 252, ms: 86_400_000 },
  "5A": { n: 260, ms: 7 * 86_400_000 },
};

export function historiqueSimule(id: string, periode: Periode, maintenant = Date.now()): Bougie[] {
  const inst = instrumentParId(id);
  if (!inst) return [];
  const { ms } = PAS[periode];
  const n = periode === "YTD" ? joursDepuisJanvier(new Date(maintenant)) : PAS[periode].n;
  // La graine change chaque heure : la courbe reste stable d'un rechargement à l'autre.
  const r = graine(`${id}-${periode}-${Math.floor(maintenant / 3600_000)}`);
  const volPas = inst.volatilite * Math.sqrt(ms / 86_400_000);
  const fin = Math.floor(maintenant / ms) * ms;
  // Niveau du jour (varie un peu d'un jour à l'autre), puis on remonte le temps
  // avec un léger rappel vers ce niveau pour rester dans des ordres de grandeur crédibles.
  const rJour = graine(`${id}-niveau-${Math.floor(maintenant / 86_400_000)}`);
  const niveau = inst.base * Math.exp(normal(rJour) * inst.volatilite * 2);
  const closes: number[] = [niveau];
  for (let i = 1; i < n; i++) {
    const ecart = Math.log(closes[0] / niveau);
    closes.unshift(closes[0] / Math.exp(normal(r) * volPas + 0.03 * ecart + volPas * 0.03));
  }
  return closes.map((c, i) => {
    const o = i ? closes[i - 1] : c * (1 - normal(r) * volPas * 0.5);
    const h = Math.max(o, c) * (1 + Math.abs(normal(r)) * volPas * 0.4);
    const l = Math.min(o, c) * (1 - Math.abs(normal(r)) * volPas * 0.4);
    return { t: fin - (n - 1 - i) * ms, o, h, l, c, v: Math.round(1000 + r() * 9000) };
  });
}

export function cotationSimulee(id: string, maintenant = Date.now()): Cotation | null {
  const inst = instrumentParId(id);
  if (!inst) return null;
  const jour = historiqueSimule(id, "1J", maintenant);
  const r = graine(`${id}-veille-${Math.floor(maintenant / 86_400_000)}`);
  const reference = jour[0].o * (1 + normal(r) * inst.volatilite * 0.3);
  const closes = jour.map((b) => b.c);
  return {
    id,
    prix: closes[closes.length - 1],
    reference,
    haut: Math.max(...jour.map((b) => b.h)),
    bas: Math.min(...jour.map((b) => b.l)),
    ouverture: jour[0].o,
    spark: closes.filter((_, i) => i % 2 === 0),
    maj: maintenant,
    ouvert: marcheOuvert(inst.type, new Date(maintenant)),
    simule: true,
  };
}
