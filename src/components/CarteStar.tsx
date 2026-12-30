"use client";
import CarteNouveauDesign from "@/components/CarteNouveauDesign";
import type { InfoJoueur } from "@/lib/infos-joueurs";

// Carte Star signée corrigée (Matteo 2026-12-24) : même cadre fidèle que
// les autres cartes — numéro dans le panneau latéral gauche, logo du club
// à droite, drapeau en haut, poste en trapèze au-dessus du nom, bordure
// dorée pailletée — plus signature dorée stylisée (jamais la vraie copiée).
// Section 2 : photo détourée seule comme les autres cartes, plus de
// plein cadre célébration/action.
export default function CarteStar({ joueur, club, poste, photo, photoAction, photoContain,
  exemplaires, mention, grand = false, info, eager = false, vivante = false,
  numeroMaillot, codePoste, pleinCadre = false, carteId }: {
  joueur: string; club: string; poste?: string; photo?: string; photoAction?: string; carteId?: string;
  photoContain?: boolean; exemplaires: number; mention?: string;
  grand?: boolean; info?: InfoJoueur; eager?: boolean; vivante?: boolean;
  numeroMaillot?: number; codePoste?: string; pleinCadre?: boolean;
}) {
  return (
    <CarteNouveauDesign joueur={joueur} club={club} poste={poste} photo={photo}
      photoAction={photoAction} photoContain={photoContain} exemplaires={exemplaires}
      mention={mention ?? (exemplaires > 0 ? "✍️ Star signée" : undefined)}
      grand={grand} info={info} eager={eager} vivante={vivante}
      categorie="star" numeroMaillot={numeroMaillot} codePoste={codePoste}
      pleinCadre={pleinCadre} carteId={carteId} />
  );
}
