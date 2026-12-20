"use client";
import { useEffect, useRef, useState } from "react";
import CarteAlbum, { DosCarte } from "@/components/CarteAlbum";
import Logo from "@/components/Logo";
import type { InfoJoueur } from "@/lib/infos-joueurs";

export interface CarteTiree {
  id: string; club: string; joueur: string; numero: number; poste?: string; photo?: string;
  photoContain?: boolean; info?: InfoJoueur;
  exemplaires: number; nouveau: boolean; palier: string | null; palierMonte: boolean;
}

const ETINCELLES = [
  { dx: "-120px", dy: "-150px", d: "0ms" }, { dx: "110px", dy: "-170px", d: "60ms" },
  { dx: "-170px", dy: "-60px", d: "120ms" }, { dx: "170px", dy: "-70px", d: "40ms" },
  { dx: "-70px", dy: "-210px", d: "160ms" }, { dx: "70px", dy: "-220px", d: "100ms" },
  { dx: "-200px", dy: "30px", d: "180ms" }, { dx: "200px", dy: "20px", d: "140ms" },
];

// Pack noir/doré façon Neymar : diagonale holographique, logo CC doré central.
function Sachet({ albumNom, dechire }: { albumNom: string; dechire?: boolean }) {
  return (
    <div className="relative w-60 overflow-hidden rounded-2xl bg-black shadow-2xl ring-2 ring-[#d4af37]/90 sm:w-64">
      <div aria-hidden className="absolute inset-0"
        style={{ background: "linear-gradient(125deg, transparent 18%, rgba(255,157,226,.5) 36%, rgba(127,231,255,.55) 47%, rgba(246,226,122,.6) 58%, transparent 78%)" }} />
      <div aria-hidden className="cc-holo-voile pointer-events-none absolute inset-0" />
      <div aria-hidden className="absolute -left-8 bottom-6 select-none font-display text-[9rem] font-black leading-none text-transparent"
        style={{ WebkitTextStroke: "2px rgba(212,175,55,.45)" }}>CC</div>
      <div aria-hidden className="absolute -right-10 top-10 select-none font-display text-[9rem] font-black leading-none text-transparent"
        style={{ WebkitTextStroke: "2px rgba(212,175,55,.35)" }}>CC</div>
      {/* Bande de déchirure */}
      <div className="relative flex items-center justify-between px-4 py-2 text-white">
        <span className={`font-label text-[10px] font-bold uppercase tracking-[0.25em] ${dechire ? "cc-dechire-gauche" : ""}`}>✂ Déchire ici</span>
        <span className={`font-label text-[10px] uppercase tracking-widest text-[#f6e27a] ${dechire ? "cc-dechire-droite" : ""}`}>5 cartes</span>
      </div>
      <div className="relative flex aspect-[3/3.55] flex-col items-center justify-center gap-3 px-4 text-center">
        <p className="self-start text-left font-label text-[11px] uppercase leading-snug tracking-[0.2em] text-white/90">
          Contient<br /><span className="text-base font-black text-[#f6e27a]">5 cartes</span><br />{albumNom}
        </p>
        <Logo taille={104} variante="or" />
        <p className="font-display text-2xl font-black uppercase leading-tight text-[#f6e27a] drop-shadow">{albumNom}</p>
        <p className="rounded-sm bg-black/80 px-3 py-1 font-label text-[10px] font-bold uppercase tracking-[0.3em] text-[#fadfb5] ring-1 ring-[#d4af37]/70">
          Cards Collector
        </p>
      </div>
      <div className="relative px-4 py-2 text-center font-label text-[10px] uppercase tracking-[0.3em] text-[#f6e27a]">
        Pack officiel
      </div>
    </div>
  );
}

