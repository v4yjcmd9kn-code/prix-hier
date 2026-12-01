import Link from "next/link";
import { Logo } from "./Entete";

export default function PiedDePage() {
  return (
    <footer className="mt-24 border-t border-filet bg-papier-2/60">
      <div className="mx-auto max-w-6xl px-4 py-12 grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="space-y-3 max-w-sm">
          <Logo />
          <p className="text-sm text-encre-2">
            L&apos;actualité économique qui touche ton portefeuille, chiffrée pour ta situation. Rédigée avec l&apos;aide d&apos;une IA à partir de sources officielles, relue par un humain.
          </p>
        </div>
        <div className="text-sm space-y-2">
          <p className="font-semibold">Le journal</p>
          <ul className="space-y-1.5 text-encre-2">
            <li><Link href="/editions" className="hover:text-encre">Toutes les éditions</Link></li>
            <li><Link href="/ma-semaine" className="hover:text-encre">Ma semaine</Link></li>
            <li><Link href="/profil" className="hover:text-encre">Mon profil</Link></li>
            <li><Link href="/tarifs" className="hover:text-encre">Tarifs</Link></li>
            <li><Link href="/methode" className="hover:text-encre">Méthode et sources</Link></li>
          </ul>
        </div>
        <div className="text-sm space-y-2">
          <p className="font-semibold">Légal</p>
          <ul className="space-y-1.5 text-encre-2">
            <li><Link href="/mentions-legales" className="hover:text-encre">Mentions légales</Link></li>
            <li><Link href="/confidentialite" className="hover:text-encre">Confidentialité</Link></li>
            <li><Link href="/cgv" className="hover:text-encre">Conditions de vente</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-filet">
        <p className="mx-auto max-w-6xl px-4 py-5 text-xs text-encre-2 leading-relaxed">
          <strong className="text-encre">Information, pas conseil.</strong> Les contenus sont fournis à titre d&apos;information générale et pédagogique. Ils ne constituent ni un conseil en investissement, ni une recommandation d&apos;achat ou de vente d&apos;un produit financier, ni un conseil fiscal ou juridique personnalisé. Les montants sont des estimations calculées à partir des informations que tu saisis.
        </p>
      </div>
    </footer>
  );
}
