export default function PageTexte({ titre, children, maj }: { titre: string; children: React.ReactNode; maj?: string }) {
  return (
    <article className="mx-auto max-w-2xl px-4 py-12 sm:py-16">
      <h1 className="font-titre text-4xl sm:text-5xl font-semibold">{titre}</h1>
      {maj && <p className="mt-2 text-sm text-encre-2">Mise à jour : {maj}</p>}
      <div className="mt-8 space-y-5 leading-relaxed [&_h2]:font-titre [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:pt-4 [&_a]:underline [&_a]:underline-offset-4 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1.5 [&_.a-completer]:bg-surligneur/40 [&_.a-completer]:px-1 [&_.a-completer]:rounded">
        {children}
      </div>
    </article>
  );
}
