import type { Metadata } from "next";
import PageTexte from "@/components/PageTexte";

export const metadata: Metadata = { title: "Mentions légales", alternates: { canonical: "/mentions-legales" } };

export default function PageMentions() {
  return (
    <PageTexte titre="Mentions légales">
      <p className="text-sm">Les éléments surlignés sont à compléter avant la mise en ligne publique.</p>
      <h2>Éditeur</h2>
      <p>
        <span className="a-completer">[Nom et prénom, ou raison sociale]</span>
        <br />
        <span className="a-completer">[Statut : micro-entreprise, SASU… et numéro SIREN]</span>
        <br />
        <span className="a-completer">[Adresse postale]</span>
        <br />
        Contact : <span className="a-completer">[adresse e-mail]</span>
      </p>
      <p>Directeur ou directrice de la publication : <span className="a-completer">[Nom]</span></p>
      <h2>Hébergement</h2>
      <p>Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis.</p>
      <p>Base de données : Supabase (région de l&apos;Union européenne). Paiements : Stripe Payments Europe Ltd.</p>
      <h2>Nature des contenus</h2>
      <p>Les contenus sont fournis à titre d&apos;information générale. Ils ne constituent pas un conseil en investissement au sens du Code monétaire et financier, ni un conseil fiscal ou juridique personnalisé. Aucune recommandation d&apos;investissement portant sur un instrument financier ou un émetteur n&apos;est formulée.</p>
      <h2>Propriété intellectuelle</h2>
      <p>Les textes et la mise en page du site sont protégés. Les textes officiels cités restent la propriété de leurs auteurs et sont reproduits dans le respect de leurs licences.</p>
    </PageTexte>
  );
}
