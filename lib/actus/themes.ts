// Thèmes du fil d'actus et repérage automatique (par mots-clés) du thème et du marché lié à un titre.

export const THEMES = ["bourse", "taux", "epargne", "immobilier", "energie", "impots", "conso", "emploi", "retraite", "crypto"] as const;
export type Theme = (typeof THEMES)[number];

export const THEMES_META: Record<Theme, { label: string; couleur: string }> = {
  bourse: { label: "Bourse", couleur: "#2f62ff" },
  taux: { label: "Taux & BCE", couleur: "#5b4cf0" },
  epargne: { label: "Épargne", couleur: "#00875a" },
  immobilier: { label: "Immobilier", couleur: "#b45309" },
  energie: { label: "Énergie", couleur: "#ff6a1a" },
  impots: { label: "Impôts", couleur: "#be185d" },
  conso: { label: "Prix & conso", couleur: "#0e7490" },
  emploi: { label: "Emploi", couleur: "#4d7c0f" },
  retraite: { label: "Retraite", couleur: "#7c3aed" },
  crypto: { label: "Crypto", couleur: "#d97706" },
};

const sansAccents = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

const MOTS: Record<Theme, RegExp> = {
  bourse: /\b(bourse|cac ?40|wall street|nasdaq|s&p ?500|dow jones|actions?|indices?|actionnaires?|dividendes?|introduction en bourse|valeurs?)\b/,
  taux: /\b(bce|banque centrale|taux directeurs?|fed|reserve federale|lagarde|powell|obligations?|oat|taux d'interet)\b/,
  epargne: /\b(livrets?|epargne|epargnants?|assurance[- ]vie|pea|per|lep|ldds|placements?|scpi)\b/,
  immobilier: /\b(immobili\w*|credits? immo\w*|prets?|loyers?|logements?|proprietaires?|locataires?|apl|notaires?|dpe)\b/,
  energie: /\b(electricite|gaz|carburants?|essence|gazole|diesel|petrole|baril|energie|fioul|edf|engie|totalenergies|nucleaire)\b/,
  impots: /\b(impots?|fiscal\w*|taxes?|tva|declaration de revenus|prelevements?|loi de finances|plf|budget)\b/,
  conso: /\b(inflation|prix|consommation|pouvoir d'achat|courses|supermarches?|insee|soldes|tarifs?)\b/,
  emploi: /\b(emplois?|chomage|salaires?|smic|salaries|licenciements?|embauches?|france travail|recrutements?)\b/,
  retraite: /\b(retraites?|pensions?|agirc|arrco|cnav|retraites)\b/,
  crypto: /\b(bitcoin|cryptos?|cryptomonnaies?|cryptoactifs?|ether|ethereum|blockchain|stablecoins?)\b/,
};

const INSTRUMENTS_MOTS: [string, RegExp][] = [
  ["btc", /\b(bitcoin|btc)\b/],
  ["eth", /\b(ether|ethereum)\b/],
  ["brent", /\b(petrole|baril|brent|opep)\b/],
  ["or", /(\bl'or\b|cours de l'or|once d'or|metal jaune)/],
  ["eurusd", /(euro.?dollar|\bdollar\b|billet vert)/],
  ["cac40", /\b(cac ?40|bourse de paris)\b/],
  ["sp500", /\b(wall street|s&p ?500|dow jones)\b/],
  ["nasdaq", /\b(nasdaq|nvidia|valeurs technologiques)\b/],
  ["dax", /\b(dax|bourse de francfort)\b/],
  ["eurostoxx50", /\b(euro ?stoxx)\b/],
];

/** Jusqu'à 2 thèmes, par ordre d'apparition des mots-clés dans le titre puis le résumé. */
export function reperer(titre: string, resume = ""): { themes: Theme[]; instrument: string | null } {
  const t = sansAccents(titre);
  const r = sansAccents(resume);
  const trouves = THEMES.map((th) => {
    const mt = t.search(MOTS[th]);
    const mr = r.search(MOTS[th]);
    return { th, rang: mt >= 0 ? mt : mr >= 0 ? 1000 + mr : -1 };
  })
    .filter((x) => x.rang >= 0)
    .sort((a, b) => a.rang - b.rang)
    .map((x) => x.th);
  const instrument = INSTRUMENTS_MOTS.find(([, re]) => re.test(t))?.[0] ?? INSTRUMENTS_MOTS.find(([, re]) => re.test(r))?.[0] ?? null;
  return { themes: trouves.slice(0, 2), instrument };
}
