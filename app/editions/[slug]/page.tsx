import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import FormLettre from "@/components/FormLettre";
import { CATEGORIES_META, CERTITUDES_META, dateFr } from "@/lib/categories";
import { NOM_SITE, SITE_URL } from "@/lib/config";
import { editionParSlug, toutesLesEditions } from "@/lib/editions";
import { decrireConcerne } from "@/lib/profil";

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
    robots: e.exemple ? { index: false } : undefined,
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
      <header className="mt-4 border-b-4 border-double border-texte pb-6">
        <p className="text-sm uppercase tracking-[0.16em] text-attenue">Édition générale · {dateFr(e.publieLe)}</p>
        <h1 className="font-display text-4xl sm:text-6xl font-semibold mt-2 text-balance">{e.titre}</h1>
        <p className="mt-4 font-display italic text-xl text-attenue leading-relaxed">{e.edito}</p>
      </header>

      <div className="my-8 rounded-2xl liseret bg-panneau-2 p-5 sm:flex items-center justify-between gap-6">
        <p className="font-semibold">Combien ça change pour toi ? Fais le calcul avec ta situation, en 30 secondes.</p>
        <Link href="/ma-semaine" className="mt-3 sm:mt-0 inline-block shrink-0 rounded-full bg-accent text-fond px-5 py-2.5 font-semibold">Calculer</Link>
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
              <h2 className="font-display text-2xl sm:text-3xl font-semibold mt-3 text-balance">{a.titre}</h2>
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
        <h2 className="font-display text-3xl font-semibold">Reçois la prochaine édition lundi</h2>
        <FormLettre sombre />
      </div>
    </article>
  );
}
