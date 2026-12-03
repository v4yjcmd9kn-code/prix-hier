import { fmtPct } from "@/lib/marche/instruments";

export default function Variation({ pct, plein = false, className = "" }: { pct: number; plein?: boolean; className?: string }) {
  const h = pct >= 0;
  return (
    <span className={`chiffres inline-flex items-center gap-0.5 rounded-lg px-2 py-0.5 text-sm font-semibold ${plein ? (h ? "bg-hausse text-white" : "bg-baisse text-white") : h ? "bg-hausse-fond text-hausse" : "bg-baisse-fond text-baisse"} ${className}`}>
      <svg viewBox="0 0 10 10" className={`size-2.5 ${h ? "" : "rotate-180"}`} aria-hidden><path d="M5 1.5 9 8H1Z" fill="currentColor" /></svg>
      {fmtPct(pct)}
    </span>
  );
}
