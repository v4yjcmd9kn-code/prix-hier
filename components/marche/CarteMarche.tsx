"use client";
import Link from "next/link";
import IconeInstrument from "./IconeInstrument";
import Prix from "./Prix";
import Sparkline from "./Sparkline";
import { fmtPct, fmtPrix, variationPct, type Instrument } from "@/lib/marche/instruments";
import { useCotation } from "@/lib/marche/store";

export default function CarteMarche({ inst }: { inst: Instrument }) {
  const c = useCotation(inst.id);
  const v = c ? variationPct(c) : 0;
  return (
    <Link href={`/marches?s=${inst.id}`} className="group block w-[11.5rem] shrink-0 rounded-3xl bg-panneau p-4 border border-ligne hover:border-ligne-forte hover:-translate-y-0.5 transition-[transform,border-color] duration-300">
      <div className="flex items-center gap-2.5">
        <IconeInstrument inst={inst} taille={32} />
        <span className="min-w-0">
          <span className="block text-sm font-semibold truncate">{inst.court}</span>
          <span className={`block text-xs chiffres font-semibold ${v >= 0 ? "text-hausse" : "text-baisse"}`}>{c ? fmtPct(v) : "…"}</span>
        </span>
      </div>
      <Sparkline points={c?.spark ?? []} reference={c?.reference} largeur={152} hauteur={44} className="mt-3 w-full" />
      <div className="mt-2 text-lg font-bold">{c ? <Prix valeur={c.prix} texte={fmtPrix(inst, c.prix)} /> : <span className="inline-block h-6 w-20 rounded bg-panneau-2 animate-pulse" />}</div>
    </Link>
  );
}
