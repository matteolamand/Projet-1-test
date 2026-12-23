"use client";
import { useEffect, useRef, useState } from "react";
import CarteAlbum from "@/components/CarteAlbum";
import Logo from "@/components/Logo";
import type { InfoJoueur } from "@/lib/infos-joueurs";

export interface CarteTiree {
  id: string; club: string; joueur: string; numero: number; poste?: string; photo?: string;
  photoContain?: boolean; photoAction?: string; info?: InfoJoueur;
  exemplaires: number; nouveau: boolean; palier: string | null; palierMonte: boolean; categorie?: "joueur" | "icone" | "coach";
}

const ETINCELLES = [
  { dx: "-110px", dy: "-140px", d: "0ms" }, { dx: "100px", dy: "-160px", d: "60ms" },
  { dx: "-150px", dy: "-50px", d: "120ms" }, { dx: "150px", dy: "-60px", d: "40ms" },
  { dx: "-60px", dy: "-190px", d: "160ms" }, { dx: "60px", dy: "-200px", d: "100ms" },
];

// Pack épuré noir mat / doré premium (corrections Matteo 2026-12-22) :
// aucun ornement chargé, aucun détail inutile. Le double CC est intégré
// au sachet (imprimé/gaufré foil dans la matière, voir Logo variante
// "pack"), pas un logo apposé. Bande supérieure sertie nette, comme un
// booster Pokémon TCG Pocket : elle s'ouvre en glissant, sans pics.
const SERTI = "linear-gradient(180deg, rgba(246,226,122,.14), transparent 40%, rgba(0,0,0,.8)), repeating-linear-gradient(90deg, #241d12 0 2px, #060606 2px 4px, rgba(212,175,55,.22) 4px 5px, #0a0907 5px 7px)";

export function Sachet({ albumNom, ouvert }: { albumNom: string; ouvert?: boolean }) {
  return (
    <div className="relative w-60 sm:w-64">
      {/* Bande supérieure sertie : glisse vers le haut à l'ouverture */}
      <div aria-hidden className={`relative z-20 h-8 overflow-hidden rounded-t-md ring-1 ring-[#d4af37]/45 ${ouvert ? "cc-bande-ouvre" : ""}`}
        style={{ background: SERTI }}>
        <div className="absolute inset-x-0 bottom-0 h-px bg-[#f6e27a]/70" />
      </div>
      {/* Corps du sachet */}
      <div className="cc-pack-matiere relative overflow-hidden rounded-b-md">
        {/* Reflet foil diagonal très discret */}
        <div aria-hidden className="cc-pack-reflet pointer-events-none absolute inset-0" />
        {/* Fin cadre doré intérieur, seul détail */}
        <div aria-hidden className="pointer-events-none absolute inset-3 rounded-sm ring-1 ring-[#d4af37]/35" />
        <div className="relative flex aspect-[3/4.05] flex-col items-center justify-center px-6 py-8 text-center">
          <Logo taille={104} variante="pack" />
          <p className="cc-or-foil -mt-3 whitespace-nowrap font-display text-[1.05rem] font-black uppercase leading-none tracking-[0.22em] sm:text-[1.15rem]">
            Card Collector
          </p>
          <p className="mt-2.5 font-label text-[10px] font-bold uppercase tracking-[0.38em] text-[#fadfb5]/90">
            {albumNom}
          </p>
          <p className="mt-5 font-label text-[9px] font-bold uppercase tracking-[0.42em] text-[#fadfb5]/70">
            5 cartes
          </p>
        </div>
        {/* Bande sertie du bas, bord droit et net */}
        <div aria-hidden className="relative h-6 border-t border-[#d4af37]/40" style={{ background: SERTI }} />
      </div>
      <div aria-hidden className="cc-pack-sol pointer-events-none absolute -bottom-7 left-1/2 h-9 w-[112%] -translate-x-1/2 rounded-[50%]" />
    </div>
  );
}

// Confettis en fontaine vers le HAUT depuis le haut du pack (correction
// Matteo 2026-12-23 : pas d'explosion vers le milieu) : noirs et dorés en
// basique, blancs et dorés si le pack contient une carte Icône.
const CONFETTIS = Array.from({ length: 48 }, (_, i) => {
  const t = i / 47 - 0.5; // -0.5 .. 0.5, éventail centré vers le haut
  return {
    dx: `${Math.round(t * 340 + ((i % 5) - 2) * 14)}px`,
    dy: `${-(185 + (i % 7) * 30 - Math.abs(t) * 95)}px`, // sommet de la fontaine
    rot: `${(i * 67) % 540 - 270}deg`,
    delai: `${(i % 9) * 40}ms`,
    taille: 6 + (i % 4) * 3,
    rond: i % 3 === 0,
  };
});
export function Confettis({ icone, haut = "top-[2%]" }: { icone: boolean; haut?: string }) {
  const couleurs = icone
    ? ["#ffffff", "#f6e27a", "#d4af37", "#fff8dc"]
    : ["#111111", "#d4af37", "#f6e27a", "#2a2416"];
  return (
    <div aria-hidden className={`pointer-events-none absolute left-1/2 ${haut} z-30`}>
      {CONFETTIS.map((c, i) => (
        <span key={i} className="cc-confetti absolute"
          style={{
            width: c.taille, height: c.rond ? c.taille : c.taille * 0.45,
            background: couleurs[i % couleurs.length],
            borderRadius: c.rond ? "50%" : 2,
            boxShadow: "0 0 6px rgba(212,175,55,.65)",
            ["--dx" as string]: c.dx, ["--dy" as string]: c.dy, ["--rot" as string]: c.rot,
            animationDelay: c.delai,
          }} />
      ))}
    </div>
  );
}

