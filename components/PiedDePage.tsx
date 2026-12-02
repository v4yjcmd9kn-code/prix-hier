import Link from "next/link";
import { Logo } from "./Logo";

export default function PiedDePage() {
  return (
    <footer className="mt-24 border-t border-ligne bg-panneau/60">
      <div className="mx-auto max-w-7xl px-4 py-12 grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="space-y-3 max-w-sm">
          <Logo />
          <p className="text-sm text-attenue">
            L&apos;actualité économique qui touche ton portefeuille, chiffrée pour ta situation. Rédigée avec l&apos;aide d&apos;une IA à partir de sources officielles, relue par un humain.
          </p>
        </div>
        <div className="text-sm space-y-2">
          <p className="font-semibold">Produit</p>
          <ul className="space-y-1.5 text-attenue">
            <li><Link href="/marches" className="hover:text-texte">Marchés en direct</Link></li>
            <li><Link href="/editions" className="hover:text-texte">Toutes les éditions</Link></li>
            <li><Link href="/ma-semaine" className="hover:text-texte">Ma semaine</Link></li>
            <li><Link href="/profil" className="hover:text-texte">Mon profil</Link></li>
            <li><Link href="/tarifs" className="hover:text-texte">Tarifs</Link></li>
            <li><Link href="/methode" className="hover:text-texte">Méthode et sources</Link></li>
          </ul>
        </div>
        <div className="text-sm space-y-2">
          <p className="font-semibold">Légal</p>
          <ul className="space-y-1.5 text-attenue">
            <li><Link href="/mentions-legales" className="hover:text-texte">Mentions légales</Link></li>
            <li><Link href="/confidentialite" className="hover:text-texte">Confidentialité</Link></li>
            <li><Link href="/cgv" className="hover:text-texte">Conditions de vente</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-ligne">
        <p className="mx-auto max-w-7xl px-4 py-5 text-xs text-attenue leading-relaxed">
          <strong className="text-texte">Information, pas conseil.</strong> Les contenus sont fournis à titre d&apos;information générale et pédagogique. Ils ne constituent ni un conseil en investissement, ni une recommandation d&apos;achat ou de vente d&apos;un produit financier, ni un conseil fiscal ou juridique personnalisé. Les montants sont des estimations calculées à partir des informations que tu saisis.
        </p>
      </div>
    </footer>
  );
}
