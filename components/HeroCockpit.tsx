"use client";
import { motion } from "motion/react";
import GraphiqueCours from "./marche/GraphiqueCours";
import IconeInstrument from "./marche/IconeInstrument";
import { instrumentParId } from "@/lib/marche/instruments";
import { useCotation } from "@/lib/marche/store";

const BARRES = [38, -14, 22, -9, 30, 18, -6];

/** Le visuel de l'accueil : le CAC 40 en direct, et ton P&L qui flotte au-dessus. */
export default function HeroCockpit() {
  const cac = instrumentParId("cac40")!;
  const c = useCotation("cac40");
  return (
    <div className="relative">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="liseret rounded-[32px] bg-panneau p-5 sm:p-6 shadow-[0_40px_120px_-40px_rgba(0,0,0,0.9)]"
      >
        <div className="flex items-center gap-3 mb-4">
          <IconeInstrument inst={cac} taille={36} />
          <div>
            <p className="font-bold leading-tight">CAC 40</p>
            <p className="text-xs text-attenue flex items-center gap-1.5">
              <span className={`size-1.5 rounded-full ${c?.ouvert ? "bg-hausse pulsation" : "bg-discret"}`} />
              {c?.ouvert ? "En direct · Euronext Paris" : "Clôture · Euronext Paris"}
            </p>
          </div>
        </div>
        <GraphiqueCours id="cac40" compact hauteur={210} />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 30, rotate: 2 }}
        animate={{ opacity: 1, y: [0, -8, 0], rotate: 2 }}
        transition={{ opacity: { delay: 0.5, duration: 0.5 }, y: { delay: 0.5, duration: 6, repeat: Infinity, ease: "easeInOut" } }}
        className="absolute right-4 sm:-right-8 -bottom-[10.5rem] sm:-bottom-20 w-56 sm:w-60 rounded-3xl verre border border-ligne-forte p-4 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)]"
        aria-hidden
      >
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-attenue">Ton P&amp;L · semaine</p>
        <p className="mt-1 font-display text-3xl font-semibold text-hausse chiffres">+272 €<span className="text-base text-attenue font-sans">/an</span></p>
        <div className="mt-3 relative flex gap-1.5 h-14">
          <span className="absolute inset-x-0 top-[34px] h-px bg-ligne-forte" />
          {BARRES.map((b, i) => (
            <span key={i} className="flex-1 flex flex-col">
              <span className="h-[34px] flex items-end">
                {b > 0 && (
                  <motion.span
                    initial={{ height: 0 }}
                    animate={{ height: (b / 38) * 32 }}
                    transition={{ delay: 0.8 + i * 0.07, type: "spring", stiffness: 120, damping: 14 }}
                    className="w-full rounded-t-sm bg-hausse"
                  />
                )}
              </span>
              <span className="h-[22px] flex items-start">
                {b < 0 && (
                  <motion.span
                    initial={{ height: 0 }}
                    animate={{ height: (-b / 14) * 18 }}
                    transition={{ delay: 0.8 + i * 0.07, type: "spring", stiffness: 120, damping: 14 }}
                    className="w-full rounded-b-sm bg-baisse"
                  />
                )}
              </span>
            </span>
          ))}
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.9, type: "spring", stiffness: 200, damping: 18 }}
        className="absolute -right-2 sm:-right-6 -top-5 rounded-2xl verre border border-ligne-forte px-3.5 py-2.5 text-sm shadow-xl"
        aria-hidden
      >
        <span className="text-attenue">Livret A</span> <span className="chiffres font-bold text-baisse">−12 €/an</span>
      </motion.div>
    </div>
  );
}
