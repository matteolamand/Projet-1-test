"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import Nav from "@/components/Nav";
import CompteRebours from "@/components/CompteRebours";
import { CARTES, eur } from "@/lib/cartes";
import { etatEncheres, type EtatEnchere } from "@/lib/store";
export default function MesEncheres() {
  const [connecte, setConnecte] = useState<boolean | null>(null);
  const [miennes, setMiennes] = useState<EtatEnchere[]>([]);
  useEffect(() => {
    etatEncheres().then(d => {
      setConnecte(d.connecte);
      setMiennes(d.encheres.filter((e: EtatEnchere) => e.jaiEncheri));
    }).catch(() => setConnecte(false));
  }, []);
  return (
    <>
      <Nav />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <p className="font-label text-xs uppercase tracking-[0.3em] text-primary">Live Auctions</p>
        <h1 className="mt-2 font-display text-4xl font-black">Mes enchères</h1>
        {connecte === false ? (
          <p className="mt-6 text-muted">Connecte-toi pour suivre tes enchères. <Link className="text-primary" href="/connexion">Connexion →</Link></p>
        ) : miennes.length === 0 ? (
          <div className="mt-10 rounded-[var(--radius-card)] bg-surface p-10 text-center ring-1 ring-white/10">
            <p className="text-4xl">🔨</p>
            <p className="mt-3 font-display text-xl font-bold">Aucune enchère pour le moment</p>
            <p className="mt-2 text-muted">Les enchères en direct t'attendent sur l'accueil.</p>
            <Link href="/" className="mt-5 inline-block rounded-full bg-primary px-6 py-3 font-semibold text-on-primary">Voir les enchères live</Link>
          </div>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {miennes.map(etat => {
              const carte = CARTES.find(c => c.slug === etat.slug)!;
              const statut = etat.terminee
                ? (etat.jeMene ? "🏆 Gagnée — dans ta collection" : "Terminée")
                : (etat.jeMene ? "✓ Tu mènes" : "Dépassé");
              return (
                <Link key={etat.slug} href={`/cartes/${etat.slug}`} className="rounded-[var(--radius-card)] bg-surface p-5 ring-1 ring-white/10 hover:ring-primary/60">
                  <div className="flex items-center justify-between">
                    <span className="font-label text-[11px] font-bold uppercase tracking-widest text-primary">{statut}</span>
                    <CompteRebours fin={etat.fin} />
                  </div>
                  <h3 className="mt-3 font-display text-lg font-bold">{carte.joueur}</h3>
                  <p className="text-sm text-muted">{carte.edition}</p>
                  <p className="mt-3 font-display text-xl font-bold">{eur(etat.offreActuelle)}</p>
                </Link>
              );
            })}
          </div>
        )}
      </main>
    </>
  );
}
