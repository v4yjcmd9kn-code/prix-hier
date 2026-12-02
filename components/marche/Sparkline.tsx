import { useId } from "react";

/** Mini-courbe en SVG pur (aucune bibliothèque, rendu instantané). */
export default function Sparkline({ points, reference, largeur = 96, hauteur = 32, className = "" }: { points: number[]; reference?: number; largeur?: number; hauteur?: number; className?: string }) {
  const id = useId();
  if (points.length < 2) return <svg width={largeur} height={hauteur} className={className} aria-hidden />;
  const min = Math.min(...points, reference ?? Infinity);
  const max = Math.max(...points, reference ?? -Infinity);
  const ech = (v: number) => hauteur - 2 - ((v - min) / (max - min || 1)) * (hauteur - 4);
  const pas = largeur / (points.length - 1);
  const d = points.map((v, i) => `${i ? "L" : "M"}${(i * pas).toFixed(1)},${ech(v).toFixed(1)}`).join("");
  const hausse = points[points.length - 1] >= (reference ?? points[0]);
  const couleur = hausse ? "var(--hausse)" : "var(--baisse)";
  return (
    <svg width={largeur} height={hauteur} viewBox={`0 0 ${largeur} ${hauteur}`} className={className} aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={couleur} stopOpacity="0.28" />
          <stop offset="1" stopColor={couleur} stopOpacity="0" />
        </linearGradient>
      </defs>
      {reference !== undefined && <line x1="0" x2={largeur} y1={ech(reference)} y2={ech(reference)} stroke="var(--discret)" strokeDasharray="2 3" strokeWidth="1" />}
      <path d={`${d}L${largeur},${hauteur}L0,${hauteur}Z`} fill={`url(#${id})`} />
      <path d={d} fill="none" stroke={couleur} strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}
