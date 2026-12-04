"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LayoutGroup, motion } from "motion/react";
import { Logo } from "./Logo";
import BandeauCours from "./marche/BandeauCours";
import { marcheOuvert } from "@/lib/marche/instruments";

const LIENS = [
  { href: "/", l: "Accueil", icone: "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" },
  { href: "/marches", l: "Marchés", icone: "M3 17l5-6 4 4 8-9M15 6h5v5" },
  { href: "/actus", l: "Actus", icone: "M4 5h12v14H6a2 2 0 0 1-2-2zM16 9h4v8a2 2 0 0 1-2 2M7 9h6M7 13h6M7 16h3" },
  { href: "/ma-semaine", l: "Ma semaine", icone: "M4 19V9m6 10V5m6 14v-7m4 7H2" },
  { href: "/editions", l: "Éditions", icone: "M5 4h11l3 3v13H5zM8 9h8M8 13h8M8 17h5" },
  { href: "/compte", l: "Compte", icone: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-8 9a8 8 0 0 1 16 0" },
];
const ONGLETS_MOBILE = ["/", "/marches", "/actus", "/ma-semaine", "/compte"];

const actif = (chemin: string, href: string) => (href === "/" ? chemin === "/" : chemin.startsWith(href));

function Icone({ d, className = "size-5" }: { d: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={d} />
    </svg>
  );
}

/** Heure de Paris et état de la Bourse, mis à jour chaque minute. */
function HeureBourse() {
  const [maintenant, setMaintenant] = useState<Date | null>(null);
  useEffect(() => {
    setMaintenant(new Date());
    const t = setInterval(() => setMaintenant(new Date()), 30_000);
    return () => clearInterval(t);
  }, []);
  if (!maintenant) return <span className="w-[9.5rem]" />;
  const ouvert = marcheOuvert("indice", maintenant);
  const heure = maintenant.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Paris" });
  return (
    <span className="hidden xl:flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em] text-attenue whitespace-nowrap">
      <span className={`size-1.5 rounded-full ${ouvert ? "bg-hausse pulsation" : "bg-discret"}`} />
      Paris {heure} · {ouvert ? "Bourse ouverte" : "Bourse fermée"}
    </span>
  );
}

export default function Entete() {
  const chemin = usePathname() || "/";
  return (
    <>
      <header className="sticky top-0 z-40 verre border-b border-ligne">
        <div className="mx-auto max-w-[88rem] px-4 sm:px-6 h-16 flex items-center gap-4">
          <Link href="/" aria-label="Accueil Mon Argent Cette Semaine" className="shrink-0">
            <Logo />
          </Link>
          <LayoutGroup id="nav">
            <nav className="hidden md:flex items-center gap-0.5 mx-auto text-[14px] font-medium" aria-label="Navigation principale">
              {LIENS.filter((l) => l.href !== "/compte").map((l) => {
                const a = actif(chemin, l.href);
                return (
                  <Link key={l.href} href={l.href} aria-current={a ? "page" : undefined} className={`relative rounded-full px-3.5 py-1.5 transition-colors ${a ? "text-texte" : "text-attenue hover:text-texte"}`}>
                    {a && <motion.span layoutId="nav-actif" className="absolute inset-0 rounded-full bg-panneau shadow-[0_0_0_1px_var(--ligne-forte),0_4px_12px_-6px_rgb(12_13_16/0.2)]" transition={{ type: "spring", stiffness: 500, damping: 40 }} />}
                    <span className="relative">{l.l}</span>
                  </Link>
                );
              })}
            </nav>
          </LayoutGroup>
          <div className="ml-auto md:ml-0 flex items-center gap-2.5">
            <HeureBourse />
            <Link href="/compte" aria-label="Mon compte" className="hidden md:grid size-10 place-items-center rounded-full border border-ligne-forte hover:bg-panneau transition-colors">
              <Icone d={LIENS[5].icone} />
            </Link>
            <Link href="/tarifs" className="group flex items-center gap-2 rounded-full bg-encre text-white pl-4 pr-1.5 py-1.5 text-sm font-semibold">
              S&apos;abonner
              <span className="grid place-items-center size-7 rounded-full bg-accent text-encre transition-transform group-hover:rotate-[-45deg]" aria-hidden>
                <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M3 8h10M9 4l4 4-4 4" /></svg>
              </span>
            </Link>
          </div>
        </div>
        {/* Le bandeau des cours ne s'affiche que sur la page Marchés, pour garder les autres pages calmes. */}
        {chemin.startsWith("/marches") && <BandeauCours />}
      </header>

      {/* Barre d'onglets mobile, façon application */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-fond/95 backdrop-blur-xl border-t border-ligne pb-[env(safe-area-inset-bottom)]" aria-label="Navigation mobile">
        <div className="grid grid-cols-5">
          {LIENS.filter((l) => ONGLETS_MOBILE.includes(l.href)).map((l) => {
            const a = actif(chemin, l.href);
            return (
              <Link key={l.href} href={l.href} className={`relative flex flex-col items-center gap-1 py-2.5 text-[10.5px] font-semibold transition-colors ${a ? "text-texte" : "text-discret"}`} aria-current={a ? "page" : undefined}>
                {a && <span className="absolute top-0 h-[3px] w-8 rounded-b-full bg-encre" />}
                <Icone d={l.icone} className="size-[22px]" />
                {l.l}
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
