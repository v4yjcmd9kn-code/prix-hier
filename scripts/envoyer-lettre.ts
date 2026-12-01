// Envoie la lettre gratuite (édition générale) à tous les inscrits.
// Par défaut, n'envoie RIEN : écrit un aperçu HTML et compte les destinataires.
//
// Usage :
//   npm run envoyer-lettre                 → aperçu seulement (contenu/brouillons/lettre-apercu.html)
//   npm run envoyer-lettre -- --test toi@exemple.fr → envoie un seul e-mail de test
//   npm run envoyer-lettre -- --envoyer    → envoi réel à tous les inscrits
import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import { Resend } from "resend";
import { CATEGORIES_META } from "../lib/categories.ts";
import { jetonDesinscription } from "../lib/jeton.ts";
import type { Edition } from "../lib/types.ts";

try {
  process.loadEnvFile(".env.local");
} catch {}

const SITE = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
const EXPEDITEUR = process.env.LETTRE_EXPEDITEUR || "Mon Argent Cette Semaine <lettre@exemple.fr>";

const echap = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function derniereEdition(): Edition {
  const dossier = "contenu/editions";
  const eds = fs
    .readdirSync(dossier)
    .filter((f) => f.endsWith(".json"))
    .map((f) => JSON.parse(fs.readFileSync(path.join(dossier, f), "utf8")) as Edition)
    .filter((e) => e.relu)
    .sort((a, b) => b.slug.localeCompare(a.slug));
  if (!eds.length) throw new Error("Aucune édition relue dans contenu/editions.");
  return eds[0];
}

function html(e: Edition, email: string): string {
  const lienDesinscription = `${SITE}/api/lettre/desinscription?email=${encodeURIComponent(email)}&jeton=${jetonDesinscription(email)}`;
  const actus = e.actus
    .map(
      (a) => `
    <tr><td style="padding:18px 0;border-bottom:1px solid #e0d6c3">
      <div style="font-size:12px;color:#5a5247">${CATEGORIES_META[a.categorie].emoji} ${CATEGORIES_META[a.categorie].label}</div>
      <div style="font-family:Georgia,serif;font-size:20px;font-weight:bold;margin:6px 0">${echap(a.titre)}</div>
      <div style="font-size:15px;line-height:1.5">${echap(a.chapo)}</div>
      <div style="font-size:14px;color:#5a5247;margin-top:6px">${echap(a.exempleGeneral)}</div>
    </td></tr>`,
    )
    .join("");
  return `<!doctype html><html lang="fr"><body style="margin:0;background:#f6f1e7;font-family:-apple-system,Segoe UI,Roboto,sans-serif;color:#17140f">
  <table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px">
  <table width="100%" style="max-width:600px" cellpadding="0" cellspacing="0">
    <tr><td style="font-family:Georgia,serif;font-size:22px"><b>Mon Argent</b> <i>Cette Semaine</i></td></tr>
    <tr><td style="font-family:Georgia,serif;font-size:30px;font-weight:bold;padding-top:18px">${echap(e.titre)}</td></tr>
    <tr><td style="font-family:Georgia,serif;font-style:italic;font-size:17px;color:#5a5247;padding:10px 0 6px">${echap(e.edito)}</td></tr>
    <tr><td style="padding:16px 0"><a href="${SITE}/ma-semaine" style="display:inline-block;background:#1c2540;color:#fff;text-decoration:none;padding:12px 22px;border-radius:99px;font-weight:bold">Combien ça change pour moi ?</a></td></tr>
    ${actus}
    <tr><td style="font-size:12px;color:#5a5247;padding-top:22px;line-height:1.5">
      Information, pas conseil : ces contenus ne constituent pas un conseil en investissement ni un conseil fiscal personnalisé.<br>
      <a href="${SITE}/editions/${e.slug}" style="color:#5a5247">Lire en ligne avec les sources</a> · <a href="${lienDesinscription}" style="color:#5a5247">Se désinscrire</a>
    </td></tr>
  </table></td></tr></table></body></html>`;
}

const e = derniereEdition();
const args = process.argv.slice(2);
const sujet = `${e.titre} : ce qui change pour ton argent`;

if (args[0] === "--test" && args[1]) {
  if (!process.env.RESEND_API_KEY) throw new Error("Il manque RESEND_API_KEY dans .env.local.");
  const r = await new Resend(process.env.RESEND_API_KEY).emails.send({ from: EXPEDITEUR, to: args[1], subject: `[TEST] ${sujet}`, html: html(e, args[1]) });
  console.log(r.error ? `✗ ${r.error.message}` : `✓ E-mail de test envoyé à ${args[1]}`);
  process.exit(0);
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const cle = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
let inscrits: string[] = [];
if (url && cle) {
  const sb = createClient(url, cle, { auth: { persistSession: false } });
  const { data, error } = await sb.from("inscrits_lettre").select("email").eq("desinscrit", false);
  if (error) throw new Error(error.message);
  inscrits = (data ?? []).map((x) => x.email as string);
}

if (!args.includes("--envoyer")) {
  fs.mkdirSync("contenu/brouillons", { recursive: true });
  fs.writeFileSync("contenu/brouillons/lettre-apercu.html", html(e, "apercu@exemple.fr"));
  console.log(`Aperçu écrit dans contenu/brouillons/lettre-apercu.html (${e.titre}).`);
  console.log(`${inscrits.length} inscrit(s). Rien n'a été envoyé. Ajoute --envoyer pour l'envoi réel.`);
  process.exit(0);
}

if (!process.env.RESEND_API_KEY) throw new Error("Il manque RESEND_API_KEY dans .env.local.");
const resend = new Resend(process.env.RESEND_API_KEY);
let ok = 0;
for (const email of inscrits) {
  const lien = `${SITE}/api/lettre/desinscription?email=${encodeURIComponent(email)}&jeton=${jetonDesinscription(email)}`;
  const r = await resend.emails.send({
    from: EXPEDITEUR,
    to: email,
    subject: sujet,
    html: html(e, email),
    headers: { "List-Unsubscribe": `<${lien}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
  });
  if (r.error) console.log(`✗ ${email} : ${r.error.message}`);
  else ok++;
  await new Promise((res) => setTimeout(res, 600)); // reste sous la limite d'envoi de Resend
}
console.log(`✓ ${ok}/${inscrits.length} lettres envoyées.`);
