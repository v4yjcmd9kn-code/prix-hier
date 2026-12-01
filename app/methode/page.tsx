import type { Metadata } from "next";
import PageTexte from "@/components/PageTexte";

export const metadata: Metadata = {
  title: "Méthode et sources",
  description: "Comment nous choisissons, vérifions et chiffrons l'actualité économique qui touche ton argent.",
  alternates: { canonical: "/methode" },
};

export default function PageMethode() {
  return (
    <PageTexte titre="Méthode et sources">
      <p>Notre promesse est simple : te dire ce qui change pour ton argent cette semaine, combien, et d&apos;où vient l&apos;information.</p>
      <h2>1. On part des textes officiels</h2>
      <p>Chaque actu s&apos;appuie sur au moins une source officielle : Journal officiel et Légifrance, BOFiP (doctrine fiscale), Urssaf, Banque de France, Insee, service-public.fr, Commission de régulation de l&apos;énergie, caisses de retraite… Les liens sont affichés sous chaque actu.</p>
      <h2>2. Une IA aide, un humain décide</h2>
      <p>Une intelligence artificielle nous aide à repérer les nouveautés, à lire les textes et à préparer un premier brouillon. Ce brouillon n&apos;est jamais publié tel quel : chaque chiffre, chaque date et chaque source est vérifié par un humain avant publication.</p>
      <h2>3. Des calculs transparents</h2>
      <p>Les montants sont des estimations sur un an, calculées à partir des informations que tu donnes (ou de moyennes si tu ne précises rien). La formule est toujours affichée. Un montant positif est favorable à ton portefeuille, un montant négatif lui coûte.</p>
      <h2>4. Trois niveaux de certitude</h2>
      <ul>
        <li><strong>Officiel</strong> : publié au Journal officiel ou par l&apos;organisme compétent.</li>
        <li><strong>Prévu</strong> : annoncé ou résultant d&apos;une règle automatique, en attente du texte définitif.</li>
        <li><strong>À confirmer</strong> : tendance ou proposition qui peut encore changer.</li>
      </ul>
      <h2>5. Ce que nous ne faisons pas</h2>
      <p>Nous ne recommandons aucun placement, aucune action, aucune cryptomonnaie et ne donnons pas d&apos;avis sur un émetteur ou un titre financier. Nous ne sommes ni conseiller en investissements financiers, ni conseiller fiscal. Pour une décision importante, consulte un professionnel agréé.</p>
      <h2>Une erreur ?</h2>
      <p>Écris-nous à <span className="a-completer">[adresse e-mail de contact]</span>. Les corrections sont signalées dans l&apos;édition concernée.</p>
    </PageTexte>
  );
}
