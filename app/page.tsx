import Link from "next/link";
import Apparition from "@/components/Apparition";
import FormLettre from "@/components/FormLettre";
import HeroCockpit from "@/components/HeroCockpit";
import Quiz from "@/components/Quiz";
import DernieresActus from "@/components/actus/DernieresActus";
import CarteThermique from "@/components/marche/CarteThermique";
import { chargerFil } from "@/lib/actus/flux";
import { PRIX, SITE_URL, NOM_SITE } from "@/lib/config";

export const revalidate = 900;

const FAQ = [
  {
    q: "C'est quoi, concrètement ?",
    r: "Chaque lundi, une édition courte avec les nouvelles économiques et réglementaires qui touchent les ménages : livrets, crédits, loyers, énergie, impôts, retraites, prestations… Pour chacune, on te dit si elle te concerne et combien elle change pour toi, en euros par an. Entre deux éditions, le fil éco et les marchés en direct te tiennent au courant.",
  },
  {
    q: "D'où viennent les informations ?",
    r: "Les éditions s'appuient sur des sources officielles : Légifrance, BOFiP, Urssaf, Banque de France, Insee, service-public.fr, CRE… Chaque actu cite ses sources. Une IA aide à les lire et à rédiger, puis un humain relit tout avant publication. Le fil éco reprend les titres publiés par la presse et les sites officiels, avec un lien vers l'article.",
  },
  {
    q: "Est-ce que vous me conseillez des placements ?",
    r: "Non. On explique ce qui change et ce que ça représente pour toi, sans jamais recommander d'acheter ou de vendre un produit financier. Pour une décision importante, adresse-toi à un professionnel agréé.",
  },
  {
    q: "Que deviennent mes réponses ?",
    r: "Sans compte, ton profil reste dans ton navigateur. Avec un compte, il est enregistré pour t'envoyer ta lettre personnalisée. On ne demande jamais tes coordonnées bancaires ni ton identité fiscale, et on ne revend rien.",
  },
  {
    q: "Je peux arrêter quand je veux ?",
    r: "Oui. L'abonnement est sans engagement et se résilie en deux clics depuis ton compte.",
  },
];

function TitreSection({ n, sur, titre, lien }: { n: string; sur: string; titre: React.ReactNode; lien?: { href: string; l: string } }) {
  return (
    <div className="grid gap-4 md:grid-cols-[minmax(0,14rem)_1fr_auto] md:items-end border-t border-encre pt-5">
      <p className="etiquette">{n} — {sur}</p>
      <h2 className="font-display text-[2.2rem] sm:text-6xl font-semibold tracking-[-0.045em] leading-[0.95] text-balance">{titre}</h2>
      {lien && (
        <Link href={lien.href} className="group inline-flex items-center gap-2 text-sm font-semibold shrink-0">
          <span className="lien">{lien.l}</span>
          <span className="grid place-items-center size-8 rounded-full border border-encre transition-colors group-hover:bg-encre group-hover:text-white">→</span>
        </Link>
      )}
    </div>
  );
}

