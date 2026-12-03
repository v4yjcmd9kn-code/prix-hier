"use client";
import { motion } from "motion/react";
import GraphiqueCours from "./marche/GraphiqueCours";
import IconeInstrument from "./marche/IconeInstrument";
import { instrumentParId } from "@/lib/marche/instruments";
import { useCotation } from "@/lib/marche/store";

const BARRES = [38, -14, 22, -9, 30, 18, -6];

/** Le visuel de l'accueil : le CAC 40 en direct, et ton impact de la semaine posé par-dessus. */
export default function HeroCockpit() {
  const cac = instrumentParId("cac40")!;
  const c = useCotation("cac40");
  return (
    <div className="relative">
      <motion.div
        initial={{ opacity: 0, y: 28 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="rounded-[32px] carte p-5 sm:p-7"
      >
        <div className="flex items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-3">
            <IconeInstrument inst={cac} taille={36} />
            <div>
              <p className="font-semibold leading-tight">CAC 40</p>
              <p className="text-xs text-attenue flex items-center gap-1.5">
                <span className={`size-1.5 rounded-full ${c?.ouvert ? "bg-hausse pulsation" : "bg-discret"}`} />
                {c?.ouvert ? "En direct · Euronext Paris" : "Clôture · Euronext Paris"}
              </p>
            </div>
          </div>
          <span className="font-mono text-[10px] uppercase tracking-wider text-discret">Survole la courbe</span>
        </div>
        <GraphiqueCours id="cac40" compact hauteur={230} />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 30, rotate: -3 }}
        animate={{ opacity: 1, y: [0, -8, 0], rotate: -3 }}
        transition={{ opacity: { delay: 0.6, duration: 0.5 }, y: { delay: 0.6, duration: 6, repeat: Infinity, ease: "easeInOut" } }}
        className="absolute -left-3 sm:-left-10 -bottom-36 sm:-bottom-32 w-56 sm:w-60 rounded-3xl bg-encre text-white p-4 shadow-[0_30px_70px_-25px_rgb(12_13_16/0.55)]"
        aria-hidden
      >
        <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-white/55">Ton impact · semaine</p>
        <p className="mt-1 font-display text-[2rem] leading-none font-semibold tracking-[-0.03em] text-accent chiffres">+272 €<span className="text-sm text-white/50 font-sans font-medium">/an</span></p>
        <div className="mt-3 relative flex gap-1.5 h-14">
          <span className="absolute inset-x-0 top-[34px] h-px bg-white/20" />
          {BARRES.map((b, i) => (
            <span key={i} className="flex-1 flex flex-col">
              <span className="h-[34px] flex items-end">
                {b > 0 && (
                  <motion.span initial={{ height: 0 }} animate={{ height: (b / 38) * 32 }} transition={{ delay: 0.9 + i * 0.07, type: "spring", stiffness: 120, damping: 14 }} className="w-full rounded-t-[3px] bg-accent" />
                )}
              </span>
              <span className="h-[22px] flex items-start">
                {b < 0 && (
                  <motion.span initial={{ height: 0 }} animate={{ height: (-b / 14) * 18 }} transition={{ delay: 0.9 + i * 0.07, type: "spring", stiffness: 120, damping: 14 }} className="w-full rounded-b-[3px] bg-[#ff7a8a]" />
                )}
              </span>
            </span>
          ))}
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 1, type: "spring", stiffness: 200, damping: 18 }}
        className="absolute -right-2 sm:-right-5 -top-5 rounded-full carte px-4 py-2 text-sm"
        aria-hidden
      >
        <span className="text-attenue">Livret A</span> <span className="chiffres font-semibold text-baisse">−12 €/an</span>
      </motion.div>
    </div>
  );
}
