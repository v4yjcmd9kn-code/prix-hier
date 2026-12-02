"use client";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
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

function Stat({ l, v }: { l: string; v: string }) {
  return (
    <div className="rounded-2xl bg-panneau-2 px-4 py-3">
      <p className="text-xs text-attenue">{l}</p>
      <p className="mt-0.5 font-semibold chiffres">{v}</p>
    </div>
  );
}

export default function Terminal({ initial }: { initial?: string }) {
  const [sel, setSel] = useState(instrumentParId(initial ?? "")?.id ?? "cac40");
  const [filtre, setFiltre] = useState<TypeInstrument | "tout">("tout");
  const { connexion } = useMarche();
  const inst = instrumentParId(sel)!;
  const c = useCotation(sel);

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

  const liste = INSTRUMENTS.filter((i) => filtre === "tout" || i.type === filtre);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:py-10 grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1fr)_400px]">
      {/* ---- Détail ---- */}
      <section className="rounded-[28px] bg-panneau border border-ligne p-5 sm:p-7 min-w-0 order-1">
        <div className="flex items-center gap-3">
          <IconeInstrument inst={inst} taille={44} />
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-bold truncate">{inst.nom}</h1>
            <p className="text-sm text-attenue flex items-center gap-2">
              {inst.court}
              <span className="flex items-center gap-1.5">
                <span className={`size-1.5 rounded-full ${c?.ouvert ? "bg-hausse pulsation" : "bg-discret"}`} />
                {c?.ouvert ? (inst.type === "crypto" ? "24 h / 24" : "Marché ouvert") : "Marché fermé"}
              </span>
            </p>
          </div>
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={sel} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}>
            <GraphiqueCours id={sel} hauteur={380} className="mt-6" />
            <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <Stat l="Ouverture" v={c?.ouverture != null ? fmtPrix(inst, c.ouverture) : "—"} />
              <Stat l="Plus haut du jour" v={c?.haut != null ? fmtPrix(inst, c.haut) : "—"} />
              <Stat l="Plus bas du jour" v={c?.bas != null ? fmtPrix(inst, c.bas) : "—"} />
              <Stat l={inst.type === "crypto" ? "Il y a 24 h" : "Clôture veille"} v={c ? fmtPrix(inst, c.reference) : "—"} />
            </div>
            <div className="mt-5 rounded-3xl liseret bg-accent-fond/40 p-5 sm:p-6">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-accent">Ce que ça change pour toi</p>
              <p className="mt-2 leading-relaxed text-texte/90">{inst.pourToi}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {(inst.liens ?? [{ texte: "Voir ce que l'actu change pour toi", href: "/ma-semaine" }]).map((l) => (
                  <Link key={l.href + l.texte} href={l.href} className="rounded-full bg-texte text-fond px-4 py-2 text-sm font-bold hover:opacity-90">
                    {l.texte} →
                  </Link>
                ))}
              </div>
              <p className="mt-4 text-xs text-discret">Information générale, pas un conseil en investissement.</p>
            </div>
          </motion.div>
        </AnimatePresence>
      </section>

      {/* ---- Liste ---- */}
      <aside className="rounded-[28px] bg-panneau border border-ligne p-3 sm:p-4 order-2 lg:sticky lg:top-28 self-start">
        <div className="flex items-center justify-between px-2 pt-1">
          <h2 className="font-bold text-lg">Marchés</h2>
          <span className="flex items-center gap-1.5 text-xs text-attenue">
            <span className={`size-1.5 rounded-full ${connexion === "direct" ? "bg-hausse pulsation" : connexion === "simule" ? "bg-accent" : "bg-discret"}`} />
            {connexion === "direct" ? "En direct" : connexion === "simule" ? "Simulation" : connexion === "chargement" ? "Connexion…" : "Hors ligne"}
          </span>
        </div>
        <div className="mt-3 flex gap-1.5 overflow-x-auto sans-barre px-1 pb-1">
          {FILTRES.map((f) => (
            <button key={f.v} type="button" onClick={() => setFiltre(f.v)} aria-pressed={filtre === f.v} className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${filtre === f.v ? "bg-texte text-fond" : "bg-panneau-2 text-attenue hover:text-texte"}`}>
              {f.l}
            </button>
          ))}
        </div>
        <motion.div layout className="mt-2 space-y-0.5">
          {liste.map((i) => (
            <motion.div layout key={i.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <LigneMarche
                inst={i}
                actif={i.id === sel}
                onClick={() => {
                  setSel(i.id);
                  if (window.innerWidth < 1024) window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              />
            </motion.div>
          ))}
        </motion.div>
        <p className="px-2 pt-3 pb-1 text-[11px] leading-relaxed text-discret">
          Cours indicatifs, possiblement différés. Cryptos en temps réel. Astuce : ↑ ↓ pour naviguer.
        </p>
      </aside>
    </div>
  );
}
