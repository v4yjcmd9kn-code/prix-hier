"use client";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useId, useMemo } from "react";
import Curseur from "./Curseur";
import { CATEGORIES_META, CERTITUDES_META, dateFr } from "@/lib/categories";
import { calculer, champsDuCalcul, eurosSigne, totalImpacts } from "@/lib/impact";
import { valeur } from "@/lib/profil";
import type { ActuPerso, Champ, Profil } from "@/lib/types";

export function totalActu(actu: ActuPerso, profil: Profil): number | null | undefined {
  return actu.calculs ? totalImpacts(actu.calculs.map((i) => calculer(profil, i))) : actu.total;
}

export function Montant({ montant, verrouille, concerne }: { montant: number | null | undefined; verrouille?: boolean; concerne: boolean }) {
  if (verrouille)
    return (
      <span className="inline-flex items-center gap-1.5 text-attenue">
        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></svg>
        <span className="blur-[5px] select-none chiffres font-bold" aria-hidden>+00 €</span>
        <span className="sr-only">Montant réservé aux abonnés</span>
      </span>
    );
  if (!concerne) return <span className="text-xs font-semibold text-discret">Pas pour toi</span>;
  if (montant == null || Math.round(montant) === 0) return <span className="rounded-lg bg-panneau-3 px-2 py-1 text-xs font-bold text-attenue">Info</span>;
  return <span className={`chiffres font-bold text-[15px] ${montant > 0 ? "text-hausse" : "text-baisse"}`}>{eurosSigne(montant)}</span>;
}

/** Une actu, présentée comme une ligne de relevé qui se déplie. */
export default function CarteActu({
  actu,
  profil,
  onMontant,
  ouverte,
  onBasculer,
  surligne = false,
}: {
  actu: ActuPerso;
  profil: Profil;
  onMontant: (c: Champ, v: number) => void;
  ouverte: boolean;
  onBasculer: () => void;
  surligne?: boolean;
}) {
  const idDetail = useId();
  const cat = CATEGORIES_META[actu.categorie];
  const cert = CERTITUDES_META[actu.certitude];
  const effet = dateFr(actu.dateEffet);
  const impacts = useMemo(() => (actu.calculs ? actu.calculs.map((i) => calculer(profil, i)) : actu.impacts ?? []), [actu, profil]);
  const total = totalActu(actu, profil);
  const champs = useMemo(() => {
    const s = new Set<Champ>();
    actu.calculs?.forEach((i) => champsDuCalcul(i.calcul).forEach((c) => s.add(c)));
    return [...s];
  }, [actu]);

  return (
    <div className={`rounded-3xl transition-colors ${ouverte ? "bg-panneau-2" : surligne ? "bg-panneau-2/70" : "hover:bg-panneau-2/60"}`}>
      <button type="button" onClick={onBasculer} aria-expanded={ouverte} aria-controls={idDetail} className="w-full flex items-center gap-3.5 px-3 sm:px-4 py-3.5 text-left">
        <span aria-hidden className={`grid place-items-center size-11 shrink-0 rounded-full text-xl ${actu.concerne ? "bg-panneau-3" : "bg-panneau-2 grayscale opacity-60"}`}>{cat.emoji}</span>
        <span className="min-w-0 flex-1">
          <span className={`block font-semibold leading-snug ${actu.concerne ? "" : "text-attenue"}`}>{actu.titre}</span>
          <span className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-attenue">
            <span>{cat.label}</span>
            {effet && <span>· {effet}</span>}
            <span className={`rounded-md px-1.5 py-px font-semibold ${cert.classe}`}>{cert.label}</span>
          </span>
        </span>
        <span className="shrink-0 text-right pl-1">
          <Montant montant={total} verrouille={actu.verrouille} concerne={actu.concerne} />
        </span>
      </button>

      <AnimatePresence initial={false}>
        {ouverte && (
          <motion.div
            id={idDetail}
            key="detail"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="px-4 sm:px-5 pb-5 space-y-4 sm:pl-[4.75rem]">
              <p className="text-texte/90 leading-relaxed">{actu.chapo}</p>
              {actu.verrouille ? (
                <div className="rounded-2xl bg-accent-fond p-4 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-sm">Le montant exact pour toi et le détail du calcul sont réservés aux abonnés.</span>
                  <Link href="/tarifs" className="rounded-full bg-accent text-encre px-4 py-2 text-sm font-bold">Débloquer</Link>
                </div>
              ) : (
                <>
                  {actu.explication && <p className="text-attenue leading-relaxed text-[15px]">{actu.explication}</p>}
                  {actu.concerne && impacts.length > 0 && (
                    <div className="rounded-2xl bg-panneau p-4 space-y-4 border border-ligne">
                      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-attenue">Le calcul, avec tes chiffres</p>
                      {impacts.map((i, k) => (
                        <div key={k} className="space-y-1">
                          <div className="flex items-baseline justify-between gap-3">
                            <span className="font-medium">{i.libelle}</span>
                            {i.montant !== null && <span className={`chiffres font-bold whitespace-nowrap ${i.montant >= 0 ? "text-hausse" : "text-baisse"}`}>{eurosSigne(i.montant)}</span>}
                          </div>
                          <p className="chiffres text-xs font-mono text-attenue">{i.formule}</p>
                        </div>
                      ))}
                      {champs.length > 0 && (
                        <div className="pt-3 border-t border-ligne space-y-3">
                          {champs.map((c) => <Curseur key={c} champ={c} valeur={valeur(profil, c)} onChange={(v) => onMontant(c, v)} />)}
                        </div>
                      )}
                    </div>
                  )}
                  {actu.sources && actu.sources.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {actu.sources.map((s) => (
                        <a key={s.url + s.nom} href={s.url} target="_blank" rel="noopener noreferrer" className="rounded-full border border-ligne-forte px-3 py-1.5 text-xs font-semibold text-attenue hover:text-texte hover:border-texte/40">
                          {s.nom} ↗
                        </a>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
