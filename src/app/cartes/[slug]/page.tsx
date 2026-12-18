import Link from "next/link";
import { notFound } from "next/navigation";
import Nav from "@/components/Nav";
import EnchereBloc from "@/components/EnchereBloc";
import { CARTES, eur } from "@/lib/cartes";
export function generateStaticParams() { return CARTES.map(c => ({ slug: c.slug })); }
export default async function Detail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const carte = CARTES.find(c => c.slug === slug);
  if (!carte) notFound();
  const stats = [
    ["Vitesse", carte.stats.vitesse], ["Puissance", carte.stats.puissance],
    ["Défense", carte.stats.defense], ["Passe", carte.stats.passe],
  ] as const;
  return (
    <>
      <Nav />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <Link href="/marketplace" className="text-sm text-muted">← Marketplace</Link>
        <div className="mt-4 grid gap-8 lg:grid-cols-2">
          <div className={`flex min-h-96 items-end rounded-[var(--radius-card)] bg-gradient-to-br p-6 ring-1 ring-white/10 ${carte.gradient}`}>
            <div>
              <p className="font-label text-xs uppercase tracking-widest text-primary-bright">{carte.edition}</p>
              <p className="font-display text-7xl font-black">{carte.note}<span className="text-2xl"> OVR</span></p>
            </div>
          </div>
          <div>
            <p className="font-label text-xs uppercase tracking-widest text-primary">{carte.rarete} · {carte.club} · {carte.poste}</p>
            <h1 className="mt-2 font-display text-4xl font-black">{carte.joueur}</h1>
            <p className="mt-1 text-sm text-muted">Numéro de série {carte.serie}</p>
            <h2 className="mt-8 font-display text-lg font-bold">Technical Performance Specs</h2>
            <div className="mt-3 space-y-3">
              {stats.map(([nom, val]) => (
                <div key={nom}>
                  <div className="flex justify-between text-sm"><span>{nom}</span><span className="font-semibold">{val}</span></div>
                  <div className="mt-1 h-2 rounded-full bg-surface-high">
                    <div className="h-2 rounded-full bg-primary" style={{ width: `${val}%` }} />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-8 rounded-[var(--radius-card)] bg-surface p-5 ring-1 ring-white/10">
              <p className="text-sm text-muted">Valeur de marché actuelle</p>
              <p className="font-display text-3xl font-bold">{eur(carte.prix)}{" "}
                <span className={carte.variation >= 0 ? "text-base text-primary" : "text-base text-red-400"}>
                  {carte.variation >= 0 ? "+" : ""}{carte.variation}%
                </span>
              </p>
              <Link href={`/vault?carte=${carte.slug}`} className="mt-4 block rounded-full bg-primary py-3 text-center font-semibold text-on-primary">
                Acheter cette carte
              </Link>
              <p className="mt-3 text-center text-xs text-muted">Achat simulé au POC — aucun paiement réel.</p>
            </div>
            <EnchereBloc slug={carte.slug} />
            <h2 className="mt-8 font-display text-lg font-bold">Historique & provenance</h2>
            <p className="mt-2 text-sm leading-6 text-muted">{carte.provenance}. Carte stockée dans un coffre sécurisé, assurance active, expédition sous 24 h.</p>
          </div>
        </div>
      </main>
    </>
  );
}
