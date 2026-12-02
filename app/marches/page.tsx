import type { Metadata } from "next";
import Terminal from "@/components/marche/Terminal";

export const metadata: Metadata = {
  title: "Marchés en direct",
  description: "CAC 40, Euro Stoxx 50, S&P 500, euro-dollar, pétrole, or, bitcoin : les cours en direct et ce que leurs mouvements changent pour ton argent.",
  alternates: { canonical: "/marches" },
};

export default async function PageMarches({ searchParams }: PageProps<"/marches">) {
  const { s } = await searchParams;
  return <Terminal initial={typeof s === "string" ? s : undefined} />;
}
