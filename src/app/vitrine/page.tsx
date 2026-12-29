"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import Nav from "@/components/Nav";
import CarteAlbum from "@/components/CarteAlbum";
import FeuilleInfo from "@/components/FeuilleInfo";
import IconeJeu from "@/components/IconesJeu";
import { ALBUMS } from "@/lib/albums";
import { mesAlbums } from "@/lib/store";

interface EntreeVitrine { carteId: string; album: string; niveau: number; saison?: string }

// Vitrine permanente : les cartes améliorées y restent pour toujours,
// même après le renouvellement de saison des albums.
export default function Vitrine() {
  const [entrees, setEntrees] = useState<EntreeVitrine[] | null>(null);
  const [connecte, setConnecte] = useState<boolean | null>(null);
  useEffect(() => {
    mesAlbums().then(d => { setEntrees(d.vitrine ?? []); setConnecte(d.connecte); })
      .catch(() => { setEntrees([]); setConnecte(false); });
  }, []);
  const cartes = (entrees ?? []).flatMap(e => {
    const carte = ALBUMS.flatMap(a => a.cartes).find(c => c.id === e.carteId);
    return carte ? [{ ...e, carte }] : [];
  });
  return (
    <>
      <Nav />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-28 pt-4 sm:px-6 lg:pb-10">
        <Link href="/albums" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-primary">
          <span className="rotate-180"><IconeJeu nom="fleche" taille={16} /></span> Tous les albums
        </Link>
        <div className="flex items-start justify-between gap-3">
          <h1 className="flex items-center gap-2.5 font-display text-4xl font-black">
            <span className="text-primary-bright"><IconeJeu nom="vitrine" taille={32} /></span> Ma Vitrine
          </h1>
          <FeuilleInfo titre="La Vitrine" libelle="À quoi sert la Vitrine">
            <p>Tes cartes améliorées au-delà du Bronze y sont conservées pour toujours — même quand les albums se renouvellent à chaque saison.</p>
            <p>Améliore une carte depuis son album avec tes <strong>Points</strong> communs à tous les albums : Argent, Or, Or noir, Émeraude, Rubis, Diamant, puis Holographique.</p>
          </FeuilleInfo>
        </div>
        <p className="mt-1.5 text-muted">Tes cartes améliorées, conservées pour toujours.</p>

        {entrees === null && (
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4" aria-label="Chargement de ta Vitrine">
            {[0, 1, 2, 3].map(i => <div key={i} className="cc-squelette aspect-[3/4.2]" aria-hidden />)}
          </div>
        )}
        {connecte === false && entrees !== null && (
          <div className="cc-bloc mt-8 rounded-[var(--radius-card)] bg-surface p-8 text-center ring-1 ring-white/10">
            <p className="text-muted">Connecte-toi pour voir ta Vitrine.</p>
            <Link href="/connexion"
              className="cc-bouton mt-4 inline-flex min-h-11 items-center rounded-full bg-primary px-7 py-3 font-semibold text-on-primary">
              Connexion
            </Link>
          </div>
        )}
        {entrees !== null && cartes.length === 0 && connecte && (
          <div className="cc-bloc mt-8 rounded-[var(--radius-card)] bg-surface p-10 text-center ring-1 ring-white/10">
            <p className="flex justify-center text-primary-bright"><IconeJeu nom="vitrine" taille={44} /></p>
            <p className="mt-3 font-display text-xl font-bold">Ta Vitrine est encore vide</p>
            <p className="mt-1 text-sm text-muted">Dès qu&apos;une de tes cartes sera améliorée au-delà du Bronze, elle y prendra place pour toujours.</p>
            <Link href="/albums"
              className="cc-bouton mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-8 py-3 font-semibold text-on-primary">
              <IconeJeu nom="pack" taille={20} /> Ouvrir des boosters
            </Link>
          </div>
        )}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {cartes.map(({ carte, niveau, saison }) => (
            <div key={carte.id}>
              <CarteAlbum joueur={carte.joueur} club={carte.club} poste={carte.poste}
                photo={carte.photo} photoAction={carte.photoAction} photoContain={carte.photoContain}
                exemplaires={1} info={carte.info} categorie={carte.categorie}
                numeroMaillot={carte.numeroMaillot} niveauForce={niveau} />
              <p className="mt-1 text-center text-[11px] text-muted">
                {ALBUMS.find(a => a.id === carte.album)?.nom ?? carte.album}{saison ? ` · saison ${saison}` : ""}
              </p>
            </div>
          ))}
        </div>
      </main>
    </>
  );
}
