"use client";
import IconeInstrument from "./IconeInstrument";
import Prix from "./Prix";
import Sparkline from "./Sparkline";
import Variation from "./Variation";
import { fmtPrix, variationPct, type Instrument } from "@/lib/marche/instruments";
import { useCotation } from "@/lib/marche/store";

const TYPE_LIBELLE: Record<Instrument["type"], string> = { indice: "Indice", devise: "Devise", matiere: "Matière première", crypto: "Crypto" };

export default function LigneMarche({ inst, actif = false, onClick }: { inst: Instrument; actif?: boolean; onClick?: () => void }) {
  const c = useCotation(inst.id);
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={actif}
      className={`w-full flex items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors ${actif ? "bg-panneau-2 shadow-[inset_3px_0_0_var(--encre)]" : "hover:bg-panneau-2/60"}`}
    >
      <IconeInstrument inst={inst} />
      <span className="min-w-0 flex-1">
        <span className="block font-semibold truncate">{inst.nom}</span>
        <span className="block truncate whitespace-nowrap text-xs text-attenue">
          {inst.court !== inst.nom ? inst.court : TYPE_LIBELLE[inst.type]}
          {c && !c.ouvert && <span className="text-discret"> · fermé</span>}
        </span>
      </span>
      <Sparkline points={c?.spark ?? []} reference={c?.reference} largeur={56} hauteur={28} className="hidden min-[400px]:block lg:hidden 2xl:block shrink-0" />
      <span className="text-right shrink-0 w-[6.5rem]">
        {c ? (
          <>
            <Prix valeur={c.prix} texte={fmtPrix(inst, c.prix)} className="block font-semibold text-[15px]" />
            <Variation pct={variationPct(c)} className="mt-0.5 !px-1.5 !text-xs" />
          </>
        ) : (
          <span className="block h-9 rounded-lg bg-panneau-2 animate-pulse" />
        )}
      </span>
    </button>
  );
}
