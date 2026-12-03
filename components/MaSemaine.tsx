"use client";
import Link from "next/link";
import { LayoutGroup, motion } from "motion/react";
import { useCallback, useEffect, useMemo, useState } from "react";
import CarteActu, { totalActu } from "./CarteActu";
import Cascade from "./Cascade";
import CompteurEuros from "./CompteurEuros";
import Curseur from "./Curseur";
import { CATEGORIES_META } from "@/lib/categories";
import { eurosSigne } from "@/lib/impact";
import { CHAMPS_META, profilComplet, valeur } from "@/lib/profil";
import { ecrireProfil, lireProfil } from "@/lib/stockage";
import type { ActuPerso, Champ, Profil, ReponseMaSemaine } from "@/lib/types";

type Filtre = "tout" | "gains" | "pertes" | "info";
const FILTRES: { v: Filtre; l: string }[] = [
  { v: "tout", l: "Tout" },
  { v: "gains", l: "Gains" },
  { v: "pertes", l: "Pertes" },
  { v: "info", l: "À savoir" },
];

export default function MaSemaine() {
  const [profil, setProfil] = useState<Profil | null>(null);
  const [pret, setPret] = useState(false);
  const [rep, setRep] = useState<ReponseMaSemaine | null>(null);
  const [slug, setSlug] = useState<string | undefined>();
  const [filtre, setFiltre] = useState<Filtre>("tout");
  const [ouverte, setOuverte] = useState<string | null>(null);
  const [survol, setSurvol] = useState<string | null>(null);
  const [voirAutres, setVoirAutres] = useState(false);
  const [bienvenue, setBienvenue] = useState(false);
  const [copie, setCopie] = useState(false);
  const [reglages, setReglages] = useState(false);

  useEffect(() => {
    const p = lireProfil();
    setBienvenue(new URLSearchParams(window.location.search).has("bienvenue"));
    if (p) {
      setProfil(p);
      setPret(true);
      return;
    }
    fetch("/api/profil")
      .then((r) => r.json())
      .then((d: { profil: Profil | null }) => d.profil && setProfil(d.profil))
      .catch(() => {})
      .finally(() => setPret(true));
  }, []);

  const charger = useCallback(
    (p: Profil, s?: string) =>
      fetch("/api/ma-semaine", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ profil: p, slug: s }) })
        .then((r) => r.json())
        .then((d: ReponseMaSemaine) => {
          setRep(d);
          setOuverte((o) => o ?? d.actus.find((a) => a.concerne && !a.verrouille)?.id ?? null);
        })
        .catch(() => {}),
    [],
  );

  useEffect(() => {
    if (!profil) return;
    const t = setTimeout(() => charger(profil, slug), rep ? 350 : 0);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profil, slug, charger]);

  function majMontant(c: Champ, v: number) {
    setProfil((p) => {
      if (!p) return p;
      const n = { ...p, montants: { ...p.montants, [c]: v } };
      ecrireProfil(n);
      return n;
    });
  }

  const vue = useMemo(() => {
    if (!rep || !profil) return null;
    const concernees = rep.actus.filter((a) => a.concerne);
    const autres = rep.actus.filter((a) => !a.concerne);
    const montants = new Map<string, number | null | undefined>(concernees.map((a) => [a.id, totalActu(a, profil)]));
    const chiffrees = concernees.filter((a) => !a.verrouille && (montants.get(a.id) ?? 0) !== 0);
    const gains = chiffrees.reduce((s, a) => s + Math.max(0, montants.get(a.id) ?? 0), 0);
    const pertes = chiffrees.reduce((s, a) => s + Math.min(0, montants.get(a.id) ?? 0), 0);
    const total = rep.premium ? gains + pertes : rep.total;
    const garder = (a: ActuPerso) => {
      const m = montants.get(a.id);
      if (filtre === "gains") return !a.verrouille && (m ?? 0) > 0;
      if (filtre === "pertes") return !a.verrouille && (m ?? 0) < 0;
      if (filtre === "info") return !a.verrouille && !m;
      return true;
    };
    const cascade = rep.premium
      ? chiffrees.map((a) => ({ id: a.id, libelle: a.titre, emoji: CATEGORIES_META[a.categorie].emoji, montant: montants.get(a.id) ?? 0 }))
      : [];
    return { concernees: concernees.filter(garder), autres, gains, pertes, total, cascade };
  }, [rep, profil, filtre]);

  async function basculerDemo(actif: boolean) {
    await fetch("/api/demo", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ actif }) });
    if (profil) charger(profil, slug);
  }

  async function partager() {
    if (!vue) return;
    const texte = `Cette semaine, l'actu éco ${vue.total >= 0 ? "me rapporte" : "me coûte"} ${eurosSigne(Math.abs(vue.total))} sur un an. Et toi ?`;
    const url = window.location.origin;
    try {
      if (navigator.share) await navigator.share({ title: "Mon Argent Cette Semaine", text: texte, url });
      else {
        await navigator.clipboard.writeText(`${texte} ${url}`);
        setCopie(true);
        setTimeout(() => setCopie(false), 2000);
      }
    } catch {}
  }

  if (pret && (!profil || !profilComplet(profil))) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center space-y-5">
        <p className="mx-auto grid place-items-center size-16 rounded-3xl bg-accent-fond text-3xl">📊</p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.045em] leading-[0.95]">Ton P&amp;L t&apos;attend</h1>
        <p className="text-attenue text-lg">8 questions, 30 secondes, aucun montant obligatoire. Ensuite, on calcule ce que l&apos;actu de la semaine change pour toi.</p>
        <Link href="/profil" className="inline-block rounded-full bg-accent text-encre px-7 py-3.5 font-bold text-lg">Construire mon profil</Link>
      </div>
    );
  }

  if (!rep || !profil || !vue) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10 space-y-4" aria-busy="true">
        <div className="h-72 rounded-[28px] bg-panneau animate-pulse" />
        {[0, 1, 2, 3].map((i) => <div key={i} className="h-16 rounded-3xl bg-panneau animate-pulse" />)}
      </div>
    );
  }

  const champsUtiles = (Object.keys(CHAMPS_META) as Champ[]).filter((c) => CHAMPS_META[c].pertinent(profil));
  const hausse = vue.total >= 0;

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:py-10">
      {bienvenue && (
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="mb-4 rounded-2xl bg-hausse-fond text-hausse px-5 py-4 font-semibold">
          🎉 Bienvenue ! Toute ton édition est débloquée.
        </motion.div>
      )}

      {rep.modeDemo && (
        <div className="mb-4 rounded-2xl border border-dashed border-ligne-forte px-4 py-3 text-sm flex flex-wrap items-center justify-between gap-3">
          <span className="text-attenue"><strong className="text-texte">Mode démo</strong> · le paiement n&apos;est pas encore branché.</span>
          <button type="button" onClick={() => basculerDemo(!rep.premium)} className="rounded-full bg-panneau-3 px-4 py-1.5 font-bold text-xs hover:bg-ligne-forte">
            {rep.premium ? "Revenir en gratuit" : "Simuler l'abonnement"}
          </button>
        </div>
      )}

      {/* ---- P&L ---- */}
      <section className="rounded-[28px] bg-panneau border border-ligne p-5 sm:p-8 overflow-hidden relative">
        <div aria-hidden className={`absolute -top-24 -right-16 size-72 rounded-full blur-3xl opacity-25 ${hausse ? "bg-hausse" : "bg-baisse"}`} />
        <div className="relative flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-attenue font-semibold">Ton P&amp;L de la semaine</p>
          {rep.editionsDisponibles.length > 1 ? (
            <select value={rep.edition.slug} onChange={(e) => setSlug(e.target.value)} className="rounded-full bg-panneau-2 border border-ligne px-3 py-1.5 text-xs font-semibold" aria-label="Choisir une édition">
              {rep.editionsDisponibles.map((e) => <option key={e.slug} value={e.slug}>{e.titre}</option>)}
            </select>
          ) : (
            <span className="rounded-full bg-panneau-2 px-3 py-1.5 text-xs font-semibold text-attenue">{rep.edition.titre}</span>
          )}
        </div>
        <p className={`relative mt-3 font-display font-semibold tracking-tight text-5xl sm:text-7xl ${hausse ? "text-hausse" : "text-baisse"}`}>
          <CompteurEuros valeur={vue.total} />
        </p>
        <p className="relative mt-2 text-attenue">
          sur un an · <span className="text-texte font-semibold chiffres">{rep.nbConcernees}</span> actu{rep.nbConcernees > 1 ? "s" : ""} te concerne{rep.nbConcernees > 1 ? "nt" : ""} sur {rep.actus.length}
        </p>

        {rep.premium && vue.cascade.length > 0 ? (
          <div className="relative mt-8">
            <Cascade marches={vue.cascade} actif={survol} onActif={(id) => { setSurvol(id); if (id) setOuverte(id); }} />
            <div className="mt-5 grid grid-cols-2 gap-2.5 text-sm">
              <div className="rounded-2xl bg-panneau-2 px-4 py-3"><p className="text-attenue text-xs">Gains</p><p className="chiffres font-bold text-hausse">{eurosSigne(vue.gains)}</p></div>
              <div className="rounded-2xl bg-panneau-2 px-4 py-3"><p className="text-attenue text-xs">Pertes</p><p className="chiffres font-bold text-baisse">{eurosSigne(vue.pertes)}</p></div>
            </div>
          </div>
        ) : (
          <div className="relative mt-6 rounded-2xl liseret bg-accent-fond/50 p-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm max-w-md">Débloque le détail de tes {rep.nbConcernees} actus, le graphique de ton P&amp;L et la lettre personnalisée.</p>
            <Link href="/tarifs" className="rounded-full bg-accent text-encre px-5 py-2.5 text-sm font-bold">4,90 €/mois</Link>
          </div>
        )}

        <div className="relative mt-6 flex flex-wrap gap-2">
          <button type="button" onClick={partager} className="rounded-full bg-texte text-fond px-4 py-2 text-sm font-bold">{copie ? "Copié !" : "Partager"}</button>
          <button type="button" onClick={() => setReglages((r) => !r)} aria-expanded={reglages} className="rounded-full bg-panneau-2 border border-ligne px-4 py-2 text-sm font-bold hover:bg-panneau-3">Mes montants</button>
          <Link href="/profil" className="rounded-full bg-panneau-2 border border-ligne px-4 py-2 text-sm font-bold hover:bg-panneau-3">Mon profil</Link>
        </div>
        {rep.edition.exemple && <p className="relative mt-4 text-xs text-discret">Édition d&apos;exemple : chiffres illustratifs.</p>}
        {rep.edition.brouillon && <p className="relative mt-4 text-xs font-semibold text-violet">Brouillon pas encore publié : visible seulement sur l&apos;aperçu de relecture.</p>}
      </section>

      {reglages && (
        <motion.section initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="mt-3 rounded-[28px] bg-panneau border border-ligne p-5 sm:p-6 grid gap-4 sm:grid-cols-2">
          {champsUtiles.map((c) => <Curseur key={c} champ={c} valeur={valeur(profil, c)} onChange={(v) => majMontant(c, v)} />)}
        </motion.section>
      )}

      {/* ---- Relevé des actus ---- */}
      <section className="mt-6 rounded-[28px] bg-panneau border border-ligne p-2 sm:p-3">
        <div className="flex items-center justify-between gap-3 px-3 pt-3 pb-2">
          <h2 className="font-bold text-lg">Tes actus</h2>
          <LayoutGroup id="filtres-semaine">
            <div className="flex rounded-full bg-panneau-2 p-1 text-xs font-bold">
              {FILTRES.map((f) => (
                <button key={f.v} type="button" onClick={() => setFiltre(f.v)} aria-pressed={filtre === f.v} className={`relative rounded-full px-2.5 sm:px-3 py-1.5 transition-colors ${filtre === f.v ? "text-fond" : "text-attenue hover:text-texte"}`}>
                  {filtre === f.v && <motion.span layoutId="filtre" className="absolute inset-0 rounded-full bg-texte" transition={{ type: "spring", stiffness: 500, damping: 40 }} />}
                  <span className="relative">{f.l}</span>
                </button>
              ))}
            </div>
          </LayoutGroup>
        </div>
        <motion.div layout className="space-y-1">
          {vue.concernees.map((a) => (
            <motion.div layout="position" key={a.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <CarteActu actu={a} profil={profil} onMontant={majMontant} ouverte={ouverte === a.id} surligne={survol === a.id} onBasculer={() => setOuverte((o) => (o === a.id ? null : a.id))} />
            </motion.div>
          ))}
          {vue.concernees.length === 0 && <p className="px-4 py-8 text-center text-attenue">Rien dans cette catégorie cette semaine.</p>}
        </motion.div>
      </section>

      {vue.autres.length > 0 && (
        <section className="mt-3">
          <button type="button" onClick={() => setVoirAutres((v) => !v)} aria-expanded={voirAutres} className="w-full rounded-3xl border border-dashed border-ligne-forte px-5 py-4 text-left text-sm font-semibold text-attenue hover:text-texte">
            {voirAutres ? "Masquer" : "Voir"} les {vue.autres.length} actus qui ne te concernent pas
          </button>
          {voirAutres && (
            <div className="mt-2 rounded-[28px] bg-panneau border border-ligne p-2 sm:p-3 space-y-1">
              {vue.autres.map((a) => (
                <CarteActu key={a.id} actu={a} profil={profil} onMontant={majMontant} ouverte={ouverte === a.id} onBasculer={() => setOuverte((o) => (o === a.id ? null : a.id))} />
              ))}
            </div>
          )}
        </section>
      )}

      <p className="mt-6 px-2 text-sm text-attenue italic leading-relaxed">{rep.edition.edito}</p>
    </div>
  );
}
