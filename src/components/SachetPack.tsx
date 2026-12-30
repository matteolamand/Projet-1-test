"use client";
import { useId } from "react";
import type { DesignPack } from "@/lib/designs-pack";
import { svgEmblemePack } from "@/lib/embleme-pack";
import { LOGO_LIGUE_PACK, murClubsPack } from "@/lib/logos-pack";
import { murDrapeauxPack } from "@/lib/drapeaux-pack";

// Sachet déclinaison A affinée, validée par Matteo le 2026-12-30 :
// mur de clubs actuels de la ligue reconnaissables en arrière-plan
// (léger flou de profondeur 0,65 px, opacité 88 %), logo de ligue
// imprimé en foil blanc/argenté directement sur le sachet, sans fond
// blanc ni plaque, sertissages haut/bas métal bronze sombre crantés
// (stries fines, reflet central, ombres internes). Albums sans logo
// de ligue sourcé (coupes nations, stades, Ballon d'Or, albums
// spéciaux) : l'emblème premium dessiné maison reste le héros foil.
// Même rendu accueil, boutique, page album ; texture 3D d'ouverture
// alignée (OuverturePackModele). Tailles en cqw.
// Correction Matteo (2026-12-30) : booster basique rectangle à angles
// droits, jamais arrondi ; compétitions de nations = mur de drapeaux
// des pays participants ; Stars signées = édition signature distincte
// (ruban or diagonal, autographe foil, sceau étoile), sans mur.
const DENTS = "polygon(0 0,100% 0,100% 72%,97.5% 100%,95% 72%,92.5% 100%,90% 72%,87.5% 100%,85% 72%,82.5% 100%,80% 72%,77.5% 100%,75% 72%,72.5% 100%,70% 72%,67.5% 100%,65% 72%,62.5% 100%,60% 72%,57.5% 100%,55% 72%,52.5% 100%,50% 72%,47.5% 100%,45% 72%,42.5% 100%,40% 72%,37.5% 100%,35% 72%,32.5% 100%,30% 72%,27.5% 100%,25% 72%,22.5% 100%,20% 72%,17.5% 100%,15% 72%,12.5% 100%,10% 72%,7.5% 100%,5% 72%,2.5% 100%,0 72%)";

function Sertissage({ bas = false }: { bas?: boolean }) {
  return (
    <div aria-hidden className={`absolute inset-x-0 z-[3] ${bas ? "bottom-0" : "top-0"} h-[6%]`}
      style={{
        clipPath: DENTS,
        transform: bas ? "scaleY(-1)" : undefined,
        background: `repeating-linear-gradient(90deg, rgba(0,0,0,.34) 0 1px, rgba(255,255,255,.09) 1px 2px, rgba(0,0,0,.08) 2px 4px),
          linear-gradient(180deg,#241a08,#5e4716 32%,#9a7a34 52%,#4a380f 80%,#1c1406)`,
        boxShadow: "inset 0 1px 0 rgba(255,240,190,.5), inset 0 -1px 0 rgba(0,0,0,.65)",
      }} />
  );
}

