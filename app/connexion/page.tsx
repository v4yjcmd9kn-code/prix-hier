import type { Metadata } from "next";
import FormConnexion from "@/components/FormConnexion";
import { supabaseCleePublique, supabaseConfigure, supabaseUrl } from "@/lib/config";

export const metadata: Metadata = { title: "Connexion", robots: { index: false } };

export default async function PageConnexion({ searchParams }: PageProps<"/connexion">) {
  const sp = await searchParams;
  const suiteBrute = typeof sp.suite === "string" ? sp.suite : "/ma-semaine";
  const suite = suiteBrute.startsWith("/") && !suiteBrute.startsWith("//") ? suiteBrute : "/ma-semaine";
  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:py-20">
      <div className="rounded-[28px] liseret bg-panneau p-6 sm:p-8">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.045em] leading-[0.95]">Connexion</h1>
        <p className="mt-2 text-attenue">Pour t&apos;abonner, retrouver ton profil sur tous tes appareils et recevoir ta lettre personnalisée.</p>
        {sp.erreur && <p className="mt-4 rounded-xl bg-baisse-fond text-baisse px-4 py-3 text-sm">Ce lien a expiré ou a déjà servi. Demande-en un nouveau.</p>}
        <div className="mt-8">
          {supabaseConfigure() ? (
            <FormConnexion url={supabaseUrl()} cle={supabaseCleePublique()} suite={suite} />
          ) : (
            <p className="rounded-2xl border border-dashed border-ligne-forte p-5 text-sm text-attenue">
              <strong>Mode démonstration :</strong> la connexion n&apos;est pas encore branchée (il manque la base de données Supabase). Tu peux tout essayer sans compte : ton profil reste dans ce
              navigateur.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
