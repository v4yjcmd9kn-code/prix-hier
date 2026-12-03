// Les instruments suivis, et ce que leurs mouvements changent concrètement pour un particulier.
// Pédagogie uniquement : jamais de conseil d'achat ou de vente.

export type TypeInstrument = "indice" | "devise" | "matiere" | "crypto";
export type Periode = "1J" | "5J" | "1M" | "6M" | "YTD" | "1A" | "5A";
export const PERIODES: Periode[] = ["1J", "5J", "1M", "6M", "YTD", "1A", "5A"];
export const NOM_PERIODE: Record<Periode, string> = { "1J": "1J", "5J": "5J", "1M": "1M", "6M": "6M", YTD: "1er janv.", "1A": "1A", "5A": "5A" };
export const LIBELLE_PERIODE: Record<Periode, string> = {
  "1J": "aujourd'hui",
  "5J": "sur 5 jours",
  "1M": "sur 1 mois",
  "6M": "sur 6 mois",
  YTD: "depuis le 1er janvier",
  "1A": "sur 1 an",
  "5A": "sur 5 ans",
};

/** Nombre de jours écoulés depuis le 1er janvier (au moins 2, pour tracer une courbe). */
export function joursDepuisJanvier(maintenant = new Date()): number {
  const debut = Date.UTC(maintenant.getUTCFullYear(), 0, 1);
  return Math.max(2, Math.ceil((maintenant.getTime() - debut) / 86_400_000));
}

export type Instrument = {
  id: string;
  nom: string;
  court: string;
  type: TypeInstrument;
  source: "yahoo" | "binance";
  symbole: string; // symbole chez la source
  unite: string; // « pts », « $ », « € »…
  decimales: number;
  base: number; // ordre de grandeur, pour la simulation hors ligne
  volatilite: number; // écart-type journalier approximatif (simulation)
  couleur: string; // pastille de l'icône
  initiales: string;
  pourToi: string; // ce que ça change pour ton argent
  liens?: { texte: string; href: string }[];
};

export const INSTRUMENTS: Instrument[] = [
  {
    id: "cac40", nom: "CAC 40", court: "CAC 40", type: "indice", source: "yahoo", symbole: "^FCHI", unite: "pts", decimales: 2, base: 8050, volatilite: 0.011, couleur: "#4f7cff", initiales: "FR",
    pourToi: "Les 40 plus grandes entreprises cotées à Paris. Si tu as un PEA, de l'assurance vie en unités de compte, un PER ou de l'épargne salariale investie en actions, une partie de ton épargne suit ce type de mouvements. Sur un livret, rien ne change.",
  },
  {
    id: "eurostoxx50", nom: "Euro Stoxx 50", court: "Euro Stoxx", type: "indice", source: "yahoo", symbole: "^STOXX50E", unite: "pts", decimales: 2, base: 5600, volatilite: 0.011, couleur: "#2f5bd3", initiales: "EU",
    pourToi: "Les 50 géants de la zone euro. C'est l'indice de référence de nombreux fonds proposés dans les contrats d'assurance vie et les PER.",
  },
  {
    id: "dax", nom: "DAX", court: "DAX", type: "indice", source: "yahoo", symbole: "^GDAXI", unite: "pts", decimales: 2, base: 24000, volatilite: 0.012, couleur: "#e0b400", initiales: "DE",
    pourToi: "La Bourse allemande, premier partenaire commercial de la France. Sa santé donne le pouls de l'industrie européenne.",
  },
  {
    id: "sp500", nom: "S&P 500", court: "S&P 500", type: "indice", source: "yahoo", symbole: "^GSPC", unite: "pts", decimales: 2, base: 6800, volatilite: 0.01, couleur: "#e2483d", initiales: "US",
    pourToi: "Les 500 plus grandes entreprises américaines. Beaucoup de fonds « monde » en assurance vie ou en PER y sont investis à plus de 60 %. Attention : en euros, ta performance dépend aussi du cours du dollar.",
  },
  {
    id: "nasdaq", nom: "Nasdaq 100", court: "Nasdaq", type: "indice", source: "yahoo", symbole: "^NDX", unite: "pts", decimales: 2, base: 25000, volatilite: 0.014, couleur: "#22b8cf", initiales: "NQ",
    pourToi: "Les géants de la tech américaine. Très présents dans les fonds « monde » : ils pèsent lourd dans la performance de nombreux contrats.",
  },
  {
    id: "eurusd", nom: "Euro / Dollar", court: "EUR/USD", type: "devise", source: "yahoo", symbole: "EURUSD=X", unite: "$", decimales: 4, base: 1.16, volatilite: 0.004, couleur: "#9b7bff", initiales: "€$",
    pourToi: "Quand l'euro monte face au dollar, tes voyages hors zone euro, tes achats en dollars et une partie des produits importés coûtent un peu moins cher. Tes fonds investis aux États-Unis valent en revanche un peu moins en euros.",
    liens: [{ texte: "Voir l'impact sur ton budget", href: "/ma-semaine" }],
  },
  {
    id: "brent", nom: "Pétrole Brent", court: "Brent", type: "matiere", source: "yahoo", symbole: "BZ=F", unite: "$", decimales: 2, base: 64, volatilite: 0.02, couleur: "#3b3f47", initiales: "OIL",
    pourToi: "Le prix du baril se répercute à la pompe avec quelques semaines de décalage, et plus lentement sur le fioul. Une baisse durable de 10 % du Brent fait en général baisser le litre de quelques centimes.",
    liens: [{ texte: "Calculer ton budget carburant", href: "/ma-semaine" }],
  },
  {
    id: "or", nom: "Or", court: "Or", type: "matiere", source: "yahoo", symbole: "GC=F", unite: "$", decimales: 2, base: 4100, volatilite: 0.012, couleur: "#d4a72c", initiales: "AU",
    pourToi: "Valeur refuge : l'or monte souvent quand les marchés ont peur. Il ne verse ni intérêt ni dividende. Sa vente par un particulier est soumise à une fiscalité spécifique.",
  },
  {
    id: "btc", nom: "Bitcoin", court: "BTC", type: "crypto", source: "binance", symbole: "BTCEUR", unite: "€", decimales: 0, base: 78000, volatilite: 0.03, couleur: "#f7931a", initiales: "₿",
    pourToi: "Actif très volatil, qui peut perdre une grande partie de sa valeur en quelques jours. Les plus-values de cession sont imposables (flat tax). Nous ne donnons aucun avis d'achat ou de vente.",
  },
  {
    id: "eth", nom: "Ether", court: "ETH", type: "crypto", source: "binance", symbole: "ETHEUR", unite: "€", decimales: 2, base: 2600, volatilite: 0.04, couleur: "#627eea", initiales: "Ξ",
    pourToi: "Deuxième cryptoactif mondial, encore plus volatil que le bitcoin. Même fiscalité. Aucun avis d'achat ou de vente.",
  },
];

