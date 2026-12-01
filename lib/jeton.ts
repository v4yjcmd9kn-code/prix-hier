import { createHmac, timingSafeEqual } from "node:crypto";

/** Jeton de désinscription : prouve que le lien vient bien de notre e-mail. */
export function jetonDesinscription(email: string): string {
  const secret = process.env.LETTRE_SECRET || "secret-de-developpement-a-changer";
  return createHmac("sha256", secret).update(email.trim().toLowerCase()).digest("hex").slice(0, 32);
}

export function jetonValide(email: string, jeton: string): boolean {
  const attendu = Buffer.from(jetonDesinscription(email));
  const recu = Buffer.from(jeton);
  return attendu.length === recu.length && timingSafeEqual(attendu, recu);
}

export const emailValide = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e) && e.length <= 254;
