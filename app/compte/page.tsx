import type { Metadata } from "next";
import Link from "next/link";
import BoutonEffacer from "@/components/BoutonEffacer";
import { etatCompte } from "@/lib/abonnement";

export const metadata: Metadata = { title: "Mon compte", robots: { index: false } };

const STATUTS: Record<string, string> = {
  active: "Abonné·e ✓",
  trialing: "Période d'essai",
  past_due: "Paiement en retard",
  canceled: "Abonnement terminé",
  demo: "Abonnement simulé (mode démo)",
  aucun: "Gratuit",
};

export default async function PageCompte() {
  const c = await etatCompte();
  return (
    <div className="mx-auto max-w-xl px-4 py-12 sm:py-16 space-y-8">
      <h1 className="font-display text-4xl font-semibold tracking-[-0.045em] leading-[0.95]">Mon compte</h1>

      <section className="rounded-[28px] border border-ligne bg-panneau p-6 space-y-3">
        <p className="text-sm text-attenue">Connexion</p>
        {c.connecte ? (
          <>
            <p className="font-semibold break-all">{c.email}</p>
            <form action="/auth/deconnexion" method="post">
              <button className="text-sm underline underline-offset-4">Se déconnecter</button>
            </form>
          </>
        ) : (
          <>
            <p>Tu n&apos;es pas connecté·e. Ton profil est enregistré dans ce navigateur uniquement.</p>
            <Link href="/connexion?suite=/compte" className="inline-block rounded-full bg-accent text-encre px-5 py-2.5 font-semibold">Se connecter</Link>
          </>
        )}
      </section>

      <section className="rounded-[28px] border border-ligne bg-panneau p-6 space-y-3">
        <p className="text-sm text-attenue">Abonnement</p>
        <p className="font-semibold text-lg">{STATUTS[c.statut] ?? c.statut}</p>
        {c.premium && !c.modeDemo ? (
          <form action="/api/stripe/portail" method="post">
            <button className="rounded-full border-2 border-texte px-5 py-2.5 font-semibold">Gérer ou résilier</button>
          </form>
        ) : !c.premium ? (
          <Link href="/tarifs" className="inline-block rounded-full bg-accent text-encre px-5 py-2.5 font-semibold">S&apos;abonner</Link>
        ) : null}
      </section>

      <section className="rounded-[28px] border border-ligne bg-panneau p-6 space-y-3">
        <p className="text-sm text-attenue">Mon profil</p>
        <div className="flex flex-wrap gap-3">
          <Link href="/profil" className="rounded-full border-2 border-texte px-5 py-2.5 font-semibold">Modifier mon profil</Link>
          <BoutonEffacer />
        </div>
      </section>
    </div>
  );
}
