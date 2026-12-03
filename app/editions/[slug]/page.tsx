import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import FormLettre from "@/components/FormLettre";
import { CATEGORIES_META, CERTITUDES_META, dateFr } from "@/lib/categories";
import { NOM_SITE, SITE_URL } from "@/lib/config";
import { editionParSlug, toutesLesEditions } from "@/lib/editions";
import { calculer, eurosSigne } from "@/lib/impact";
import { PROFIL_VIDE, decrireConcerne } from "@/lib/profil";
import type { Profil } from "@/lib/types";

/** Profil « tout coché » avec les montants moyens : sert à contrôler chaque calcul pendant la relecture. */
const PROFIL_CONTROLE: Profil = {
  ...PROFIL_VIDE,
  logement: "locataire",
  bailleur: true,
  credit: "variable",
  epargne: ["livretA", "ldds", "lep", "pel", "assuranceVie", "pea", "per", "crypto"],
  statut: "salarie",
  enfants: 2,
  voiture: "thermique",
  chauffage: "gaz",
};

export const dynamicParams = false;

export function generateStaticParams() {
  return toutesLesEditions().map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: PageProps<"/editions/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const e = editionParSlug(slug);
  if (!e) return {};
  const description = e.actus.slice(0, 3).map((a) => a.titre).join(" · ");
  return {
    title: `${e.titre} : ce qui change pour ton argent`,
    description,
    alternates: { canonical: `/editions/${e.slug}` },
    openGraph: { type: "article", title: e.titre, description, publishedTime: e.publieLe },
    robots: e.exemple || e.brouillon ? { index: false } : undefined,
  };
}

export default async function PageEdition({ params }: PageProps<"/editions/[slug]">) {
  const { slug } = await params;
  const e = editionParSlug(slug);
  if (!e) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: `${e.titre} : ce qui change pour ton argent`,
    datePublished: e.publieLe,
    inLanguage: "fr-FR",
    publisher: { "@type": "Organization", name: NOM_SITE, url: SITE_URL },
    mainEntityOfPage: `${SITE_URL}/editions/${e.slug}`,
    articleSection: "Finances personnelles",
  };

  return (
    <article className="mx-auto max-w-3xl px-4 py-10 sm:py-14">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav className="text-sm text-attenue"><Link href="/editions" className="hover:underline">Éditions</Link> / {e.titre}</nav>
      {e.brouillon && (
        <section className="mt-5 rounded-3xl border border-violet/40 bg-violet/10 p-5 sm:p-6">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-violet">Brouillon rédigé par l&apos;IA · à relire</p>
          <ul className="mt-3 space-y-1.5 text-[15px] text-texte/90 list-disc pl-5">
            <li>Ouvre chaque source et vérifie les chiffres et les dates d&apos;effet.</li>
            <li>Regarde l&apos;encadré « Contrôle du calcul » sous chaque actu : le montant doit avoir l&apos;air raisonnable.</li>
            <li>Aucune actu ne doit conseiller d&apos;acheter ou de vendre un produit précis.</li>
          </ul>
          <p className="mt-4 text-sm text-attenue">
            <strong className="text-texte">Tout est bon ?</strong> Sur la page GitHub de cette édition, écris le commentaire <code className="rounded bg-panneau-3 px-1.5 py-0.5 text-texte">publier</code> : elle part en ligne en 2 minutes.
            {" "}<strong className="text-texte">Une correction ?</strong> Écris-la en commentaire sur GitHub ou demande-la à Claude.
          </p>
        </section>
      )}
      <header className="mt-4 border-b border-ligne pb-6">
        <p className="text-sm uppercase tracking-[0.16em] text-attenue">Édition générale · {dateFr(e.publieLe)}</p>
        <h1 className="font-display text-4xl sm:text-6xl font-semibold mt-2 text-balance tracking-[-0.045em] leading-[0.95]">{e.titre}</h1>
        <p className="mt-4 text-xl text-attenue leading-relaxed">{e.edito}</p>
      </header>

      <div className="my-8 rounded-2xl liseret bg-panneau-2 p-5 sm:flex items-center justify-between gap-6">
        <p className="font-semibold">Combien ça change pour toi ? Fais le calcul avec ta situation, en 30 secondes.</p>
        <Link href="/ma-semaine" className="mt-3 sm:mt-0 inline-block shrink-0 rounded-full bg-accent text-encre px-5 py-2.5 font-semibold">Calculer</Link>
      </div>

      <ol className="space-y-12">
        {e.actus.map((a, i) => {
          const qui = [...new Set(a.impacts.map((im) => decrireConcerne(im.concerne)))].join(" ; ");
          return (
            <li key={a.id} id={a.id} className="scroll-mt-24">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
                <span className="chiffres text-attenue">{String(i + 1).padStart(2, "0")}</span>
                <span className="rounded-full bg-panneau-2 px-2.5 py-1">{CATEGORIES_META[a.categorie].emoji} {CATEGORIES_META[a.categorie].label}</span>
                <span className={`rounded-full px-2.5 py-1 ${CERTITUDES_META[a.certitude].classe}`}>{CERTITUDES_META[a.certitude].label}</span>
                {a.dateEffet && <span className="text-attenue">Effet : {dateFr(a.dateEffet)}</span>}
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.03em] mt-3 text-balance">{a.titre}</h2>
              <p className="mt-3 text-lg font-medium leading-relaxed">{a.chapo}</p>
              <p className="mt-3 leading-relaxed text-attenue">{a.explication}</p>
              <dl className="mt-4 grid gap-3 sm:grid-cols-2 text-sm">
                <div className="rounded-xl bg-panneau-2 p-4">
                  <dt className="font-semibold">Qui est concerné</dt>
                  <dd className="text-attenue mt-1 first-letter:uppercase">{qui}</dd>
                </div>
                <div className="rounded-xl bg-panneau-2 p-4">
                  <dt className="font-semibold">Exemple chiffré</dt>
                  <dd className="text-attenue mt-1">{a.exempleGeneral}</dd>
                </div>
              </dl>
              {e.brouillon && (
                <div className="mt-3 rounded-xl border border-violet/30 bg-violet/5 p-4 text-sm">
                  <p className="font-semibold text-violet">Contrôle du calcul (profil test : tout coché, montants moyens)</p>
                  <ul className="mt-2 space-y-1.5">
                    {a.impacts.map((im, k) => {
                      const c = calculer(PROFIL_CONTROLE, im);
                      return (
                        <li key={k}>
                          <span className="font-medium">{im.libelle}</span> :{" "}
                          <span className={`chiffres font-bold ${c.montant === null ? "text-attenue" : c.montant >= 0 ? "text-hausse" : "text-baisse"}`}>{c.montant === null ? "à savoir" : eurosSigne(c.montant)}</span>
                          <span className="block chiffres font-mono text-xs text-attenue">{c.formule} · {decrireConcerne(im.concerne)}</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
              <p className="mt-3 text-sm text-attenue">
                Sources :{" "}
                {a.sources.map((s, k) => (
                  <span key={s.url + k}>
                    {k > 0 && " · "}
                    <a href={s.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-texte">{s.nom}</a>
                  </span>
                ))}
              </p>
            </li>
          );
        })}
      </ol>

      <div className="mt-16 rounded-3xl liseret bg-panneau-2 p-8 space-y-4">
        <h2 className="font-display text-3xl font-semibold tracking-[-0.03em]">Reçois la prochaine édition lundi</h2>
        <FormLettre />
      </div>
    </article>
  );
}
