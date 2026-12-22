"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import Nav from "@/components/Nav";
import { ALBUMS, PALIERS } from "@/lib/albums";
import CarteAlbum from "@/components/CarteAlbum";
import CarteFlip from "@/components/CarteFlip";
import OuverturePack, { type CarteTiree } from "@/components/OuverturePack";
import { mesAlbums, ouvrirPack } from "@/lib/store";
import PackOffert from "@/components/PackOffert";


export default function AlbumPage({ id }: { id: string }) {
  const album = ALBUMS.find(a => a.id === id);
  const [exemplaires, setExemplaires] = useState<Record<string, number>>({});
  const [connecte, setConnecte] = useState<boolean | null>(null);
  const [packsRestants, setPacksRestants] = useState(0);
  const [packOffert, setPackOffert] = useState<{ offerts: number; prochainPackOffert: string | null } | null>(null);
  const [tirage, setTirage] = useState<CarteTiree[] | null>(null);
  const [message, setMessage] = useState("");
  const [clubFiltre, setClubFiltre] = useState<string | null>(null);

  const charger = () => mesAlbums().then(d => {
    setExemplaires(d.exemplaires); setConnecte(d.connecte); setPacksRestants(d.packsRestants); setPackOffert(d.packs ?? null);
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
      setTirage(d.cartes); setPacksRestants(d.packsRestants); setPackOffert(d.packs ?? null);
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

        <div className="cc-bloc mt-6 rounded-[var(--radius-card)] bg-surface p-6 text-center ring-1 ring-primary/40">
          <p className="text-4xl">🎴</p>
          <h2 className="mt-2 font-display text-2xl font-bold">Pack {album.nom}</h2>
          <p className="mt-1 text-sm text-muted">5 cartes au hasard parmi les {album.cartes.length} joueurs. Les doublons font monter la rareté !</p>
          {connecte ? (
            <button onClick={pack} disabled={packsRestants <= 0}
              className="cc-bouton mt-4 rounded-full bg-primary px-8 py-3 font-semibold text-on-primary disabled:opacity-40">
              Ouvrir un pack ({packsRestants} disponible{packsRestants > 1 ? "s" : ""})
            </button>
          ) : (
            <Link href="/inscription" className="cc-bouton mt-4 inline-block rounded-full bg-primary px-8 py-3 font-semibold text-on-primary">
              Créer un compte pour ouvrir des packs
            </Link>
          )}
          {connecte && packOffert && <PackOffert offerts={packOffert.offerts} prochain={packOffert.prochainPackOffert} onPret={charger} />}
          {message && <p className="mt-3 text-sm text-red-400">{message}</p>}
        </div>

        {tirage && <OuverturePack cartes={tirage} albumNom={album.nom} onFermer={() => setTirage(null)} />}

        <div className="mt-8 flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-muted">Niveaux par doublons :</span>
          {PALIERS.map(p => (
            <span key={p.nom} className="rounded-full px-3 py-1 font-bold ring-1"
              style={{ background: p.fond, color: p.texte, ["--tw-ring-color" as string]: p.couleur }}>
              Niveau {p.niveau} {p.nom} · {p.seuil}+
            </span>
          ))}
        </div>

        <div className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
          <button onClick={() => setClubFiltre(null)}
            className={`cc-bouton shrink-0 rounded-full px-4 py-2 text-sm ${!clubFiltre ? "bg-primary font-semibold text-on-primary" : "bg-surface ring-1 ring-white/10"}`}>
            Tous les clubs
          </button>
          {clubs.map(club => {
            const total = album.cartes.filter(c => c.club === club).length;
            const poss = album.cartes.filter(c => c.club === club && exemplaires[c.id]).length;
            return (
              <button key={club} onClick={() => setClubFiltre(club)}
                className={`cc-bouton shrink-0 rounded-full px-4 py-2 text-sm ${clubFiltre === club ? "bg-primary font-semibold text-on-primary" : "bg-surface ring-1 ring-white/10"}`}>
                {club} · {poss}/{total}
              </button>
            );
          })}
        </div>

        <p className="mt-6 text-sm text-muted">👆 Touche une carte que tu possèdes pour la retourner : stats et carrière sont au dos, comme une vraie carte.</p>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {visibles.map(carte => (exemplaires[carte.id] ?? 0) > 0 ? (
            <CarteFlip key={carte.id} numero={carte.numero} joueur={carte.joueur} club={carte.club}
              poste={carte.poste} photo={carte.photo} photoAction={carte.photoAction} photoContain={carte.photoContain}
              exemplaires={exemplaires[carte.id]} info={carte.info} />
          ) : (
            <CarteAlbum key={carte.id} numero={carte.numero} joueur={carte.joueur} club={carte.club}
              poste={carte.poste} photo={carte.photo} photoAction={carte.photoAction} photoContain={carte.photoContain}
              exemplaires={0} celebration />
          ))}
        </div>
      </main>
    </>
  );
}
