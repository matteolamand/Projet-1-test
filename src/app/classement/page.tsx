"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import Nav from "@/components/Nav";
import { classement } from "@/lib/store";

interface Ligne { rang: number; nom: string; cartes: number; albumsCompletes: number; meilleurScore: number; parties: number; points: number; moi: boolean }
const MEDAILLES = ["🥇", "🥈", "🥉"];

export default function Classement() {
  const [lignes, setLignes] = useState<Ligne[]>([]);
  const [connecte, setConnecte] = useState<boolean | null>(null);
  useEffect(() => { classement().then(d => { setLignes(d.classement); setConnecte(d.connecte); }).catch(() => {}); }, []);
  const podium = lignes.slice(0, 3);
  return (
    <>
      <Nav />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8">
        <p className="font-label text-xs uppercase tracking-[0.3em] text-primary">Collectionneurs</p>
        <h1 className="mt-2 font-display text-4xl font-black">🏆 Classement</h1>
        <p className="mt-2 text-sm text-muted">
          10 points par carte différente · bonus de palier Bleue +20, Violette +50, Noire +100, Dorée +250, Diamant +500 ·
          500 points par album complété · meilleur score « Qui suis-je ? » ajouté.
        </p>
        {connecte === false && (
          <p className="mt-4 text-muted">Connecte-toi pour apparaître au classement. <Link className="text-primary" href="/connexion">Connexion →</Link></p>
        )}
        {lignes.length === 0 ? (
          <div className="mt-10 rounded-[var(--radius-card)] bg-surface p-10 text-center ring-1 ring-white/10">
            <p className="text-4xl">🏆</p>
            <p className="mt-3 font-display text-xl font-bold">Le classement attend son premier collectionneur</p>
            <Link href="/albums" className="mt-5 inline-block rounded-full bg-primary px-6 py-3 font-semibold text-on-primary">Ouvrir un pack</Link>
          </div>
        ) : (
          <>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {podium.map((l, i) => (
                <div key={l.rang} className={`rounded-[var(--radius-card)] bg-surface p-6 text-center ring-1 ${l.moi ? "ring-primary" : "ring-white/10"}`}>
                  <p className="text-4xl">{MEDAILLES[i]}</p>
                  <p className="mt-2 font-display text-lg font-bold">{l.nom}{l.moi && " (toi)"}</p>
                  <p className="font-display text-3xl font-black text-primary-bright">{l.points}</p>
                  <p className="text-xs text-muted">points · {l.cartes} cartes</p>
                </div>
              ))}
            </div>
            <div className="mt-6 overflow-hidden rounded-[var(--radius-card)] bg-surface ring-1 ring-white/10">
              {lignes.map(l => (
                <div key={l.rang} className={`flex items-center gap-4 border-b border-white/5 px-5 py-4 last:border-0 ${l.moi ? "bg-primary/10" : ""}`}>
                  <span className="w-10 font-display text-lg font-bold">{l.rang <= 3 ? MEDAILLES[l.rang - 1] : `#${l.rang}`}</span>
                  <div className="flex-1">
                    <p className="font-semibold">{l.nom}{l.moi && <span className="ml-2 rounded-full bg-primary px-2 py-0.5 text-[11px] font-bold text-on-primary">TOI</span>}</p>
                    <p className="text-xs text-muted">
                      {l.cartes} cartes{l.albumsCompletes > 0 && ` · ${l.albumsCompletes} album${l.albumsCompletes > 1 ? "s" : ""} complété${l.albumsCompletes > 1 ? "s" : ""}`}
                      {l.meilleurScore > 0 && ` · meilleur score jeu ${l.meilleurScore}`}
                    </p>
                  </div>
                  <span className="font-display text-xl font-bold">{l.points} pts</span>
                </div>
              ))}
            </div>
          </>
        )}
      </main>
    </>
  );
}
