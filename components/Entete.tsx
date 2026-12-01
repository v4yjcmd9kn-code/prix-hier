import Link from "next/link";
import BoutonTheme from "./BoutonTheme";

export function Logo({ petit = false }: { petit?: boolean }) {
  return (
    <span className={`font-titre leading-none tracking-tight ${petit ? "text-lg" : "text-xl sm:text-2xl"}`}>
      <span className="font-semibold">Mon Argent</span>{" "}
      <span className="italic font-normal">Cette Semaine</span>
    </span>
  );
}

export default function Entete() {
  return (
    <header className="sticky top-0 z-40 border-b border-filet bg-papier/85 backdrop-blur-md supports-[backdrop-filter]:bg-papier/70">
      <div className="mx-auto max-w-6xl px-4 h-16 flex items-center gap-2">
        <Link href="/" className="flex items-center gap-2 shrink-0" aria-label="Accueil Mon Argent Cette Semaine">
          <span aria-hidden className="grid place-items-center size-8 rounded-lg bg-encre text-papier font-titre font-bold text-lg">€</span>
          <span className="hidden sm:inline"><Logo /></span>
          <span className="sm:hidden font-titre text-base font-semibold leading-none">Mon Argent</span>
        </Link>
        <nav className="ml-auto flex items-center gap-0.5 sm:gap-2 text-sm font-medium">
          <Link href="/editions" className="hidden md:inline-block px-3 py-2 rounded-lg hover:bg-papier-2">Éditions</Link>
          <Link href="/tarifs" className="hidden md:inline-block px-3 py-2 rounded-lg hover:bg-papier-2">Tarifs</Link>
          <Link href="/compte" className="hidden sm:inline-block px-3 py-2 rounded-lg hover:bg-papier-2">Compte</Link>
          <BoutonTheme />
          <Link href="/ma-semaine" className="ml-0.5 px-3 sm:px-3.5 py-2 rounded-full bg-encre text-papier hover:opacity-90 transition whitespace-nowrap">
            Ma semaine
          </Link>
        </nav>
      </div>
    </header>
  );
}
