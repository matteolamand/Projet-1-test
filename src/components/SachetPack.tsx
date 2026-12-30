"use client";
import { useId } from "react";
import DrapeauAlbum from "@/components/DrapeauAlbum";
import { LOGO_CC } from "@/components/Logo";
import type { DesignPack } from "@/lib/designs-pack";
import { svgEmblemePack } from "@/lib/embleme-pack";

// Sachet de pack premium paramétré (designs-pack.ts) : même forme
// sertie pour tous les albums, mais chaque sachet porte les couleurs
// de sa compétition en dégradés profonds, son emblème SVG dessiné
// maison en grand au centre (embleme-pack.ts, aucun logo officiel
// copié), un motif foil, des reflets diagonaux et le nom de la ligue
// en typographie métal. Rendu DOM léger pour l'accueil, la boutique
// et la page album ; la texture du sachet 3D d'ouverture reprend
// exactement les mêmes paramètres et le même emblème.
// Tailles en cqw (container queries) : le sachet garde ses proportions
// de 80 px (boutique) à 150 px (accueil) sans texte écrasé.
function Motif({ design }: { design: DesignPack }) {
  const a = design.accent, b = design.accent2;
  if (design.motif === "terrain" || design.motif === "rayures" || design.motif === "diagonale" || design.motif === "arcs")
    return (
      <svg aria-hidden viewBox="0 0 100 170" preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full">
        {design.motif === "terrain" && (
          <g fill="none" stroke={a} strokeWidth="0.7" opacity="0.3">
            <circle cx="50" cy="82" r="27" />
            <path d="M0 82h100M27 170v-30h46v30M27 0v26h46V0" />
          </g>
        )}
        {design.motif === "rayures" && Array.from({ length: 7 }, (_, i) => (
          <rect key={i} x={6 + i * 14} y="0" width="5.5" height="170" fill={i % 2 ? b : a} opacity="0.13" />
        ))}
        {design.motif === "diagonale" && Array.from({ length: 6 }, (_, i) => (
          <path key={i} d={`M${-46 + i * 26} 170 L${44 + i * 26} 0`} stroke={i % 2 ? b : a}
            strokeWidth={i % 2 ? 2.4 : 7} opacity={i % 2 ? 0.32 : 0.16} />
        ))}
        {design.motif === "arcs" && [34, 52, 70, 88].map((r, i) => (
          <path key={r} d={`M${50 - r} 150 A${r} ${r} 0 0 1 ${50 + r} 150`} fill="none"
            stroke={i % 2 ? b : a} strokeWidth="1.6" opacity={0.34 - i * 0.06} />
        ))}
      </svg>
    );
  // Étoiles / laurier / signature / continents : semis d'étoiles fines
  // aux deux tons du foil — jamais de rond ni de confetti.
  // Premium : étoiles aux teintes arc-en-ciel discrètes sur noir/or.
  const palette = ["#f3d577", "#ff9d9d", "#ffc98a", "#a8e6a1", "#9fd8ff", "#c9b8ff"];
  const etoiles = Array.from({ length: 46 }, (_, i) => {
    const x = (i * 37.7) % 100, y = (i * 53.3) % 170, r = 0.6 + ((i * 7) % 10) / 10;
    return { x, y, r, o: 0.16 + ((i * 13) % 10) / 18,
      c: design.premium ? palette[i % palette.length] : i % 3 === 0 ? b : a };
  });
  return (
    <svg aria-hidden viewBox="0 0 100 170" preserveAspectRatio="none"
      className="absolute inset-0 h-full w-full">
      {etoiles.map((e, i) => (
        <path key={i} opacity={e.o} fill={e.c}
          d={`M${e.x} ${e.y - e.r * 2} L${e.x + e.r * 0.55} ${e.y - e.r * 0.55} L${e.x + e.r * 2} ${e.y} L${e.x + e.r * 0.55} ${e.y + e.r * 0.55} L${e.x} ${e.y + e.r * 2} L${e.x - e.r * 0.55} ${e.y + e.r * 0.55} L${e.x - e.r * 2} ${e.y} L${e.x - e.r * 0.55} ${e.y - e.r * 0.55} Z`} />
      ))}
      {design.motif === "signature" && (
        <path d="M14 132c11-16 18 5 27-9s16 7 25-5 13 3 20-7" fill="none"
          stroke={a} strokeWidth="1.5" strokeLinecap="round" opacity="0.8" />
      )}
      {design.motif === "laurier" && (
        <>
          <path d="M20 146c-7-26-2-54 11-75M80 146c7-26 2-54-11-75" fill="none"
            stroke={a} strokeWidth="1.3" opacity="0.55" />
          {Array.from({ length: 6 }, (_, i) => (
            <g key={i} fill={a} opacity="0.6">
              <ellipse cx={18 + i * 2.4} cy={134 - i * 11.5} rx="4.6" ry="2"
                transform={`rotate(-38 ${18 + i * 2.4} ${134 - i * 11.5})`} />
              <ellipse cx={82 - i * 2.4} cy={134 - i * 11.5} rx="4.6" ry="2"
                transform={`rotate(38 ${82 - i * 2.4} ${134 - i * 11.5})`} />
            </g>
          ))}
        </>
      )}
    </svg>
  );
}

