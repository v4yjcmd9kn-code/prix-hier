"use client";
import { useState } from "react";
import CompteurEuros from "./CompteurEuros";
import Curseur from "./Curseur";

/** Petite démo sur l'accueil : on bouge un curseur, le montant suit. */
export default function DemoCarte() {
  const [livret, setLivret] = useState(6000);
  const [loyer, setLoyer] = useState(750);
  const effetLivret = (livret * -0.2) / 100;
  const effetLoyer = (loyer * -1.1 * 12) / 100;
  return (
    <div className="rounded-3xl border border-filet bg-carte p-6 sm:p-8 shadow-[0_30px_60px_-35px_rgba(0,0,0,0.4)] space-y-6">
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-4">
          <p className="font-titre text-xl font-semibold leading-snug">Livret A : baisse de taux annoncée</p>
          <CompteurEuros valeur={effetLivret} className="shrink-0 rounded-xl border-2 border-perte bg-perte-fond text-perte px-3 py-1 font-bold" />
        </div>
        <Curseur champ="livretA" valeur={livret} onChange={setLivret} />
      </div>
      <div className="h-px bg-filet" />
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-4">
          <p className="font-titre text-xl font-semibold leading-snug">Loyers : l&apos;indice de révision augmente</p>
          <CompteurEuros valeur={effetLoyer} className="shrink-0 rounded-xl border-2 border-perte bg-perte-fond text-perte px-3 py-1 font-bold" />
        </div>
        <Curseur champ="loyer" valeur={loyer} onChange={setLoyer} />
      </div>
      <p className="text-xs text-encre-2">Exemple illustratif. Dans ton édition, chaque calcul est expliqué et sourcé.</p>
    </div>
  );
}
