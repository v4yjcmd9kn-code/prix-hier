import type { Metadata } from "next";
import Link from "next/link";
import { CATEGORIES_META, dateFr } from "@/lib/categories";
import { toutesLesEditions } from "@/lib/editions";

export const metadata: Metadata = {
  title: "Toutes les éditions",
  description: "Les archives de l'actualité économique qui touche les ménages, semaine par semaine.",
  alternates: { canonical: "/editions" },
};

export default function PageEditions() {
  const editions = toutesLesEditions();
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:py-14">
      <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-[-0.045em] leading-[0.95]">Toutes les éditions</h1>
      <p className="mt-2 text-attenue text-lg">L&apos;édition générale est en accès libre. Pour la version calculée selon ta situation, va dans <Link href="/ma-semaine" className="underline underline-offset-4">Ma semaine</Link>.</p>
      <ul className="mt-10 space-y-4">
        {editions.map((e) => {
          const cats = [...new Set(e.actus.map((a) => a.categorie))];
          return (
            <li key={e.slug}>
              <Link href={`/editions/${e.slug}`} className="block rounded-[28px] border border-ligne bg-panneau p-6 hover:-translate-y-0.5 hover:shadow-lg transition">
                <p className="text-sm text-attenue">Publiée le {dateFr(e.publieLe)} {e.exemple && "· exemple"}</p>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.03em] mt-1">{e.titre}</h2>
                <p className="mt-2 text-attenue">{e.actus.length} actus · {cats.map((c) => CATEGORIES_META[c].emoji).join(" ")}</p>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
