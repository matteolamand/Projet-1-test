"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import Nav from "@/components/Nav";
import CarteTile from "@/components/CarteTile";
import { CARTES, eur } from "@/lib/cartes";
import { maCollection } from "@/lib/store";
export default function Collection() {
  const [slugs, setSlugs] = useState<string[]>([]);
  const [connecte, setConnecte] = useState(false);
  useEffect(() => { maCollection().then(d => { setSlugs(d.cartes); setConnecte(d.connecte); }).catch(() => {}); }, []);
  const cartes = CARTES.filter(c => slugs.includes(c.slug));
  const valeur = cartes.reduce((s, c) => s + c.prix, 0);
  return (
    <>
      <Nav />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <p className="font-label text-xs uppercase tracking-[0.3em] text-primary">Vault · Assets</p>
        <h1 className="mt-2 font-display text-4xl font-black">Ma collection</h1>
        {!connecte ? (
          <p className="mt-6 text-muted">Connecte-toi pour voir ton coffre. <Link className="text-primary" href="/connexion">Connexion →</Link></p>
        ) : cartes.length === 0 ? (
          <div className="mt-10 rounded-[var(--radius-card)] bg-surface p-10 text-center ring-1 ring-white/10">
            <p className="text-4xl">🗄️</p>
            <p className="mt-3 font-display text-xl font-bold">Ton coffre est encore vide</p>
            <p className="mt-2 text-muted">Découvre les cartes rares de la marketplace et fais ta première acquisition.</p>
            <Link href="/marketplace" className="mt-5 inline-block rounded-full bg-primary px-6 py-3 font-semibold text-on-primary">Explorer la marketplace</Link>
          </div>
        ) : (
          <>
            <p className="mt-3 text-muted">{cartes.length} carte{cartes.length > 1 ? "s" : ""} · valeur estimée <span className="font-semibold text-foreground">{eur(valeur)}</span></p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {cartes.map(c => <CarteTile key={c.slug} carte={c} possedee />)}
            </div>
          </>
        )}
      </main>
    </>
  );
}
