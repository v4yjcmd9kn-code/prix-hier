"use client";
import { useEffect, useRef, useState } from "react";

/** Un prix qui « flashe » en vert ou en rouge quand il change. */
export default function Prix({ valeur, texte, className = "" }: { valeur: number; texte: string; className?: string }) {
  const avant = useRef(valeur);
  const [flash, setFlash] = useState<{ sens: "hausse" | "baisse"; n: number } | null>(null);
  useEffect(() => {
    if (valeur !== avant.current) {
      setFlash((f) => ({ sens: valeur > avant.current ? "hausse" : "baisse", n: (f?.n ?? 0) + 1 }));
      avant.current = valeur;
    }
  }, [valeur]);
  return (
    <span key={flash?.n} className={`chiffres rounded-md px-1 -mx-1 ${flash ? `flash-${flash.sens}` : ""} ${className}`}>
      {texte}
    </span>
  );
}
