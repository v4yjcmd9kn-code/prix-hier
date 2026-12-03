import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Désinscription", robots: { index: false } };

export default async function PageDesinscrit({ searchParams }: PageProps<"/desinscrit">) {
  const { erreur } = await searchParams;
  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center space-y-4">
      <h1 className="font-display text-4xl font-semibold tracking-[-0.045em] leading-[0.95]">{erreur ? "Lien invalide" : "C'est fait."}</h1>
      <p className="text-attenue">{erreur ? "Ce lien de désinscription n'est pas valide. Utilise celui de ta dernière lettre." : "Tu ne recevras plus la lettre. Tu peux te réinscrire à tout moment."}</p>
      <Link href="/" className="inline-block underline underline-offset-4">Retour à l&apos;accueil</Link>
    </div>
  );
}
