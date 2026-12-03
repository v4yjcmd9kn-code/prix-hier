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

const ETAPES = [
  { n: "01", t: "Tu coches ta situation", d: "Locataire ou propriétaire, livrets, crédit, voiture, chauffage. 30 secondes, aucun montant obligatoire, rien ne quitte ton navigateur." },
  { n: "02", t: "On lit les textes officiels", d: "Chaque semaine, les nouveautés de Légifrance, de la Banque de France, de l'Insee ou de l'Urssaf sont repérées, résumées et relues par un humain." },
  { n: "03", t: "Tu vois l'effet en euros", d: "Chaque actu est chiffrée pour toi, sur un an, avec le calcul détaillé et des curseurs pour l'ajuster à tes vrais montants." },
];

const MOTS = ["Livret A", "Crédit immo", "Loyer", "Électricité", "Carburant", "Impôts", "Retraite", "Bourse", "Inflation", "BCE"];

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
        <div aria-hidden className="absolute inset-0 trame opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent_85%)] pointer-events-none" />
        <div className="relative mx-auto max-w-[88rem] px-4 sm:px-6 pt-10 sm:pt-16 pb-48 sm:pb-28 grid gap-14 lg:gap-12 lg:grid-cols-[1.3fr_1fr] items-center">
          <div>
            <p className="etiquette apparait flex items-center gap-2">
              <span className="size-1.5 rounded-full bg-hausse pulsation" /> Marchés en direct · Fil éco · Impact chiffré chaque lundi
            </p>
            <h1 className="revele mt-6 font-display font-semibold tracking-[-0.055em] leading-[0.9] text-[3.3rem] min-[400px]:text-[3.8rem] sm:text-[4.8rem] xl:text-[5.9rem]">
              <span><span>La bourse bouge.</span></span>
              <span><span><span className="surligne surligne-anime">Ton argent</span></span></span>
              <span><span>aussi.</span></span>
            </h1>
            <p className="apparait mt-7 text-lg sm:text-xl text-attenue max-w-xl leading-relaxed [animation-delay:.25s]">
              Les cours en direct, l&apos;actu éco du jour, et chaque semaine ce qu&apos;elle change <strong className="text-texte font-semibold">pour toi, en euros</strong> : Livret A, crédit, loyer, énergie, impôts.
            </p>
            <div className="apparait mt-9 flex flex-wrap gap-3 [animation-delay:.35s]">
              <a href="#impact" className="group inline-flex items-center gap-3 rounded-full bg-encre text-white pl-6 pr-2 py-2 font-semibold text-[17px]">
                Calculer mon impact
                <span className="grid place-items-center size-10 rounded-full bg-accent text-encre transition-transform duration-300 group-hover:rotate-[-45deg]" aria-hidden>→</span>
              </a>
              <Link href="/marches" className="inline-flex items-center rounded-full border border-encre px-6 py-3 font-semibold hover:bg-encre hover:text-white transition-colors">
                Voir les marchés
              </Link>
            </div>
            <p className="mt-6 text-sm text-discret">Sans inscription · 30 secondes · aucune donnée bancaire</p>
          </div>
          <div className="px-3 sm:px-10 lg:px-4">
            <HeroCockpit />
          </div>
        </div>
      </section>

      {/* ---------- Bandeau de mots ---------- */}
      <div className="border-y border-encre bg-accent overflow-hidden py-4" aria-hidden>
        <div className="defile flex w-max" style={{ animationDuration: "40s" }}>
          {[0, 1].map((k) => (
            <div key={k} className="flex shrink-0 items-center">
              {MOTS.map((m) => (
                <span key={m} className="flex items-center font-display text-3xl sm:text-5xl font-semibold tracking-[-0.04em] text-encre px-6">
                  {m}
                  <svg viewBox="0 0 20 20" className="ml-12 size-5 sm:size-7" aria-hidden><path d="M10 0 12.5 7.5 20 10 12.5 12.5 10 20 7.5 12.5 0 10 7.5 7.5Z" fill="currentColor" /></svg>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ---------- Marchés ---------- */}
      <section className="mx-auto max-w-[88rem] px-4 sm:px-6 pt-24">
        <Apparition>
          <TitreSection n="01" sur="Marchés" titre={<>Les marchés, <span className="text-discret">maintenant.</span></>} lien={{ href: "/marches", l: "Ouvrir les graphiques" }} />
        </Apparition>
        <Apparition delai={0.1}>
          <CarteThermique className="mt-8" />
        </Apparition>
        <p className="mt-3 text-xs text-discret">Variation du jour. Plus la couleur est franche, plus ça bouge. Touche une tuile pour ouvrir son graphique.</p>
      </section>

      {/* ---------- Fil éco ---------- */}
      <section className="mx-auto max-w-[88rem] px-4 sm:px-6 pt-24">
        <Apparition>
          <TitreSection n="02" sur="Le fil éco" titre={<>Ce qui fait bouger <span className="text-discret">ton argent.</span></>} lien={{ href: "/actus", l: "Tout le fil" }} />
        </Apparition>
        <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,14rem)_minmax(0,1fr)]">
          <p className="text-attenue leading-relaxed text-[15px]">
            Les dernières nouvelles éco, triées par thème. Quand une actu touche un marché, son cours s&apos;affiche à côté, en direct.
          </p>
          <Apparition delai={0.1}>
            <DernieresActus actus={fil.actus.slice(0, 6)} />
          </Apparition>
        </div>
      </section>

      {/* ---------- Impact personnel ---------- */}
      <section id="impact" className="mx-auto max-w-[88rem] px-4 sm:px-6 pt-24 scroll-mt-28">
        <Apparition>
          <TitreSection n="03" sur="Ton impact" titre={<>8 questions. <span className="surligne">Ton chiffre</span> de la semaine.</>} />
        </Apparition>
        <p className="mt-6 mb-8 text-attenue text-lg max-w-2xl md:ml-[calc(14rem+1rem)]">Coche ta situation : ton impact se recalcule à chaque réponse.</p>
        <Quiz />
      </section>

      {/* ---------- Comment ça marche ---------- */}
      <section className="mx-auto max-w-[88rem] px-4 sm:px-6 pt-24">
        <Apparition>
          <TitreSection n="04" sur="Méthode" titre={<>De la loi à <span className="text-discret">ton compte en banque.</span></>} lien={{ href: "/methode", l: "Méthode et sources" }} />
        </Apparition>
        <div className="mt-8 grid md:grid-cols-3 border-l border-ligne">
          {ETAPES.map((e, i) => (
            <Apparition key={e.n} delai={i * 0.08} className="border-r border-b border-t md:border-t-0 border-ligne p-6 sm:p-8 first:border-t-0">
              <p className="font-display text-7xl font-semibold tracking-[-0.06em] text-panneau-3 leading-none">{e.n}</p>
              <h3 className="mt-6 text-xl font-semibold tracking-tight">{e.t}</h3>
              <p className="mt-2 text-attenue leading-relaxed">{e.d}</p>
            </Apparition>
          ))}
        </div>
      </section>

      {/* ---------- Tarifs ---------- */}
      <section className="mx-auto max-w-[88rem] px-4 sm:px-6 pt-24">
        <Apparition>
          <TitreSection n="05" sur="Tarifs" titre={<>Moins cher qu&apos;un café <span className="text-discret">par semaine.</span></>} lien={{ href: "/tarifs", l: "Détail des offres" }} />
        </Apparition>
        <div className="mt-8 grid gap-4 md:grid-cols-2 md:ml-[calc(14rem+1rem)] max-w-5xl">
          <div className="rounded-[28px] carte p-7 sm:p-8 flex flex-col">
            <p className="etiquette">Gratuit</p>
            <p className="mt-3 font-display text-6xl font-semibold tracking-[-0.05em]">0 €</p>
            <ul className="mt-6 space-y-3 text-attenue">
              {["Les marchés en direct et leurs graphiques", "Le fil éco, mis à jour toute la journée", "L'édition générale chaque lundi", "Ton impact total et ta plus grosse actu"].map((x) => (
                <li key={x} className="flex gap-3"><span className="text-texte">—</span>{x}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-[28px] bg-encre text-white p-7 sm:p-8 relative overflow-hidden grain flex flex-col">
            <div aria-hidden className="absolute -right-16 -top-16 size-64 rounded-full bg-accent/20 blur-3xl" />
            <p className="relative font-mono text-[11px] uppercase tracking-[0.08em] text-accent">Abonné</p>
            <p className="relative mt-3 font-display text-6xl font-semibold tracking-[-0.05em]">{PRIX.mensuel.montant}<span className="text-lg font-sans font-medium tracking-normal text-white/55"> / mois</span></p>
            <ul className="relative mt-6 space-y-3 text-white/80">
              {["Chaque actu chiffrée, avec son calcul ajustable", "Le graphique de ton impact, semaine après semaine", "La lettre personnalisée du lundi", "Toutes les archives recalculées pour toi"].map((x) => (
                <li key={x} className="flex gap-3"><span className="text-accent">✓</span>{x}</li>
              ))}
            </ul>
            <Link href="/tarifs" className="relative mt-8 self-start rounded-full bg-accent text-encre px-6 py-3 font-semibold hover:brightness-95">S&apos;abonner</Link>
          </div>
        </div>
      </section>

      {/* ---------- FAQ ---------- */}
      <section className="mx-auto max-w-[88rem] px-4 sm:px-6 pt-24">
        <Apparition>
          <TitreSection n="06" sur="Questions" titre="Questions fréquentes." />
        </Apparition>
        <div className="mt-6 md:ml-[calc(14rem+1rem)] max-w-4xl border-t border-ligne">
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
      </section>

      {/* ---------- Lettre ---------- */}
      <section className="mx-auto max-w-[88rem] px-4 sm:px-6 pt-24">
        <div className="rounded-[36px] bg-accent text-encre p-8 sm:p-14 grid gap-8 lg:grid-cols-[1.2fr_1fr] items-end relative overflow-hidden">
          <svg aria-hidden viewBox="0 0 400 200" className="absolute right-0 top-0 w-[28rem] opacity-[0.12]"><path d="M0 170 60 120l50 30 70-80 60 40 80-90 80 40" fill="none" stroke="currentColor" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <div className="relative">
            <p className="font-mono text-[11px] uppercase tracking-[0.08em]">La lettre du lundi</p>
            <h2 className="mt-3 font-display text-4xl sm:text-6xl font-semibold tracking-[-0.045em] leading-[0.95]">L&apos;essentiel de la semaine, gratuit.</h2>
            <p className="mt-4 max-w-md opacity-75">Cinq minutes de lecture le lundi matin. Désinscription en un clic.</p>
          </div>
          <div className="relative">
            <FormLettre />
          </div>
        </div>
      </section>
    </>
  );
}