// Ouverture sympathique : déchirure, lumière dorée et étincelles, la première
// carte sort du pack en glissant vers le haut, révélation une par une avec
// retournement 3D et brillance selon rareté, bouton passer, récap.
export default function OuverturePack({ cartes, albumNom, onFermer }: {
  cartes: CarteTiree[]; albumNom: string; onFermer: () => void;
}) {
  const [phase, setPhase] = useState<"sachet" | "dechirure" | "sortie" | "cartes" | "recap">("sachet");
  const [index, setIndex] = useState(0);
  const [retournee, setRetournee] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const carte = cartes[index];
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  function dechirer() {
    if (phase !== "sachet") return;
    setPhase("dechirure");
    timers.current.push(setTimeout(() => setPhase("sortie"), 650));
    timers.current.push(setTimeout(() => setPhase("cartes"), 1750));
  }
  function suivante() {
    if (index + 1 >= cartes.length) setPhase("recap");
    else { setIndex(i => i + 1); setRetournee(false); }
  }
  const mention = (c: CarteTiree) =>
    c.nouveau ? "✨ Nouveau !" : c.palierMonte ? `⬆️ Carte ${c.palier} !` : `Doublon ×${c.exemplaires}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-3 backdrop-blur-sm sm:p-4" role="dialog" aria-label="Ouverture de pack">
      <div className="cc-apparition flex max-h-full w-full max-w-3xl flex-col items-center overflow-y-auto py-3">
        {(phase === "sachet" || phase === "dechirure" || phase === "sortie") && (
          <>
            <div className="relative mt-6 flex flex-col items-center">
              {phase !== "sachet" && (
                <>
                  <div aria-hidden className="cc-lumiere pointer-events-none absolute left-1/2 top-[38%] z-20 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full" />
                  {ETINCELLES.map((e, i) => (
                    <span key={i} aria-hidden className="cc-etincelle pointer-events-none absolute left-1/2 top-[38%] z-20 text-xl text-[#f6e27a]"
                      style={{ ["--dx" as string]: e.dx, ["--dy" as string]: e.dy, animationDelay: e.d }}>✦</span>
                  ))}
                </>
              )}
              {phase === "sortie" && (
                <div className="cc-carte-sort relative z-10 -mb-24">
                  <DosCarte grand />
                </div>
              )}
              <button onClick={dechirer} disabled={phase !== "sachet"}
                className={`cc-bloc relative z-0 block rounded-2xl ${phase === "sortie" ? "cc-pack-tombe" : ""} ${phase === "sachet" ? "cc-sachet-pret cursor-pointer" : ""}`}
                aria-label="Déchirer le pack">
                <Sachet albumNom={albumNom} dechire={phase !== "sachet"} />
              </button>
            </div>
            <p className="mt-6 text-center font-display text-xl font-bold text-white">
              {phase === "sachet" ? "Touche le pack pour le déchirer !" : "✨ La lumière dorée s'échappe…"}
            </p>
            {phase === "sachet" && (
              <button onClick={() => setPhase("recap")} className="cc-bouton mt-4 rounded-full bg-white/10 px-6 py-2.5 font-semibold text-white ring-1 ring-white/25">
                Passer l'animation
              </button>
            )}
          </>
        )}

        {phase === "cartes" && carte && (
          <>
            <p className="font-label text-xs uppercase tracking-[0.3em] text-white/70">Carte {index + 1} / {cartes.length}</p>
            <button onClick={() => setRetournee(true)}
              className={`cc-bloc cc-flip cc-sortie-pack mt-4 rounded-[1.1rem] ${retournee ? "cc-flip-retourne" : ""}`}
              aria-label={retournee ? carte.joueur : "Retourner la carte"}>
              <span className="cc-flip-inner block">
                <span className="cc-face block"><DosCarte grand /></span>
                <span className="cc-face cc-face-dos block">
                  <CarteAlbum grand numero={carte.numero} joueur={carte.joueur} club={carte.club}
                    poste={carte.poste} photo={carte.photo} photoContain={carte.photoContain}
                    exemplaires={carte.exemplaires} mention={mention(carte)} info={carte.info} />
                </span>
              </span>
            </button>
            {!retournee
              ? <p className="mt-6 font-display text-lg font-bold text-white">Touche la carte pour la retourner</p>
              : <p className="mt-6 text-center font-display text-2xl font-black text-white">{carte.info?.nomComplet ?? carte.joueur}
                  <span className="ml-2 text-base font-semibold text-[#fadfb5]">{mention(carte)}</span></p>}
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              {retournee && (
                <button onClick={suivante} className="cc-bouton rounded-full bg-primary px-7 py-3 font-semibold text-on-primary">
                  {index + 1 >= cartes.length ? "Voir le récap" : "Carte suivante →"}
                </button>
              )}
              <button onClick={() => setPhase("recap")} className="cc-bouton rounded-full bg-white/10 px-6 py-3 font-semibold text-white ring-1 ring-white/25">
                Tout révéler
              </button>
            </div>
          </>
        )}

        {phase === "recap" && (
          <>
            <h2 className="text-center font-display text-3xl font-black text-white">🎴 Ton pack {albumNom}</h2>
            <div className="mt-6 grid w-full grid-cols-2 gap-3 sm:grid-cols-5">
              {cartes.map((c, i) => (
                <div key={i} className="cc-apparition" style={{ animationDelay: `${i * 120}ms` }}>
                  <CarteAlbum numero={c.numero} joueur={c.joueur} club={c.club} poste={c.poste} photo={c.photo}
                    photoContain={c.photoContain} exemplaires={c.exemplaires} mention={mention(c)} info={c.info} />
                </div>
              ))}
            </div>
            <p className="mt-5 text-sm text-white/80">Cartes ajoutées à ton album !</p>
            <button onClick={onFermer} className="cc-bouton mt-4 rounded-full bg-primary px-8 py-3 font-semibold text-on-primary">
              Retour à l'album
            </button>
          </>
        )}
      </div>
    </div>
  );
}
