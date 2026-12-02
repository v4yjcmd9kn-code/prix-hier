export function Marque({ taille = 32 }: { taille?: number }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 32 32" aria-hidden>
      <rect width="32" height="32" rx="10" fill="var(--accent)" />
      <path d="M7 21.5 12.5 15l4 3.5L25 9.5" fill="none" stroke="#07080a" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="25" cy="9.5" r="2.4" fill="#07080a" />
    </svg>
  );
}

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <Marque />
      <span className="leading-none">
        <span className="block font-display font-semibold text-[15px] tracking-tight">mon argent</span>
        {!compact && <span className="block text-[10px] font-bold uppercase tracking-[0.2em] text-attenue mt-1">cette semaine</span>}
      </span>
    </span>
  );
}
