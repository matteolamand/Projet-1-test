"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import Nav from "@/components/Nav";
import { ALBUMS, palier } from "@/lib/albums";
import { mesAlbums, ouvrirPack } from "@/lib/store";

interface CarteTiree { id: string; club: string; joueur: string; numero: number; exemplaires: number; nouveau: boolean; palier: string | null; palierMonte: boolean }

export default function AlbumPage({ id }: { id: string }) {
  const album = ALBUMS.find(a => a.id === id);
  const [exemplaires, setExemplaires] = useState<Record<string, number>>({});
  const [connecte, setConnecte] = useState<boolean | null>(null);
  const [packsRestants, setPacksRestants] = useState(0);
  const [tirage, setTirage] = useState<CarteTiree[] | null>(null);
  const [revelees, setRevelees] = useState(0);
  const [message, setMessage] = useState("");
  const [clubFiltre, setClubFiltre] = useState<string | null>(null);

  const charger = () => mesAlbums().then(d => {
    setExemplaires(d.exemplaires); setConnecte(d.connecte); setPacksRestants(d.packsRestants);
  }).catch(() => {});
  useEffect(() => { charger(); }, []);

  if (!album || !album.actif) return <><Nav /><main className="p-8 text-muted">Album indisponible. <Link className="text-primary" href="/albums">Retour aux albums</Link></main></>;

  const clubs = [...new Set(album.cartes.map(c => c.club))];
  const possedees = album.cartes.filter(c => exemplaires[c.id]).length;
  const pct = Math.round(possedees / album.cartes.length * 100);
  const visibles = clubFiltre ? album.cartes.filter(c => c.club === clubFiltre) : album.cartes;

  async function pack() {
    setMessage("");
    try {
      const d = await ouvrirPack(album!.id);
      setTirage(d.cartes); setRevelees(0); setPacksRestants(d.packsRestants);
      charger();
    } catch (e) { setMessage(e instanceof Error ? e.message : "Erreur."); }
  }

  return (
    <>
      <Nav />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <Link href="/albums" className="text-sm text-primary">← Tous les albums</Link>
        <h1 className="mt-2 font-display text-4xl font-black">{album.icone} {album.nom}</h1>
        <p className="mt-2 text-muted">{possedees} / {album.cartes.length} cartes · {pct} % complété · {clubs.length} clubs</p>
        <div className="mt-3 h-3 overflow-hidden rounded-full bg-white/10">
          <div className="h-full bg-primary transition-all" style={{ width: `${pct}%` }} />
        </div>

        <div className="mt-6 rounded-[var(--radius-card)] bg-surface p-6 text-center ring-1 ring-primary/40">
          <p className="text-4xl">🎴</p>
          <h2 className="mt-2 font-display text-2xl font-bold">Pack {album.nom}</h2>
          <p className="mt-1 text-sm text-muted">5 cartes au hasard parmi les {album.cartes.length} joueurs. Les doublons font monter la rareté !</p>
          {connecte ? (
            <button onClick={pack} disabled={packsRestants <= 0}
              className="mt-4 rounded-full bg-primary px-8 py-3 font-semibold text-on-primary disabled:opacity-40">
              Ouvrir un pack ({packsRestants} restant{packsRestants > 1 ? "s" : ""} aujourd'hui)
            </button>
          ) : (
            <Link href="/inscription" className="mt-4 inline-block rounded-full bg-primary px-8 py-3 font-semibold text-on-primary">
              Créer un compte pour ouvrir des packs
            </Link>
          )}
          {message && <p className="mt-3 text-sm text-red-400">{message}</p>}
          {tirage && (
            <div className="mt-6">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                {tirage.map((c, i) => (
                  <button key={i} onClick={() => setRevelees(r => Math.max(r, i + 1))}
                    className="rounded-xl bg-background p-4 ring-1 ring-white/10">
                    {i < revelees ? (
                      <>
                        <p className="font-label text-[11px] uppercase tracking-widest text-muted">{c.club}</p>
                        <p className="mt-1 font-display font-bold">{c.joueur}</p>
                        <p className="mt-2 text-xs font-semibold text-primary-bright">
                          {c.nouveau ? "✨ Nouveau !" : c.palierMonte ? `⬆️ Palier ${c.palier} !` : `Doublon ×${c.exemplaires}`}
                        </p>
                      </>
                    ) : <p className="py-4 text-3xl">❓</p>}
                  </button>
                ))}
              </div>
              {revelees < tirage.length
                ? <button onClick={() => setRevelees(tirage.length)} className="mt-4 text-sm text-primary">Tout révéler</button>
                : <p className="mt-4 text-sm text-muted">Cartes ajoutées à ton album !</p>}
            </div>
          )}
        </div>

        <div className="mt-8 flex flex-wrap gap-2">
          <button onClick={() => setClubFiltre(null)}
            className={`rounded-full px-4 py-2 text-sm ${!clubFiltre ? "bg-primary font-semibold text-on-primary" : "bg-surface ring-1 ring-white/10"}`}>
            Tous les clubs
          </button>
          {clubs.map(club => {
            const total = album.cartes.filter(c => c.club === club).length;
            const poss = album.cartes.filter(c => c.club === club && exemplaires[c.id]).length;
            return (
              <button key={club} onClick={() => setClubFiltre(club)}
                className={`rounded-full px-4 py-2 text-sm ${clubFiltre === club ? "bg-primary font-semibold text-on-primary" : "bg-surface ring-1 ring-white/10"}`}>
                {club} · {poss}/{total}
              </button>
            );
          })}
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {visibles.map(carte => {
            const nb = exemplaires[carte.id] ?? 0;
            const { actuel, suivant } = palier(nb);
            return (
              <div key={carte.id} className="rounded-xl bg-surface p-4 ring-1"
                style={{ borderColor: actuel?.couleur ?? "transparent", boxShadow: actuel ? `inset 0 0 0 1px ${actuel.couleur}` : undefined, opacity: nb ? 1 : 0.55 }}>
                <div className="flex items-center justify-between">
                  <span className="font-label text-[11px] text-muted">#{carte.numero}</span>
                  {actuel && <span className="rounded-full px-2 py-0.5 text-[11px] font-bold text-black" style={{ background: actuel.couleur }}>{actuel.nom}</span>}
                </div>
                {nb ? (
                  <>
                    <p className="mt-2 font-display font-bold">{carte.joueur}</p>
                    <p className="text-sm text-muted">{carte.club}</p>
                    <p className="mt-2 text-xs text-muted">
                      {nb} exemplaire{nb > 1 ? "s" : ""}
                      {suivant && ` · plus que ${suivant.seuil - nb} pour ${suivant.nom}`}
                    </p>
                  </>
                ) : (
                  <>
                    <p className="mt-2 font-display text-2xl font-bold text-muted">?</p>
                    <p className="text-sm text-muted">{carte.club}</p>
                    <p className="mt-2 text-xs text-muted">À découvrir dans un pack</p>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </main>
    </>
  );
}
