"use client";
import { normaliser, PROFIL_VIDE } from "./profil.ts";
import type { Profil } from "./types.ts";

const CLE = "macs-profil-v1";

export function lireProfil(): Profil | null {
  try {
    const brut = localStorage.getItem(CLE);
    return brut ? normaliser(JSON.parse(brut)) : null;
  } catch {
    return null;
  }
}

export function ecrireProfil(p: Profil) {
  try {
    localStorage.setItem(CLE, JSON.stringify(p));
  } catch {}
  // Si la personne est connectée, on garde aussi une copie sur son compte (ignoré sinon).
  fetch("/api/profil", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(p), keepalive: true }).catch(() => {});
}

export function effacerProfil() {
  try {
    localStorage.removeItem(CLE);
  } catch {}
}

export const profilVide = (): Profil => ({ ...PROFIL_VIDE, epargne: [], montants: {} });