export default function SachetPack({ design, boostersRestants }: {
  design: DesignPack;
  boostersRestants?: number | null;
}) {
  const bientot = design.statut === "bientot";
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const drapeaux = murDrapeauxPack(design.albumId);
  const mur = drapeaux.length ? drapeaux : murClubsPack(design.albumId);
  const signature = design.albumId === "stars-signees";
  const logoLigue = LOGO_LIGUE_PACK[design.albumId];
  const nomLong = Math.max(...design.lignes.map(l => l.length));
  const tailleNom = nomLong <= 5 ? "11.5cqw" : nomLong <= 8 ? "10cqw" : nomLong <= 10 ? "8.8cqw" : "7.8cqw";
  const sousTitre = bientot ? "Bientôt"
    : design.premium ? "Tous les albums"
    : design.albumId === "ligue-des-champions" ? "36 clubs"
    : design.albumId === "ligue-1" ? "18 clubs" : "5 cartes";
  return (
    <div aria-hidden className="relative mx-auto aspect-[10/17] w-full max-w-[150px] select-none overflow-hidden rounded-none"
      style={{
        containerType: "inline-size",
        background: `linear-gradient(168deg, ${design.fond1} 0%, ${design.fond2} 55%, ${design.fond1} 128%)`,
        boxShadow: "0 22px 38px rgba(0,0,0,.75), 0 4px 10px rgba(0,0,0,.6), inset 0 0 0 1px rgba(255,255,255,.14), inset 14px 0 22px -12px rgba(0,0,0,.85), inset -14px 0 22px -12px rgba(0,0,0,.85)",
        filter: bientot ? "saturate(.88)" : undefined,
      }}>
      {/* Mur de clubs actuels, léger flou de profondeur */}
      {mur.length > 0 && (
        <div className="absolute grid grid-cols-4 content-start"
          style={{ inset: "9% -10% 10%", gap: "5cqw", filter: "blur(.65px) saturate(1.02) brightness(.92)", opacity: 0.88, transform: "scale(1.04)" }}>
          {mur.map((src, i) => (
            // eslint-disable-next-line @next/next/no-img-element -- badges clubs / drapeaux flag-icons
            <img key={i} draggable={false} src={src} alt="" aria-hidden loading="lazy"
              className={drapeaux.length ? "aspect-[4/3] w-full object-cover ring-1 ring-black/50" : "aspect-square w-full object-contain"}
              style={{ filter: "drop-shadow(0 3px 4px rgba(0,0,0,.65))" }} />
          ))}
        </div>
      )}
      {/* Profondeur : voile sombre derrière le héros, bas assombri */}
      <div className="absolute inset-0" style={{ background: `radial-gradient(ellipse 78% 46% at 50% 40%, rgba(0,0,0,.52) 0%, rgba(0,0,0,.28) 55%, transparent 78%), linear-gradient(180deg, rgba(0,0,0,.55), transparent 22%, transparent 62%, rgba(0,0,0,.82) 92%)` }} />
      {/* Foil : reflet diagonal + micro-trame */}
      <div className="absolute inset-0 pointer-events-none" style={{ background: `linear-gradient(104deg, transparent 18%, rgba(255,255,255,.13) 38%, rgba(255,255,255,.02) 47%, transparent 62%), repeating-linear-gradient(0deg, rgba(255,255,255,.018) 0 1px, transparent 1px 3px)` }} />
      {design.premium && (
        <div className="absolute inset-0 mix-blend-screen" style={{ background: "linear-gradient(125deg, rgba(255,90,90,.10), rgba(255,190,90,.08) 22%, rgba(255,240,150,.06) 40%, rgba(140,230,160,.08) 58%, rgba(120,190,255,.10) 76%, rgba(190,150,255,.10))" }} />
      )}
      {signature && (<>
        {/* Édition signature : ruban or diagonal + autographes foil */}
        <div className="absolute left-[-32%] top-[24%] h-[13%] w-[164%] -rotate-[24deg]"
          style={{ background: "linear-gradient(180deg,#8a6414,#f6e27a 38%,#d4af37 62%,#6e4c0d)", boxShadow: "0 10px 22px rgba(0,0,0,.65), inset 0 1px 0 rgba(255,248,214,.9), inset 0 -1px 0 rgba(0,0,0,.55)", opacity: 0.94 }} />
        <svg viewBox="0 0 200 340" className="absolute inset-0 h-full w-full" aria-hidden>
          <g fill="none" stroke="#f6e27a" strokeLinecap="round" opacity="0.9">
            <path d="M18 118 C52 84, 72 132, 104 104 C132 80, 150 122, 184 96" strokeWidth="3.2" />
            <path d="M24 150 C58 124, 82 158, 112 138 C140 120, 158 148, 180 132" strokeWidth="2.2" opacity="0.65" />
            <path d="M30 238 C64 210, 88 246, 120 224 C146 206, 162 232, 178 220" strokeWidth="2.6" opacity="0.8" />
          </g>
          <g transform="translate(158 188)">
            <circle r="21" fill="rgba(20,10,28,.88)" stroke="#d4af37" strokeWidth="2" />
            <path d="M0 -13 L3.8 -4.5 L13 -4 L5.8 2.2 L8.2 11 L0 6 L-8.2 11 L-5.8 2.2 L-13 -4 L-3.8 -4.5 Z" fill="#f6e27a" />
          </g>
        </svg>
      </>)}
      <Sertissage />
      <Sertissage bas />
      <div className="absolute inset-x-0 top-[8.5%] z-[4] text-center font-black uppercase text-[#f7ecd2]"
        style={{ fontSize: "4.6cqw", letterSpacing: "0.32em", textIndent: "0.32em", textShadow: "0 1px 4px #000", whiteSpace: "nowrap" }}>
        Card Collector
      </div>
      {/* Héros : logo de ligue en foil, CC premium, ou emblème maison */}
      <div className="absolute inset-x-0 top-[14%] z-[2] flex h-[38%] items-center justify-center px-[10%]">
        {logoLigue ? (
          // eslint-disable-next-line @next/next/no-img-element -- logo ligue maquette validée
          <img draggable={false} src={logoLigue} alt="" aria-hidden
            className="max-h-full max-w-[68%] object-contain"
            style={{ filter: `brightness(0) invert(1) drop-shadow(0 2px 2px rgba(0,0,0,.55)) drop-shadow(0 0 14px ${design.eclat})`, opacity: 0.97 }} />
        ) : design.premium ? (
          <span className="font-black" style={{
            fontFamily: "Georgia, serif", fontSize: "38cqw", letterSpacing: "-0.14em", paddingRight: "0.14em", lineHeight: 1,
            background: "linear-gradient(165deg,#fff3c4,#d4af37 45%,#8a6414 70%,#f6e27a)",
            WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent",
            filter: "drop-shadow(0 3px 3px rgba(0,0,0,.7))",
          }}>CC</span>
        ) : (
          <span className="block w-[78%] [&>svg]:block [&>svg]:h-auto [&>svg]:w-full"
            style={{ filter: `drop-shadow(0 6px 14px rgba(0,0,0,.65)) drop-shadow(0 0 16px ${design.eclat})` }}
            dangerouslySetInnerHTML={{ __html: svgEmblemePack(design, uid) }} />
        )}
      </div>
      <div className="absolute inset-x-0 bottom-[12.5%] z-[4] px-[5%] text-center">
        <span className="block font-display font-black uppercase leading-[1.05] text-white"
          style={{ fontSize: tailleNom, letterSpacing: "0.04em", textShadow: "0 2px 6px #000" }}>
          {design.lignes.map(l => <span key={l} className="block">{l}</span>)}
        </span>
        <span className="mt-[1.6cqw] block font-extrabold uppercase"
          style={{ fontSize: "5cqw", letterSpacing: "0.16em", textIndent: "0.16em", color: design.accent, textShadow: "0 1px 4px #000", whiteSpace: "nowrap" }}>
          {sousTitre}
        </span>
        <span className="mt-[2cqw] inline-block rounded-none border bg-black/55 font-extrabold uppercase text-white"
          style={{ fontSize: "4.4cqw", letterSpacing: "0.1em", padding: "1.4cqw 3.6cqw", borderColor: `${design.accent}b3` }}>
          {boostersRestants != null && !bientot
            ? boostersRestants > 0 ? `${boostersRestants} booster${boostersRestants > 1 ? "s" : ""} du jour` : "Boosters ouverts"
            : "5 cartes"}
        </span>
      </div>
    </div>
  );
}
