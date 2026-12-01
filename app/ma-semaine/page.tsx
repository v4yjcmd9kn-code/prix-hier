import type { Metadata } from "next";
import MaSemaine from "@/components/MaSemaine";

export const metadata: Metadata = {
  title: "Ma semaine",
  description: "Ton édition personnalisée : les actus qui te concernent et leur impact en euros.",
  robots: { index: false },
};

export default function PageMaSemaine() {
  return <MaSemaine />;
}