export default async function Accueil() {
  const fil = await chargerFil();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: NOM_SITE,
    url: SITE_URL,
    inLanguage: "fr-FR",
    description: "Les marchés en direct, le fil de l'actu éco et chaque semaine l'actualité économique traduite en euros pour ta situation.",
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* ---------- Héros ---------- */}
      <section className="relative">
        <div aria-hidden className="absolute inset-0 trame opacity-50 [mask-image:linear-gradient(to_bottom,black,transparent_80%)] pointer-events-none" />
        <div className="relative mx-auto max-w-[88rem] px-4 sm:px-6 pt-12 sm:pt-20 pb-12 sm:pb-32 grid gap-12 lg:gap-12 lg:grid-cols-[1.3fr_1fr] items-center">
          <div>
            <h1 className="revele font-display font-semibold tracking-[-0.055em] leading-[0.9] text-[3.3rem] min-[400px]:text-[3.8rem] sm:text-[4.8rem] xl:text-[5.9rem]">
              <span><span>La bourse bouge.</span></span>
              <span><span><span className="surligne surligne-anime">Ton argent</span></span></span>
              <span><span>aussi.</span></span>
            </h1>
            <p className="apparait mt-7 text-lg sm:text-xl text-attenue max-w-md leading-relaxed [animation-delay:.25s]">
              Chaque semaine, ce que l&apos;actu éco change <strong className="text-texte font-semibold">pour toi, en euros</strong>.
            </p>
            <div className="apparait mt-9 flex flex-wrap items-center gap-x-5 gap-y-3 [animation-delay:.35s]">
              <a href="#impact" className="group inline-flex items-center gap-3 rounded-full bg-encre text-white pl-6 pr-2 py-2 font-semibold text-[17px]">
                Calculer mon impact
                <span className="grid place-items-center size-10 rounded-full bg-accent text-encre transition-transform duration-300 group-hover:rotate-[-45deg]" aria-hidden>→</span>
              </a>
              <Link href="/marches" className="font-semibold lien">Voir les marchés</Link>
            </div>
            <p className="mt-5 text-sm text-discret">Sans inscription · 30 secondes</p>
          </div>
          <div className="px-1 sm:px-10 lg:px-4">
            <HeroCockpit />
          </div>
        </div>
      </section>

      {/* ---------- Aujourd'hui : actus + marchés ---------- */}
      <section className="mx-auto max-w-[88rem] px-4 sm:px-6 pt-16 sm:pt-24">
        <Apparition>
          <TitreSection n="01" sur="Aujourd'hui" titre={<>Ce qui bouge <span className="text-discret">aujourd&apos;hui.</span></>} lien={{ href: "/actus", l: "Tout le fil éco" }} />
        </Apparition>
        <div className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-16">
          <Apparition delai={0.05}>
            <DernieresActus actus={fil.actus.slice(0, 4)} />
          </Apparition>
          <Apparition delai={0.1}>
            <div className="flex items-center justify-between pb-3 border-b border-encre">
              <p className="etiquette">Marchés du jour</p>
              <Link href="/marches" className="text-xs font-semibold lien">Tous les marchés</Link>
            </div>
            <CarteThermique compact className="mt-4 !grid-cols-2" limite={6} />
          </Apparition>
        </div>
      </section>

      {/* ---------- Impact personnel ---------- */}
      <section id="impact" className="mx-auto max-w-[88rem] px-4 sm:px-6 pt-24 sm:pt-36 scroll-mt-20">
        <Apparition>
          <TitreSection n="02" sur="Ton impact" titre={<>8 questions. <span className="surligne">Ton chiffre</span> de la semaine.</>} />
        </Apparition>
        <div className="mt-10">
          <Quiz />
        </div>
      </section>

      {/* ---------- Offre ---------- */}
      <section className="mx-auto max-w-[88rem] px-4 sm:px-6 pt-24 sm:pt-36">
        <Apparition>
          <div className="rounded-[32px] bg-encre text-white p-7 sm:p-12 relative overflow-hidden grain grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-end">
            <div aria-hidden className="absolute -right-20 -top-24 size-80 rounded-full bg-accent/20 blur-3xl" />
            <div className="relative">
              <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-white/55">03 — L&apos;offre</p>
              <h2 className="mt-4 font-display text-[2rem] sm:text-5xl font-semibold tracking-[-0.045em] leading-[0.98]">
                Gratuit pour suivre.<br /><span className="text-accent">{PRIX.mensuel.montant}</span><span className="text-white/55">/mois pour tout chiffrer.</span>
              </h2>
              <p className="mt-5 text-white/60 max-w-md">Marchés, fil éco et édition du lundi restent gratuits. Sans engagement.</p>
            </div>
            <div className="relative">
              <ul className="space-y-3 text-white/85">
                {["Chaque actu chiffrée, avec son calcul ajustable", "La lettre personnalisée du lundi", "Toutes les archives recalculées pour toi"].map((x) => (
                  <li key={x} className="flex gap-3"><span className="text-accent">✓</span>{x}</li>
                ))}
              </ul>
              <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
                <Link href="/tarifs" className="rounded-full bg-accent text-encre px-6 py-3 font-semibold hover:brightness-95">S&apos;abonner</Link>
                <Link href="/tarifs" className="text-sm font-semibold text-white/75 hover:text-white lien">Comparer les offres</Link>
              </div>
            </div>
          </div>
        </Apparition>
      </section>

      {/* ---------- Questions + lettre ---------- */}
      <section className="mx-auto max-w-[88rem] px-4 sm:px-6 pt-24 sm:pt-36">
        <Apparition>
          <TitreSection n="04" sur="Questions" titre="Questions fréquentes." lien={{ href: "/methode", l: "Méthode et sources" }} />
        </Apparition>
        <div className="mt-8 grid gap-12 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-16">
          <div className="border-t border-ligne">
            {FAQ.map((f) => (
              <details key={f.q} className="group border-b border-ligne">
                <summary className="flex items-center justify-between gap-6 py-5 text-lg sm:text-xl font-semibold tracking-tight">
                  {f.q}
                  <span className="grid place-items-center size-9 shrink-0 rounded-full border border-ligne-forte text-lg transition-all duration-300 group-open:rotate-45 group-open:bg-encre group-open:text-white group-open:border-encre" aria-hidden>+</span>
                </summary>
                <p className="pb-6 -mt-1 text-attenue leading-relaxed max-w-3xl">{f.r}</p>
              </details>
            ))}
          </div>
          <div className="rounded-[28px] bg-accent text-encre p-7 self-start">
            <p className="font-mono text-[11px] uppercase tracking-[0.08em]">La lettre du lundi</p>
            <p className="mt-3 font-display text-3xl font-semibold tracking-[-0.04em] leading-[0.95]">L&apos;essentiel de la semaine, gratuit.</p>
            <p className="mt-3 mb-5 text-sm opacity-75">Cinq minutes de lecture. Désinscription en un clic.</p>
            <FormLettre colonne />
          </div>
        </div>
      </section>
    </>
  );
}
