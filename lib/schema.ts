// Schéma d'une édition, avec validation (zod). Sert au script de vérification et à la rédaction IA.
import { z } from "zod";
import { CATEGORIES, CERTITUDES, CHAMPS, CHAUFFAGES, CREDITS, EPARGNES, LOGEMENTS, STATUTS, VOITURES } from "./types.ts";

export const SchemaConcerne = z
  .object({
    logement: z.array(z.enum(LOGEMENTS)).optional(),
    bailleur: z.boolean().optional(),
    credit: z.array(z.enum(CREDITS)).optional(),
    epargne: z.array(z.enum(EPARGNES)).optional(),
    statut: z.array(z.enum(STATUTS)).optional(),
    enfantsMin: z.number().int().optional(),
    voiture: z.array(z.enum(VOITURES)).optional(),
    chauffage: z.array(z.enum(CHAUFFAGES)).optional(),
  })
  .strict();

export const SchemaCalcul = z.discriminatedUnion("type", [
  z.object({ type: z.literal("pourcentage"), champs: z.array(z.enum(CHAMPS)).min(1), taux: z.number(), multiplicateur: z.number() }).strict(),
  z.object({ type: z.literal("fixe"), montant: z.number(), parEnfant: z.boolean() }).strict(),
  z.object({ type: z.literal("credit"), variationPoints: z.number() }).strict(),
  z.object({ type: z.literal("carburant"), variationCentimesLitre: z.number() }).strict(),
  z.object({ type: z.literal("info") }).strict(),
]);

export const SchemaActu = z
  .object({
    id: z.string().regex(/^[a-z0-9-]+$/, "identifiant en minuscules-avec-tirets"),
    titre: z.string().min(10).max(120),
    chapo: z.string().min(20).max(300),
    explication: z.string().min(40),
    categorie: z.enum(CATEGORIES),
    dateEffet: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
    certitude: z.enum(CERTITUDES),
    sources: z.array(z.object({ nom: z.string(), url: z.string().url() }).strict()).min(1),
    impacts: z.array(z.object({ concerne: SchemaConcerne, libelle: z.string(), calcul: SchemaCalcul }).strict()).min(1),
    exempleGeneral: z.string(),
  })
  .strict();

export const SchemaEdition = z
  .object({
    slug: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "le slug est la date du lundi : AAAA-MM-JJ"),
    titre: z.string(),
    publieLe: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    relu: z.boolean(),
    exemple: z.boolean(),
    edito: z.string(),
    actus: z.array(SchemaActu).min(1),
  })
  .strict();
