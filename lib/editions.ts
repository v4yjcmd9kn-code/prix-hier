import fs from "node:fs";
import path from "node:path";
import type { Edition } from "./types.ts";

const DOSSIER = path.join(process.cwd(), "contenu", "editions");

let cache: Edition[] | null = null;

/** Toutes les éditions publiables (relues), de la plus récente à la plus ancienne. */
export function toutesLesEditions(): Edition[] {
  if (cache && process.env.NODE_ENV === "production") return cache;
  const fichiers = fs.existsSync(DOSSIER) ? fs.readdirSync(DOSSIER).filter((f) => f.endsWith(".json")) : [];
  const editions = fichiers
    .map((f) => JSON.parse(fs.readFileSync(path.join(DOSSIER, f), "utf8")) as Edition)
    .filter((e) => e.relu)
    .sort((a, b) => b.slug.localeCompare(a.slug));
  cache = editions;
  return editions;
}

export function derniereEdition(): Edition | undefined {
  return toutesLesEditions()[0];
}

export function editionParSlug(slug: string): Edition | undefined {
  return toutesLesEditions().find((e) => e.slug === slug);
}
