import Link from "next/link";
import FormLettre from "@/components/FormLettre";
import HeroCockpit from "@/components/HeroCockpit";
import Quiz from "@/components/Quiz";
import CarteMarche from "@/components/marche/CarteMarche";
import { PRIX, SITE_URL, NOM_SITE } from "@/lib/config";
import { INSTRUMENTS } from "@/lib/marche/instruments";

const FAQ = [
  {
    q: "C'est quoi, concrètement ?",
    r: "Chaque lundi, une édition courte avec les nouvelles économiques et réglementaires qui touchent les ménages : livrets, crédits, loyers, énergie, impôts, retraites, prestations… Pour chacune, on te dit si elle te concerne et combien elle change pour toi, en euros par an.",
  },
  {
    q: "D'où viennent les informations ?",
    r: "De sources officielles : Légifrance, BOFiP, Urssaf, Banque de France, Insee, service-public.fr, CRE… Chaque actu cite ses sources. Une IA aide à les lire et à rédiger, puis un humain relit tout avant publication.",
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


const ATOUTS = [
  { t: "Les marchés en direct", d: "CAC 40, Euro Stoxx, S&P 500, euro-dollar, pétrole, or, bitcoin. Courbes à balayer du doigt, cryptos à la seconde.", icone: "📈" },
  { t: "Ton P&L personnel", d: "Chaque semaine, l'actu éco traduite en euros pour toi : livrets, crédit, loyer, énergie, carburant, impôts, retraite.", icone: "🎯" },
  { t: "Zéro bla-bla, que des sources", d: "Légifrance, Banque de France, Insee, Urssaf, service-public.fr. Chaque chiffre est relié à son texte officiel.", icone: "🔗" },
];

export default function Accueil() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: NOM_SITE,
    url: SITE_URL,
    inLanguage: "fr-FR",
    description: "Les marchés en direct et l'actualité économique traduite en euros pour ta situation.",
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* ---------- Héros ---------- */}
      <section className="mx-auto max-w-7xl px-4 pt-10 sm:pt-20 pb-48 sm:pb-32 grid gap-16 lg:gap-10 lg:grid-cols-[1.05fr_1fr] items-center">
        <div className="apparait">
          <p className="inline-flex items-center gap-2 rounded-full border border-ligne bg-panneau/70 px-3.5 py-1.5 text-xs font-bold">
            <span className="size-1.5 rounded-full bg-hausse pulsation" /> Marchés en direct · actu chiffrée chaque lundi
          </p>
          <h1 className="mt-6 font-display font-semibold tracking-[-0.03em] text-[2.5rem] leading-[1.02] sm:text-6xl lg:text-[4.4rem]">
            La bourse bouge.
            <br />
            <span className="text-accent">Ton argent aussi.</span>
          </h1>
          <p className="mt-6 text-lg sm:text-xl text-attenue max-w-xl leading-relaxed">
            Les cours en direct, et chaque semaine l&apos;actu éco traduite <strong className="text-texte font-semibold">en euros, pour ta situation</strong> : Livret A, crédit, loyer, énergie, impôts.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#profil" className="rounded-full bg-accent text-fond px-7 py-3.5 font-bold text-[17px] hover:brightness-110 transition shadow-[0_12px_40px_-12px_var(--accent)]">
              Calculer mon P&amp;L
            </a>
            <Link href="/marches" className="rounded-full bg-panneau border border-ligne-forte px-6 py-3.5 font-bold hover:bg-panneau-2 transition">
              Voir les marchés
            </Link>
          </div>
          <p className="mt-6 text-sm text-discret">Sans inscription · 30 secondes · aucune donnée bancaire</p>
        </div>
        <div className="px-3 sm:px-8 lg:px-4">
          <HeroCockpit />
        </div>
      </section>

      {/* ---------- Marchés ---------- */}
      <section className="mx-auto max-w-7xl px-4">
        <div className="flex items-end justify-between gap-4">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Les marchés, maintenant</h2>
          <Link href="/marches" className="text-sm font-bold text-accent hover:underline underline-offset-4 shrink-0">Tout voir →</Link>
        </div>
        <div className="mt-5 -mx-4 px-4 flex gap-3 overflow-x-auto sans-barre snap-x snap-mandatory pb-2">
          {INSTRUMENTS.map((i) => (
            <div key={i.id} className="snap-start">
              <CarteMarche inst={i} />
            </div>
          ))}
        </div>
      </section>

      {/* ---------- P&L ---------- */}
      <section id="profil" className="mx-auto max-w-7xl px-4 pt-24 scroll-mt-28">
        <div className="max-w-2xl mb-8">
          <p className="text-sm font-bold uppercase tracking-[0.14em] text-accent">Ton P&amp;L personnel</p>
          <h2 className="mt-3 font-display text-3xl sm:text-5xl font-semibold tracking-tight">8 questions. Ton chiffre de la semaine.</h2>
          <p className="mt-4 text-attenue text-lg">Coche ta situation : ton P&amp;L se recalcule à chaque réponse.</p>
        </div>
        <Quiz />
      </section>

      {/* ---------- Atouts ---------- */}
      <section className="mx-auto max-w-7xl px-4 pt-24 grid gap-3 md:grid-cols-3">
        {ATOUTS.map((a) => (
          <div key={a.t} className="rounded-[28px] bg-panneau border border-ligne p-6 sm:p-7">
            <span className="grid place-items-center size-12 rounded-2xl bg-panneau-3 text-2xl" aria-hidden>{a.icone}</span>
            <h3 className="mt-5 text-xl font-bold">{a.t}</h3>
            <p className="mt-2 text-attenue leading-relaxed">{a.d}</p>
          </div>
        ))}
      </section>

      {/* ---------- Tarifs ---------- */}
      <section className="mx-auto max-w-7xl px-4 pt-24">
        <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight max-w-2xl">Moins cher qu&apos;un café par semaine.</h2>
        <div className="mt-8 grid gap-3 md:grid-cols-2 max-w-4xl">
          <div className="rounded-[28px] bg-panneau border border-ligne p-7 space-y-4">
            <p className="font-bold text-attenue">Gratuit</p>
            <p className="font-display text-5xl font-semibold">0 €</p>
            <ul className="space-y-2.5 text-attenue">
              <li>✓ Les marchés en direct</li>
              <li>✓ L&apos;édition générale chaque lundi</li>
              <li>✓ Ton P&amp;L total et ta plus grosse actu</li>
            </ul>
          </div>
          <div className="liseret rounded-[28px] bg-panneau-2 p-7 space-y-4 relative overflow-hidden">
            <div aria-hidden className="absolute -right-10 -top-10 size-48 rounded-full bg-accent/20 blur-3xl" />
            <p className="relative font-bold text-accent">Abonné</p>
            <p className="relative font-display text-5xl font-semibold">{PRIX.mensuel.montant}<span className="text-lg font-sans font-semibold text-attenue"> / mois</span></p>
            <ul className="relative space-y-2.5 text-texte/90">
              <li>✓ Chaque actu chiffrée et son calcul ajustable</li>
              <li>✓ Le graphique de ton P&amp;L, semaine après semaine</li>
              <li>✓ La lettre personnalisée du lundi</li>
              <li>✓ Toutes les archives recalculées pour toi</li>
            </ul>
            <Link href="/tarifs" className="relative inline-block rounded-full bg-accent text-fond px-6 py-3 font-bold">S&apos;abonner</Link>
          </div>
        </div>
      </section>

      {/* ---------- FAQ ---------- */}
      <section className="mx-auto max-w-3xl px-4 pt-24">
        <h2 className="text-3xl font-bold tracking-tight">Questions fréquentes</h2>
        <div className="mt-6 space-y-2">
          {FAQ.map((f) => (
            <details key={f.q} className="group rounded-3xl bg-panneau border border-ligne px-5 py-4 open:bg-panneau-2">
              <summary className="flex items-center justify-between gap-4 font-semibold">
                {f.q}
                <span className="grid place-items-center size-7 shrink-0 rounded-full bg-panneau-3 text-lg transition-transform group-open:rotate-45" aria-hidden>+</span>
              </summary>
              <p className="mt-3 text-attenue leading-relaxed">{f.r}</p>
            </details>
          ))}
        </div>
      </section>

      {/* ---------- Lettre ---------- */}
      <section className="mx-auto max-w-7xl px-4 pt-24">
        <div className="liseret rounded-[32px] bg-panneau p-8 sm:p-12 grid gap-6 lg:grid-cols-2 items-center">
          <div>
            <h2 className="font-display text-2xl sm:text-4xl font-semibold tracking-tight">La lettre du lundi, gratuite.</h2>
            <p className="mt-2 text-attenue">Cinq minutes de lecture, l&apos;essentiel de la semaine. Désinscription en un clic.</p>
          </div>
          <FormLettre sombre />
        </div>
      </section>
    </>
  );
}
