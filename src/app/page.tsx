"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import Nav from "@/components/Nav";
import { classement, mesAlbums, mesCoins, mesDuels, session } from "@/lib/store";

const JEUX = [
  { href: "/jeu/qui-suis-je", icone: "🕵️", nom: "Qui suis-je ?" },
  { href: "/jeu/morpion", icone: "❌⭕", nom: "Morpion foot" },
  { href: "/jeu/quiz-eclair", icone: "⚡", nom: "Quiz éclair" },
  { href: "/jeu/4-indices", icone: "🖼️", nom: "4 indices 1 joueur" },
];

export default function Home() {
  const [connecte, setConnecte] = useState<boolean | null>(null);
  const [solde, setSolde] = useState<number | null>(null);
  const [album, setAlbum] = useState<{ possedees: number; total: number } | null>(null);
  const [packsRestants, setPacksRestants] = useState(0);
  const [rang, setRang] = useState<{ rang: number; points: number } | null>(null);
  const [duelsEnAttente, setDuelsEnAttente] = useState(0);

  useEffect(() => {
    const e = session(); setConnecte(!!e);
    mesAlbums().then(d => {
      const ldc = d.albums.find((a: { id: string }) => a.id === "ligue-des-champions");
      if (ldc) setAlbum(ldc);
      setPacksRestants(d.packsRestants ?? 0);
    }).catch(() => {});
    if (!e) return;
    mesCoins().then(d => setSolde(d.solde)).catch(() => {});
    classement().then(d => setRang(d.moi)).catch(() => {});
    mesDuels().then(d => setDuelsEnAttente(
      (d.duels ?? []).filter((x: { aMoiDeJouer: boolean; statut: string }) => x.aMoiDeJouer && x.statut !== "termine").length
    )).catch(() => {});
  }, []);

  const pct = album && album.total ? Math.round(album.possedees / album.total * 100) : 0;

  return (
    <>
      <Nav />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <section className="rounded-[var(--radius-card)] bg-gradient-to-br from-primary/25 via-surface to-surface p-6 ring-1 ring-primary/30 sm:p-10">
          <p className="font-label text-xs uppercase tracking-[0.3em] text-primary-bright">Collection · Mini-jeux · Duels</p>
          <h1 className="mt-3 font-display text-4xl font-black sm:text-6xl">Complète tes albums,<br />deviens le meilleur collectionneur.</h1>
          <p className="mt-3 max-w-xl text-white/85">
            Un album par compétition, une carte par joueur. Ouvre des packs, joue aux mini-jeux,
            gagne des Coins 🪙 et grimpe au classement.
          </p>
          {connecte === false && (
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/inscription" className="rounded-full bg-primary px-6 py-3 font-semibold text-on-primary">
                Créer mon compte — 500 Coins offerts
              </Link>
              <Link href="/albums" className="rounded-full bg-surface-high px-6 py-3 font-semibold ring-1 ring-white/10">
                Découvrir les albums
              </Link>
            </div>
          )}
          {connecte && (
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/albums/ligue-des-champions" className="rounded-full bg-primary px-6 py-3 font-semibold text-on-primary">
                🎴 Ouvrir un pack{packsRestants > 0 ? ` (${packsRestants} dispo)` : ""}
              </Link>
              <Link href="/jeu" className="rounded-full bg-surface-high px-6 py-3 font-semibold ring-1 ring-white/10">
                Jouer et gagner des Coins
              </Link>
            </div>
          )}
        </section>

        {connecte && (
          <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Link href="/boutique" className="rounded-[var(--radius-card)] bg-surface p-5 ring-1 ring-white/10 transition hover:ring-primary/60">
              <p className="text-3xl">🪙</p>
              <p className="mt-2 font-display text-2xl font-bold">{solde ?? "…"} Coins</p>
              <p className="text-sm text-muted">Ton solde · Boutique →</p>
            </Link>
            <Link href="/albums/ligue-des-champions" className="rounded-[var(--radius-card)] bg-surface p-5 ring-1 ring-white/10 transition hover:ring-primary/60">
              <p className="text-3xl">🏆</p>
              <p className="mt-2 font-display text-2xl font-bold">{album ? `${album.possedees} / ${album.total}` : "…"}</p>
              <p className="text-sm text-muted">Album Ligue des champions · {pct} %</p>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
                <div className="h-full bg-primary transition-all" style={{ width: `${pct}%` }} />
              </div>
            </Link>
            <Link href="/duels" className="rounded-[var(--radius-card)] bg-surface p-5 ring-1 ring-white/10 transition hover:ring-primary/60">
              <p className="text-3xl">⚔️</p>
              <p className="mt-2 font-display text-2xl font-bold">
                {duelsEnAttente > 0 ? `${duelsEnAttente} duel${duelsEnAttente > 1 ? "s" : ""} à jouer` : "Aucun duel en attente"}
              </p>
              <p className="text-sm text-muted">Défie un collectionneur →</p>
            </Link>
            <Link href="/classement" className="rounded-[var(--radius-card)] bg-surface p-5 ring-1 ring-white/10 transition hover:ring-primary/60">
              <p className="text-3xl">🥇</p>
              <p className="mt-2 font-display text-2xl font-bold">{rang ? `#${rang.rang}` : "Non classé"}</p>
              <p className="text-sm text-muted">{rang ? `${rang.points} points · ` : ""}Classement →</p>
            </Link>
          </section>
        )}

        <section className="mt-10">
          <div className="flex items-end justify-between">
            <h2 className="font-display text-2xl font-bold">🎮 Mini-jeux du jour</h2>
            <Link href="/jeu" className="text-sm text-primary">Tous les jeux →</Link>
          </div>
          <p className="mt-1 text-sm text-muted">Chaque partie rapporte des Coins 🪙, et les bons scores des packs bonus.</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {JEUX.map(j => (
              <Link key={j.href} href={j.href} className="rounded-[var(--radius-card)] bg-surface p-5 ring-1 ring-white/10 transition hover:ring-primary/60">
                <p className="text-3xl">{j.icone}</p>
                <h3 className="mt-2 font-display text-lg font-bold">{j.nom}</h3>
                <p className="mt-2 font-semibold text-primary">Jouer →</p>
              </Link>
            ))}
          </div>
        </section>

        <section className="mt-10 grid gap-4 sm:grid-cols-3">
          <Link href="/albums" className="rounded-[var(--radius-card)] bg-surface p-6 ring-1 ring-white/10 transition hover:ring-primary/60">
            <p className="text-3xl">📖</p>
            <h3 className="mt-2 font-display text-xl font-bold">Mes albums</h3>
            <p className="mt-1 text-sm text-muted">Ligue des champions en cours, les autres compétitions arrivent.</p>
          </Link>
          <Link href="/boutique" className="rounded-[var(--radius-card)] bg-surface p-6 ring-1 ring-white/10 transition hover:ring-primary/60">
            <p className="text-3xl">🛍️</p>
            <h3 className="mt-2 font-display text-xl font-bold">Boutique</h3>
            <p className="mt-1 text-sm text-muted">Échange tes Coins contre des packs de 5 cartes.</p>
          </Link>
          <Link href="/classement" className="rounded-[var(--radius-card)] bg-surface p-6 ring-1 ring-white/10 transition hover:ring-primary/60">
            <p className="text-3xl">🏆</p>
            <h3 className="mt-2 font-display text-xl font-bold">Classement</h3>
            <p className="mt-1 text-sm text-muted">Cartes, paliers de rareté et scores de jeux : qui est le meilleur ?</p>
          </Link>
        </section>
      </main>
      <footer className="py-8 text-center text-sm text-muted">CardCollector — Collect. Analyse. Domine.</footer>
    </>
  );
}
