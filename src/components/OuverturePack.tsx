"use client";
import { useEffect, useRef, useState } from "react";
import CarteAlbum, { DosCarte } from "@/components/CarteAlbum";
import Logo from "@/components/Logo";
import type { InfoJoueur } from "@/lib/infos-joueurs";

export interface CarteTiree {
  id: string; club: string; joueur: string; numero: number; poste?: string; photo?: string;
  photoContain?: boolean; photoAction?: string; info?: InfoJoueur;
  exemplaires: number; nouveau: boolean; palier: string | null; palierMonte: boolean;
}

const ETINCELLES = [
  { dx: "-120px", dy: "-150px", d: "0ms" }, { dx: "110px", dy: "-170px", d: "60ms" },
  { dx: "-170px", dy: "-60px", d: "120ms" }, { dx: "170px", dy: "-70px", d: "40ms" },
  { dx: "-70px", dy: "-210px", d: "160ms" }, { dx: "70px", dy: "-220px", d: "100ms" },
  { dx: "-200px", dy: "30px", d: "180ms" }, { dx: "200px", dy: "20px", d: "140ms" },
];

// Pack GLOBAL noir mat et doré, d'après le concept validé par Matteo
// (2026-12-22) : sachet mat, bandes serties haut/bas, fin cadre doré aux
// coins chanfreinés, CC doré entrelacé central, ornements gravés doré fin
// foot/cartes (coutures de ballon, coins de cartes, étoiles, lignes de
// terrain) — aucun détail de Noël. Déchirure réaliste conservée : le haut
// se sépare en deux morceaux dentelés qui pivotent comme un sachet Panini.
const DENTS_BAS = "polygon(0 0,100% 0,100% 62%,94% 100%,88% 58%,81% 96%,74% 55%,67% 100%,60% 60%,53% 94%,46% 56%,39% 100%,32% 58%,25% 95%,18% 55%,11% 98%,5% 60%,0 92%)";
const DENTS_HAUT = "polygon(0 38%,5% 4%,11% 42%,18% 6%,25% 40%,32% 3%,39% 44%,46% 5%,53% 40%,60% 2%,67% 42%,74% 6%,81% 40%,88% 4%,94% 42%,100% 8%,100% 100%,0 100%)";
const SERTI = "repeating-linear-gradient(90deg, rgba(212,175,55,.28) 0 2px, rgba(0,0,0,.9) 2px 5px)";
// Ornements gravés : ballon (coutures), cartes en éventail, terrain, étoiles.
function OrnementsPack() {
  const or = "rgba(212,175,55,.75)";
  return (
    <svg aria-hidden viewBox="0 0 240 340" className="pointer-events-none absolute inset-0 h-full w-full" fill="none" stroke={or} strokeWidth="1">
      {/* Cadre fin aux coins chanfreinés */}
      <path d="M22 14 H218 L228 24 V316 L218 326 H22 L12 316 V24 Z" opacity=".9" />
      <path d="M26 18 H214 L224 28 V312 L214 322 H26 L16 312 V28 Z" opacity=".35" />
      {/* Haut-gauche : ballon et ses coutures */}
      <g opacity=".85">
        <circle cx="42" cy="48" r="17" />
        <path d="M42 37 l7 5 -2.6 8 h-8.8 L35 42 Z M42 37 V31 M49 42 l6-3 M46.4 50 l4.6 6 M37.6 50 L33 56 M35 42 l-6-3" />
      </g>
      {/* Haut-droite : deux cartes en éventail + étoile */}
      <g opacity=".85">
        <rect x="186" y="30" width="24" height="34" rx="3" transform="rotate(10 198 47)" />
        <rect x="196" y="28" width="24" height="34" rx="3" transform="rotate(24 208 45)" opacity=".6" />
        <path d="M178 34 l1.8 4 4.2.4 -3.2 2.8 1 4.1 -3.8-2.3 -3.8 2.3 1-4.1 -3.2-2.8 4.2-.4 Z" fill={or} stroke="none" />
      </g>
      {/* Bas : lignes de terrain (surface + rond central) */}
      <g opacity=".7">
        <path d="M22 300 H218 M78 300 v-16 h84 v16 M104 300 v-8 h32 v8" />
        <circle cx="120" cy="300" r="13" />
        <path d="M30 282 q14 10 30 12 M210 282 q-14 10-30 12" opacity=".6" />
      </g>
      {/* Étoiles éparses */}
      <g fill={or} stroke="none" opacity=".8">
        <path d="M34 120 l1.4 3.2 3.4.3 -2.6 2.2.8 3.3 -3-1.9 -3 1.9.8-3.3 -2.6-2.2 3.4-.3 Z" />
        <path d="M206 150 l1.2 2.8 3 .3 -2.3 2 .7 2.9 -2.6-1.7 -2.6 1.7.7-2.9 -2.3-2 3-.3 Z" />
        <circle cx="52" cy="210" r="1.4" /><circle cx="192" cy="228" r="1.4" /><circle cx="120" cy="96" r="1.2" />
      </g>
    </svg>
  );
}
export function Sachet({ albumNom, dechire }: { albumNom: string; dechire?: boolean }) {
  const corps = (
    <>
      <div aria-hidden className="absolute inset-0"
        style={{ background: "linear-gradient(165deg,#191611 0%,#0b0a08 48%,#050505 100%)" }} />
      <div aria-hidden className="absolute inset-0 opacity-[0.07]"
        style={{ background: "linear-gradient(125deg, transparent 34%, rgba(246,226,122,.8) 50%, transparent 66%)" }} />
      <OrnementsPack />
      <div className="relative flex aspect-[3/3.9] flex-col items-center justify-center gap-2 px-6 py-8 text-center">
        <p className="font-label text-[10px] uppercase tracking-[0.35em] text-[#fadfb5]/90">
          Contient <span className="font-black text-[#f6e27a]">5 cartes</span>
        </p>
        <Logo taille={78} variante="or" />
        <div aria-hidden className="flex w-32 items-center gap-2">
          <span className="h-px flex-1 bg-[#d4af37]/70" /><span className="text-[8px] text-[#d4af37]">◆</span><span className="h-px flex-1 bg-[#d4af37]/70" />
        </div>
        <p className="font-display text-xl font-black uppercase leading-tight text-[#f6e27a]">{albumNom}</p>
        <p className="font-label text-[10px] font-bold uppercase tracking-[0.35em] text-[#fadfb5]">
          Cards Collector
        </p>
      </div>
      {/* Bande sertie du bas */}
      <div aria-hidden className="relative h-6 border-t border-[#d4af37]/50" style={{ background: SERTI }} />
    </>
  );
  return (
    <div className="relative w-60 sm:w-64">
      <div className="relative overflow-hidden shadow-2xl ring-1 ring-[#d4af37]/70"
        style={dechire ? { clipPath: DENTS_HAUT } : { borderRadius: "0 0 0.4rem 0.4rem" }}>
        {corps}
      </div>
      {/* Bande sertie du haut : deux morceaux qui se déchirent et pivotent */}
      <div aria-hidden={!dechire} className="absolute inset-x-0 -top-9 flex h-9">
        <div className={`relative flex w-1/2 items-center overflow-hidden px-4 ring-1 ring-[#d4af37]/60 ${dechire ? "cc-morceau-gauche" : ""}`}
          style={{ clipPath: DENTS_BAS, transformOrigin: "0% 100%", background: SERTI }}>
          <span className="rounded bg-black/75 px-1.5 font-label text-[10px] font-bold uppercase tracking-[0.25em] text-white">✂ Déchire</span>
        </div>
        <div className={`relative flex w-1/2 items-center justify-end overflow-hidden px-4 ring-1 ring-[#d4af37]/60 ${dechire ? "cc-morceau-droite" : ""}`}
          style={{ clipPath: DENTS_BAS, transformOrigin: "100% 100%", background: SERTI }}>
          <span className="rounded bg-black/75 px-1.5 font-label text-[10px] uppercase tracking-widest text-[#f6e27a]">5 cartes</span>
        </div>
      </div>
      {dechire && <div aria-hidden className="cc-fente-lumiere pointer-events-none absolute inset-x-2 -top-1 h-3 rounded-full" />}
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
    timers.current.push(setTimeout(() => setPhase("sortie"), 900));
    timers.current.push(setTimeout(() => setPhase("cartes"), 2050));
  }
  function suivante() {
    if (index + 1 >= cartes.length) setPhase("recap");
    else { setIndex(i => i + 1); setRetournee(false); }
  }
  const mention = (c: CarteTiree) =>
    c.nouveau ? "✨ Nouveau !" : c.palierMonte ? `⬆️ ${c.palier} !` : `Doublon ×${c.exemplaires}`;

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
            <button onClick={() => retournee ? suivante() : setRetournee(true)}
              className={`cc-bloc cc-flip cc-sortie-pack mt-4 rounded-[1.1rem] ${retournee ? "cc-flip-retourne" : ""}`}
              aria-label={retournee ? `${carte.joueur} — touche pour la carte suivante` : "Retourner la carte"}>
              <span className="cc-flip-inner block">
                <span className="cc-face block"><DosCarte grand /></span>
                <span className="cc-face cc-face-dos block">
                  <CarteAlbum grand numero={carte.numero} joueur={carte.joueur} club={carte.club}
                    poste={carte.poste} photo={carte.photo} photoAction={carte.photoAction} photoContain={carte.photoContain}
                    exemplaires={carte.exemplaires} mention={mention(carte)} info={carte.info} />
                </span>
              </span>
            </button>
            {!retournee
              ? <p className="mt-6 font-display text-lg font-bold text-white">👆 Touche la carte pour la retourner</p>
              : <p className="mt-6 text-center font-display text-2xl font-black text-white">{carte.info?.nomComplet ?? carte.joueur}
                  <span className="ml-2 text-base font-semibold text-[#fadfb5]">{mention(carte)}</span></p>}
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              {retournee && <p className="self-center font-display font-bold text-[#f6e27a]">👆 Touche la carte pour {index + 1 >= cartes.length ? "le récap" : "la suivante"}</p>}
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
                  <CarteAlbum numero={c.numero} joueur={c.joueur} club={c.club} poste={c.poste} photo={c.photo} photoAction={c.photoAction}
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
