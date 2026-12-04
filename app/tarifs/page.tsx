import type { Metadata } from "next";
import BoutonAbonnement from "@/components/BoutonAbonnement";
import { PRIX, modeDemo } from "@/lib/config";

export const metadata: Metadata = {
  title: "Tarifs",
  description: "Gratuit pour l'édition générale. 4,90 € par mois pour ton édition personnalisée avec l'impact en euros.",
  alternates: { canonical: "/tarifs" },
};

const AVANTAGES = [
  "Toutes les actus qui te concernent, avec leur montant en euros",
  "Le calcul détaillé de chaque montant, ajustable avec tes chiffres",
  "La lettre du lundi, personnalisée pour ta situation",
  "Les archives, recalculées pour ton profil",
  "Ton profil synchronisé sur tous tes appareils",
];

export default function PageTarifs() {
  const demo = modeDemo();
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:py-16">
      <div className="text-center max-w-2xl mx-auto">
        <h1 className="font-display text-4xl sm:text-6xl font-semibold text-balance tracking-[-0.045em] leading-[0.95]">Sais ce que l&apos;actu change pour toi.</h1>
        <p className="mt-4 text-lg text-attenue">Sans engagement. Résiliable en deux clics. Une seule bonne info par mois suffit à le rentabiliser.</p>
      </div>
      {demo && (
        <p className="mt-8 mx-auto max-w-xl text-center text-sm rounded-2xl border-2 border-dashed border-attenue/40 px-4 py-3">
          <strong>Mode démonstration :</strong> le paiement n&apos;est pas encore branché. Les boutons activent un abonnement simulé, sans carte bancaire.
        </p>
      )}
      <ul className="mt-10 mx-auto max-w-2xl grid gap-x-8 gap-y-2.5 sm:grid-cols-2 text-[15px]">
        {AVANTAGES.map((a) => <li key={a} className="flex gap-2"><span className="text-hausse" aria-hidden>✓</span>{a}</li>)}
      </ul>
      <div className="mt-10 grid gap-5 md:grid-cols-2 max-w-3xl mx-auto">
        <div className="rounded-[28px] border border-ligne bg-panneau p-7 sm:p-8 flex flex-col gap-6">
          <div>
            <p className="font-semibold">Mensuel</p>
            <p className="font-display text-6xl font-semibold mt-2">{PRIX.mensuel.montant}</p>
            <p className="text-attenue">{PRIX.mensuel.periode}</p>
          </div>
          <BoutonAbonnement formule="mensuel" className="bg-accent text-encre">Choisir le mensuel</BoutonAbonnement>
        </div>
        <div className="rounded-[28px] bg-encre text-white p-7 sm:p-8 flex flex-col gap-6 relative overflow-hidden grain">
          <div aria-hidden className="absolute -right-10 -top-10 size-48 rounded-full bg-accent/25 blur-2xl" />
          <div className="relative">
            <p className="font-semibold flex items-center gap-2">Annuel <span className="rounded-full bg-accent text-encre px-2.5 py-0.5 text-xs">{PRIX.annuel.note}</span></p>
            <p className="font-display text-6xl font-semibold mt-2">{PRIX.annuel.montant}</p>
            <p className="text-white/60">{PRIX.annuel.periode}</p>
          </div>
          <BoutonAbonnement formule="annuel" className="relative bg-accent text-encre">Choisir l&apos;annuel</BoutonAbonnement>
        </div>
      </div>
      <p className="mt-8 text-center text-sm text-attenue">Paiement sécurisé par Stripe. Nous ne voyons jamais ta carte bancaire. Droit de rétractation : voir les <a href="/cgv" className="underline">conditions de vente</a>.</p>
    </div>
  );
}
