"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import Nav from "@/components/Nav";
import CarteAlbum from "@/components/CarteAlbum";
import { ALBUMS } from "@/lib/albums";
import { mesAlbums } from "@/lib/store";

interface EntreeVitrine { carteId: string; album: string; niveau: number; saison?: string }

// Vitrine permanente (étape 2) : les cartes améliorées y restent pour
// toujours, même après le renouvellement de saison des albums.
// Améliorations étape 3 depuis le mode focus de l'album ; les cartes déjà
// montées par les anciens seuils y figurent dès maintenant.
export default function Vitrine() {
  const [entrees, setEntrees] = useState<EntreeVitrine[] | null>(null);
  const [connecte, setConnecte] = useState<boolean | null>(null);
  useEffect(() => {
    mesAlbums().then(d => { setEntrees(d.vitrine ?? []); setConnecte(d.connecte); }).catch(() => setEntrees([]));
  }, []);
  const cartes = (entrees ?? []).flatMap(e => {
    const carte = ALBUMS.flatMap(a => a.cartes).find(c => c.id === e.carteId);
    return carte ? [{ ...e, carte }] : [];
  });
  return (
    <>
      <Nav />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <Link href="/albums" className="text-sm text-primary">← Tous les albums</Link>
        <h1 className="mt-2 font-display text-4xl font-black">🏛️ Ma Vitrine</h1>
        <p className="mt-2 text-muted">
          Tes cartes améliorées, conservées pour toujours — même quand les albums
          se renouvellent à chaque saison. Améliore une carte depuis son album avec tes points communs à tous les albums, elle restera ici pour toujours.
        </p>
        {connecte === false && (
          <p className="mt-4 text-muted">Connecte-toi pour voir ta Vitrine. <Link className="text-primary" href="/connexion">Connexion →</Link></p>
        )}
        {entrees !== null && cartes.length === 0 && connecte && (
          <div className="cc-bloc mt-8 rounded-[var(--radius-card)] bg-surface p-10 text-center ring-1 ring-white/10">
            <p className="text-5xl">🏛️</p>
            <p className="mt-3 font-display text-xl font-bold">Ta Vitrine est encore vide</p>
            <p className="mt-1 text-sm text-muted">Dès qu&apos;une de tes cartes sera améliorée au-delà du Bronze, elle y prendra place pour toujours.</p>
            <Link href="/albums" className="cc-bouton mt-5 inline-block rounded-full bg-primary px-8 py-3 font-semibold text-on-primary">Ouvrir des boosters</Link>
          </div>
        )}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {cartes.map(({ carte, niveau, saison }) => (
            <div key={carte.id}>
              <CarteAlbum joueur={carte.joueur} club={carte.club} poste={carte.poste}
                photo={carte.photo} photoAction={carte.photoAction} photoContain={carte.photoContain}
                exemplaires={1} info={carte.info} categorie={carte.categorie}
                numeroMaillot={carte.numeroMaillot} niveauForce={niveau} />
              <p className="mt-1 text-center text-xs text-muted">
                {ALBUMS.find(a => a.id === carte.album)?.nom ?? carte.album}{saison ? ` · saison ${saison}` : ""}
              </p>
            </div>
          ))}
        </div>
      </main>
    </>
  );
}
