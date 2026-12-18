"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import CompteRebours from "./CompteRebours";
import { etatEnchere } from "./EnchereBloc";
import { CARTES, eur } from "@/lib/cartes";
import { ENCHERES } from "@/lib/encheres";
export default function LiveAuctions() {
  const [pret, setPret] = useState(false);
  useEffect(() => { setPret(true); }, []);
  if (!pret) return null;
  return (
    <section className="mt-10">
      <div className="flex items-end justify-between">
        <h2 className="font-display text-2xl font-bold">🔴 Live Auctions</h2>
        <Link href="/encheres" className="text-sm text-primary">Mes enchères →</Link>
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ENCHERES.map(seed => {
          const carte = CARTES.find(c => c.slug === seed.slug)!;
          const etat = etatEnchere(seed.slug)!;
          return (
            <Link key={seed.slug} href={`/cartes/${seed.slug}`}
              className="rounded-[var(--radius-card)] bg-surface p-5 ring-1 ring-white/10 transition hover:ring-primary/60">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-red-500/20 px-2 py-1 font-label text-[11px] font-bold text-red-400">
                  {etat.terminee ? "TERMINÉE" : "LIVE"}
                </span>
                <CompteRebours fin={etat.fin} />
              </div>
              <h3 className="mt-3 font-display text-lg font-bold">{carte.joueur}</h3>
              <p className="text-sm text-muted">{carte.edition} · {carte.serie}</p>
              <div className="mt-4 flex items-end justify-between">
                <div>
                  <p className="text-xs text-muted">Offre actuelle · {etat.nbOffres} offres</p>
                  <p className="font-display text-xl font-bold">{eur(etat.offreActuelle)}</p>
                </div>
                {etat.jeMene && <span className="text-sm font-semibold text-primary-bright">✓ Tu mènes</span>}
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
