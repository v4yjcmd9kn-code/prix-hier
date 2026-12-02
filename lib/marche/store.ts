"use client";
// Magasin de cotations partagé par toute l'application (un seul flux, quel que soit le nombre de composants).
//  - cotations rafraîchies toutes les 20 s (réponse mise en cache par le CDN) ;
//  - cryptos en temps réel par WebSocket Binance ;
//  - en mode simulé uniquement, petites variations aléatoires pour montrer le fonctionnement.
import { useSyncExternalStore } from "react";
import { INSTRUMENTS, type Cotation } from "./instruments.ts";

export type Connexion = "chargement" | "direct" | "simule" | "hors-ligne";
export type EtatMarche = { cotations: Record<string, Cotation>; connexion: Connexion; maj: number };

const VIDE: EtatMarche = { cotations: {}, connexion: "chargement", maj: 0 };
let etat: EtatMarche = VIDE;
const abonnes = new Set<() => void>();
let demarre = false;
let ws: WebSocket | null = null;
let minuterieSimu: ReturnType<typeof setInterval> | null = null;

function emettre(suivant: EtatMarche) {
  etat = suivant;
  abonnes.forEach((f) => f());
}

function majCotation(id: string, patch: Partial<Cotation>) {
  const c = etat.cotations[id];
  if (!c) return;
  const prix = patch.prix ?? c.prix;
  const spark = patch.prix !== undefined ? [...c.spark.slice(-59), prix] : c.spark;
  emettre({ ...etat, maj: Date.now(), cotations: { ...etat.cotations, [id]: { ...c, ...patch, spark } } });
}

async function charger() {
  try {
    const r = await fetch("/api/marche/cotations", { cache: "no-store" });
    if (!r.ok) throw new Error(String(r.status));
    const liste = (await r.json()) as Cotation[];
    const cotations: Record<string, Cotation> = {};
    for (const c of liste) {
      // On garde un prix plus récent reçu par WebSocket s'il y en a un.
      const ancien = etat.cotations[c.id];
      cotations[c.id] = ancien && !c.simule && ancien.maj > c.maj ? { ...c, prix: ancien.prix, maj: ancien.maj } : c;
    }
    const simule = liste.some((c) => c.simule);
    emettre({ cotations, connexion: simule ? "simule" : "direct", maj: Date.now() });
    brancherCryptos(liste);
    if (simule) lancerSimulation();
  } catch {
    if (etat.connexion === "chargement") emettre({ ...etat, connexion: "hors-ligne" });
  }
}

function brancherCryptos(liste: Cotation[]) {
  if (ws || typeof WebSocket === "undefined") return;
  const cryptos = INSTRUMENTS.filter((i) => i.source === "binance" && liste.some((c) => c.id === i.id && !c.simule));
  if (!cryptos.length) return;
  const flux = cryptos.map((c) => `${c.symbole.toLowerCase()}@miniTicker`).join("/");
  try {
    ws = new WebSocket(`wss://data-stream.binance.vision/stream?streams=${flux}`);
  } catch {
    return;
  }
  let dernier = 0;
  ws.onmessage = (ev) => {
    try {
      const { data } = JSON.parse(ev.data as string) as { data: { s: string; c: string; h: string; l: string; o: string; E: number } };
      const inst = cryptos.find((c) => c.symbole === data.s);
      if (!inst) return;
      // Au plus ~2 mises à jour par seconde et par actif : fluide sans surcharger le téléphone.
      const maintenant = performance.now();
      if (maintenant - dernier < 450) return;
      dernier = maintenant;
      majCotation(inst.id, { prix: +data.c, haut: +data.h, bas: +data.l, maj: data.E });
    } catch {}
  };
  ws.onclose = () => {
    ws = null;
    setTimeout(() => brancherCryptos(Object.values(etat.cotations)), 5000);
  };
}

function lancerSimulation() {
  if (minuterieSimu) return;
  minuterieSimu = setInterval(() => {
    if (document.hidden) return;
    const simules = Object.values(etat.cotations).filter((c) => c.simule);
    if (!simules.length) return;
    const c = simules[Math.floor(Math.random() * simules.length)];
    const inst = INSTRUMENTS.find((i) => i.id === c.id);
    if (!inst) return;
    const pas = c.prix * inst.volatilite * 0.04 * (Math.random() - 0.5) * 2;
    majCotation(c.id, { prix: c.prix + pas, maj: Date.now() });
  }, 700);
}

function demarrer() {
  if (demarre || typeof window === "undefined") return;
  demarre = true;
  charger();
  setInterval(() => {
    if (!document.hidden) charger();
  }, 20_000);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) charger();
  });
}

function abonner(f: () => void) {
  abonnes.add(f);
  demarrer();
  return () => abonnes.delete(f);
}

export function useMarche(): EtatMarche {
  return useSyncExternalStore(abonner, () => etat, () => VIDE);
}

export function useCotation(id: string): Cotation | undefined {
  return useSyncExternalStore(abonner, () => etat.cotations[id], () => undefined);
}