export const instrumentParId = (id: string) => INSTRUMENTS.find((i) => i.id === id);

export type Cotation = {
  id: string;
  prix: number;
  reference: number; // clôture de la veille (ou il y a 24 h pour les cryptos)
  haut: number | null;
  bas: number | null;
  ouverture: number | null;
  spark: number[];
  maj: number; // horodatage ms
  ouvert: boolean;
  simule: boolean;
};

export type Bougie = { t: number; o: number; h: number; l: number; c: number; v: number };

export type Historique = { id: string; periode: Periode; bougies: Bougie[]; simule: boolean; reference: number | null };

export const variationPct = (c: Pick<Cotation, "prix" | "reference">) => (c.reference ? ((c.prix - c.reference) / c.reference) * 100 : 0);

/** Format de prix adapté à l'instrument. */
export function fmtPrix(inst: Instrument, v: number): string {
  const n = new Intl.NumberFormat("fr-FR", { minimumFractionDigits: inst.decimales, maximumFractionDigits: inst.decimales }).format(v);
  if (inst.unite === "pts") return n;
  if (inst.unite === "€") return `${n} €`;
  return `${n} $`;
}

export const fmtPct = (v: number) =>
  `${v > 0 ? "+" : v < 0 ? "−" : ""}${new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Math.abs(v))} %`;

/** Bourse de Paris : 9 h – 17 h 30, du lundi au vendredi (hors jours fériés). */
export function marcheOuvert(type: TypeInstrument, maintenant = new Date()): boolean {
  if (type === "crypto") return true;
  const paris = new Date(maintenant.toLocaleString("en-US", { timeZone: "Europe/Paris" }));
  const jour = paris.getDay();
  const minutes = paris.getHours() * 60 + paris.getMinutes();
  if (type === "devise") return !(jour === 6 || (jour === 0 && minutes < 23 * 60) || (jour === 5 && minutes > 23 * 60));
  if (jour === 0 || jour === 6) return false;
  return minutes >= 9 * 60 && minutes < 17 * 60 + 30;
}
