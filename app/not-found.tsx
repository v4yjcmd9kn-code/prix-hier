import Link from "next/link";

export default function PageIntrouvable() {
  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center space-y-4">
      <p className="font-titre text-7xl font-semibold">404</p>
      <h1 className="font-titre text-3xl">Cette page a fondu comme un taux de Livret A.</h1>
      <Link href="/" className="inline-block rounded-full bg-encre text-papier px-6 py-3 font-semibold">Retour à l&apos;accueil</Link>
    </div>
  );
}
