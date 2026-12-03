import "server-only";
import { reperer, type Theme } from "./themes.ts";
import { derniereEdition } from "../editions.ts";
import { CATEGORIES_META } from "../categories.ts";
import type { Categorie } from "../types.ts";

/*
 * Le fil d'actus : les flux RSS publics de grands titres de presse et de sources officielles,
 * relus toutes les 15 minutes. On n'affiche que le titre, un court extrait fourni par l'éditeur dans
 * son flux, et un lien : l'article se lit chez l'éditeur.
 * Si aucun flux ne répond, le fil se replie sur les actus de la dernière édition du site.
 */

export type TypeSource = "presse" | "officiel" | "analyse";

export type SourceFlux = { id: string; nom: string; url: string; type: TypeSource };

export const SOURCES: SourceFlux[] = [
  { id: "lemonde", nom: "Le Monde", url: "https://www.lemonde.fr/economie/rss_full.xml", type: "presse" },
  { id: "echos-marches", nom: "Les Échos", url: "https://services.lesechos.fr/rss/les-echos-finance-marches.xml", type: "presse" },
  { id: "echos-patrimoine", nom: "Les Échos", url: "https://services.lesechos.fr/rss/les-echos-patrimoine.xml", type: "presse" },
  { id: "echos-eco", nom: "Les Échos", url: "https://services.lesechos.fr/rss/les-echos-economie.xml", type: "presse" },
  { id: "franceinfo", nom: "franceinfo", url: "https://www.francetvinfo.fr/economie.rss", type: "presse" },
  { id: "service-public", nom: "Service-Public.fr", url: "https://www.service-public.fr/abonnements/rss/actu-actu-particuliers.rss", type: "officiel" },
];

export type ActuFil = {
  id: string;
  titre: string;
  lien: string;
  date: string; // ISO
  resume: string;
  source: string;
  type: TypeSource;
  themes: Theme[];
  instrument: string | null;
  categorie?: string; // pour les analyses internes
};

export type Fil = { actus: ActuFil[]; sources: { nom: string; ok: boolean }[]; maj: string; secours: boolean };

const ENTITES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", laquo: "«", raquo: "»", rsquo: "’", lsquo: "‘", ldquo: "“", rdquo: "”", hellip: "…", eacute: "é", egrave: "è", agrave: "à", ccedil: "ç", ecirc: "ê", euro: "€", ndash: "–", mdash: "—" };

function decoder(s: string): string {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e: string) => {
    if (e[0] === "#") {
      const n = e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(n) ? String.fromCodePoint(n) : m;
    }
    return ENTITES[e.toLowerCase()] ?? m;
  });
}

function texte(brut: string | undefined): string {
  if (!brut) return "";
  const sansCdata = brut.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1");
  // Deux passes : certains flux encodent le HTML de la description.
  return decoder(decoder(sansCdata).replace(/<[^>]+>/g, " ")).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

const balise = (bloc: string, nom: string) => bloc.match(new RegExp(`<${nom}(?:\\s[^>]*)?>([\\s\\S]*?)</${nom}>`, "i"))?.[1];

function couper(s: string, n: number) {
  if (s.length <= n) return s;
  const c = s.slice(0, n);
  return `${c.slice(0, Math.max(c.lastIndexOf(" "), n - 20))}…`;
}

/** Lit un flux RSS 2.0 ou Atom, sans dépendance. */
export function lireFlux(xml: string, src: SourceFlux): ActuFil[] {
  const items = xml.match(/<item[\s>][\s\S]*?<\/item>/gi) ?? xml.match(/<entry[\s>][\s\S]*?<\/entry>/gi) ?? [];
  const res: ActuFil[] = [];
  for (const it of items) {
    const titre = texte(balise(it, "title"));
    let lien = texte(balise(it, "link"));
    if (!lien) lien = it.match(/<link[^>]*href="([^"]+)"/i)?.[1] ?? "";
    lien = decoder(lien).trim();
    const brutDate = texte(balise(it, "pubDate") ?? balise(it, "dc:date") ?? balise(it, "published") ?? balise(it, "updated"));
    const d = new Date(brutDate);
    if (!titre || !/^https?:\/\//.test(lien) || Number.isNaN(d.getTime())) continue;
    const resume = couper(texte(balise(it, "description") ?? balise(it, "summary") ?? ""), 240);
    const { themes, instrument } = reperer(titre, resume);
    res.push({ id: `${src.id}:${lien}`, titre, lien, date: d.toISOString(), resume: resume === titre ? "" : resume, source: src.nom, type: src.type, themes, instrument });
  }
  return res;
}

async function chargerSource(src: SourceFlux): Promise<ActuFil[]> {
  const r = await fetch(src.url, {
    headers: { "User-Agent": "Mozilla/5.0 (compatible; MonArgentCetteSemaine/1.0; lecteur RSS)", Accept: "application/rss+xml, application/atom+xml, application/xml, text/xml" },
    signal: AbortSignal.timeout(5000),
    next: { revalidate: 900 },
  });
  if (!r.ok) throw new Error(`${r.status}`);
  return lireFlux(await r.text(), src);
}

const CATEGORIE_VERS_THEME: Partial<Record<Categorie, Theme>> = {
  epargne: "epargne",
  credit: "immobilier",
  logement: "immobilier",
  energie: "energie",
  transport: "energie",
  travail: "emploi",
  impots: "impots",
  retraite: "retraite",
};

/** Les actus de la dernière édition du site, présentées comme des analyses maison. */
export function actusEdition(): ActuFil[] {
  const e = derniereEdition();
  if (!e) return [];
  return e.actus.map((a, i) => {
    const th = CATEGORIE_VERS_THEME[a.categorie];
    const { instrument } = reperer(a.titre, a.chapo);
    return {
      id: `edition:${e.slug}:${a.id}`,
      titre: a.titre,
      lien: `/editions/${e.slug}#${a.id}`,
      // Les analyses gardent l'ordre de l'édition, publiées le lundi matin.
      date: new Date(new Date(`${e.publieLe}T07:00:00+01:00`).getTime() - i * 60_000).toISOString(),
      resume: a.chapo,
      source: "Mon Argent",
      type: "analyse" as const,
      themes: th ? [th] : [],
      instrument,
      categorie: CATEGORIES_META[a.categorie].label,
    };
  });
}

/** Le fil complet : flux externes + analyses maison, du plus récent au plus ancien. */
export async function chargerFil(): Promise<Fil> {
  const res = await Promise.allSettled(SOURCES.map(chargerSource));
  const vus = new Set<string>();
  const externes: ActuFil[] = [];
  res.forEach((r) => {
    if (r.status !== "fulfilled") return;
    for (const a of r.value) {
      const cle = a.titre.toLowerCase().replace(/\W+/g, "");
      if (vus.has(cle) || vus.has(a.lien)) continue;
      vus.add(cle);
      vus.add(a.lien);
      externes.push(a);
    }
  });
  const recents = externes.filter((a) => Date.now() - new Date(a.date).getTime() < 7 * 86_400_000);
  const actus = [...recents, ...actusEdition()].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 80);
  const sources = [...new Set(SOURCES.map((s) => s.nom))].map((nom) => ({ nom, ok: SOURCES.some((s, i) => s.nom === nom && res[i].status === "fulfilled") }));
  return { actus, sources, maj: new Date().toISOString(), secours: recents.length === 0 };
}
