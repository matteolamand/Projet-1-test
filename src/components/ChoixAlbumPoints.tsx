"use client";
import { useState, useSyncExternalStore } from "react";
import { albumPointsChoisi, choisirAlbumPoints } from "@/lib/store";

// Choix de l'album qui reçoit les points de mini-jeu gagné (+5, étape 3) :
// chaque mini-jeu est rattaché à un album, au choix du joueur, mémorisé.
export default function ChoixAlbumPoints() {
  const stocke = useSyncExternalStore(() => () => {}, albumPointsChoisi,
    () => "ligue-des-champions");
  const [choix, setChoix] = useState<string | null>(null);
  const album = choix ?? stocke;
  const choisir = (a: string) => { setChoix(a); choisirAlbumPoints(a); };
  return (
    <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
      <span className="font-semibold text-muted">⭐ Mini-jeu gagné : +5 points pour</span>
      {([["ligue-des-champions", "🏆 Ligue des champions"], ["ligue-1", "🇫🇷 Ligue 1"]] as const).map(([id, nom]) => (
        <button key={id} type="button" onClick={() => choisir(id)} aria-pressed={album === id}
          className={`cc-bouton rounded-full px-4 py-2 font-semibold ring-1 ${album === id
            ? "bg-primary text-on-primary ring-primary" : "bg-surface text-muted ring-white/15"}`}>
          {nom}
        </button>
      ))}
      <span className="text-xs text-muted">(3 fois par jour et par album max)</span>
    </div>
  );
}
