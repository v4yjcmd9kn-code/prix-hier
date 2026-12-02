import type { Instrument } from "@/lib/marche/instruments";

export default function IconeInstrument({ inst, taille = 40 }: { inst: Instrument; taille?: number }) {
  return (
    <span
      aria-hidden
      className="grid place-items-center shrink-0 rounded-full font-bold text-white"
      style={{ width: taille, height: taille, fontSize: taille * (inst.initiales.length > 2 ? 0.28 : 0.36), background: `linear-gradient(145deg, ${inst.couleur}, color-mix(in oklab, ${inst.couleur} 55%, black))`, boxShadow: "inset 0 1px 0 rgb(255 255 255 / 0.2)" }}
    >
      {inst.initiales}
    </span>
  );
}