// Ouverture façon Pokémon TCG Pocket (demande Matteo 2026-12-22) : la bande
// supérieure s'ouvre en glissant, lumière dorée, la pile de cartes sort du
// pack face visible, puis UN tap = carte suivante en glissement. Aucun dos,
// aucun retournement pendant l'ouverture (le dos stats reste dans l'album).
export default function OuverturePack({ cartes, albumNom, onFermer }: {
  cartes: CarteTiree[]; albumNom: string; onFermer: () => void;
}) {
  const [phase, setPhase] = useState<"sachet" | "ouverture" | "sortie" | "cartes" | "recap">("sachet");
  const [index, setIndex] = useState(0);
  const [part, setPart] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const carte = cartes[index];
  const packAvecIcone = cartes.some(c => c.categorie === "icone");
  const suivanteCarte = cartes[index + 1];
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  function ouvrir() {
    if (phase !== "sachet") return;
    setPhase("ouverture");
    timers.current.push(setTimeout(() => setPhase("sortie"), 800));
    timers.current.push(setTimeout(() => setPhase("cartes"), 1850));
  }
  function suivante() {
    if (part) return;
    if (index + 1 >= cartes.length) { setPhase("recap"); return; }
    setPart(true);
    timers.current.push(setTimeout(() => { setIndex(i => i + 1); setPart(false); }, 300));
  }
  const mention = (c: CarteTiree) =>
    c.categorie === "icone" ? "★ CARTE ICÔNE !"
    : c.categorie === "coach" ? "🧠 Carte Coach !"
    : c.nouveau ? "✨ Nouveau !" : c.palierMonte ? `⬆️ ${c.palier} !` : `Doublon ×${c.exemplaires}`;
  const rendreCarte = (c: CarteTiree, eager = false) => (
    <CarteAlbum grand numero={c.numero} joueur={c.joueur} club={c.club}
      poste={c.poste} photo={c.photo} photoAction={c.photoAction} photoContain={c.photoContain}
      exemplaires={c.exemplaires} mention={mention(c)} info={c.info} eager={eager} categorie={c.categorie} />
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-3 backdrop-blur-sm sm:p-4" role="dialog" aria-label="Ouverture de pack">
      <div className="cc-apparition flex max-h-full w-full max-w-3xl flex-col items-center overflow-y-auto py-3">
        {(phase === "sachet" || phase === "ouverture" || phase === "sortie") && (
          <>
            <div className="relative mt-8 flex flex-col items-center">
              {phase !== "sachet" && (
                <>
                  <div aria-hidden className="cc-lumiere pointer-events-none absolute left-1/2 top-[34%] z-20 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full" />
                  {phase === "ouverture" && <Confettis icone={packAvecIcone} />}
                  {ETINCELLES.map((e, i) => (
                    <span key={i} aria-hidden className="cc-etincelle pointer-events-none absolute left-1/2 top-[34%] z-20 text-xl text-[#f6e27a]"
                      style={{ ["--dx" as string]: e.dx, ["--dy" as string]: e.dy, animationDelay: e.d }}>✦</span>
                  ))}
                </>
              )}
              {phase === "sortie" && cartes[0] && (
                <div className="cc-pile-sort relative z-10 -mb-28">
                  {rendreCarte(cartes[0], true)}
                </div>
              )}
              <button onClick={ouvrir} disabled={phase !== "sachet"}
                className={`cc-bloc relative z-0 block rounded-md ${phase === "sortie" ? "cc-pack-tombe" : ""} ${phase === "sachet" ? "cc-sachet-pret cursor-pointer" : ""}`}
                aria-label="Ouvrir le pack">
                <Sachet albumNom={albumNom} ouvert={phase !== "sachet"} />
              </button>
            </div>
            <p className="mt-8 text-center font-display text-xl font-bold text-white">
              {phase === "sachet" ? "Touche le pack pour l'ouvrir !" : "✨ Les cartes sortent du pack…"}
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
            <div className="relative mt-4">
              {carte.categorie === "icone" && (
                <>
                  <div aria-hidden className="cc-halo-icone pointer-events-none absolute left-1/2 top-1/2 z-0 h-[130%] w-[130%] -translate-x-1/2 -translate-y-1/2 rounded-full" />
                  <Confettis key={`icone-${index}`} icone />
                </>
              )}
              {/* Carte suivante en dessous, légèrement décalée comme une pile */}
              {suivanteCarte && (
                <div aria-hidden className="absolute inset-0 translate-x-3 rotate-2 opacity-80">
                  {rendreCarte(suivanteCarte)}
                </div>
              )}
              <button onClick={suivante}
                className={`cc-bloc relative block rounded-[1.1rem] ${part ? "cc-carte-part" : "cc-carte-arrive"}`}
                aria-label={`${carte.info?.nomComplet ?? carte.joueur} — touche pour ${index + 1 >= cartes.length ? "le récap" : "la carte suivante"}`}>
                {rendreCarte(carte, true)}
              </button>
            </div>
            <p className="mt-6 text-center font-display text-2xl font-black text-white">
              {carte.info?.nomComplet ?? carte.joueur}
              <span className="ml-2 text-base font-semibold text-[#fadfb5]">{mention(carte)}</span>
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
              <p className="font-display font-bold text-[#f6e27a]">
                👆 Touche la carte pour {index + 1 >= cartes.length ? "le récap" : "la suivante"}
              </p>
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
                    photoContain={c.photoContain} exemplaires={c.exemplaires} mention={mention(c)} info={c.info} categorie={c.categorie} />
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
