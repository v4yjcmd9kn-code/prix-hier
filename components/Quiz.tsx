"use client";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import CompteurEuros from "./CompteurEuros";
import Curseur from "./Curseur";
import { CATEGORIES_META } from "@/lib/categories";
import { CHAMPS_META, QUESTIONS, valeur } from "@/lib/profil";
import { ecrireProfil, lireProfil, profilVide } from "@/lib/stockage";
import type { Champ, Epargne, Profil, ReponseMaSemaine } from "@/lib/types";

const ETAPE_MONTANTS = QUESTIONS.length;

/** Le parcours « construis ton profil » avec aperçu en direct de ce qui te concerne cette semaine. */
export default function Quiz({ variante = "page" }: { variante?: "accueil" | "page" }) {
  const router = useRouter();
  const [profil, setProfil] = useState<Profil>(profilVide);
  const [etape, setEtape] = useState(0);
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

  // Aperçu en direct (petit délai pour ne pas appeler le serveur à chaque clic).
  useEffect(() => {
    const ctrl = new AbortController();
    const t = setTimeout(() => {
      fetch("/api/ma-semaine", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ profil }), signal: ctrl.signal })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => d && setApercu(d))
        .catch(() => {});
    }, 200);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [profil]);

  const q = QUESTIONS[etape];
  const total = QUESTIONS.length + 1;
  const progression = Math.round((Math.min(etape + 1, total) / total) * 100);

  const champsUtiles = useMemo(
    () => (Object.keys(CHAMPS_META) as Champ[]).filter((c) => CHAMPS_META[c].pertinent(profil)),
    [profil],
  );

  function maj(partiel: Partial<Profil>, avancer = false) {
    setProfil((p) => ({ ...p, ...partiel }));
    if (avancer) {
      if (minuterie.current) clearTimeout(minuterie.current);
      minuterie.current = setTimeout(() => setEtape((e) => e + 1), 260);
    }
  }

  function terminer() {
    ecrireProfil(profil);
    router.push("/ma-semaine");
  }

  const concernees = apercu?.actus.filter((a) => a.concerne) ?? [];

  return (
    <div className={`grid gap-6 ${variante === "accueil" ? "lg:grid-cols-[1.25fr_1fr]" : "lg:grid-cols-[1.4fr_1fr]"}`}>
      {/* ---- Questions ---- */}
      <div className="rounded-3xl border border-filet bg-carte p-5 sm:p-8 shadow-[0_20px_50px_-30px_rgba(0,0,0,0.35)]">
        <div className="flex items-center justify-between gap-4 text-sm">
          <button
            type="button"
            onClick={() => setEtape((e) => Math.max(0, e - 1))}
            disabled={etape === 0}
            className="inline-flex items-center gap-1 font-medium disabled:opacity-30"
          >
            ← Retour
          </button>
          <span className="chiffres text-encre-2">
            {Math.min(etape + 1, total)} / {total}
          </span>
        </div>
        <div className="mt-3 h-1.5 rounded-full bg-papier-2 overflow-hidden" role="progressbar" aria-valuenow={progression} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-full bg-encre transition-[width] duration-500 ease-out" style={{ width: `${progression}%` }} />
        </div>

        <div key={etape} className="apparait mt-6 sm:mt-8 min-h-[300px]">
          {q && (
            <>
              <h3 className="font-titre text-2xl sm:text-3xl font-semibold">{q.titre}</h3>
              {q.aide && <p className="mt-1 text-encre-2">{q.aide}</p>}
              <div className="mt-6">
                {q.type === "choix" && (
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {q.options.map((o) => {
                      const actif = profil[q.cle] === o.v;
                      return (
                        <button
                          key={o.v}
                          type="button"
                          aria-pressed={actif}
                          onClick={() => maj({ [q.cle]: o.v } as Partial<Profil>, true)}
                          className={`flex items-center gap-3 rounded-2xl border-2 px-4 py-3.5 text-left font-medium transition active:scale-[0.98] ${actif ? "border-encre bg-surligneur/30" : "border-filet hover:border-encre/50 bg-papier/40"}`}
                        >
                          <span className="text-2xl" aria-hidden>{o.e}</span>
                          {o.l}
                        </button>
                      );
                    })}
                  </div>
                )}
                {q.type === "oui-non" && (
                  <div className="grid grid-cols-2 gap-2.5 max-w-sm">
                    {[{ v: true, l: "Oui", e: "👍" }, { v: false, l: "Non", e: "👋" }].map((o) => (
                      <button
                        key={String(o.v)}
                        type="button"
                        aria-pressed={profil.bailleur === o.v}
                        onClick={() => maj({ bailleur: o.v }, true)}
                        className={`flex items-center justify-center gap-2 rounded-2xl border-2 px-4 py-4 font-medium transition active:scale-[0.98] ${profil.bailleur === o.v ? "border-encre bg-surligneur/30" : "border-filet hover:border-encre/50"}`}
                      >
                        <span aria-hidden>{o.e}</span> {o.l}
                      </button>
                    ))}
                  </div>
                )}
                {q.type === "multi" && (
                  <>
                    <div className="flex flex-wrap gap-2">
                      {q.options.map((o) => {
                        const actif = profil.epargne.includes(o.v);
                        return (
                          <button
                            key={o.v}
                            type="button"
                            aria-pressed={actif}
                            onClick={() =>
                              maj({ epargne: actif ? profil.epargne.filter((x) => x !== o.v) : ([...profil.epargne, o.v] as Epargne[]) })
                            }
                            className={`inline-flex items-center gap-2 rounded-full border-2 px-4 py-2.5 font-medium transition active:scale-95 ${actif ? "border-encre bg-encre text-papier" : "border-filet hover:border-encre/50"}`}
                          >
                            <span aria-hidden>{o.e}</span>
                            {o.l}
                            {actif && <span aria-hidden>✓</span>}
                          </button>
                        );
                      })}
                    </div>
                    <button type="button" onClick={() => setEtape((e) => e + 1)} className="mt-6 rounded-full bg-encre text-papier px-6 py-3 font-semibold">
                      {profil.epargne.length ? "Continuer" : "Je n'ai rien de tout ça"}
                    </button>
                  </>
                )}
                {q.type === "nombre" && (
                  <div className="flex flex-wrap gap-2.5">
                    {[0, 1, 2, 3, 4].map((n) => (
                      <button
                        key={n}
                        type="button"
                        aria-pressed={profil.enfants === n}
                        onClick={() => maj({ enfants: n }, true)}
                        className={`size-16 rounded-2xl border-2 text-xl font-bold chiffres transition active:scale-95 ${profil.enfants === n ? "border-encre bg-surligneur/30" : "border-filet hover:border-encre/50"}`}
                      >
                        {n === 4 ? "4+" : n}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          {etape === ETAPE_MONTANTS && (
            <>
              <h3 className="font-titre text-2xl sm:text-3xl font-semibold">Dernière touche : tes ordres de grandeur</h3>
              <p className="mt-1 text-encre-2">Facultatif. On a mis des moyennes ; bouge les curseurs pour coller à ta réalité. Rien ne quitte ton navigateur sans compte.</p>
              <div className="mt-6 space-y-4">
                {champsUtiles.map((c) => (
                  <Curseur key={c} champ={c} valeur={valeur(profil, c)} onChange={(v) => setProfil((p) => ({ ...p, montants: { ...p.montants, [c]: v } }))} />
                ))}
              </div>
              <button type="button" onClick={terminer} className="mt-8 w-full sm:w-auto rounded-full bg-encre text-papier px-7 py-3.5 font-semibold text-lg pulse-doux">
                {dejaUnProfil ? "Enregistrer et voir ma semaine →" : "Voir ma semaine →"}
              </button>
            </>
          )}
        </div>
      </div>

      {/* ---- Aperçu en direct ---- */}
      <aside className="lg:sticky lg:top-24 self-start rounded-3xl bg-nuit text-white p-6 sm:p-7 overflow-hidden relative">
        <div aria-hidden className="absolute -right-16 -top-16 size-56 rounded-full bg-surligneur/20 blur-2xl" />
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/60">Aperçu en direct · {apercu?.edition.titre ?? "cette semaine"}</p>
        <p className="mt-4 text-white/80">Ce que l&apos;actu change pour toi</p>
        <p className="font-titre text-5xl sm:text-6xl font-semibold mt-1">
          <CompteurEuros valeur={apercu?.total ?? 0} />
        </p>
        <p className="mt-3 text-white/70 text-sm">
          <span className="chiffres font-semibold text-white">{apercu?.nbConcernees ?? 0}</span> actu{(apercu?.nbConcernees ?? 0) > 1 ? "s" : ""} sur {apercu?.actus.length ?? 0} te concerne{(apercu?.nbConcernees ?? 0) > 1 ? "nt" : ""}
        </p>
        <ul className="mt-5 space-y-2">
          {concernees.slice(0, 6).map((a) => (
            <li key={a.id} className="apparait flex items-start gap-2.5 rounded-xl bg-white/8 px-3 py-2.5 text-sm">
              <span aria-hidden>{CATEGORIES_META[a.categorie].emoji}</span>
              <span className="leading-snug">{a.titre}</span>
            </li>
          ))}
          {concernees.length === 0 && <li className="text-sm text-white/60">Réponds aux questions : les actus qui te concernent apparaissent ici.</li>}
        </ul>
        {apercu?.edition.exemple && <p className="mt-5 text-xs text-white/50">Édition d&apos;exemple : chiffres illustratifs.</p>}
      </aside>
    </div>
  );
}
