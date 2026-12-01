"use client";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import CarteActu from "./CarteActu";
import CompteurEuros from "./CompteurEuros";
import Curseur from "./Curseur";
import { calculer, eurosSigne, totalImpacts } from "@/lib/impact";
import { CHAMPS_META, profilComplet, valeur } from "@/lib/profil";
import { ecrireProfil, lireProfil } from "@/lib/stockage";
import type { ActuPerso, Champ, Profil, ReponseMaSemaine } from "@/lib/types";

function totalLocal(a: ActuPerso, p: Profil): number | null {
  if (!a.calculs) return a.total ?? null;
  return totalImpacts(a.calculs.map((i) => calculer(p, i)));
}

export default function MaSemaine() {
  const [profil, setProfil] = useState<Profil | null>(null);
  const [pret, setPret] = useState(false);
  const [rep, setRep] = useState<ReponseMaSemaine | null>(null);
  const [slug, setSlug] = useState<string | undefined>();
  const [voirAutres, setVoirAutres] = useState(false);
  const [bienvenue, setBienvenue] = useState(false);
  const [copie, setCopie] = useState(false);
  const [reglages, setReglages] = useState(false);

  useEffect(() => {
    let p = lireProfil();
    setBienvenue(new URLSearchParams(window.location.search).has("bienvenue"));
    if (p) {
      setProfil(p);
      setPret(true);
      return;
    }
    // Pas de profil dans ce navigateur : peut-être sur le compte (connexion depuis un autre appareil).
    fetch("/api/profil")
      .then((r) => r.json())
      .then((d: { profil: Profil | null }) => {
        if (d.profil) {
          p = d.profil;
          setProfil(p);
        }
      })
      .catch(() => {})
      .finally(() => setPret(true));
  }, []);

  const charger = useCallback(
    (p: Profil, s?: string) =>
      fetch("/api/ma-semaine", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ profil: p, slug: s }) })
        .then((r) => r.json())
        .then((d: ReponseMaSemaine) => setRep(d))
        .catch(() => {}),
    [],
  );

  // Recharge quand l'édition change ; pour les montants, petit délai (les cartes se recalculent déjà en direct).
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

  const { concernees, autres, total, gains, pertes } = useMemo(() => {
    if (!rep || !profil) return { concernees: [], autres: [], total: 0, gains: 0, pertes: 0 };
    const concernees = rep.actus.filter((a) => a.concerne);
    const autres = rep.actus.filter((a) => !a.concerne);
    let gains = 0;
    let pertes = 0;
    for (const a of concernees) {
      if (a.verrouille || !a.calculs) continue;
      for (const i of a.calculs) {
        const m = calculer(profil, i).montant ?? 0;
        if (m > 0) gains += m;
        else pertes += m;
      }
    }
    const total = rep.premium ? concernees.reduce((s, a) => s + (totalLocal(a, profil) ?? 0), 0) : rep.total;
    return { concernees, autres, total, gains, pertes };
  }, [rep, profil]);

  async function basculerDemo(actif: boolean) {
    await fetch("/api/demo", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ actif }) });
    if (profil) charger(profil, slug);
  }

  async function partager() {
    const texte = `Cette semaine, l'actu éco ${total >= 0 ? "me rapporte" : "me coûte"} ${eurosSigne(Math.abs(total))} sur un an. Et toi ?`;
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
        <p className="text-5xl" aria-hidden>🧭</p>
        <h1 className="font-titre text-4xl font-semibold">D&apos;abord, ton profil</h1>
        <p className="text-encre-2 text-lg">8 questions, 30 secondes, aucun montant obligatoire. Ensuite on te montre ce que l&apos;actu de la semaine change pour toi.</p>
        <Link href="/profil" className="inline-block rounded-full bg-encre text-papier px-7 py-3.5 font-semibold text-lg">Construire mon profil →</Link>
      </div>
    );
  }

  if (!rep || !profil) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 space-y-4" aria-busy="true">
        <div className="h-48 rounded-3xl bg-papier-2 animate-pulse" />
        {[0, 1, 2].map((i) => <div key={i} className="h-36 rounded-2xl bg-papier-2 animate-pulse" />)}
      </div>
    );
  }

  const champsUtiles = (Object.keys(CHAMPS_META) as Champ[]).filter((c) => CHAMPS_META[c].pertinent(profil));
  const echelle = Math.max(1, gains, -pertes);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:py-12">
      {bienvenue && (
        <div className="apparait mb-6 rounded-2xl bg-gain-fond text-gain px-5 py-4 font-semibold">🎉 Bienvenue parmi les abonnés ! Toute ton édition est débloquée.</div>
      )}

      {rep.modeDemo && (
        <div className="mb-6 rounded-2xl border-2 border-dashed border-encre-2/40 px-5 py-4 text-sm flex flex-wrap items-center gap-3">
          <span>
            <strong>Mode démonstration.</strong> Le paiement n&apos;est pas encore branché : tu peux simuler un abonnement pour voir le site complet.
          </span>
          <button type="button" onClick={() => basculerDemo(!rep.premium)} className="rounded-full bg-encre text-papier px-4 py-2 font-semibold">
            {rep.premium ? "Revenir en gratuit" : "Simuler l'abonnement"}
          </button>
        </div>
      )}

      {/* ---- Le bilan ---- */}
      <section className="relative overflow-hidden rounded-3xl bg-nuit text-white p-6 sm:p-10">
        <div aria-hidden className="absolute -right-20 -bottom-24 size-72 rounded-full bg-surligneur/15 blur-3xl" />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/60">Ton édition</p>
          {rep.editionsDisponibles.length > 1 ? (
            <select
              value={rep.edition.slug}
              onChange={(e) => setSlug(e.target.value)}
              className="rounded-full bg-white/10 px-3 py-1.5 text-sm text-white border border-white/20"
              aria-label="Choisir une édition"
            >
              {rep.editionsDisponibles.map((e) => <option key={e.slug} value={e.slug} className="text-black">{e.titre}</option>)}
            </select>
          ) : (
            <span className="text-sm text-white/70">{rep.edition.titre}</span>
          )}
        </div>
        <h1 className="mt-5 font-titre text-2xl sm:text-3xl text-white/90">Cette semaine, l&apos;actu {total >= 0 ? "te rapporte" : "te coûte"}</h1>
        <p className="font-titre text-6xl sm:text-8xl font-semibold tracking-tight mt-2">
          <CompteurEuros valeur={total} />
        </p>
        <p className="mt-3 text-white/70">
          sur un an, d&apos;après <span className="font-semibold text-white chiffres">{rep.nbConcernees}</span> actu{rep.nbConcernees > 1 ? "s" : ""} qui te concerne{rep.nbConcernees > 1 ? "nt" : ""} sur {rep.actus.length}.
        </p>

        {rep.premium && (gains > 0 || pertes < 0) && (
          <div className="mt-6 space-y-2 max-w-md text-sm">
            <div className="flex items-center gap-3">
              <span className="w-16 text-white/60">Gains</span>
              <div className="flex-1 h-2.5 rounded-full bg-white/10 overflow-hidden"><div className="h-full rounded-full bg-[#4ad39a] transition-[width] duration-700" style={{ width: `${(gains / echelle) * 100}%` }} /></div>
              <span className="chiffres w-24 text-right">{eurosSigne(gains)}</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="w-16 text-white/60">Pertes</span>
              <div className="flex-1 h-2.5 rounded-full bg-white/10 overflow-hidden"><div className="h-full rounded-full bg-[#ff8a70] transition-[width] duration-700" style={{ width: `${(-pertes / echelle) * 100}%` }} /></div>
              <span className="chiffres w-24 text-right">{eurosSigne(pertes)}</span>
            </div>
          </div>
        )}

        <div className="mt-7 flex flex-wrap gap-2.5">
          <button type="button" onClick={partager} className="rounded-full bg-surligneur text-[#17140f] px-5 py-2.5 font-semibold">
            {copie ? "Copié !" : "Partager mon chiffre"}
          </button>
          <button type="button" onClick={() => setReglages((r) => !r)} aria-expanded={reglages} className="rounded-full border border-white/25 px-5 py-2.5 font-semibold hover:bg-white/10">
            Mes montants
          </button>
          <Link href="/profil" className="rounded-full border border-white/25 px-5 py-2.5 font-semibold hover:bg-white/10">Modifier mon profil</Link>
        </div>
        {rep.edition.exemple && <p className="mt-5 text-xs text-white/50">Édition d&apos;exemple : chiffres illustratifs, à ne pas utiliser pour une décision.</p>}
      </section>

      {reglages && (
        <section className="apparait mt-4 rounded-3xl border border-filet bg-carte p-6 grid gap-4 sm:grid-cols-2">
          {champsUtiles.map((c) => <Curseur key={c} champ={c} valeur={valeur(profil, c)} onChange={(v) => majMontant(c, v)} />)}
        </section>
      )}

      {!rep.premium && rep.nbConcernees > 1 && (
        <section className="mt-6 rounded-3xl border-2 border-encre bg-surligneur/25 p-6 sm:flex sm:items-center sm:justify-between gap-6">
          <div>
            <p className="font-titre text-2xl font-semibold">Débloque le détail de tes {rep.nbConcernees} actus</p>
            <p className="text-encre-2 mt-1">Chaque montant, chaque calcul ajustable, la lettre personnalisée du lundi et tes archives. 4,90 €/mois, sans engagement.</p>
          </div>
          <Link href="/tarifs" className="mt-4 sm:mt-0 inline-block shrink-0 rounded-full bg-encre text-papier px-6 py-3 font-semibold">Voir l&apos;abonnement</Link>
        </section>
      )}

      {/* ---- Les actus ---- */}
      <section className="mt-10 space-y-2">
        <p className="font-titre italic text-encre-2 text-lg">{rep.edition.edito}</p>
      </section>
      <section className="mt-6 space-y-4" aria-label="Actus qui te concernent">
        {concernees.map((a, i) => (
          <div key={a.id} className="apparait" style={{ animationDelay: `${Math.min(i, 6) * 60}ms` }}>
            <CarteActu actu={a} profil={profil} onMontant={majMontant} ouverteParDefaut={i === 0} />
          </div>
        ))}
      </section>

      {autres.length > 0 && (
        <section className="mt-10">
          <button type="button" onClick={() => setVoirAutres((v) => !v)} aria-expanded={voirAutres} className="w-full rounded-2xl border border-dashed border-filet px-5 py-4 text-left font-semibold hover:bg-papier-2">
            {voirAutres ? "Masquer" : "Voir"} les {autres.length} autres actus de la semaine (elles ne te concernent pas)
          </button>
          {voirAutres && (
            <div className="mt-4 space-y-4">
              {autres.map((a) => <CarteActu key={a.id} actu={a} profil={profil} onMontant={majMontant} />)}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
