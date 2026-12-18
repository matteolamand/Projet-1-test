import Link from "next/link";
import Nav from "@/components/Nav";
import CarteTile from "@/components/CarteTile";
import LiveAuctions from "@/components/LiveAuctions";
import { CARTES, eur } from "@/lib/cartes";
export default function Home() {
  const vedette = CARTES[0];
  const tendances = [...CARTES].sort((a, b) => b.variation - a.variation).slice(0, 4);
  const drops = CARTES.slice(1, 5);
  return (
    <>
      <Nav />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <section className={`rounded-[var(--radius-card)] bg-gradient-to-br p-6 ring-1 ring-white/10 sm:p-10 ${vedette.gradient}`}>
          <p className="font-label text-xs uppercase tracking-[0.3em] text-primary-bright">Limited Edition · Series 01</p>
          <h1 className="mt-3 font-display text-4xl font-black sm:text-6xl">Titan Champions</h1>
          <p className="mt-3 max-w-xl text-white/85">
            Sécurise la force la plus dominante du football mondial. La carte
            « Nordic Power » de {vedette.joueur} est en ligne sur la marketplace.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <Link href={`/cartes/${vedette.slug}`} className="rounded-full bg-primary px-6 py-3 font-semibold text-on-primary">Voir l'annonce</Link>
            <span className="font-display text-xl">{eur(vedette.prix)} <span className="text-sm text-primary-bright">+{vedette.variation}%</span></span>
          </div>
        </section>

        <LiveAuctions />

        <section className="mt-10">
          <div className="flex items-end justify-between">
            <h2 className="font-display text-2xl font-bold">Daily Drops</h2>
            <Link href="/marketplace" className="text-sm text-primary">Tout voir →</Link>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {drops.map(c => <CarteTile key={c.slug} carte={c} />)}
          </div>
        </section>

        <section className="mt-10 rounded-[var(--radius-card)] bg-surface p-6 ring-1 ring-white/10">
          <p className="font-label text-xs uppercase tracking-widest text-primary">Market Index · +4,82% aujourd'hui</p>
          <h2 className="mt-2 font-display text-2xl font-bold">Trending Assets</h2>
          <ul className="mt-4 divide-y divide-white/5">
            {tendances.map(c => (
              <li key={c.slug} className="flex items-center justify-between py-3">
                <Link href={`/cartes/${c.slug}`} className="hover:text-primary-bright">
                  <span className="font-semibold">{c.joueur}</span>{" "}
                  <span className="text-sm text-muted">{c.edition}</span>
                </Link>
                <span>{eur(c.prix)} <span className="text-primary">+{c.variation}%</span></span>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <footer className="py-8 text-center text-sm text-muted">CardCollector — Collect. Analyse. Domine.</footer>
    </>
  );
}
