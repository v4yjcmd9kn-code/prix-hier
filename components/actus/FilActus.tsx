"use client";
import Link from "next/link";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { useDeferredValue, useMemo, useState } from "react";
import MiniCours from "./MiniCours";
import { heureParis, ilYa, jourParis, useMaintenant } from "./Horodatage";
import type { ActuFil, TypeSource } from "@/lib/actus/flux";
import { THEMES, THEMES_META, type Theme } from "@/lib/actus/themes";

const TYPES: { v: TypeSource | "tout"; l: string }[] = [
  { v: "tout", l: "Tout" },
  { v: "presse", l: "Presse" },
  { v: "officiel", l: "Officiel" },
  { v: "analyse", l: "Nos analyses" },
];

/** Lien « étiré » : toute la carte est cliquable, sans imbriquer de liens. */
const ETIRE = "after:absolute after:inset-0 after:content-[''] outline-none focus-visible:after:ring-2 focus-visible:after:ring-encre focus-visible:after:rounded-[inherit]";

function Lien({ a, className, children }: { a: ActuFil; className?: string; children: React.ReactNode }) {
  return a.type === "analyse" ? (
    <Link href={a.lien} className={className}>{children}</Link>
  ) : (
    <a href={a.lien} target="_blank" rel="noopener noreferrer" className={className}>{children}</a>
  );
}

