"use client";
import { useState } from "react";
import { effacerProfil } from "@/lib/stockage";

export default function BoutonEffacer() {
  const [fait, setFait] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        effacerProfil();
        setFait(true);
      }}
      className="rounded-full px-5 py-2.5 font-semibold text-baisse hover:bg-baisse-fond"
    >
      {fait ? "Profil effacé de cet appareil" : "Effacer mon profil de cet appareil"}
    </button>
  );
}
