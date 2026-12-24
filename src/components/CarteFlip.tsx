"use client";
import { useState } from "react";
import CarteAlbum, { DosInfos } from "@/components/CarteAlbum";
import type { InfoJoueur } from "@/lib/infos-joueurs";

// Carte possédée retournable au clic/appui, comme une vraie carte Panini :
// face = design de rareté, dos = identité, carrière, fait marquant.
export default function CarteFlip({ numero, joueur, club, poste, photo, photoAction, photoContain, exemplaires, info, categorie }: {
  numero?: number; joueur: string; club: string; poste?: string; photo?: string;
  photoContain?: boolean; photoAction?: string; exemplaires: number; info?: InfoJoueur; categorie?: "joueur" | "icone" | "coach" | "star";
}) {
  const [retournee, setRetournee] = useState(false);
  return (
    <button type="button" onClick={() => setRetournee(r => !r)}
      aria-pressed={retournee}
      aria-label={retournee
        ? `Carte de ${joueur}, dos affiché. Appuyer pour revenir sur la face.`
        : `Carte de ${joueur}. Appuyer pour voir ses stats et sa carrière au dos.`}
      className={`cc-bloc cc-flip block w-full cursor-pointer text-left ${retournee ? "cc-flip-retourne" : ""}`}>
      <span className="cc-flip-inner block">
        <span className="cc-face block" aria-hidden={retournee}>
          <CarteAlbum numero={numero} joueur={joueur} club={club} poste={poste}
            photo={photo} photoAction={photoAction} photoContain={photoContain} exemplaires={exemplaires} info={info} categorie={categorie} tiltActif={!retournee} />
        </span>
        <span className="cc-face cc-face-dos block" aria-hidden={!retournee}>
          <DosInfos joueur={joueur} club={club} info={info} />
        </span>
      </span>
    </button>
  );
}
