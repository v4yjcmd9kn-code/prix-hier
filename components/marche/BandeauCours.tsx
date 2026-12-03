"use client";
import Link from "next/link";
import Prix from "./Prix";
import { INSTRUMENTS, fmtPct, fmtPrix, variationPct } from "@/lib/marche/instruments";
import { useMarche } from "@/lib/marche/store";

/** Bandeau défilant des cours, sous l'en-tête. */
export default function BandeauCours() {
  const { cotations, connexion } = useMarche();
  const items = INSTRUMENTS.filter((i) => cotations[i.id]);
  return (
    <div className="border-b border-ligne bg-fond/80 overflow-hidden h-9 flex items-center" aria-label="Cours des marchés">
      {items.length === 0 ? (
        <div className="px-4 text-xs text-discret font-mono">Connexion aux marchés…</div>
      ) : (
        <div className="defile flex w-max">
          {[0, 1].map((copie) => (
            <div key={copie} className="flex shrink-0" aria-hidden={copie === 1}>
              {items.map((inst) => {
                const c = cotations[inst.id];
                const v = variationPct(c);
                return (
                  <Link key={inst.id} href={`/marches?s=${inst.id}`} tabIndex={copie ? -1 : 0} className="flex items-center gap-2 px-4 text-xs font-mono whitespace-nowrap hover:bg-panneau h-9">
                    <span className="text-attenue">{inst.court}</span>
                    <Prix valeur={c.prix} texte={fmtPrix(inst, c.prix)} className="text-texte" />
                    <span className={v >= 0 ? "text-hausse" : "text-baisse"}>{fmtPct(v)}</span>
                  </Link>
                );
              })}
              {connexion === "simule" && <span className="px-4 text-[11px] font-mono text-accent-encre/80 h-9 flex items-center whitespace-nowrap">● DONNÉES SIMULÉES</span>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
