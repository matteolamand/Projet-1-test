export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center gap-6 px-6 py-24 text-center">
      <p className="font-label text-xs uppercase tracking-[0.3em] text-primary">
        Series 01 // Limited Edition
      </p>
      <h1 className="font-display text-5xl font-bold tracking-tight sm:text-7xl">
        CardCollector
      </h1>
      <p className="font-display text-xl text-primary-bright">
        Collect. Analyse. Domine.
      </p>
      <p className="max-w-xl text-muted">
        La marketplace premium des cartes de football à collectionner arrive.
        Fondations en place : la maquette, la stack et le déploiement sont prêts,
        les parcours arrivent tranche par tranche.
      </p>
    </main>
  );
}
