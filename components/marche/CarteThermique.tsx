"use client";
import Link from "next/link";
import Prix from "./Prix";
import { INSTRUMENTS, fmtPct, fmtPrix, variationPct } from "@/lib/marche/instruments";
import { useMarche } from "@/lib/marche/store";

/** Teinte d'une tuile selon la variation : plus ça bouge, plus c'est saturé (plafond à ±3 %). */
function teinte(v: number) {
  const k = Math.min(1, Math.abs(v) / 3);
  const alpha = 0.08 + k * 0.62;
  return v >= 0 ? `rgb(0 135 90 / ${alpha})` : `rgb(212 37 59 / ${alpha})`;
}

/**
 * Carte thermique des marchés : chaque tuile est un actif, sa couleur dit s'il monte ou baisse
 * aujourd'hui et avec quelle force. Lisible d'un coup d'œil.
 */
export default function CarteThermique({ selection, onSelection, className = "", limite, compact = false }: { selection?: string; onSelection?: (id: string) => void; className?: string; limite?: number; compact?: boolean }) {
  const { cotations } = useMarche();
  return (
    <div className={`grid grid-cols-2 min-[520px]:grid-cols-3 lg:grid-cols-5 gap-1.5 ${className}`}>
      {INSTRUMENTS.slice(0, limite).map((inst) => {
        const c = cotations[inst.id];
        const v = c ? variationPct(c) : 0;
        const fort = Math.abs(v) >= 1.6;
        const contenu = (
          <>
            <span className="flex items-center justify-between gap-2">
              <span className="font-semibold text-[13px]">{inst.court}</span>
              <span className="font-mono text-[10px] uppercase tracking-wider opacity-60">{inst.type === "matiere" ? "mat." : inst.type}</span>
            </span>
            <span className={`block font-display leading-none font-semibold tracking-[-0.03em] chiffres ${compact ? "mt-2 text-xl" : "mt-3 text-[1.55rem]"}`}>{c ? fmtPct(v) : "…"}</span>
            {!compact && <span className="mt-1.5 block text-xs opacity-75">{c ? <Prix valeur={c.prix} texte={fmtPrix(inst, c.prix)} /> : " "}</span>}
          </>
        );
        const cls = `block rounded-2xl ${compact ? "px-3 py-2.5" : "p-3.5"} text-left transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 ${selection === inst.id ? "ring-2 ring-encre" : "ring-1 ring-ligne"} ${fort ? "text-white" : "text-texte"}`;
        const style = { background: c ? (fort ? (v >= 0 ? "var(--hausse)" : "var(--baisse)") : teinte(v)) : "var(--panneau-2)" };
        return onSelection ? (
          <button key={inst.id} type="button" onClick={() => onSelection(inst.id)} className={cls} style={style} aria-pressed={selection === inst.id}>
            {contenu}
          </button>
        ) : (
          <Link key={inst.id} href={`/marches?s=${inst.id}`} className={cls} style={style}>
            {contenu}
          </Link>
        );
      })}
    </div>
  );
}
