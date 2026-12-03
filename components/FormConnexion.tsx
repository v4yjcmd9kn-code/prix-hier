"use client";
import { createBrowserClient } from "@supabase/ssr";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useRef, useState } from "react";

/**
 * Connexion sans mot de passe : on reçoit un e-mail qui contient à la fois un lien et un code à 6 chiffres.
 * Le code marche même si l'e-mail est ouvert sur un autre appareil ou dans une autre application.
 */
export default function FormConnexion({ url, cle, suite }: { url: string; cle: string; suite: string }) {
  const sb = useMemo(() => createBrowserClient(url, cle), [url, cle]);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [etape, setEtape] = useState<"email" | "code">("email");
  const [occupe, setOccupe] = useState(false);
  const [erreur, setErreur] = useState("");
  const champCode = useRef<HTMLInputElement>(null);

  async function envoyer(e?: React.FormEvent) {
    e?.preventDefault();
    setOccupe(true);
    setErreur("");
    const { error } = await sb.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: `${window.location.origin}/auth/confirmer?suite=${encodeURIComponent(suite)}` },
    });
    setOccupe(false);
    if (error) {
      setErreur(error.status === 429 ? "Trop de demandes d'affilée : attends une minute avant de réessayer." : "L'envoi a échoué. Vérifie l'adresse et réessaie dans une minute.");
      return;
    }
    setEtape("code");
    setTimeout(() => champCode.current?.focus(), 350);
  }

  async function verifier(valeur: string) {
    setOccupe(true);
    setErreur("");
    const { error } = await sb.auth.verifyOtp({ email: email.trim(), token: valeur, type: "email" });
    if (error) {
      setOccupe(false);
      setErreur("Ce code ne marche pas (ou a expiré). Vérifie-le, ou demande un nouvel e-mail.");
      return;
    }
    window.location.assign(suite);
  }

  return (
    <AnimatePresence mode="wait" initial={false}>
      {etape === "email" ? (
        <motion.form key="email" onSubmit={envoyer} className="space-y-3" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
          <label htmlFor="email" className="block font-semibold">Ton adresse e-mail</label>
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-2xl border border-ligne-forte bg-panneau-2 px-4 py-3.5 outline-none focus:border-accent"
            placeholder="ton@email.fr"
          />
          <button type="submit" disabled={occupe} className="w-full rounded-full bg-accent text-encre px-6 py-3.5 font-bold disabled:opacity-60">
            {occupe ? "Envoi…" : "Recevoir mon code de connexion"}
          </button>
          {erreur && <p className="text-sm text-baisse" role="alert">{erreur}</p>}
          <p className="text-sm text-attenue">Pas de mot de passe : on t&apos;envoie un code à 6 chiffres (et un lien), valable une heure.</p>
        </motion.form>
      ) : (
        <motion.div key="code" className="space-y-3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
          <p className="font-semibold">📬 Regarde ta boîte mail</p>
          <p className="text-sm text-attenue">
            On a écrit à <strong className="text-texte">{email}</strong>. Tape le code à 6 chiffres ici, ou clique sur le lien de l&apos;e-mail.
          </p>
          <input
            ref={champCode}
            inputMode="numeric"
            autoComplete="one-time-code"
            aria-label="Code reçu par e-mail"
            maxLength={8}
            value={code}
            disabled={occupe}
            onChange={(e) => {
              const v = e.target.value.replace(/\D/g, "");
              setCode(v);
              if (v.length === 6) verifier(v);
            }}
            className="chiffres w-full rounded-2xl border border-ligne-forte bg-panneau-2 px-4 py-4 text-center font-mono text-3xl tracking-[0.5em] outline-none focus-visible:outline-none focus:border-accent disabled:opacity-60"
            placeholder="••••••"
          />
          {code.length > 6 && (
            <button type="button" onClick={() => verifier(code)} disabled={occupe} className="w-full rounded-full bg-accent text-encre px-6 py-3.5 font-bold disabled:opacity-60">
              Valider
            </button>
          )}
          {occupe && <p className="text-sm text-attenue">Vérification…</p>}
          {erreur && <p className="text-sm text-baisse" role="alert">{erreur}</p>}
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
            <button type="button" onClick={() => envoyer()} disabled={occupe} className="font-semibold text-attenue hover:text-texte">Renvoyer un e-mail</button>
            <button type="button" onClick={() => { setEtape("email"); setCode(""); setErreur(""); }} className="font-semibold text-attenue hover:text-texte">Changer d&apos;adresse</button>
          </div>
          <p className="text-xs text-discret">Rien reçu ? Regarde dans les spams ou les « Promotions ».</p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
