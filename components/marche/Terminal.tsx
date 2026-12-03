"use client";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import CarteThermique from "./CarteThermique";
import ClassementPerf from "./ClassementPerf";
import GraphiqueCours from "./GraphiqueCours";
import IconeInstrument from "./IconeInstrument";
import LigneMarche from "./LigneMarche";
import { INSTRUMENTS, fmtPrix, instrumentParId, type TypeInstrument } from "@/lib/marche/instruments";
import { useCotation, useMarche } from "@/lib/marche/store";

const FILTRES: { v: TypeInstrument | "tout"; l: string }[] = [
  { v: "tout", l: "Tout" },
  { v: "indice", l: "Indices" },
  { v: "devise", l: "Devises" },
  { v: "matiere", l: "Matières" },
  { v: "crypto", l: "Crypto" },
];

const TYPE_LIBELLE: Record<TypeInstrument, string> = { indice: "Indice boursier", devise: "Devise", matiere: "Matière première", crypto: "Cryptoactif" };

function Stat({ l, v }: { l: string; v: string }) {
  return (
    <div className="px-4 py-3 border-r border-b border-ligne">
      <p className="etiquette !text-[10px]">{l}</p>
      <p className="mt-1 font-semibold chiffres">{v}</p>
    </div>
  );
}

