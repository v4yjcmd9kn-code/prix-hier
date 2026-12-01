import type { Metadata } from "next";
import PageTexte from "@/components/PageTexte";

export const metadata: Metadata = { title: "Confidentialité", alternates: { canonical: "/confidentialite" } };

export default function PageConfidentialite() {
  return (
    <PageTexte titre="Confidentialité" maj="1er décembre 2026">
      <p>On collecte le strict minimum, on ne revend rien, et tu peux tout effacer.</p>
      <h2>Sans compte</h2>
      <p>Ton profil (situation de logement, types d&apos;épargne, montants indicatifs…) est enregistré uniquement dans ton navigateur. Pour calculer ton édition, il est envoyé à notre serveur le temps du calcul, sans être conservé.</p>
      <h2>Avec un compte</h2>
      <ul>
        <li>Ton adresse e-mail, pour te connecter et t&apos;envoyer la lettre.</li>
        <li>Ton profil, pour personnaliser ta lettre et le retrouver sur tes appareils.</li>
        <li>L&apos;état de ton abonnement. Les données de carte bancaire sont traitées uniquement par Stripe.</li>
      </ul>
      <h2>Lettre gratuite</h2>
      <p>Ton adresse e-mail sert uniquement à t&apos;envoyer la lettre. Chaque envoi contient un lien de désinscription.</p>
      <h2>Cookies</h2>
      <p>Uniquement des cookies techniques (connexion, et en mode démonstration un cookie qui simule l&apos;abonnement). Aucun cookie publicitaire, aucun traceur tiers.</p>
      <h2>Tes droits</h2>
      <p>Tu peux accéder à tes données, les corriger ou les effacer en écrivant à <span className="a-completer">[adresse e-mail de contact]</span>. Tu peux aussi saisir la CNIL (cnil.fr).</p>
      <h2>Sous-traitants</h2>
      <p>Vercel (hébergement), Supabase (base de données, région UE), Stripe (paiement), Resend (envoi des e-mails).</p>
    </PageTexte>
  );
}
