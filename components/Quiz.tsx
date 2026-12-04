"use client";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import CompteurEuros from "./CompteurEuros";
import Curseur from "./Curseur";
import { CATEGORIES_META } from "@/lib/categories";
import { CHAMPS_META, QUESTIONS, valeur } from "@/lib/profil";
import { ecrireProfil, lireProfil, profilVide } from "@/lib/stockage";
import type { Champ, Epargne, Profil, ReponseMaSemaine } from "@/lib/types";

const ETAPE_MONTANTS = QUESTIONS.length;
const TOTAL = QUESTIONS.length + 1;

function Option({ actif, onClick, children, rond = false }: { actif: boolean; onClick: () => void; children: React.ReactNode; rond?: boolean }) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.97 }}
      aria-pressed={actif}
      onClick={onClick}
      className={`flex items-center gap-3 border text-left font-semibold transition-colors ${rond ? "rounded-full px-4 py-2.5" : "rounded-2xl px-4 py-3.5"} ${actif ? "border-accent bg-accent-fond text-texte" : "border-ligne bg-panneau-2 hover:border-ligne-forte text-texte/90"}`}
    >
      {children}
    </motion.button>
  );
}

/** Le parcours « construis ton profil », avec l'aperçu de ton P&L qui se met à jour à chaque réponse. */
export default function Quiz() {
  const router = useRouter();
  const [profil, setProfil] = useState<Profil>(profilVide);
  const [etape, setEtape] = useState(0);
  const [sens, setSens] = useState(1);
  const [apercu, setApercu] = useState<ReponseMaSemaine | null>(null);
  const [dejaUnProfil, setDejaUnProfil] = useState(false);
  const minuterie = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const p = lireProfil();
    if (p) {
      setProfil(p);
      setDejaUnProfil(true);
    }
  }, []);

  useEffect(() => {
    const ctrl = new AbortController();
    const t = setTimeout(() => {
      fetch("/api/ma-semaine", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ profil }), signal: ctrl.signal })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => d && setApercu(d))
        .catch(() => {});
    }, 180);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [profil]);

  const q = QUESTIONS[etape];
  const progression = (Math.min(etape + 1, TOTAL) / TOTAL) * 100;
  const champsUtiles = useMemo(() => (Object.keys(CHAMPS_META) as Champ[]).filter((c) => CHAMPS_META[c].pertinent(profil)), [profil]);

  const aller = (e: number) => {
    setSens(e > etape ? 1 : -1);
    setEtape(e);
  };

  function maj(partiel: Partial<Profil>, avancer = false) {
    setProfil((p) => ({ ...p, ...partiel }));
    if (avancer) {
      if (minuterie.current) clearTimeout(minuterie.current);
      minuterie.current = setTimeout(() => aller(etape + 1), 240);
    }
  }

  function terminer() {
    ecrireProfil(profil);
    router.push("/ma-semaine");
  }

  const concernees = apercu?.actus.filter((a) => a.concerne) ?? [];
  const total = apercu?.total ?? 0;

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
      <div className="rounded-[28px] bg-panneau border border-ligne p-5 sm:p-8 overflow-hidden">
        <div className="flex items-center justify-between gap-4 text-sm">
          <button type="button" onClick={() => aller(Math.max(0, etape - 1))} disabled={etape === 0} className="font-semibold text-attenue hover:text-texte disabled:opacity-0">
            ← Retour
          </button>
          <span className="chiffres text-discret font-mono text-xs">{String(Math.min(etape + 1, TOTAL)).padStart(2, "0")} / {String(TOTAL).padStart(2, "0")}</span>
        </div>
        <div className="mt-3 h-1 rounded-full bg-panneau-3 overflow-hidden">
          <motion.div className="h-full bg-accent" animate={{ width: `${progression}%` }} transition={{ type: "spring", stiffness: 120, damping: 20 }} />
        </div>

        <div className="relative mt-7 min-h-[260px] sm:min-h-[320px]">
          <AnimatePresence mode="wait" custom={sens} initial={false}>
            <motion.div
              key={etape}
              custom={sens}
              initial={{ opacity: 0, x: 40 * sens }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 * sens }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            >
              {q && (
                <>
                  <h3 className="text-2xl sm:text-3xl font-bold tracking-tight">{q.titre}</h3>
                  {q.aide && <p className="mt-1.5 text-attenue">{q.aide}</p>}
                  <div className="mt-6">
                    {q.type === "choix" && (
                      <div className="grid gap-2.5 sm:grid-cols-2">
                        {q.options.map((o) => (
                          <Option key={o.v} actif={profil[q.cle] === o.v} onClick={() => maj({ [q.cle]: o.v } as Partial<Profil>, true)}>
                            <span className="text-2xl" aria-hidden>{o.e}</span>
                            {o.l}
                          </Option>
                        ))}
                      </div>
                    )}
                    {q.type === "oui-non" && (
                      <div className="grid grid-cols-2 gap-2.5 max-w-sm">
                        {[{ v: true, l: "Oui", e: "👍" }, { v: false, l: "Non", e: "👋" }].map((o) => (
                          <Option key={String(o.v)} actif={profil.bailleur === o.v} onClick={() => maj({ bailleur: o.v }, true)}>
                            <span aria-hidden>{o.e}</span> {o.l}
                          </Option>
                        ))}
                      </div>
                    )}
                    {q.type === "multi" && (
                      <>
                        <div className="flex flex-wrap gap-2">
                          {q.options.map((o) => {
                            const actif = profil.epargne.includes(o.v);
                            return (
                              <Option key={o.v} rond actif={actif} onClick={() => maj({ epargne: actif ? profil.epargne.filter((x) => x !== o.v) : ([...profil.epargne, o.v] as Epargne[]) })}>
                                <span aria-hidden>{o.e}</span>
                                {o.l}
                              </Option>
                            );
                          })}
                        </div>
                        <button type="button" onClick={() => aller(etape + 1)} className="mt-7 rounded-full bg-texte text-fond px-6 py-3 font-bold">
                          {profil.epargne.length ? "Continuer" : "Je n'ai rien de tout ça"}
                        </button>
                      </>
                    )}
                    {q.type === "nombre" && (
                      <div className="flex flex-wrap gap-2.5">
                        {[0, 1, 2, 3, 4].map((n) => (
                          <motion.button
                            key={n}
                            type="button"
                            whileTap={{ scale: 0.92 }}
                            aria-pressed={profil.enfants === n}
                            onClick={() => maj({ enfants: n }, true)}
                            className={`size-16 rounded-2xl border text-xl font-bold chiffres transition-colors ${profil.enfants === n ? "border-accent bg-accent-fond" : "border-ligne bg-panneau-2 hover:border-ligne-forte"}`}
                          >
                            {n === 4 ? "4+" : n}
                          </motion.button>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}

              {etape === ETAPE_MONTANTS && (
                <>
                  <h3 className="text-2xl sm:text-3xl font-bold tracking-tight">Tes ordres de grandeur</h3>
                  <p className="mt-1.5 text-attenue">Facultatif : on a mis des moyennes. Sans compte, rien ne quitte ton navigateur.</p>
                  <div className="mt-6 space-y-3">
                    {champsUtiles.map((c) => (
                      <Curseur key={c} champ={c} valeur={valeur(profil, c)} onChange={(v) => setProfil((p) => ({ ...p, montants: { ...p.montants, [c]: v } }))} />
                    ))}
                  </div>
                  <motion.button type="button" whileTap={{ scale: 0.97 }} onClick={terminer} className="mt-8 w-full sm:w-auto rounded-full bg-accent text-encre px-8 py-4 font-bold text-lg shadow-[0_10px_40px_-10px_var(--accent)]">
                    {dejaUnProfil ? "Enregistrer et voir mon P&L" : "Voir mon P&L de la semaine"}
                  </motion.button>
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* ---- Aperçu du P&L ---- */}
      <aside className="lg:sticky lg:top-24 self-start rounded-[28px] bg-panneau border border-ligne p-5 sm:p-7 overflow-hidden relative">
        <div aria-hidden className={`absolute -top-20 -right-20 size-64 rounded-full blur-3xl opacity-20 transition-colors duration-700 ${total >= 0 ? "bg-hausse" : "bg-baisse"}`} />
        <p className="relative flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-attenue">
          <span className="size-1.5 rounded-full bg-accent pulsation" /> Aperçu en direct
        </p>
        <p className="relative mt-4 text-sm text-attenue">Ce que l&apos;actu de la semaine change pour toi</p>
        <p className={`relative font-display font-semibold tracking-tight text-5xl mt-1 transition-colors ${total >= 0 ? "text-hausse" : "text-baisse"}`}>
          <CompteurEuros valeur={total} />
        </p>
        <p className="relative mt-2 text-sm text-attenue">
          <span className="chiffres font-bold text-texte">{apercu?.nbConcernees ?? 0}</span> actu{(apercu?.nbConcernees ?? 0) > 1 ? "s" : ""} sur {apercu?.actus.length ?? 0} te concerne{(apercu?.nbConcernees ?? 0) > 1 ? "nt" : ""}
        </p>
        <ul className="relative mt-5 space-y-1.5 hidden lg:block">
          <AnimatePresence initial={false}>
            {concernees.slice(0, 4).map((a) => (
              <motion.li
                key={a.id}
                layout
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.25 }}
                className="overflow-hidden"
              >
                <div className="flex items-center gap-3 rounded-2xl bg-panneau-2 px-3 py-2.5 text-sm">
                  <span aria-hidden className="grid place-items-center size-8 shrink-0 rounded-full bg-panneau-3">{CATEGORIES_META[a.categorie].emoji}</span>
                  <span className="leading-snug line-clamp-2">{a.titre}</span>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
          {concernees.length > 4 && <li className="px-1 pt-1 text-sm text-attenue">+ {concernees.length - 4} autre{concernees.length - 4 > 1 ? "s" : ""}</li>}
          {concernees.length === 0 && <li className="text-sm text-discret">Réponds aux questions : tes actus apparaissent ici.</li>}
        </ul>
        {apercu?.edition.exemple && <p className="relative mt-5 text-xs text-discret">Édition d&apos;exemple : chiffres illustratifs.</p>}
      </aside>
    </div>
  );
}
