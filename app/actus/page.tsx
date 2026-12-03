import type { Metadata } from "next";
import Link from "next/link";
import FilActus from "@/components/actus/FilActus";
import FormLettre from "@/components/FormLettre";
import CarteThermique from "@/components/marche/CarteThermique";
import { chargerFil } from "@/lib/actus/flux";
import { derniereEdition } from "@/lib/editions";

export const revalidate = 900;

export const metadata: Metadata = {
  title: "Le fil éco : l'actu qui touche ton argent",
  description: "Les dernières nouvelles économiques et financières (épargne, crédit, énergie, impôts, Bourse), triées par thème, avec le marché concerné en direct.",
  alternates: { canonical: "/actus" },
};

export default async function PageActus() {
  const fil = await chargerFil();
  const edition = derniereEdition();
  const maj = new Date(fil.maj).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Paris" });

  return (
    <div className="mx-auto max-w-[88rem] px-4 sm:px-6 pt-8 sm:pt-12">
      <header className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end border-b border-encre pb-8">
        <div>
          <p className="etiquette flex items-center gap-2">
            <span className={`size-1.5 rounded-full ${fil.secours ? "bg-discret" : "bg-hausse pulsation"}`} />
            {fil.secours ? "Fil momentanément indisponible" : `Mis à jour à ${maj}`} · {fil.actus.length} actus
          </p>
          <h1 className="mt-3 font-display font-semibold tracking-[-0.05em] leading-[0.9] text-[3.4rem] sm:text-8xl lg:text-[7.5rem]">
            Le fil <span className="surligne">éco.</span>
          </h1>
        </div>
        <div className="max-w-sm space-y-3">
          <p className="text-attenue leading-relaxed">
            L&apos;actu économique qui touche ton argent, triée par thème. Quand une nouvelle concerne un marché, son cours s&apos;affiche en direct à côté.
          </p>
          <p className="flex flex-wrap gap-1.5 text-[11px] font-mono uppercase tracking-wider">
            {fil.sources.map((s) => (
              <span key={s.nom} className={`rounded-full border px-2 py-0.5 ${s.ok ? "border-ligne-forte text-attenue" : "border-dashed border-ligne text-discret line-through"}`} title={s.ok ? "Source à jour" : "Source injoignable pour le moment"}>
                {s.nom}
              </span>
            ))}
          </p>
        </div>
      </header>

      {fil.secours && (
        <p className="mt-6 rounded-2xl bg-panneau-2 px-4 py-3 text-sm text-attenue">
          Les flux des éditeurs ne répondent pas pour le moment : voici en attendant les analyses de notre dernière édition. Le fil se remet à jour tout seul toutes les 15 minutes.
        </p>
      )}

      <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,1fr)_340px]">
        <FilActus actus={fil.actus} />

        <aside className="space-y-5 lg:sticky lg:top-28 self-start">
          {edition && (
            <div className="rounded-[28px] bg-accent p-6 text-encre">
              <p className="font-mono text-[11px] uppercase tracking-[0.08em]">L&apos;édition du lundi</p>
              <p className="mt-3 font-display text-2xl font-semibold leading-tight tracking-[-0.02em]">{edition.titre}</p>
              <p className="mt-2 text-sm leading-relaxed opacity-80">Les {edition.actus.length} nouvelles de la semaine, chiffrées en euros pour ta situation.</p>
              <div className="mt-5 flex flex-wrap gap-2">
                <Link href="/ma-semaine" className="rounded-full bg-encre text-white px-4 py-2 text-sm font-semibold">Calculer mon impact</Link>
                <Link href={`/editions/${edition.slug}`} className="rounded-full border border-encre/30 px-4 py-2 text-sm font-semibold hover:bg-encre/5">Lire</Link>
              </div>
            </div>
          )}
          <div className="rounded-[28px] carte p-4">
            <div className="flex items-center justify-between px-1 pb-3">
              <p className="etiquette">Marchés du jour</p>
              <Link href="/marches" className="text-xs font-semibold hover:underline underline-offset-4">Tout voir →</Link>
            </div>
            <CarteThermique className="!grid-cols-2 lg:!grid-cols-2" />
          </div>
          <div className="rounded-[28px] carte p-6">
            <p className="font-display text-xl font-semibold tracking-tight">L&apos;essentiel, chaque lundi</p>
            <p className="mt-1 mb-4 text-sm text-attenue">Cinq minutes de lecture. Gratuit, désinscription en un clic.</p>
            <FormLettre colonne />
          </div>
          <p className="px-2 text-[11px] leading-relaxed text-discret">
            Titres et extraits issus des flux RSS publics des éditeurs : chaque article s&apos;ouvre sur le site de son éditeur. Thèmes et marchés liés sont repérés automatiquement et peuvent se tromper.
          </p>
        </aside>
      </div>
    </div>
  );
}
