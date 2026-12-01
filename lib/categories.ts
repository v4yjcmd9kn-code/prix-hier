import type { Categorie, Certitude } from "./types.ts";

export const CATEGORIES_META: Record<Categorie, { label: string; emoji: string }> = {
  epargne: { label: "Épargne", emoji: "🐷" },
  credit: { label: "Crédit", emoji: "🏦" },
  logement: { label: "Logement", emoji: "🏠" },
  energie: { label: "Énergie", emoji: "⚡" },
  transport: { label: "Transport", emoji: "🚗" },
  travail: { label: "Travail", emoji: "💼" },
  famille: { label: "Famille", emoji: "👶" },
  impots: { label: "Impôts", emoji: "🧾" },
  retraite: { label: "Retraite", emoji: "🌅" },
  sante: { label: "Santé", emoji: "🩺" },
};

export const CERTITUDES_META: Record<Certitude, { label: string; classe: string }> = {
  officiel: { label: "Officiel", classe: "bg-gain-fond text-gain" },
  prevu: { label: "Prévu", classe: "bg-papier-2 text-encre" },
  a_confirmer: { label: "À confirmer", classe: "bg-surligneur/40 text-encre" },
};

export function dateFr(iso: string | null): string | null {
  if (!iso) return null;
  const d = new Date(iso + "T12:00:00Z");
  return d.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" });
}
