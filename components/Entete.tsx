"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGroup, motion } from "motion/react";
import { Logo } from "./Logo";
import BandeauCours from "./marche/BandeauCours";

const LIENS = [
  { href: "/", l: "Accueil", icone: "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" },
  { href: "/marches", l: "Marchés", icone: "M3 17l5-6 4 4 8-9M15 6h5v5" },
  { href: "/ma-semaine", l: "Ma semaine", icone: "M4 19V9m6 10V5m6 14v-7m4 7H2" },
  { href: "/editions", l: "Éditions", icone: "M5 4h11l3 3v13H5zM8 9h8M8 13h8M8 17h5" },
  { href: "/compte", l: "Compte", icone: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-8 9a8 8 0 0 1 16 0" },
];

const actif = (chemin: string, href: string) => (href === "/" ? chemin === "/" : chemin.startsWith(href));

function Icone({ d, className = "size-5" }: { d: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={d} />
    </svg>
  );
}

export default function Entete() {
  const chemin = usePathname() || "/";
  return (
    <>
      <header className="sticky top-0 z-40 verre border-b border-ligne">
        <div className="mx-auto max-w-7xl px-4 h-16 flex items-center gap-4">
          <Link href="/" aria-label="Accueil Mon Argent Cette Semaine" className="shrink-0">
            <Logo />
          </Link>
          <LayoutGroup id="nav">
            <nav className="hidden md:flex items-center gap-1 mx-auto rounded-full bg-panneau/80 border border-ligne p-1 text-sm font-semibold">
              {LIENS.filter((l) => l.href !== "/compte").map((l) => {
                const a = actif(chemin, l.href);
                return (
                  <Link key={l.href} href={l.href} className={`relative rounded-full px-4 py-1.5 transition-colors ${a ? "text-fond" : "text-attenue hover:text-texte"}`}>
                    {a && <motion.span layoutId="nav-actif" className="absolute inset-0 rounded-full bg-texte" transition={{ type: "spring", stiffness: 500, damping: 40 }} />}
                    <span className="relative">{l.l}</span>
                  </Link>
                );
              })}
            </nav>
          </LayoutGroup>
          <div className="ml-auto md:ml-0 flex items-center gap-2">
            <Link href="/compte" aria-label="Mon compte" className="hidden md:grid size-10 place-items-center rounded-full bg-panneau border border-ligne hover:bg-panneau-2">
              <Icone d={LIENS[4].icone} />
            </Link>
            <Link href="/tarifs" className="rounded-full bg-accent text-fond px-4 py-2 text-sm font-bold hover:brightness-110 transition">
              S&apos;abonner
            </Link>
          </div>
        </div>
        <BandeauCours />
      </header>

      {/* Barre d'onglets mobile, façon application */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-panneau/95 backdrop-blur-xl border-t border-ligne pb-[env(safe-area-inset-bottom)]" aria-label="Navigation principale">
        <div className="grid grid-cols-5">
          {LIENS.map((l) => {
            const a = actif(chemin, l.href);
            return (
              <Link key={l.href} href={l.href} className={`flex flex-col items-center gap-1 py-2.5 text-[10.5px] font-semibold transition-colors ${a ? "text-accent" : "text-discret"}`} aria-current={a ? "page" : undefined}>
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
