"use client";
import { useEffect, useState } from "react";
import Nav from "@/components/Nav";
import CarteTile from "@/components/CarteTile";
import { CARTES, Rarete } from "@/lib/cartes";
import { maCollection } from "@/lib/store";
const FILTRES: ("Toutes" | Rarete)[] = ["Toutes", "Elite", "Rare", "Common", "Historical", "Mythic"];
export default function Marketplace() {
  const [filtre, setFiltre] = useState<(typeof FILTRES)[number]>("Toutes");
  const [possedees, setPossedees] = useState<string[]>([]);
  useEffect(() => { maCollection().then(d => setPossedees(d.cartes)).catch(() => {}); }, []);
  const cartes = CARTES.filter(c => filtre === "Toutes" || c.rarete === filtre);
  return (
    <>
      <Nav />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <p className="font-label text-xs uppercase tracking-[0.3em] text-primary">Limited Edition Release</p>
        <h1 className="mt-2 font-display text-4xl font-black">Football Card Marketplace</h1>
        <p className="mt-2 max-w-2xl text-muted">La précision clinique des plus grands athlètes, capturée en haute fidélité.</p>
        <div className="mt-6 flex flex-wrap gap-2">
          {FILTRES.map(f => (
            <button key={f} onClick={() => setFiltre(f)}
              className={`rounded-full px-4 py-2 text-sm ${filtre === f ? "bg-primary font-semibold text-on-primary" : "bg-surface-high text-muted"}`}>
              {f === "Toutes" ? "All Packs" : f}
            </button>
          ))}
        </div>
        {cartes.length === 0 ? (
          <p className="mt-10 text-muted">Aucune carte dans cette rareté pour le moment.</p>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {cartes.map(c => <CarteTile key={c.slug} carte={c} possedee={possedees.includes(c.slug)} />)}
          </div>
        )}
      </main>
    </>
  );
}
