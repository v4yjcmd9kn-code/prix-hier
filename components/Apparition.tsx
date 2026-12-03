"use client";
import { motion } from "motion/react";

/** Fait apparaître un bloc en douceur quand il entre à l'écran. */
export default function Apparition({ children, delai = 0, className = "" }: { children: React.ReactNode; delai?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.7, delay: delai, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
