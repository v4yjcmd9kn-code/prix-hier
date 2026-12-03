import Link from "next/link";
import { Marque } from "./Logo";

const COLONNES = [
  {
    t: "Produit",
    l: [
      { href: "/marches", l: "Marchés en direct" },
      { href: "/actus", l: "Le fil éco" },
      { href: "/ma-semaine", l: "Ma semaine" },
      { href: "/editions", l: "Toutes les éditions" },
      { href: "/tarifs", l: "Tarifs" },
    ],
  },
  {
    t: "Comprendre",
    l: [
      { href: "/methode", l: "Méthode et sources" },
      { href: "/profil", l: "Mon profil" },
      { href: "/compte", l: "Mon compte" },
    ],
  },
  {
    t: "Légal",
    l: [
      { href: "/mentions-legales", l: "Mentions légales" },
      { href: "/confidentialite", l: "Confidentialité" },
      { href: "/cgv", l: "Conditions de vente" },
    ],
  },
];

export default function PiedDePage() {
  return (
    <footer className="mt-28 bg-encre text-white relative overflow-hidden pb-16 md:pb-0">
      <div className="mx-auto max-w-[88rem] px-4 sm:px-6 pt-14 grid gap-10 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="space-y-4 max-w-sm">
          <Marque taille={40} inverse />
          <p className="text-sm text-white/60 leading-relaxed">
            L&apos;actualité économique qui touche ton portefeuille, chiffrée pour ta situation. Rédigée avec l&apos;aide d&apos;une IA à partir de sources officielles, relue par un humain.
          </p>
        </div>
        {COLONNES.map((c) => (
          <div key={c.t} className="text-sm">
            <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-white/45">{c.t}</p>
            <ul className="mt-4 space-y-2.5">
              {c.l.map((x) => (
                <li key={x.href}><Link href={x.href} className="lien text-white/85 hover:text-white">{x.l}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <p className="mx-auto max-w-[88rem] px-4 sm:px-6 mt-14 text-xs text-white/50 leading-relaxed max-w-4xl">
        <strong className="text-white/80">Information, pas conseil.</strong> Les contenus sont fournis à titre d&apos;information générale et pédagogique. Ils ne constituent ni un conseil en investissement, ni une recommandation d&apos;achat ou de vente d&apos;un produit financier, ni un conseil fiscal ou juridique personnalisé. Les montants sont des estimations calculées à partir des informations que tu saisis. Cours indicatifs, possiblement différés.
      </p>

      {/* Le nom, en très grand, coupé par le bas de la page */}
      <div aria-hidden className="mt-10 select-none px-2 sm:px-4 leading-[0.78] font-display font-bold tracking-[-0.07em] text-[21vw] text-white whitespace-nowrap translate-y-[14%]">
        mon argent<span className="text-accent">.</span>
      </div>
    </footer>
  );
}
