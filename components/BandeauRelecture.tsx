import Link from "next/link";
import { brouillonsEnAttente } from "@/lib/editions";

/** Visible seulement sur un aperçu de relecture : rappelle qu'une édition n'est pas encore publiée. */
export default function BandeauRelecture() {
  const b = brouillonsEnAttente()[0];
  if (!b) return null;
  return (
    <div className="relative z-30 bg-violet/15 border-b border-violet/30 text-sm">
      <div className="mx-auto max-w-7xl px-4 py-2.5 flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="rounded-md bg-violet text-white px-1.5 py-0.5 text-[11px] font-bold uppercase tracking-wider">Relecture</span>
        <span className="text-texte/90">
          Aperçu privé : <strong>{b.titre}</strong> n&apos;est pas encore publiée.
        </span>
        <Link href={`/editions/${b.slug}`} className="font-semibold text-violet hover:underline">
          Relire l&apos;édition →
        </Link>
      </div>
    </div>
  );
}
