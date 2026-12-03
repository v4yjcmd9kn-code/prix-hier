import type { Metadata } from "next";
import Quiz from "@/components/Quiz";

export const metadata: Metadata = {
  title: "Mon profil",
  description: "Décris ta situation en 30 secondes pour recevoir l'actu qui te concerne, chiffrée en euros.",
  alternates: { canonical: "/profil" },
};

export default function PageProfil() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
      <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-[-0.045em] leading-[0.95]">Ton profil</h1>
      <p className="mt-2 text-attenue text-lg max-w-2xl">Aucune donnée sensible : pas de nom, pas de numéro de compte. Sans compte, tout reste dans ton navigateur.</p>
      <div className="mt-8">
        <Quiz />
      </div>
    </div>
  );
}
