"use client";
import { useState } from "react";

export default function FormLettre({ colonne = false, sombre = false }: { colonne?: boolean; sombre?: boolean }) {
  const [email, setEmail] = useState("");
  const [etat, setEtat] = useState<"repos" | "envoi" | "ok" | "erreur">("repos");
  const [message, setMessage] = useState("");

  async function envoyer(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setEtat("envoi");
    const site = (new FormData(e.currentTarget).get("site") as string) || "";
    const r = await fetch("/api/lettre", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email, site }) }).catch(() => null);
    const d = r ? await r.json().catch(() => ({})) : {};
    if (r?.ok) {
      setEtat("ok");
      setMessage(d.demo ? "C'est noté (mode démo : l'inscription sera enregistrée une fois la base de données branchée)." : "C'est noté ! Rendez-vous lundi dans ta boîte mail.");
    } else {
      setEtat("erreur");
      setMessage(d.erreur || "Oups, réessaie dans un instant.");
    }
  }

  if (etat === "ok") return <p className={`apparait font-semibold ${sombre ? "text-accent" : "text-hausse"}`}>✓ {message}</p>;

  return (
    <form onSubmit={envoyer} className={`flex flex-col gap-2.5 w-full ${colonne ? "" : "sm:flex-row max-w-lg"}`}>
      <label htmlFor="email-lettre" className="sr-only">Ton adresse e-mail</label>
      <input
        id="email-lettre"
        type="email"
        required
        autoComplete="email"
        placeholder="ton@email.fr"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className={`flex-1 rounded-full px-5 py-3 border outline-none ${sombre ? "bg-white/10 border-white/20 text-white placeholder:text-white/45 focus:border-accent" : "bg-panneau border-ligne-forte text-texte placeholder:text-discret focus:border-encre"}`}
      />
      <input type="text" name="site" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <button type="submit" disabled={etat === "envoi"} className={`rounded-full px-6 py-3 font-semibold disabled:opacity-60 ${sombre ? "bg-accent text-encre" : "bg-encre text-white"}`}>
        {etat === "envoi" ? "…" : "Recevoir la lettre gratuite"}
      </button>
      {etat === "erreur" && <p className="text-sm text-baisse sm:basis-full" role="alert">{message}</p>}
    </form>
  );
}
