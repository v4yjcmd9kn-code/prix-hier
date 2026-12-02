import { correspond } from "./profil.ts";
import { calculer, totalImpacts } from "./impact.ts";
import type { ActuPerso, Edition, Profil, ReponseMaSemaine } from "./types.ts";

/**
 * Croise une édition avec un profil.
 * Non abonné : le total et la liste des actus qui te concernent sont visibles,
 * mais seul le détail de la plus importante (chiffrée) est débloqué.
 */
export function personnaliser(
  edition: Edition,
  profil: Profil,
  opts: { premium: boolean; modeDemo: boolean; editionsDisponibles: { slug: string; titre: string }[] },
): ReponseMaSemaine {
  const brutes = edition.actus.map((a) => {
    const impactsQuiMeConcernent = a.impacts.filter((i) => correspond(profil, i.concerne));
    const calcules = impactsQuiMeConcernent.map((i) => calculer(profil, i));
    return { a, impactsQuiMeConcernent, calcules, total: totalImpacts(calcules), concerne: calcules.length > 0 };
  });

  // Les actus qui te concernent d'abord, les plus gros montants en tête.
  brutes.sort((x, y) => {
    if (x.concerne !== y.concerne) return x.concerne ? -1 : 1;
    return Math.abs(y.total ?? 0) - Math.abs(x.total ?? 0);
  });

  let teaserDonne = false;
  const actus: ActuPerso[] = brutes.map(({ a, impactsQuiMeConcernent, calcules, total, concerne }) => {
    let verrouille = false;
    // Les actus « à savoir » (sans montant) restent lisibles par tous.
    if (concerne && !opts.premium && total !== null) {
      if (teaserDonne) verrouille = true;
      else teaserDonne = true;
    }
    const base = { id: a.id, titre: a.titre, chapo: a.chapo, categorie: a.categorie, certitude: a.certitude, dateEffet: a.dateEffet, concerne, verrouille };
    if (verrouille) return base;
    return {
      ...base,
      explication: a.explication,
      sources: a.sources,
      impacts: calcules,
      calculs: concerne ? impactsQuiMeConcernent : undefined,
      total,
    };
  });

  const concernees = brutes.filter((b) => b.concerne);
  return {
    edition: { slug: edition.slug, titre: edition.titre, exemple: edition.exemple, edito: edition.edito, brouillon: edition.brouillon },
    editionsDisponibles: opts.editionsDisponibles,
    premium: opts.premium,
    modeDemo: opts.modeDemo,
    nbConcernees: concernees.length,
    total: concernees.reduce((s, b) => s + (b.total ?? 0), 0),
    actus,
  };
}