export default function Terminal({ initial }: { initial?: string }) {
  const [sel, setSel] = useState(instrumentParId(initial ?? "")?.id ?? "cac40");
  const [filtre, setFiltre] = useState<TypeInstrument | "tout">("tout");
  const { connexion } = useMarche();
  const inst = instrumentParId(sel)!;
  const c = useCotation(sel);
  const ancre = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const u = new URL(window.location.href);
    u.searchParams.set("s", sel);
    window.history.replaceState(null, "", u);
  }, [sel]);

  // Raccourcis clavier : flèches haut / bas pour changer d'instrument.
  useEffect(() => {
    const surTouche = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest("input, textarea, select")) return;
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      e.preventDefault();
      const liste = INSTRUMENTS.filter((i) => filtre === "tout" || i.type === filtre);
      const k = liste.findIndex((i) => i.id === sel);
      const n = liste[(k + (e.key === "ArrowDown" ? 1 : -1) + liste.length) % liste.length];
      if (n) setSel(n.id);
    };
    window.addEventListener("keydown", surTouche);
    return () => window.removeEventListener("keydown", surTouche);
  }, [sel, filtre]);

  const choisir = (id: string, defiler = false) => {
    setSel(id);
    if (defiler || window.innerWidth < 1024) ancre.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const liste = INSTRUMENTS.filter((i) => filtre === "tout" || i.type === filtre);

  return (
    <div className="mx-auto max-w-[88rem] px-4 sm:px-6 pt-8 sm:pt-12">
      {/* ---- En-tête de page ---- */}
      <header className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
        <div>
          <p className="etiquette flex items-center gap-2">
            <span className={`size-1.5 rounded-full ${connexion === "direct" ? "bg-hausse pulsation" : connexion === "simule" ? "bg-accent ring-1 ring-encre/30" : "bg-discret"}`} />
            {connexion === "direct" ? "En direct" : connexion === "simule" ? "Données simulées" : connexion === "chargement" ? "Connexion…" : "Hors ligne"} · 10 marchés suivis
          </p>
          <h1 className="mt-3 font-display font-semibold tracking-[-0.045em] leading-[0.92] text-[3rem] sm:text-7xl lg:text-[5.5rem]">
            Les marchés, <span className="surligne">en clair.</span>
          </h1>
        </div>
        <p className="max-w-sm text-attenue leading-relaxed">
          Compare, mesure, zoome : chaque graphique se lit en un coup d&apos;œil, et chaque marché dit ce qu&apos;il change pour ton épargne.
        </p>
      </header>

      {/* ---- Carte thermique ---- */}
      <section className="mt-10" aria-label="Vue d'ensemble du jour">
        <div className="flex items-center justify-between mb-3">
          <p className="etiquette">01 · Aujourd&apos;hui, d&apos;un coup d&apos;œil</p>
          <p className="hidden sm:flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-discret">
            <span className="h-2 w-10 rounded-full" style={{ background: "linear-gradient(90deg, var(--baisse), rgb(212 37 59 / .12), rgb(0 135 90 / .12), var(--hausse))" }} />
            −3 % … +3 %
          </p>
        </div>
        <CarteThermique selection={sel} onSelection={(id) => choisir(id, true)} />
      </section>

      {/* ---- Détail + liste ---- */}
      <div ref={ancre} className="scroll-mt-28 mt-12 grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
        <section className="rounded-[28px] carte p-5 sm:p-7 min-w-0">
          <p className="etiquette mb-4">02 · Analyser</p>
          <div className="flex items-center gap-3">
            <IconeInstrument inst={inst} taille={44} />
            <div className="min-w-0">
              <h2 className="text-xl sm:text-2xl font-semibold tracking-tight truncate">{inst.nom}</h2>
              <p className="text-sm text-attenue flex flex-wrap items-center gap-x-2">
                {TYPE_LIBELLE[inst.type]}
                <span className="flex items-center gap-1.5">
                  <span className={`size-1.5 rounded-full ${c?.ouvert ? "bg-hausse pulsation" : "bg-discret"}`} />
                  {c?.ouvert ? (inst.type === "crypto" ? "24 h / 24" : "Marché ouvert") : "Marché fermé"}
                </span>
              </p>
            </div>
          </div>
          <AnimatePresence mode="wait">
            <motion.div key={sel} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}>
              <GraphiqueCours id={sel} hauteur={400} className="mt-6" outils />
            </motion.div>
          </AnimatePresence>
        </section>

        <aside className="rounded-[28px] carte p-3 sm:p-4 lg:sticky lg:top-28 self-start">
          <div className="flex items-center justify-between px-2 pt-1">
            <h2 className="font-semibold text-lg">Liste de suivi</h2>
            <span className="font-mono text-[10px] uppercase tracking-wider text-discret">↑ ↓ pour naviguer</span>
          </div>
          <div className="mt-3 flex gap-1 overflow-x-auto sans-barre px-1 pb-1">
            {FILTRES.map((f) => (
              <button key={f.v} type="button" onClick={() => setFiltre(f.v)} aria-pressed={filtre === f.v} className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${filtre === f.v ? "bg-encre text-white" : "text-attenue hover:text-texte hover:bg-panneau-2"}`}>
                {f.l}
              </button>
            ))}
          </div>
          <motion.div layout className="mt-2 space-y-0.5">
            {liste.map((i) => (
              <motion.div layout key={i.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <LigneMarche inst={i} actif={i.id === sel} onClick={() => choisir(i.id)} />
              </motion.div>
            ))}
          </motion.div>
          <p className="px-2 pt-3 pb-1 text-[11px] leading-relaxed text-discret">Cours indicatifs, possiblement différés de 15 min. Cryptos en temps réel.</p>
        </aside>
      </div>

      {/* ---- Séance + pour toi ---- */}
      <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
        <section className="rounded-[28px] bg-encre text-white p-6 sm:p-8 relative overflow-hidden grain">
          <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-white/55">03 · Ce que ça change pour toi</p>
          <AnimatePresence mode="wait">
            <motion.div key={sel} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
              <p className="mt-4 font-display text-xl sm:text-2xl leading-snug tracking-[-0.015em] max-w-3xl">{inst.pourToi}</p>
              <div className="mt-6 flex flex-wrap gap-2">
                {(inst.liens ?? [{ texte: "Voir ce que l'actu change pour toi", href: "/ma-semaine" }]).map((l) => (
                  <Link key={l.href + l.texte} href={l.href} className="rounded-full bg-accent text-encre px-4 py-2 text-sm font-semibold hover:brightness-95">
                    {l.texte} →
                  </Link>
                ))}
                <Link href="/actus" className="rounded-full border border-white/25 px-4 py-2 text-sm font-semibold hover:bg-white/10">Les dernières actus →</Link>
              </div>
              <p className="mt-5 text-xs text-white/45">Information générale, pas un conseil en investissement.</p>
            </motion.div>
          </AnimatePresence>
        </section>
        <section className="rounded-[28px] carte overflow-hidden self-start">
          <p className="etiquette px-4 pt-4 pb-3">La séance</p>
          <div className="grid grid-cols-2 border-t border-l border-ligne -ml-px">
            <Stat l="Ouverture" v={c?.ouverture != null ? fmtPrix(inst, c.ouverture) : "—"} />
            <Stat l={inst.type === "crypto" ? "Il y a 24 h" : "Clôture veille"} v={c ? fmtPrix(inst, c.reference) : "—"} />
            <Stat l="Plus haut du jour" v={c?.haut != null ? fmtPrix(inst, c.haut) : "—"} />
            <Stat l="Plus bas du jour" v={c?.bas != null ? fmtPrix(inst, c.bas) : "—"} />
          </div>
        </section>
      </div>

      {/* ---- Classement ---- */}
      <section className="mt-20">
        <ClassementPerf onSelection={(id) => choisir(id, true)} />
      </section>
    </div>
  );
}