// Sertissage métal : dégradé or/ligue + fines nervures verticales,
// bord lumineux côté intérieur — le haut et le bas du vrai sachet foil.
function Sertissage({ design, bas = false }: { design: DesignPack; bas?: boolean }) {
  return (
    <div aria-hidden className={`absolute inset-x-0 ${bas ? "bottom-0" : "top-0"} h-[6.5%]`}
      style={{
        background: `repeating-linear-gradient(90deg, rgba(0,0,0,.42) 0 1.5px, rgba(255,255,255,.2) 1.5px 3px, rgba(0,0,0,.12) 3px 5px),
          linear-gradient(${bas ? "0deg" : "180deg"}, #fff3c4 0%, ${design.accent2} 24%, #a97e22 55%, ${design.accent} 88%, rgba(0,0,0,.6) 130%)`,
        boxShadow: bas ? "0 -1px 0 rgba(255,248,214,.65), 0 -6px 12px rgba(0,0,0,.45)"
          : "0 1px 0 rgba(255,248,214,.65), 0 6px 12px rgba(0,0,0,.45)",
      }} />
  );
}

export default function SachetPack({ design, boostersRestants }: {
  design: DesignPack;
  boostersRestants?: number | null;
}) {
  const bientot = design.statut === "bientot";
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const nomLong = Math.max(...design.lignes.map(l => l.length));
  const tailleNom = nomLong <= 5 ? "12.6cqw" : nomLong <= 8 ? "10.8cqw" : nomLong <= 10 ? "9.4cqw" : "8.2cqw";
  // Drapeau seulement quand c'en est un vrai (les albums à emblème
  // gravé ont déjà leur héros au centre, pas de doublon miniature).
  const avecDrapeau = ["ligue-des-champions", "ligue-1", "ligue-europa", "ligue-conference",
    "premier-league", "liga", "serie-a", "bundesliga", "euro"].includes(design.albumId);
  return (
    <div aria-hidden className="relative mx-auto aspect-[10/17] w-full max-w-[150px] select-none"
      style={{
        containerType: "inline-size",
        background: `radial-gradient(120% 62% at 50% 30%, ${design.eclat} 0%, transparent 58%),
          linear-gradient(168deg, ${design.fond1} 0%, ${design.fond2} 52%, ${design.fond1} 128%)`,
        clipPath: "polygon(0 1.6%, 4% 0, 8% 1.6%, 12% 0, 16% 1.6%, 20% 0, 24% 1.6%, 28% 0, 32% 1.6%, 36% 0, 40% 1.6%, 44% 0, 48% 1.6%, 52% 0, 56% 1.6%, 60% 0, 64% 1.6%, 68% 0, 72% 1.6%, 76% 0, 80% 1.6%, 84% 0, 88% 1.6%, 92% 0, 96% 1.6%, 100% 0, 100% 98.4%, 96% 100%, 92% 98.4%, 88% 100%, 84% 98.4%, 80% 100%, 76% 98.4%, 72% 100%, 68% 98.4%, 64% 100%, 60% 98.4%, 56% 100%, 52% 98.4%, 48% 100%, 44% 98.4%, 40% 100%, 36% 98.4%, 32% 100%, 28% 98.4%, 24% 100%, 20% 98.4%, 16% 100%, 12% 98.4%, 8% 100%, 4% 98.4%, 0 100%)",
        boxShadow: "0 18px 34px rgba(0,0,0,.55)",
        filter: bientot ? "saturate(.86)" : undefined,
      }}>
      {/* Texture foil : micro-trame diagonale + brossage vertical fin */}
      <div className="absolute inset-0 opacity-[0.55] mix-blend-overlay"
        style={{ background: `repeating-linear-gradient(45deg, rgba(255,255,255,.05) 0 1px, transparent 1px 4px),
          repeating-linear-gradient(90deg, rgba(255,255,255,.035) 0 1px, rgba(0,0,0,.05) 1px 2px, transparent 2px 5px)` }} />
      <Motif design={design} />
      {/* Soudures latérales du sachet */}
      <div className="absolute inset-y-0 left-0 w-[4.5%]"
        style={{ background: "linear-gradient(90deg, rgba(0,0,0,.55), rgba(255,255,255,.14) 55%, rgba(0,0,0,.28))" }} />
      <div className="absolute inset-y-0 right-0 w-[4.5%]"
        style={{ background: "linear-gradient(270deg, rgba(0,0,0,.55), rgba(255,255,255,.14) 55%, rgba(0,0,0,.28))" }} />
      {design.premium && (
        <div className="absolute inset-0 mix-blend-screen"
          style={{ background: "linear-gradient(125deg, rgba(255,90,90,.13), rgba(255,190,90,.10) 22%, rgba(255,240,150,.08) 40%, rgba(140,230,160,.10) 58%, rgba(120,190,255,.13) 76%, rgba(190,150,255,.13))" }} />
      )}
      {/* Cadre intérieur gravé, double filet aux tons de la ligue */}
      <div className="absolute rounded-[6cqw]"
        style={{ inset: "8.6% 7% 8.6% 7%", border: `1px solid ${design.accent}66`,
          boxShadow: `inset 0 0 0 3px rgba(0,0,0,.28), inset 0 0 22px rgba(0,0,0,.5)` }} />
      <div className="absolute rounded-[5cqw]"
        style={{ inset: "10% 8.6% 10% 8.6%", border: `1px solid ${design.accent2}40` }} />
      {/* Reflets foil diagonaux (statiques : aucun coût d'animation en grille) */}
      <div className="absolute inset-0"
        style={{ background: `linear-gradient(112deg, transparent 26%, rgba(255,255,255,.2) 42%, rgba(255,255,255,.05) 50%, transparent 62%),
          linear-gradient(112deg, transparent 68%, ${design.accent}2e 82%, transparent 94%)` }} />
      <Sertissage design={design} />
      <Sertissage design={design} bas />
      {design.premium && (
        <>
          <div className="absolute inset-x-0 top-[6.5%] h-[3px]"
            style={{ background: "linear-gradient(90deg,#ff8a8a,#ffc98a,#fff3a6,#a8e6a1,#9fd8ff,#c9b8ff)", opacity: 0.8 }} />
          <div className="absolute inset-x-0 bottom-[6.5%] h-[3px]"
            style={{ background: "linear-gradient(90deg,#c9b8ff,#9fd8ff,#a8e6a1,#fff3a6,#ffc98a,#ff8a8a)", opacity: 0.8 }} />
        </>
      )}
      <div className="absolute inset-0 flex flex-col items-center px-[11%] pb-[12%] pt-[12%] text-center">
        {/* En-tête : marque CC à gauche, drapeau/emblème d'album à droite */}
        <div className="flex w-full items-start justify-between">
          {/* eslint-disable-next-line @next/next/no-img-element -- logo CC maison en data URI */}
          <img draggable={false} src={LOGO_CC} alt="" aria-hidden
            className="w-[14%] rounded-[18%] object-cover ring-1 ring-[#d4af37]/70"
            style={{ aspectRatio: "1 / 1.68", boxShadow: "0 3px 10px rgba(0,0,0,.6)" }} />
          {design.premium ? (
            <span className="rounded-full bg-black/60 font-black uppercase text-[#f6e27a] ring-1 ring-[#d4af37]/70"
              style={{ fontSize: "6.4cqw", letterSpacing: "0.16em", padding: "2.2cqw 4.4cqw" }}>
              Premium
            </span>
          ) : avecDrapeau ? (
            <span className="relative block shrink-0" style={{ width: "30cqw", height: "22.5cqw" }}>
              <span className="absolute left-0 top-0 origin-top-left rounded-md bg-black/35 ring-1 ring-white/20"
                style={{ transform: "scale(0.535)", padding: 3 }}>
                <DrapeauAlbum id={design.albumId} nom={design.nom} />
              </span>
            </span>
          ) : <span className="block shrink-0" style={{ width: "30cqw", height: "22.5cqw" }} />}
        </div>
        <span className="font-label font-bold uppercase text-white/75"
          style={{ fontSize: "4.9cqw", letterSpacing: "0.27em", marginTop: "0.6cqw", textIndent: "0.27em", whiteSpace: "nowrap" }}>
          Cards Collector
        </span>
        {/* Emblème de la compétition, héros du sachet */}
        <span className="block w-[72%] [&>svg]:block [&>svg]:h-auto [&>svg]:w-full"
          style={{ filter: `drop-shadow(0 6px 14px rgba(0,0,0,.65)) drop-shadow(0 0 16px ${design.eclat})` }}
          dangerouslySetInnerHTML={{ __html: svgEmblemePack(design, uid) }} />
        <span className="mt-auto block w-full">
          <span className="mx-auto mb-[2cqw] flex w-[72%] items-center gap-[2.4cqw]" aria-hidden>
            <span className="h-px flex-1" style={{ background: `linear-gradient(90deg, transparent, ${design.accent})` }} />
            <span className="block rotate-45" style={{ width: "2.6cqw", height: "2.6cqw", background: design.accent2 }} />
            <span className="h-px flex-1" style={{ background: `linear-gradient(270deg, transparent, ${design.accent})` }} />
          </span>
          <span className="block font-display font-black uppercase leading-[1.04]"
            style={{
              fontSize: tailleNom, letterSpacing: "0.045em",
              background: `linear-gradient(180deg, #ffffff 8%, ${design.accent} 52%, ${design.accent2} 88%)`,
              WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent",
              filter: "drop-shadow(0 2px 3px rgba(0,0,0,.85))",
              WebkitTextStroke: "0.4px rgba(0,0,0,.35)",
            }}>
            {design.lignes.map(l => <span key={l} className="block">{l}</span>)}
          </span>
          <span className="mt-[1.5cqw] block font-bold uppercase"
            style={{ fontSize: "5.4cqw", letterSpacing: "0.14em", textIndent: "0.14em", color: design.accent, whiteSpace: "nowrap" }}>
            {bientot ? "Bientôt" : design.premium ? "Toutes les cartes" : "5 cartes · Booster"}
          </span>
          {!bientot && boostersRestants != null && (
            <span className="mt-[1.8cqw] inline-block rounded-full bg-black/60 font-bold text-white ring-1 ring-white/25"
              style={{ fontSize: "6.3cqw", padding: "1.2cqw 3.8cqw" }}>
              {boostersRestants > 0
                ? `${boostersRestants} booster${boostersRestants > 1 ? "s" : ""} du jour`
                : "Boosters du jour ouverts"}
            </span>
          )}
        </span>
      </div>
    </div>
  );
}
