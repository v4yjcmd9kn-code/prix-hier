"use client";
import { CHAMPS_META } from "@/lib/profil";
import { fmtChamp } from "@/lib/impact";
import type { Champ } from "@/lib/types";

export default function Curseur({ champ, valeur, onChange }: { champ: Champ; valeur: number; onChange: (v: number) => void }) {
  const m = CHAMPS_META[champ];
  const rempli = ((valeur - m.min) / (m.max - m.min)) * 100;
  const id = `curseur-${champ}`;
  return (
    <div className="space-y-1">
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <label htmlFor={id} className="text-attenue">{m.label}</label>
        <span className="chiffres font-semibold whitespace-nowrap">{fmtChamp(champ, valeur)}</span>
      </div>
      <input
        id={id}
        type="range"
        min={m.min}
        max={m.max}
        step={m.pas}
        value={valeur}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ ["--rempli" as string]: `${rempli}%` }}
      />
    </div>
  );
}
