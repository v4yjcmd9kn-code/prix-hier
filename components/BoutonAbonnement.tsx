"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function BoutonAbonnement({ formule, children, className = "" }: { formule: "mensuel" | "annuel"; children: React.ReactNode; className?: string }) {
  const router = useRouter();
  const [charge, setCharge] = useState(false);
  const [erreur, setErreur] = useState("");

  async function go() {
    setCharge(true);
    setErreur("");
    try {
      const r = await fetch("/api/stripe/checkout", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ formule }) });
      const d = await r.json();
      if (d.url) return void (window.location.href = d.url);
      if (d.connexion) return router.push(d.connexion);
      if (d.demo) {
        // Paiement pas encore branché : on simule l'abonnement.
        await fetch("/api/demo", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ actif: true }) });
        return router.push("/ma-semaine?bienvenue=1");
      }
      setErreur("Le paiement n'a pas pu démarrer. Réessaie dans un instant.");
    } catch {
      setErreur("Le paiement n'a pas pu démarrer. Réessaie dans un instant.");
    } finally {
      setCharge(false);
    }
  }

  return (
    <div className="space-y-2">
      <button type="button" onClick={go} disabled={charge} className={`w-full rounded-full px-6 py-3.5 font-semibold disabled:opacity-60 ${className}`}>
        {charge ? "Un instant…" : children}
      </button>
      {erreur && <p className="text-sm text-baisse" role="alert">{erreur}</p>}
    </div>
  );
}
