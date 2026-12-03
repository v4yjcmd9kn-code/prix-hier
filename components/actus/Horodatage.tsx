"use client";
import { useEffect, useState } from "react";

/** « il y a 12 min », recalculé côté navigateur (évite les écarts d'heure avec le serveur). */
export function useMaintenant(intervalle = 60_000) {
  const [m, setM] = useState<number | null>(null);
  useEffect(() => {
    setM(Date.now());
    const t = setInterval(() => setM(Date.now()), intervalle);
    return () => clearInterval(t);
  }, [intervalle]);
  return m;
}

export function ilYa(iso: string, maintenant: number | null): string {
  const d = new Date(iso).getTime();
  if (!maintenant) return new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "short", timeZone: "Europe/Paris" });
  const min = Math.round((maintenant - d) / 60_000);
  if (min < 1) return "à l'instant";
  if (min < 60) return `il y a ${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `il y a ${h} h`;
  const j = Math.round(h / 24);
  return j === 1 ? "hier" : `il y a ${j} jours`;
}

export const heureParis = (iso: string) => new Date(iso).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Paris" });

export function jourParis(iso: string, maintenant: number | null): string {
  const cle = (ms: number) => new Date(ms).toLocaleDateString("fr-FR", { timeZone: "Europe/Paris" });
  const d = new Date(iso).getTime();
  if (maintenant) {
    if (cle(d) === cle(maintenant)) return "Aujourd'hui";
    if (cle(d) === cle(maintenant - 86_400_000)) return "Hier";
  }
  return new Date(iso).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/Paris" });
}
