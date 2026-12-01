import Link from "next/link";
import DemoCarte from "@/components/DemoCarte";
import FormLettre from "@/components/FormLettre";
import Quiz from "@/components/Quiz";
import { CATEGORIES_META } from "@/lib/categories";
import { PRIX, SITE_URL, NOM_SITE } from "@/lib/config";
import { derniereEdition } from "@/lib/editions";

const TICKETS = [
  { t: "Livret A", m: "−12 €/an", bon: false, r: "-4deg", pos: "top-0 left-2" },
  { t: "Plein d'essence", m: "+39 €/an", bon: true, r: "3deg", pos: "top-24 right-0" },
  { t: "Loyer révisé", m: "−99 €/an", bon: false, r: "-2deg", pos: "top-52 left-8" },
  { t: "Crédit variable", m: "+223 €/an", bon: true, r: "4deg", pos: "top-80 right-6" },
];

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

export default function Accueil() {
  const edition = derniereEdition();
  const titres = edition?.actus.map((a) => ({ id: a.id, titre: a.titre, emoji: CATEGORIES_META[a.categorie].emoji })) ?? [];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: NOM_SITE,
    url: SITE_URL,
    inLanguage: "fr-FR",
    description: "L'actualité économique qui touche ton portefeuille, chiffrée en euros pour ta situation.",
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* ---------- Une ---------- */}
      <section className="overflow-x-clip mx-auto max-w-6xl px-4 pt-10 sm:pt-16 pb-12 grid gap-12 lg:grid-cols-[1.25fr_1fr] items-center">
        <div className="space-y-6">
          <p className="apparait inline-flex items-center gap-2 rounded-full border border-filet bg-carte px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.14em]">
            <span className="size-2 rounded-full bg-gain animate-pulse" aria-hidden />
            {edition ? edition.titre : "Chaque lundi"}
          </p>
          <h1 className="apparait font-titre text-[2.6rem] leading-[1.05] sm:text-6xl lg:text-7xl font-semibold tracking-tight text-balance" style={{ animationDelay: "60ms" }}>
            L&apos;actu éco, recalculée pour <span className="surligne italic">ton</span> compte en banque.
          </h1>
          <p className="apparait text-lg sm:text-xl text-encre-2 max-w-xl leading-relaxed" style={{ animationDelay: "120ms" }}>
            Taux du Livret A, révision de ton loyer, tarif de l&apos;électricité, impôts… Chaque semaine, seulement ce qui te concerne, avec ce que ça change <strong className="text-encre">en euros, pour toi</strong>.
          </p>
          <div className="apparait flex flex-wrap gap-3" style={{ animationDelay: "180ms" }}>
            <a href="#profil" className="rounded-full bg-encre text-papier px-7 py-3.5 font-semibold text-lg hover:opacity-90 transition">
              Calculer ma semaine · 30 s
            </a>
            {edition && (
              <Link href={`/editions/${edition.slug}`} className="rounded-full border-2 border-encre px-6 py-3 font-semibold hover:bg-papier-2 transition">
                Lire l&apos;édition gratuite
              </Link>
            )}
          </div>
          <p className="apparait text-sm text-encre-2" style={{ animationDelay: "240ms" }}>
            Sans inscription · Sources officielles · Relu par un humain
          </p>
        </div>

        {/* Tickets (mobile : en ligne, bureau : qui flottent) */}
        <div className="sm:hidden -mt-2 grid grid-cols-2 gap-3" aria-hidden>
          {TICKETS.map((t, i) => (
            <div key={t.t} className="apparait rounded-2xl border border-filet bg-carte p-3.5 shadow-[0_12px_30px_-18px_rgba(0,0,0,0.35)]" style={{ animationDelay: `${300 + i * 90}ms`, transform: `rotate(${t.r})` }}>
              <p className="font-titre font-semibold leading-tight">{t.t}</p>
              <p className={`mt-1 chiffres text-xl font-bold ${t.bon ? "text-gain" : "text-perte"}`}>{t.m}</p>
            </div>
          ))}
        </div>
        <div className="relative h-[420px] hidden sm:block" aria-hidden>
          {TICKETS.map((t, i) => (
            <div
              key={t.t}
              className={`flotte absolute ${t.pos} w-64 rounded-2xl border border-filet bg-carte p-4 shadow-[0_20px_40px_-20px_rgba(0,0,0,0.35)]`}
              style={{ ["--r" as string]: t.r, animationDelay: `${i * -1.4}s` }}
            >
              <p className="text-xs uppercase tracking-wider text-encre-2">Cette semaine</p>
              <p className="font-titre text-lg font-semibold">{t.t}</p>
              <p className={`mt-1 chiffres text-2xl font-bold ${t.bon ? "text-gain" : "text-perte"}`}>{t.m}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- Bandeau défilant ---------- */}
      {titres.length > 0 && (
        <div className="border-y border-filet bg-encre text-papier overflow-hidden" aria-label="Au sommaire cette semaine">
          <div className="defile flex w-max gap-10 py-3 text-sm font-medium whitespace-nowrap">
            {[...titres, ...titres].map((t, i) => (
              <span key={t.id + i} className="flex items-center gap-2" aria-hidden={i >= titres.length}>
                <span>{t.emoji}</span>
                {t.titre}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* ---------- Le parcours ---------- */}
      <section id="profil" className="mx-auto max-w-6xl px-4 pt-20 scroll-mt-20">
        <div className="max-w-2xl mb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-encre-2">Essaie maintenant</p>
          <h2 className="font-titre text-4xl sm:text-5xl font-semibold mt-2 text-balance">Huit questions. Ton chiffre de la semaine.</h2>
          <p className="text-encre-2 text-lg mt-3">Coche ta situation : l&apos;aperçu à droite se met à jour à chaque réponse.</p>
        </div>
        <Quiz variante="accueil" />
      </section>

      {/* ---------- Comment ça marche ---------- */}
      <section className="mx-auto max-w-6xl px-4 pt-24">
        <h2 className="font-titre text-4xl sm:text-5xl font-semibold max-w-2xl text-balance">Fini l&apos;actu qui ne te dit pas ce que ça change pour toi.</h2>
        <ol className="mt-10 grid gap-5 md:grid-cols-3">
          {[
            { n: "1", t: "Tu décris ta situation", d: "Locataire ou propriétaire, livrets, crédit, voiture, enfants… En 30 secondes, sans donner ton nom." },
            { n: "2", t: "On trie l'actu pour toi", d: "Chaque semaine, on lit les textes officiels et on garde ce qui touche les ménages." },
            { n: "3", t: "Tu vois l'impact en euros", d: "Chaque actu qui te concerne arrive avec son montant, son calcul détaillé et ses sources." },
          ].map((e) => (
            <li key={e.n} className="rounded-3xl border border-filet bg-carte p-6 space-y-3">
              <span className="font-titre text-5xl font-semibold text-encre-2/40">{e.n}</span>
              <h3 className="font-titre text-2xl font-semibold">{e.t}</h3>
              <p className="text-encre-2 leading-relaxed">{e.d}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* ---------- Démo interactive ---------- */}
      <section className="mx-auto max-w-6xl px-4 pt-24 grid gap-10 lg:grid-cols-2 items-center">
        <div className="space-y-4">
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-encre-2">Touche à tout</p>
          <h2 className="font-titre text-4xl sm:text-5xl font-semibold text-balance">Tes chiffres, pas ceux d&apos;un « ménage moyen ».</h2>
          <p className="text-encre-2 text-lg leading-relaxed">
            Bouge les curseurs : chaque montant se recalcule sous tes yeux. Le calcul est toujours affiché en clair, pour que tu puisses le vérifier.
          </p>
        </div>
        <DemoCarte />
      </section>

      {/* ---------- Sources ---------- */}
      <section className="mx-auto max-w-6xl px-4 pt-24">
        <div className="rounded-3xl bg-papier-2 p-6 sm:p-10">
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-encre-2">Nos sources, toujours citées</p>
          <ul className="mt-5 flex flex-wrap gap-x-8 gap-y-3 font-titre text-xl sm:text-2xl">
            {["Légifrance", "BOFiP", "Urssaf", "Banque de France", "Insee", "service-public.fr", "CRE"].map((s) => (
              <li key={s} className="text-encre/80">{s}</li>
            ))}
          </ul>
          <p className="mt-6 text-encre-2 max-w-2xl">
            Une IA nous aide à lire les textes officiels et à préparer l&apos;édition. Un humain vérifie chaque chiffre avant publication. <Link href="/methode" className="underline underline-offset-4 font-medium text-encre">Notre méthode</Link>
          </p>
        </div>
      </section>

      {/* ---------- Tarifs ---------- */}
      <section className="mx-auto max-w-6xl px-4 pt-24">
        <h2 className="font-titre text-4xl sm:text-5xl font-semibold text-balance">Moins cher qu&apos;un café par semaine.</h2>
        <div className="mt-8 grid gap-5 md:grid-cols-2 max-w-4xl">
          <div className="rounded-3xl border border-filet bg-carte p-7 space-y-4">
            <p className="font-semibold">Gratuit</p>
            <p className="font-titre text-5xl font-semibold">0 €</p>
            <ul className="space-y-2 text-encre-2">
              <li>✓ L&apos;édition générale chaque lundi</li>
              <li>✓ Ton chiffre total de la semaine</li>
              <li>✓ Le détail de l&apos;actu la plus importante pour toi</li>
            </ul>
          </div>
          <div className="rounded-3xl bg-nuit text-white p-7 space-y-4 relative overflow-hidden">
            <div aria-hidden className="absolute -right-10 -top-10 size-40 rounded-full bg-surligneur/25 blur-2xl" />
            <p className="font-semibold">Abonné</p>
            <p className="font-titre text-5xl font-semibold">{PRIX.mensuel.montant}<span className="text-lg font-sans font-normal text-white/70"> / mois</span></p>
            <ul className="space-y-2 text-white/85">
              <li>✓ Toutes tes actus avec leur montant en euros</li>
              <li>✓ Les calculs détaillés et ajustables</li>
              <li>✓ La lettre personnalisée du lundi</li>
              <li>✓ Toutes les archives, recalculées pour toi</li>
            </ul>
            <Link href="/tarifs" className="inline-block rounded-full bg-surligneur text-[#17140f] px-6 py-3 font-semibold">S&apos;abonner</Link>
          </div>
        </div>
      </section>

      {/* ---------- FAQ ---------- */}
      <section className="mx-auto max-w-3xl px-4 pt-24">
        <h2 className="font-titre text-4xl font-semibold">Questions fréquentes</h2>
        <div className="mt-6 divide-y divide-filet border-y border-filet">
          {FAQ.map((f) => (
            <details key={f.q} className="group py-4">
              <summary className="flex items-center justify-between gap-4 font-semibold text-lg">
                {f.q}
                <span className="text-2xl transition-transform group-open:rotate-45" aria-hidden>+</span>
              </summary>
              <p className="mt-3 text-encre-2 leading-relaxed">{f.r}</p>
            </details>
          ))}
        </div>
      </section>

      {/* ---------- Lettre ---------- */}
      <section className="mx-auto max-w-6xl px-4 pt-24">
        <div className="rounded-3xl bg-nuit text-white p-8 sm:p-12 grid gap-6 lg:grid-cols-2 items-center">
          <div>
            <h2 className="font-titre text-3xl sm:text-4xl font-semibold">La lettre du lundi, gratuite.</h2>
            <p className="mt-2 opacity-75">Cinq minutes de lecture, l&apos;essentiel de la semaine. Désinscription en un clic.</p>
          </div>
          <FormLettre sombre />
        </div>
      </section>
    </>
  );
}
