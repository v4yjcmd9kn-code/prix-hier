import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { supabaseCleePublique, supabaseCleeSecrete, supabaseConfigure, supabaseUrl } from "./config.ts";

/** Client Supabase lié à la session de la personne (cookies). null si Supabase n'est pas configuré. */
export async function supabaseServeur() {
  if (!supabaseConfigure()) return null;
  const store = await cookies();
  return createServerClient(supabaseUrl(), supabaseCleePublique(), {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (liste) => {
        try {
          liste.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // Appelé depuis un composant serveur : sans effet, la session se rafraîchit côté navigateur.
        }
      },
    },
  });
}

/** Client « administrateur » (clé secrète) : uniquement côté serveur, jamais envoyé au navigateur. */
export function supabaseAdmin() {
  if (!supabaseConfigure() || !supabaseCleeSecrete()) return null;
  return createClient(supabaseUrl(), supabaseCleeSecrete(), { auth: { persistSession: false, autoRefreshToken: false } });
}

export async function utilisateurConnecte() {
  const sb = await supabaseServeur();
  if (!sb) return null;
  const { data } = await sb.auth.getUser();
  return data.user ?? null;
}
