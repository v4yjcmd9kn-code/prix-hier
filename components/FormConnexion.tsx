"use client";
import { createBrowserClient } from "@supabase/ssr";
import { useState } from "react";

export default function FormConnexion({ url, cle, suite }: { url: string; cle: string; suite: string }) {
  const [email, setEmail] = useState("");
  const [etat, setEtat] = useState<"repos" | "envoi" | "envoye" | "erreur">("repos");

  async function envoyer(e: React.FormEvent) {
    e.preventDefault();
    setEtat("envoi");
    const sb = createBrowserClient(url, cle);
    const { error } = await sb.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: `${window.location.origin}/auth/confirmer?suite=${encodeURIComponent(suite)}` },
    });
    setEtat(error ? "erreur" : "envoye");
  }

  if (etat === "envoye")
    return (
      <div className="apparait rounded-2xl bg-hausse-fond text-hausse p-5">
        <p className="font-semibold">📬 Regarde ta boîte mail.</p>
        <p className="mt-1">Un lien de connexion vient d&apos;être envoyé à {email}. Ouvre-le depuis cet appareil.</p>
      </div>
    );

  return (
    <form onSubmit={envoyer} className="space-y-3">
      <label htmlFor="email" className="block font-semibold">Ton adresse e-mail</label>
      <input
        id="email"
        type="email"
        required
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="w-full rounded-2xl border-2 border-ligne bg-panneau px-4 py-3 outline-none focus:border-texte"
        placeholder="ton@email.fr"
      />
      <button type="submit" disabled={etat === "envoi"} className="w-full rounded-full bg-accent text-fond px-6 py-3.5 font-semibold disabled:opacity-60">
        {etat === "envoi" ? "Envoi…" : "Recevoir mon lien de connexion"}
      </button>
      {etat === "erreur" && <p className="text-sm text-baisse" role="alert">L&apos;envoi a échoué. Vérifie l&apos;adresse et réessaie dans une minute.</p>}
      <p className="text-sm text-attenue">Pas de mot de passe : on t&apos;envoie un lien magique, valable une heure.</p>
    </form>
  );
}
