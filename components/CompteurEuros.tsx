"use client";
import { useEffect, useRef, useState } from "react";
import { eurosSigne } from "@/lib/impact";

/** Nombre en euros qui « roule » jusqu'à sa nouvelle valeur. */
export default function CompteurEuros({ valeur, suffixe = "/an", className = "" }: { valeur: number; suffixe?: string; className?: string }) {
  const [affiche, setAffiche] = useState(valeur);
  const depuis = useRef(valeur);

  useEffect(() => {
    const debut = performance.now();
    const de = depuis.current;
    const duree = 650;
    let id = 0;
    const pas = (t: number) => {
      const k = Math.min(1, (t - debut) / duree);
      const e = 1 - Math.pow(1 - k, 3);
      const v = de + (valeur - de) * e;
      setAffiche(v);
      depuis.current = v;
      if (k < 1) id = requestAnimationFrame(pas);
    };
    id = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(id);
  }, [valeur]);

  return (
    <span className={`chiffres ${className}`} aria-live="polite">
      {eurosSigne(affiche, suffixe)}
    </span>
  );
}
