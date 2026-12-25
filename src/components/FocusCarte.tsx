"use client";
import { useEffect, useState } from "react";
import CarteAlbum, { DosInfos } from "@/components/CarteAlbum";
import type { CarteAlbum as Carte } from "@/lib/cartes-ldc";
import { NIVEAUX_CARTES, niveauAffiche } from "@/lib/config-jeu";

// Mode focus album (demande Matteo 2026-12-23) : la carte collectionnée
// s'agrandit en plein écran sur fond assombri, deuxième tap = retournement
// dos infos joueur (français, sans miroir), tap dos = retour face, croix
// haut-droite, bouton retour, Échap et tap sur le fond pour fermer.
export default function FocusCarte({ carte, exemplaires, onFermer, niveauForce }: {
  carte: Carte; exemplaires: number; onFermer: () => void; niveauForce?: number;
}) {
  const [retournee, setRetournee] = useState(false);
  useEffect(() => {
    const touche = (e: KeyboardEvent) => { if (e.key === "Escape") onFermer(); };
    window.addEventListener("keydown", touche);
    return () => window.removeEventListener("keydown", touche);
  }, [onFermer]);
  const nom = carte.info?.nomComplet ?? carte.joueur;
  const niveau = niveauForce ?? niveauAffiche(exemplaires, carte.categorie);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-4-sm"
      role="dialog" aria-modal="true" aria-label={`Carte de ${nom} en plein écran`}
      onClick={onFermer}>
      <button type="button" onClick={onFermer} autoFocus
        aria-label="Fermer et revenir à l'album"
        className="cc-bouton absolute right-4 top-4 z-10 flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-2xl font-black text-white ring-1 ring-white/30">
        ✕
      </button>
      {!retournee && <>
        <div aria-hidden className="cc-halo-pulse pointer-events-none absolute left-1/2 top-1/2 h-[130vmin] w-[130vmin] rounded-full" />
        <div aria-hidden className="cc-poussieres pointer-events-none absolute inset-0" />
      </>}
      <div className="relative flex max-h-full flex-col items-center" onClick={e => e.stopPropagation()}>
        <div className={retournee ? "" : "cc-boucle-carte"}>
        <button type="button" onClick={() => setRetournee(r => !r)}
          aria-pressed={retournee}
          aria-label={retournee
            ? `Dos de la carte de ${nom}. Appuyer pour revenir sur la face.`
            : `Carte de ${nom}. Appuyer pour la retourner et voir ses informations.`}
          className={`cc-bloc cc-flip cc-entree-carte block cursor-pointer rounded-[1.1rem] text-left ${retournee ? "cc-flip-retourne" : ""}`}>
          <span className="cc-flip-inner block w-[min(78vw,340px)]">
            <span className="cc-face block" aria-hidden={retournee}>
              <CarteAlbum joueur={carte.joueur} club={carte.club} poste={carte.poste}
                photo={carte.photo} photoAction={carte.photoAction} photoContain={carte.photoContain}
                exemplaires={exemplaires} mention="" info={carte.info} categorie={carte.categorie}
                numeroMaillot={carte.numeroMaillot} tiltActif={!retournee} vivante={!retournee} eager niveauForce={niveauForce} />
            </span>
            <span className="cc-face cc-face-dos block" aria-hidden={!retournee}>
              <span className="block aspect-[72/100]">
                <DosInfos joueur={carte.joueur} club={carte.club} info={carte.info} grand />
              </span>
            </span>
          </span>
        </button>
        </div>
        {/* Point 5 : pastille niveau sous la carte, hors retournement. */}
        <p className="mt-4 rounded-full bg-white/10 px-4 py-1.5 text-center text-sm font-bold text-[#fadfb5] ring-1 ring-white/15">
          {NIVEAUX_CARTES[niveau - 1].nom} · {exemplaires} exemplaire{exemplaires > 1 ? "s" : ""}
        </p>
        <p className="mt-4 text-center font-display font-bold text-[#f6e27a]">
          {retournee ? "👆 Touche la carte pour revenir sur la face" : "👆 Touche la carte pour la retourner"}
        </p>
        <button type="button" onClick={onFermer}
          className="cc-bouton mt-3 rounded-full bg-white/10 px-6 py-2.5 font-semibold text-white ring-1 ring-white/25">
          ← Retour à l&apos;album
        </button>
      </div>
    </div>
  );
}
