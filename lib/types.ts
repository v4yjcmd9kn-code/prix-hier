// Types partagés par le site, l'API et les scripts.
// Le schéma des éditions (avec validation) est dans lib/schema.ts.

export const LOGEMENTS = ["locataire", "proprietaire", "heberge"] as const;
export const CREDITS = ["aucun", "fixe", "variable"] as const;
export const EPARGNES = ["livretA", "ldds", "lep", "pel", "assuranceVie", "pea", "per", "crypto"] as const;
export const STATUTS = ["salarie", "fonctionnaire", "independant", "retraite", "etudiant", "sansEmploi"] as const;
export const VOITURES = ["aucune", "thermique", "electrique"] as const;
export const CHAUFFAGES = ["electricite", "gaz", "autre"] as const;
export const CATEGORIES = [
  "epargne",
  "credit",
  "logement",
  "energie",
  "transport",
  "travail",
  "famille",
  "impots",
  "retraite",
  "sante",
] as const;
export const CERTITUDES = ["officiel", "prevu", "a_confirmer"] as const;

export const CHAMPS = [
  "livretA",
  "ldds",
  "lep",
  "pel",
  "assuranceVie",
  "loyer",
  "loyerPercu",
  "capitalRestant",
  "dureeRestante",
  "tauxCredit",
  "revenuNet",
  "factureElec",
  "factureGaz",
  "pension",
  "kmAnnuels",
  "consoL100",
] as const;

export type Logement = (typeof LOGEMENTS)[number];
export type Credit = (typeof CREDITS)[number];
export type Epargne = (typeof EPARGNES)[number];
export type Statut = (typeof STATUTS)[number];
export type Voiture = (typeof VOITURES)[number];
export type Chauffage = (typeof CHAUFFAGES)[number];
export type Categorie = (typeof CATEGORIES)[number];
export type Certitude = (typeof CERTITUDES)[number];
export type Champ = (typeof CHAMPS)[number];

export type Profil = {
  logement: Logement | null;
  bailleur: boolean;
  credit: Credit | null;
  epargne: Epargne[];
  statut: Statut | null;
  enfants: number;
  voiture: Voiture | null;
  chauffage: Chauffage | null;
  montants: Partial<Record<Champ, number>>;
};

/** Conditions : toutes les clés présentes doivent être vraies ; une liste = « l'un de ». Objet vide = tout le monde. */
export type Concerne = {
  logement?: Logement[];
  bailleur?: boolean;
  credit?: Credit[];
  epargne?: Epargne[];
  statut?: Statut[];
  enfantsMin?: number;
  voiture?: Voiture[];
  chauffage?: Chauffage[];
};

export type Calcul =
  | { type: "pourcentage"; champs: Champ[]; taux: number; multiplicateur: number }
  | { type: "fixe"; montant: number; parEnfant: boolean }
  | { type: "credit"; variationPoints: number }
  | { type: "carburant"; variationCentimesLitre: number }
  | { type: "info" };

export type Impact = {
  concerne: Concerne;
  libelle: string;
  calcul: Calcul;
};

export type Source = { nom: string; url: string };

export type Actu = {
  id: string;
  titre: string;
  chapo: string;
  explication: string;
  categorie: Categorie;
  dateEffet: string | null;
  certitude: Certitude;
  sources: Source[];
  impacts: Impact[];
  exempleGeneral: string;
};

export type Edition = {
  slug: string;
  titre: string;
  publieLe: string;
  relu: boolean;
  exemple: boolean;
  edito: string;
  actus: Actu[];
  /** Ajouté au chargement : édition pas encore relue, visible seulement sur les aperçus de relecture. */
  brouillon?: boolean;
};

/** Ce que l'API renvoie pour une actu, une fois croisée avec un profil. */
export type ImpactCalcule = {
  libelle: string;
  montant: number | null; // €/an, positif = bon pour toi ; null = pas chiffrable
  formule: string;
  champs: Champ[];
};

export type ActuPerso = {
  id: string;
  titre: string;
  chapo: string;
  categorie: Categorie;
  certitude: Certitude;
  dateEffet: string | null;
  concerne: boolean;
  verrouille: boolean;
  // Présents seulement si non verrouillé :
  explication?: string;
  sources?: Source[];
  impacts?: ImpactCalcule[];
  calculs?: Impact[]; // paramètres bruts, pour recalculer en direct quand on bouge un curseur
  total?: number | null;
};

export type ReponseMaSemaine = {
  edition: { slug: string; titre: string; exemple: boolean; edito: string; brouillon?: boolean };
  editionsDisponibles: { slug: string; titre: string }[];
  premium: boolean;
  modeDemo: boolean;
  nbConcernees: number;
  total: number; // €/an, somme des impacts chiffrés qui te concernent
  actus: ActuPerso[];
};
