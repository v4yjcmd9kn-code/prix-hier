"use client";
import { motion } from "motion/react";
import { eurosSigne } from "@/lib/impact";

export type Marche = { id: string; libelle: string; emoji: string; montant: number };

/**
 * Graphique « en cascade » : chaque actu fait monter ou descendre ton total,
 * jusqu'à la barre finale. Survole ou touche une barre pour la mettre en avant.
 */
export default function Cascade({ marches, actif, onActif }: { marches: Marche[]; actif?: string | null; onActif?: (id: string | null) => void }) {
  if (!marches.length) return null;
  const pts: { id: string; de: number; a: number; m: Marche | null }[] = [];
  let cumul = 0;
  for (const m of marches) {
    pts.push({ id: m.id, de: cumul, a: cumul + m.montant, m });
    cumul += m.montant;
  }
  pts.push({ id: "__total", de: 0, a: cumul, m: null });
  const min = Math.min(0, ...pts.map((p) => Math.min(p.de, p.a)));
  const max = Math.max(0, ...pts.map((p) => Math.max(p.de, p.a)));
  const H = 180;
  const y = (v: number) => H - ((v - min) / (max - min || 1)) * H;
  const n = pts.length;
  const L = 100 / n;

  return (
    <div className="relative" onMouseLeave={() => onActif?.(null)}>
      <svg viewBox={`0 0 100 ${H}`} preserveAspectRatio="none" className="w-full h-[180px] overflow-visible" role="img" aria-label="Décomposition de ton impact de la semaine">
        <line x1="0" x2="100" y1={y(0)} y2={y(0)} stroke="rgba(255,255,255,0.15)" strokeWidth="0.4" vectorEffect="non-scaling-stroke" />
        {pts.map((p, i) => {
          const haut = Math.min(y(p.de), y(p.a));
          const hauteur = Math.max(1.5, Math.abs(y(p.de) - y(p.a)));
          const total = p.m === null;
          const couleur = total ? "var(--accent)" : p.a >= p.de ? "var(--hausse)" : "var(--baisse)";
          const estoompe = actif && actif !== p.id && !total;
          return (
            <g key={p.id} onMouseEnter={() => onActif?.(total ? null : p.id)} onClick={() => onActif?.(total ? null : p.id)} className="cursor-pointer">
              <rect x={i * L} y={0} width={L} height={H} fill="transparent" />
              <motion.rect
                x={i * L + L * 0.18}
                width={L * 0.64}
                rx={0.8}
                fill={couleur}
                initial={{ y: y(0), height: 0, opacity: 0 }}
                animate={{ y: haut, height: hauteur, opacity: estoompe ? 0.25 : 1 }}
                transition={{ delay: 0.08 * i, type: "spring", stiffness: 140, damping: 20 }}
              />
              {i < n - 1 && (
                <motion.line
                  x1={i * L + L * 0.82}
                  x2={(i + 1) * L + L * 0.18}
                  y1={y(p.a)}
                  y2={y(p.a)}
                  stroke="rgba(255,255,255,0.25)"
                  strokeWidth="0.5"
                  strokeDasharray="1 1"
                  vectorEffect="non-scaling-stroke"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.08 * i + 0.2 }}
                />
              )}
            </g>
          );
        })}
      </svg>
      <div className="mt-2 grid" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
        {pts.map((p) => (
          <div key={p.id} className={`text-center text-lg leading-none transition-opacity ${actif && actif !== p.id && p.m ? "opacity-30" : ""}`} title={p.m?.libelle ?? "Total"}>
            {p.m ? p.m.emoji : <span className="text-[10px] font-bold text-accent">TOTAL</span>}
          </div>
        ))}
      </div>
      {actif && (
        <p className="absolute -top-1 left-0 text-xs text-attenue">
          {marches.find((m) => m.id === actif)?.libelle} · <span className="chiffres font-semibold text-texte">{eurosSigne(marches.find((m) => m.id === actif)?.montant ?? 0)}</span>
        </p>
      )}
    </div>
  );
}
