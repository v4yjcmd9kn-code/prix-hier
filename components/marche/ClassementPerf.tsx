"use client";
import { LayoutGroup, motion } from "motion/react";
import { useEffect, useState } from "react";
import IconeInstrument from "./IconeInstrument";
import { INSTRUMENTS, LIBELLE_PERIODE, NOM_PERIODE, fmtPct, instrumentParId, type Historique, type Periode } from "@/lib/marche/instruments";

const PERIODES_CLASSEMENT: Periode[] = ["1M", "6M", "YTD", "1A", "5A"];

/** Classement des marchés sur une période : qui a le plus monté, qui a le plus baissé. */
export default function ClassementPerf({ onSelection }: { onSelection?: (id: string) => void }) {
  const [periode, setPeriode] = useState<Periode>("1A");
  const [perfs, setPerfs] = useState<{ id: string; perf: number; simule: boolean }[] | null>(null);
  const [tout, setTout] = useState(false);

  useEffect(() => {
    const ctrl = new AbortController();
    setPerfs(null);
    Promise.all(
      INSTRUMENTS.map((i) =>
        fetch(`/api/marche/historique?id=${i.id}&periode=${periode}`, { signal: ctrl.signal })
          .then((r) => r.json() as Promise<Historique>)
          .then((h) => (h.bougies?.length > 1 ? { id: i.id, perf: ((h.bougies.at(-1)!.c - h.bougies[0].c) / h.bougies[0].c) * 100, simule: h.simule } : null))
          .catch(() => null),
      ),
    ).then((liste) => {
      if (ctrl.signal.aborted) return;
      setPerfs(liste.filter((x): x is NonNullable<typeof x> => !!x).sort((a, b) => b.perf - a.perf));
    });
    return () => ctrl.abort();
  }, [periode]);

  const max = Math.max(1, ...(perfs ?? []).map((p) => Math.abs(p.perf)));

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="etiquette">Classement</p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold tracking-[-0.03em]">Qui a le plus bougé {LIBELLE_PERIODE[periode]} ?</h2>
        </div>
        <LayoutGroup id="classement">
          <div className="flex rounded-full border border-ligne-forte p-0.5 text-xs font-semibold" role="tablist">
            {PERIODES_CLASSEMENT.map((p) => (
              <button key={p} type="button" role="tab" aria-selected={periode === p} onClick={() => setPeriode(p)} className={`relative rounded-full px-3 py-1.5 whitespace-nowrap ${periode === p ? "text-white" : "text-attenue hover:text-texte"}`}>
                {periode === p && <motion.span layoutId="classement-actif" className="absolute inset-0 rounded-full bg-encre" transition={{ type: "spring", stiffness: 500, damping: 40 }} />}
                <span className="relative">{NOM_PERIODE[p]}</span>
              </button>
            ))}
          </div>
        </LayoutGroup>
      </div>

      <ol className="mt-6 divide-y divide-ligne border-y border-ligne">
        {(perfs ?? INSTRUMENTS.map((i) => ({ id: i.id, perf: 0, simule: false }))).slice(0, tout ? undefined : 5).map((p, rang) => {
          const inst = instrumentParId(p.id)!;
          const largeur = perfs ? (Math.abs(p.perf) / max) * 50 : 0;
          return (
            <motion.li layout key={p.id} transition={{ type: "spring", stiffness: 300, damping: 34 }}>
              <button type="button" onClick={() => onSelection?.(p.id)} className="group w-full grid grid-cols-[1.5rem_minmax(0,9rem)_1fr_4.8rem] sm:grid-cols-[2rem_12rem_1fr_6rem] items-center gap-3 py-2.5 text-left hover:bg-panneau/70">
                <span className="font-mono text-xs text-discret chiffres">{String(rang + 1).padStart(2, "0")}</span>
                <span className="flex items-center gap-2.5 min-w-0">
                  <IconeInstrument inst={inst} taille={26} />
                  <span className="font-semibold text-sm truncate">{inst.nom}</span>
                </span>
                <span className="relative h-7">
                  <span className="absolute inset-y-0 left-1/2 w-px bg-ligne-forte" />
                  <motion.span
                    className={`absolute top-1 bottom-1 rounded-[4px] ${p.perf >= 0 ? "bg-hausse" : "bg-baisse"}`}
                    initial={false}
                    animate={{ width: `${largeur}%`, left: p.perf >= 0 ? "50%" : `${50 - largeur}%` }}
                    transition={{ type: "spring", stiffness: 140, damping: 22 }}
                  />
                </span>
                <span className={`text-right chiffres font-semibold text-sm ${perfs ? (p.perf >= 0 ? "text-hausse" : "text-baisse") : "text-discret"}`}>{perfs ? fmtPct(p.perf) : "…"}</span>
              </button>
            </motion.li>
          );
        })}
      </ol>
      {!tout && (
        <button type="button" onClick={() => setTout(true)} className="mt-4 rounded-full border border-ligne-forte px-4 py-2 text-sm font-semibold hover:bg-encre hover:text-white hover:border-encre transition-colors">
          Voir les {INSTRUMENTS.length} marchés
        </button>
      )}
      <p className="mt-3 text-[11px] text-discret">
        Performance en devise de cotation (points, dollars ou euros), hors dividendes. Les performances passées ne préjugent pas des performances futures.
        {perfs?.some((p) => p.simule) && " Certaines données sont simulées faute de source disponible."}
      </p>
    </div>
  );
}