function Pastilles({ a, sombre = false }: { a: ActuFil; sombre?: boolean }) {
  return (
    <span className="flex flex-wrap items-center gap-1.5">
      {a.themes.map((t) => (
        <span key={t} className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold ${sombre ? "bg-white/10" : "bg-panneau-2"}`}>
          <span className="size-1.5 rounded-full" style={{ background: THEMES_META[t].couleur }} />
          {THEMES_META[t].label}
        </span>
      ))}
      {a.instrument && <MiniCours id={a.instrument} sombre={sombre} />}
    </span>
  );
}

function Source({ a, maintenant, sombre = false, sansDate = false }: { a: ActuFil; maintenant: number | null; sombre?: boolean; sansDate?: boolean }) {
  return (
    <p className={`font-mono text-[11px] uppercase tracking-[0.06em] ${sombre ? "text-white/60" : "text-attenue"}`}>
      {a.type === "analyse" ? <span className="rounded bg-accent px-1.5 py-0.5 text-encre font-semibold">Analyse Mon Argent</span> : <span className={sombre ? "text-white" : "text-texte"}>{a.source}</span>}
      {a.type === "officiel" && <span className="ml-1.5 rounded border border-current px-1 text-[9px]">officiel</span>}
      {!sansDate && (
        <>
          <span className="mx-1.5 opacity-40">/</span>
          {ilYa(a.date, maintenant)}
        </>
      )}
    </p>
  );
}

export default function FilActus({ actus, limiteInitiale = 12 }: { actus: ActuFil[]; limiteInitiale?: number }) {
  const maintenant = useMaintenant();
  const [theme, setTheme] = useState<Theme | "tout">("tout");
  const [type, setType] = useState<TypeSource | "tout">("tout");
  const [recherche, setRecherche] = useState("");
  const [limite, setLimite] = useState(limiteInitiale);
  const q = useDeferredValue(recherche.trim().toLowerCase());

  const comptes = useMemo(() => {
    const c = new Map<Theme, number>();
    actus.forEach((a) => a.themes.forEach((t) => c.set(t, (c.get(t) ?? 0) + 1)));
    return c;
  }, [actus]);

  const filtrees = useMemo(
    () =>
      actus.filter(
        (a) =>
          (theme === "tout" || a.themes.includes(theme)) &&
          (type === "tout" || a.type === type) &&
          (!q || a.titre.toLowerCase().includes(q) || a.resume.toLowerCase().includes(q) || a.source.toLowerCase().includes(q)),
      ),
    [actus, theme, type, q],
  );

  const une = filtrees[0];
  const secondaires = filtrees.slice(1, 3);
  const reste = filtrees.slice(3, limite);
  const parJour = useMemo(() => {
    const g: { jour: string; items: ActuFil[] }[] = [];
    for (const a of reste) {
      const j = jourParis(a.date, maintenant);
      if (g.at(-1)?.jour === j) g.at(-1)!.items.push(a);
      else g.push({ jour: j, items: [a] });
    }
    return g;
  }, [reste, maintenant]);

  return (
    <div>
      {/* ---- Filtres ---- */}
      <div className="sticky top-[6.3rem] z-20 -mx-4 sm:mx-0 px-4 sm:px-0 py-3 verre sm:rounded-2xl border-y sm:border border-ligne sm:px-3">
        <div className="flex flex-wrap items-center gap-2">
          <LayoutGroup id="types-actus">
            <div className="flex rounded-full border border-ligne-forte p-0.5 text-xs font-semibold">
              {TYPES.map((t) => (
                <button key={t.v} type="button" onClick={() => setType(t.v)} aria-pressed={type === t.v} className={`relative rounded-full px-3 py-1.5 whitespace-nowrap ${type === t.v ? "text-white" : "text-attenue hover:text-texte"}`}>
                  {type === t.v && <motion.span layoutId="type-actif" className="absolute inset-0 rounded-full bg-encre" transition={{ type: "spring", stiffness: 500, damping: 40 }} />}
                  <span className="relative">{t.l}</span>
                </button>
              ))}
            </div>
          </LayoutGroup>
          <label className="relative w-full sm:w-auto sm:ml-auto sm:flex-1 sm:min-w-[10rem] sm:max-w-xs">
            <span className="sr-only">Rechercher dans le fil</span>
            <svg viewBox="0 0 20 20" className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-discret" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden><circle cx="9" cy="9" r="6" /><path d="m14 14 4 4" strokeLinecap="round" /></svg>
            <input value={recherche} onChange={(e) => setRecherche(e.target.value)} placeholder="Livret A, BCE, pétrole…" className="w-full rounded-full border border-ligne-forte bg-panneau pl-9 pr-3 py-1.5 text-sm outline-none focus:border-encre placeholder:text-discret" />
          </label>
        </div>
        <div className="mt-2.5 -mx-1 px-1 flex gap-1.5 overflow-x-auto sans-barre">
          <button type="button" onClick={() => setTheme("tout")} aria-pressed={theme === "tout"} className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold border transition-colors ${theme === "tout" ? "bg-encre text-white border-encre" : "border-ligne-forte text-attenue hover:text-texte"}`}>
            Tous les thèmes
          </button>
          {THEMES.filter((t) => comptes.get(t)).map((t) => (
            <button key={t} type="button" onClick={() => setTheme(theme === t ? "tout" : t)} aria-pressed={theme === t} className={`shrink-0 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold border transition-colors ${theme === t ? "bg-encre text-white border-encre" : "border-ligne-forte text-attenue hover:text-texte"}`}>
              <span className="size-1.5 rounded-full" style={{ background: THEMES_META[t].couleur }} />
              {THEMES_META[t].label}
              <span className="chiffres opacity-50">{comptes.get(t)}</span>
            </button>
          ))}
        </div>
      </div>

      {filtrees.length === 0 && <p className="py-20 text-center text-attenue">Aucune actu ne correspond. Essaie un autre thème ou un autre mot.</p>}

      {/* ---- À la une ---- */}
      {une && (
        <section className="mt-6 grid gap-4 lg:grid-cols-[1.35fr_1fr]">
          <article className="group relative isolate overflow-hidden rounded-[28px] bg-encre text-white p-6 sm:p-9 grain min-h-[20rem] flex flex-col">
            <div aria-hidden className="absolute -z-10 -right-24 -top-24 size-80 rounded-full bg-accent/25 blur-3xl transition-transform duration-700 group-hover:scale-110" />
            <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-accent">À la une</p>
            <div className="mt-4"><Source a={une} maintenant={maintenant} sombre /></div>
            <h2 className="mt-3 font-display text-[1.9rem] sm:text-[2.6rem] leading-[1.02] font-semibold tracking-[-0.035em] text-balance">
              <Lien a={une} className={ETIRE}><span className="lien">{une.titre}</span></Lien>
            </h2>
            {une.resume && <p className="mt-4 text-white/70 leading-relaxed max-w-2xl line-clamp-3">{une.resume}</p>}
            <div className="mt-auto pt-6 flex flex-wrap items-center justify-between gap-3">
              <span className="relative z-10"><Pastilles a={une} sombre /></span>
              <span className="grid place-items-center size-11 rounded-full bg-accent text-encre transition-transform duration-300 group-hover:rotate-[-45deg]" aria-hidden>
                <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M3 8h10M9 4l4 4-4 4" /></svg>
              </span>
            </div>
          </article>
          <div className="grid gap-4">
            {secondaires.map((a, k) => (
              <article key={a.id} className="group relative rounded-[28px] carte p-6 hover:-translate-y-0.5 transition-transform duration-300">
                <div className="flex items-center justify-between gap-3">
                  <Source a={a} maintenant={maintenant} />
                  <span className="font-mono text-[11px] text-discret">0{k + 2}</span>
                </div>
                <h3 className="mt-3 font-display text-xl sm:text-[1.45rem] leading-tight font-semibold tracking-[-0.02em] text-balance">
                  <Lien a={a} className={ETIRE}><span className="lien">{a.titre}</span></Lien>
                </h3>
                {a.resume && <p className="mt-2 text-sm text-attenue leading-relaxed line-clamp-2">{a.resume}</p>}
                <div className="relative z-10 mt-4 w-fit"><Pastilles a={a} /></div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* ---- Le fil, jour par jour ---- */}
      <div className="mt-10">
        {parJour.map((g) => (
          <section key={g.jour} className="mt-8 first:mt-0">
            <h3 className="py-2 font-display text-lg font-semibold tracking-tight first-letter:uppercase">{g.jour}</h3>
            <ol className="border-t border-encre">
              <AnimatePresence initial={false}>
                {g.items.map((a) => (
                  <motion.li key={a.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="border-b border-ligne">
                    <div className="group relative grid grid-cols-[3.4rem_1fr] sm:grid-cols-[4.5rem_1fr_auto] gap-x-4 py-4 hover:bg-panneau/60 transition-colors -mx-3 px-3 rounded-xl">
                      <span className="font-mono text-sm text-attenue chiffres pt-0.5" suppressHydrationWarning>{heureParis(a.date)}</span>
                      <div className="min-w-0">
                        <Source a={a} maintenant={maintenant} sansDate />
                        <h4 className="mt-1.5 font-display text-lg sm:text-xl leading-snug font-semibold tracking-[-0.015em] text-balance">
                          <Lien a={a} className={ETIRE}><span className="lien">{a.titre}</span></Lien>
                        </h4>
                        {a.resume && <p className="max-sm:hidden mt-1.5 text-[15px] text-attenue leading-relaxed line-clamp-1">{a.resume}</p>}
                        <div className="relative z-10 mt-3 w-fit"><Pastilles a={a} /></div>
                      </div>
                      <span className="hidden sm:grid place-items-center size-9 rounded-full border border-ligne-forte text-attenue transition-all group-hover:bg-encre group-hover:text-white group-hover:border-encre self-start" aria-hidden>
                        {a.type === "analyse" ? "→" : "↗"}
                      </span>
                    </div>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ol>
          </section>
        ))}
      </div>

      {filtrees.length > limite && (
        <div className="mt-8 text-center">
          <button type="button" onClick={() => setLimite((l) => l + 12)} className="rounded-full border border-encre px-6 py-3 font-semibold hover:bg-encre hover:text-white transition-colors">
            Voir plus d&apos;actus ({filtrees.length - limite})
          </button>
        </div>
      )}
    </div>
  );
}
