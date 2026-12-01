import type { Metadata } from "next";
import PageTexte from "@/components/PageTexte";
import { PRIX } from "@/lib/config";

export const metadata: Metadata = { title: "Conditions de vente", alternates: { canonical: "/cgv" } };

export default function PageCGV() {
  return (
    <PageTexte titre="Conditions générales de vente" maj="1er décembre 2026">
      <p className="text-sm">Modèle de départ à faire relire avant d&apos;accepter de vrais paiements. Les éléments surlignés sont à compléter.</p>
      <h2>Service</h2>
      <p>L&apos;abonnement donne accès à l&apos;édition personnalisée (impact chiffré, calculs détaillés, archives) et à la lettre personnalisée, pour la durée choisie.</p>
      <h2>Prix</h2>
      <p>{PRIX.mensuel.montant} {PRIX.mensuel.periode} ou {PRIX.annuel.montant} {PRIX.annuel.periode}, toutes taxes comprises. <span className="a-completer">[Mentionner « TVA non applicable, art. 293 B du CGI » si franchise en base]</span></p>
      <h2>Durée et résiliation</h2>
      <p>L&apos;abonnement se renouvelle automatiquement à chaque échéance. Il est résiliable à tout moment depuis « Mon compte », avec effet à la fin de la période payée.</p>
      <h2>Droit de rétractation</h2>
      <p>Tu disposes de 14 jours pour te rétracter. En demandant l&apos;accès immédiat au contenu, tu reconnais que l&apos;exécution commence avant la fin de ce délai ; la rétractation reste possible et donne lieu au remboursement au prorata.</p>
      <h2>Paiement</h2>
      <p>Le paiement est traité par Stripe. Nous n&apos;avons jamais accès à tes données de carte.</p>
      <h2>Médiation</h2>
      <p>En cas de litige, tu peux recourir gratuitement au médiateur de la consommation : <span className="a-completer">[nom et coordonnées du médiateur]</span>.</p>
      <h2>Éditeur</h2>
      <p>Voir les <a href="/mentions-legales">mentions légales</a>.</p>
    </PageTexte>
  );
}
