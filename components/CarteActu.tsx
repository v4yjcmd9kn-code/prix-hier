"use client";
import Link from "next/link";
import { useId, useMemo, useState } from "react";
import Curseur from "./Curseur";
import { CATEGORIES_META, CERTITUDES_META, dateFr } from "@/lib/categories";
import { calculer, champsDuCalcul, eurosSigne, totalImpacts } from "@/lib/impact";
import { valeur } from "@/lib/profil";
import type { ActuPerso, Champ, Profil } from "@/lib/types";

export function Tampon({ montant, verrouille, concerne }: { montant: number | null | undefined; verrouille?: boolean; concerne: boolean }) {
  if (verrouille) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-xl border-2 border-dashed border-encre-2/50 px-3 py-1.5 text-sm font-semibold text-encre-2">
        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></svg>
        <span className="blur-[5px] select-none" aria-hidden>+00 €/an</span>
        <span className="sr-only">Montant réservé aux abonnés</span>
      </span>
    );
  }
  if (!concerne) return <span className="rounded-xl px-3 py-1.5 text-xs font-semibold bg-papier-2 text-encre-2">Pas pour toi</span>;
  if (montant === null || montant === undefined || Math.round(montant) === 0)
    return <span className="tampon inline-block rounded-xl border-2 border-encre px-3 py-1.5 text-sm font-bold uppercase tracking-wide">À savoir</span>;
  const bon = montant > 0;
  return (
    <span
      className={`tampon inline-block rounded-xl border-2 px-3 py-1.5 text-base sm:text-lg font-bold chiffres whitespace-nowrap ${bon ? "border-gain text-gain bg-gain-fond" : "border-perte text-perte bg-perte-fond"}`}
    >
      {eurosSigne(montant)}
    </span>
  );
}

export default function CarteActu({
  actu,
  profil,
  onMontant,
  ouverteParDefaut = false,
}: {
  actu: ActuPerso;
  profil: Profil;
  onMontant: (c: Champ, v: number) => void;
  ouverteParDefaut?: boolean;
}) {
  const [ouverte, setOuverte] = useState(ouverteParDefaut);
  const idDetail = useId();
  const cat = CATEGORIES_META[actu.categorie];
  const cert = CERTITUDES_META[actu.certitude];
  const effet = dateFr(actu.dateEffet);

  // Recalcul instantané quand on bouge un curseur.
  const impacts = useMemo(() => (actu.calculs ? actu.calculs.map((i) => calculer(profil, i)) : actu.impacts ?? []), [actu, profil]);
  const total = actu.calculs ? totalImpacts(impacts) : actu.total;
  const champs = useMemo(() => {
    const s = new Set<Champ>();
    actu.calculs?.forEach((i) => champsDuCalcul(i.calcul).forEach((c) => s.add(c)));
    return [...s];
  }, [actu]);

  return (
    <article
      className={`group rounded-2xl border bg-carte transition-shadow ${actu.concerne ? "border-filet shadow-[0_1px_0_var(--filet),0_8px_24px_-12px_rgba(0,0,0,0.15)] hover:shadow-[0_1px_0_var(--filet),0_14px_34px_-14px_rgba(0,0,0,0.25)]" : "border-filet/70 opacity-90"}`}
    >
      <div className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
          <span className="rounded-full bg-papier-2 px-2.5 py-1">{cat.emoji} {cat.label}</span>
          <span className={`rounded-full px-2.5 py-1 ${cert.classe}`}>{cert.label}</span>
          {effet && <span className="text-encre-2">Effet : {effet}</span>}
        </div>
        <div className="mt-3 flex flex-col-reverse gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2 min-w-0">
            <h3 className="font-titre text-xl sm:text-2xl font-semibold leading-snug text-balance">{actu.titre}</h3>
            <p className="text-encre-2 leading-relaxed">{actu.chapo}</p>
          </div>
          <div className="shrink-0 sm:pt-1">
            <Tampon montant={total} verrouille={actu.verrouille} concerne={actu.concerne} />
          </div>
        </div>

        {actu.verrouille ? (
          <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl bg-papier-2 px-4 py-3 text-sm">
            <span>Le montant exact pour toi et le détail du calcul sont réservés aux abonnés.</span>
            <Link href="/tarifs" className="font-semibold underline decoration-2 decoration-surligneur underline-offset-4">Débloquer</Link>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setOuverte((o) => !o)}
            aria-expanded={ouverte}
            aria-controls={idDetail}
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold hover:underline underline-offset-4"
          >
            {ouverte ? "Refermer" : actu.concerne ? "Voir le calcul avec mes chiffres" : "Lire l'explication"}
            <svg viewBox="0 0 24 24" className={`size-4 transition-transform ${ouverte ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden><path d="m6 9 6 6 6-6" /></svg>
          </button>
        )}
      </div>

      {!actu.verrouille && ouverte && (
        <div id={idDetail} className="apparait border-t border-filet px-5 sm:px-6 py-5 space-y-5">
          <p className="leading-relaxed">{actu.explication}</p>

          {actu.concerne && impacts.length > 0 && (
            <div className="rounded-xl bg-papier-2/70 p-4 space-y-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-encre-2">Le calcul, avec tes chiffres</p>
              {impacts.map((i, k) => (
                <div key={k} className="space-y-1">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="font-medium">{i.libelle}</span>
                    {i.montant !== null && (
                      <span className={`chiffres font-bold whitespace-nowrap ${i.montant >= 0 ? "text-gain" : "text-perte"}`}>{eurosSigne(i.montant)}</span>
                    )}
                  </div>
                  <p className="chiffres text-sm text-encre-2">{i.formule}</p>
                </div>
              ))}
              {champs.length > 0 && (
                <div className="pt-2 border-t border-filet space-y-3">
                  <p className="text-xs text-encre-2">Ajuste tes montants : le calcul se met à jour tout seul.</p>
                  {champs.map((c) => (
                    <Curseur key={c} champ={c} valeur={valeur(profil, c)} onChange={(v) => onMontant(c, v)} />
                  ))}
                </div>
              )}
            </div>
          )}

          {actu.sources && actu.sources.length > 0 && (
            <div className="text-sm">
              <p className="font-semibold mb-1">Sources</p>
              <ul className="space-y-1">
                {actu.sources.map((s) => (
                  <li key={s.url + s.nom}>
                    <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-encre-2 underline underline-offset-4 hover:text-encre">
                      {s.nom} ↗
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </article>
  );
}
