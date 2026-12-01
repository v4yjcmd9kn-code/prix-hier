// Tout ce qui dépend d'un compte externe est optionnel : sans clé, le site tourne en « mode démo ».

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
export const NOM_SITE = "Mon Argent Cette Semaine";

export const PRIX = {
  mensuel: { montant: "4,90 €", periode: "par mois" },
  annuel: { montant: "49 €", periode: "par an", note: "soit 2 mois offerts" },
};

export const supabaseUrl = () => process.env.NEXT_PUBLIC_SUPABASE_URL || "";
export const supabaseCleePublique = () =>
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
export const supabaseCleeSecrete = () => process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || "";

export const supabaseConfigure = () => Boolean(supabaseUrl() && supabaseCleePublique());
export const stripeConfigure = () =>
  Boolean(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_PRICE_MENSUEL && supabaseConfigure() && supabaseCleeSecrete());

/** Mode démo : tant que le paiement n'est pas branché, l'abonnement s'active d'un clic (cookie) pour tester. */
export const modeDemo = () => !stripeConfigure();
