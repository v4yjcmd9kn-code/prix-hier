"use client";
import Link from "next/link";
import Sparkline from "../marche/Sparkline";
import { fmtPct, fmtPrix, instrumentParId, variationPct } from "@/lib/marche/instruments";
import { useCotation } from "@/lib/marche/store";

/** Le marché lié à une actu, en direct : nom, cours, variation et mini-courbe. */
export default function MiniCours({ id, sombre = false }: { id: string; sombre?: boolean }) {
  const inst = instrumentParId(id);
  const c = useCotation(id);
  if (!inst) return null;
  const v = c ? variationPct(c) : 0;
  return (
    <Link
      href={`/marches?s=${id}`}
      onClick={(e) => e.stopPropagation()}
      className={`inline-flex items-center gap-2 rounded-full pl-3 pr-2 py-1 text-xs font-semibold transition-colors ${sombre ? "bg-white/10 hover:bg-white/15 text-white" : "bg-panneau-2 hover:bg-panneau-3"}`}
      title={`Voir le graphique ${inst.nom}`}
    >
      <span>{inst.court}</span>
      {c && <span className="chiffres opacity-70">{fmtPrix(inst, c.prix)}</span>}
      <span className={`chiffres ${v >= 0 ? (sombre ? "text-[#6ee7b7]" : "text-hausse") : sombre ? "text-[#fda4af]" : "text-baisse"}`}>{c ? fmtPct(v) : "…"}</span>
      <Sparkline points={c?.spark ?? []} reference={c?.reference} largeur={40} hauteur={16} />
    </Link>
  );
}
