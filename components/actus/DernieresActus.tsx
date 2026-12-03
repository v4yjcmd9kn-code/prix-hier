"use client";
import Link from "next/link";
import MiniCours from "./MiniCours";
import { heureParis, ilYa, useMaintenant } from "./Horodatage";
import type { ActuFil } from "@/lib/actus/flux";
import { THEMES_META } from "@/lib/actus/themes";

const ETIRE = "after:absolute after:inset-0 after:content-['']";

/** Les dernières actus, en liste éditoriale compacte (accueil). */
export default function DernieresActus({ actus }: { actus: ActuFil[] }) {
  const maintenant = useMaintenant();
  return (
    <ol className="border-t border-encre">
      {actus.map((a, i) => {
        const interne = a.type === "analyse";
        const contenu = (
          <>
            <span className="font-mono text-xs text-discret chiffres pt-1">{String(i + 1).padStart(2, "0")}</span>
            <span className="min-w-0">
              <span className="flex flex-wrap items-center gap-x-2 font-mono text-[11px] uppercase tracking-[0.06em] text-attenue">
                {interne ? <span className="rounded bg-accent px-1.5 py-0.5 text-encre font-semibold">Analyse</span> : <span className="text-texte">{a.source}</span>}
                <span className="opacity-40">/</span>
                <span suppressHydrationWarning>{maintenant ? ilYa(a.date, maintenant) : heureParis(a.date)}</span>
                {a.themes[0] && (
                  <span className="inline-flex items-center gap-1 normal-case tracking-normal font-sans font-semibold">
                    <span className="size-1.5 rounded-full" style={{ background: THEMES_META[a.themes[0]].couleur }} />
                    {THEMES_META[a.themes[0]].label}
                  </span>
                )}
              </span>
              <span className="mt-1.5 block font-display text-lg sm:text-[1.35rem] leading-snug font-semibold tracking-[-0.02em] text-balance">
                {interne ? (
                  <Link href={a.lien} className={ETIRE}><span className="lien">{a.titre}</span></Link>
                ) : (
                  <a href={a.lien} target="_blank" rel="noopener noreferrer" className={ETIRE}><span className="lien">{a.titre}</span></a>
                )}
              </span>
            </span>
            <span className="hidden md:block self-center relative z-10">{a.instrument && <MiniCours id={a.instrument} />}</span>
          </>
        );
        return (
          <li key={a.id} className="group relative grid grid-cols-[2rem_1fr] md:grid-cols-[2.5rem_1fr_auto] gap-x-4 py-5 border-b border-ligne">
            {contenu}
          </li>
        );
      })}
    </ol>
  );
}
