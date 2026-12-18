"use client";
import { useState } from "react";
import CarteAlbum, { DosCarte } from "@/components/CarteAlbum";

export interface CarteTiree {
  id: string; club: string; joueur: string; numero: number; poste?: string; photo?: string;
  exemplaires: number; nouveau: boolean; palier: string | null; palierMonte: boolean;
}

// Ouverture de pack façon sachet Panini / Pokémon TCG Pocket :
// sachet à déchirer, cartes révélées une par une en grand avec retournement 3D,
// brillance selon le palier, puis récapitulatif du pack.
export default function OuverturePack({ cartes, albumNom, onFermer }: {
  cartes: CarteTiree[]; albumNom: string; onFermer: () => void;
}) {
  const [phase, setPhase] = useState<"sachet" | "dechirure" | "cartes" | "recap">("sachet");
  const [index, setIndex] = useState(0);
  const [retournee, setRetournee] = useState(false);
  const carte = cartes[index];

  function dechirer() {
    setPhase("dechirure");
    setTimeout(() => setPhase("cartes"), 600);
  }
  function suivante() {
    if (index + 1 >= cartes.length) setPhase("recap");
    else { setIndex(i => i + 1); setRetournee(false); }
  }
  const mention = (c: CarteTiree) =>
    c.nouveau ? "✨ Nouveau !" : c.palierMonte ? `⬆️ Carte ${c.palier} !` : `Doublon ×${c.exemplaires}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm" role="dialog" aria-label="Ouverture de pack">
      <div className="cc-apparition flex max-h-full w-full max-w-3xl flex-col items-center overflow-y-auto py-4">
        {(phase === "sachet" || phase === "dechirure") && (
          <>
            <button onClick={dechirer} disabled={phase === "dechirure"} className="relative block" aria-label="Déchirer le sachet">
              <div className={`${phase === "sachet" ? "cc-sachet-pret" : ""} relative w-60 overflow-hidden rounded-2xl shadow-2xl ring-2 ring-[#fadfb5]/60 sm:w-64`}>
                <div className={`${phase === "dechirure" ? "cc-dechire" : ""} flex items-center justify-between px-4 py-2 text-white`}
                  style={{ background: "#000000" }}>
                  <span className="font-label text-[10px] font-bold uppercase tracking-[0.25em]">✂ Déchire ici</span>
                  <span className="font-label text-[10px] uppercase tracking-widest opacity-70">5 cartes</span>
                </div>
                <div className="flex aspect-[3/3.4] flex-col items-center justify-center gap-3 px-4 text-center"
                  style={{ background: "linear-gradient(160deg, #2d4d31 0%, #122e76 70%, #4F1C51 130%)" }}>
                  <div className="flex h-24 w-24 items-center justify-center rounded-full bg-white ring-4 ring-black">
                    <span className="font-display text-3xl font-black text-black">CC</span>
                  </div>
                  <p className="font-display text-2xl font-black uppercase leading-tight text-white">{albumNom}</p>
                  <p className="rounded-sm bg-black px-3 py-1 font-label text-[10px] font-bold uppercase tracking-[0.25em] text-[#fadfb5]">
                    Cards Collector
                  </p>
                </div>
                <div className="px-4 py-2 text-center font-label text-[10px] uppercase tracking-[0.25em] text-white" style={{ background: "#000000" }}>
                  Pack officiel
                </div>
              </div>
            </button>
            <p className="mt-6 font-display text-xl font-bold text-white">Touche le sachet pour le déchirer !</p>
          </>
        )}

        {phase === "cartes" && carte && (
          <>
            <p className="font-label text-xs uppercase tracking-[0.3em] text-white/70">Carte {index + 1} / {cartes.length}</p>
            <button onClick={() => setRetournee(true)} className={`cc-flip mt-4 ${retournee ? "cc-flip-retourne" : ""}`}
              aria-label={retournee ? carte.joueur : "Retourner la carte"}>
              <div className="cc-flip-inner">
                <div className="cc-face"><DosCarte grand /></div>
                <div className="cc-face cc-face-dos">
                  <CarteAlbum grand numero={carte.numero} joueur={carte.joueur} club={carte.club}
                    poste={carte.poste} photo={carte.photo} exemplaires={carte.exemplaires} mention={mention(carte)} />
                </div>
              </div>
            </button>
            {!retournee
              ? <p className="mt-6 font-display text-lg font-bold text-white">Touche la carte pour la retourner</p>
              : <p className="mt-6 font-display text-2xl font-black text-white">{carte.joueur}
                  <span className="ml-2 text-base font-semibold text-[#fadfb5]">{mention(carte)}</span></p>}
            <div className="mt-5 flex gap-3">
              {retournee && (
                <button onClick={suivante} className="rounded-full bg-primary px-7 py-3 font-semibold text-on-primary">
                  {index + 1 >= cartes.length ? "Voir le récap" : "Carte suivante →"}
                </button>
              )}
              <button onClick={() => setPhase("recap")} className="rounded-full bg-white/10 px-6 py-3 font-semibold text-white ring-1 ring-white/25">
                Tout révéler
              </button>
            </div>
          </>
        )}

        {phase === "recap" && (
          <>
            <h2 className="font-display text-3xl font-black text-white">🎴 Ton pack {albumNom}</h2>
            <div className="mt-6 grid w-full grid-cols-2 gap-3 sm:grid-cols-5">
              {cartes.map((c, i) => (
                <div key={i} className="cc-apparition" style={{ animationDelay: `${i * 120}ms` }}>
                  <CarteAlbum numero={c.numero} joueur={c.joueur} club={c.club} poste={c.poste} photo={c.photo}
                    exemplaires={c.exemplaires} mention={mention(c)} />
                </div>
              ))}
            </div>
            <p className="mt-5 text-sm text-white/80">Cartes ajoutées à ton album !</p>
            <button onClick={onFermer} className="mt-4 rounded-full bg-primary px-8 py-3 font-semibold text-on-primary">
              Retour à l'album
            </button>
          </>
        )}
      </div>
    </div>
  );
}
