"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import Nav from "@/components/Nav";
import { classement, mesAlbums } from "@/lib/store";
interface AlbumInfo { id: string; nom: string; icone: string; actif: boolean; total: number; possedees: number; saison?: string | null; boosters?: boolean; booster?: { restants: number; parJour: number } | null; points?: number | null; mission?: { faite: boolean; points: number } | null }
export default function Albums() {
  const [albums, setAlbums] = useState<AlbumInfo[]>([]);
  const [connecte, setConnecte] = useState<boolean | null>(null);
  const [moi, setMoi] = useState<{ rang: number; points: number } | null>(null);
  useEffect(() => {
    mesAlbums().then(d => { setAlbums(d.albums); setConnecte(d.connecte); }).catch(() => {});
    classement().then(d => setMoi(d.moi)).catch(() => {});
  }, []);
  return (
    <>
      <Nav />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <p className="font-label text-xs uppercase tracking-[0.3em] text-primary">Mode collection</p>
        <h1 className="mt-2 font-display text-4xl font-black">Mes albums</h1>
        <p className="mt-2 text-muted">Une carte par joueur participant, un album par compétition, 2 boosters offerts par jour et par album. Complète-les à 100 % !</p>
        {moi && (
          <p className="mt-4 inline-block rounded-full bg-primary/15 px-4 py-2 text-sm font-semibold text-primary-bright">
            🏆 Tu es #{moi.rang} au classement avec {moi.points} points
          </p>
        )}
        {connecte === false && (
          <p className="mt-4 text-muted">Connecte-toi pour suivre ta progression. <Link className="text-primary" href="/connexion">Connexion →</Link></p>
        )}
        <Link href="/vitrine" className="cc-bloc mt-6 block rounded-[var(--radius-card)] bg-surface p-5 ring-1 ring-primary/40 transition hover:ring-primary/70">
          <span className="text-3xl">🏛️</span>
          <h2 className="mt-2 font-display text-xl font-bold">Ma Vitrine</h2>
          <p className="mt-1 text-sm text-muted">Tes cartes améliorées, conservées pour toujours, même après le renouvellement de saison.</p>
        </Link>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {albums.map(a => {
            const pct = a.total ? Math.round(a.possedees / a.total * 100) : 0;
            const contenu = (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-3xl">{a.icone}</span>
                  {a.actif
                    ? <span className="rounded-full bg-primary/20 px-2 py-1 font-label text-[11px] font-bold text-primary">EN COURS</span>
                    : <span className="rounded-full bg-white/10 px-2 py-1 font-label text-[11px] font-bold text-muted">BIENTÔT</span>}
                </div>
                <h2 className="mt-3 font-display text-xl font-bold">{a.nom}</h2>
                {a.actif ? (
                  <>
                    <p className="mt-1 text-sm text-muted">{a.possedees} / {a.total} cartes · {pct} %{a.saison ? ` · saison ${a.saison}` : ""}</p>
                    {a.boosters && a.booster && (
                      <p className="mt-1 text-sm font-semibold text-primary-bright">🎴 Boosters du jour : {a.booster.restants} / {a.booster.parJour}</p>
                    )}
                    {a.boosters && a.points !== null && a.points !== undefined && (
                      <p className="mt-1 text-sm font-semibold text-[#f6e27a]">⭐ {a.points} points communs{a.mission ? (a.mission.faite ? " · ✅ mission du jour faite" : ` · 🎯 mission du jour +${a.mission.points}`) : ""}</p>
                    )}
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
                      <div className="h-full origin-left bg-primary transition-transform" style={{ transform: `scaleX(${pct / 100})` }} />
                    </div>
                  </>
                ) : <p className="mt-1 text-sm text-muted">Album en préparation</p>}
              </>
            );
            return a.actif ? (
              <Link key={a.id} href={`/albums/${a.id}`} className="cc-bloc rounded-[var(--radius-card)] bg-surface p-5 ring-1 ring-white/10 transition hover:ring-primary/60">{contenu}</Link>
            ) : (
              <div key={a.id} className="cc-bloc rounded-[var(--radius-card)] bg-surface p-5 opacity-60 ring-1 ring-white/10">{contenu}</div>
            );
          })}
        </div>
      </main>
    </>
  );
}
