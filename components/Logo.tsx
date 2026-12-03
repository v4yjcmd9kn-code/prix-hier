export function Marque({ taille = 32, inverse = false }: { taille?: number; inverse?: boolean }) {
  const fond = inverse ? "var(--accent)" : "var(--encre)";
  const trait = inverse ? "var(--encre)" : "var(--accent)";
  return (
    <svg width={taille} height={taille} viewBox="0 0 32 32" aria-hidden>
      <rect width="32" height="32" rx="9" fill={fond} />
      <path d="M6.5 21.5 12 15.5l4 3.5 6-7.5" fill="none" stroke={trait} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="24.5" cy="9.5" r="2.6" fill={trait} />
    </svg>
  );
}

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <Marque />
      <span className="leading-none">
        <span className="block font-display font-bold text-[17px] tracking-[-0.03em]">mon argent</span>
        {!compact && <span className="block font-mono text-[9.5px] font-medium uppercase tracking-[0.18em] text-attenue mt-[3px]">cette semaine</span>}
      </span>
    </span>
  );
}
