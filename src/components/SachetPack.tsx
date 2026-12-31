"use client";
import { useId } from "react";
import { bandePack, nomPack, packPleinOr, type DesignPack } from "@/lib/designs-pack";

// Nouveau pack de Matteo (2026-12-31, pour-muse_4.zip) : fond noir à
// poussière d'or (fond-or), un seul emblème au centre — le losange CC,
// même esprit que le dos des cartes, or plein et lettres noires pour le
// Premium — nom de l'album écrit UNE fois, fine bande de couleurs
// dessous. Supprimés : écussons des clubs, logo de ligue, sponsors,
// cercles, lignes, « Card Collector », « 18 clubs… », « 5 cartes ·
// booster ». Même rendu accueil, boutique, page album ; texture 3D
// d'ouverture alignée (OuverturePackModele, art() de source/pack.js).
// Le CC dessiné est conservé : le vrai logo CC est une extraction JPEG
// à fond noir rectangulaire, pas propre dans le losange.
const DENTS = "polygon(0 0,100% 0,100% 72%,97.5% 100%,95% 72%,92.5% 100%,90% 72%,87.5% 100%,85% 72%,82.5% 100%,80% 72%,77.5% 100%,75% 72%,72.5% 100%,70% 72%,67.5% 100%,65% 72%,62.5% 100%,60% 72%,57.5% 100%,55% 72%,52.5% 100%,50% 72%,47.5% 100%,45% 72%,42.5% 100%,40% 72%,37.5% 100%,35% 72%,32.5% 100%,30% 72%,27.5% 100%,25% 72%,22.5% 100%,20% 72%,17.5% 100%,15% 72%,12.5% 100%,10% 72%,7.5% 100%,5% 72%,2.5% 100%,0 72%)";
const OR = "linear-gradient(135deg,#7a5510,#f3d577 22%,#a9791f 45%,#fff1b8 62%,#8c6415 82%,#e7c25c)";

function Sertissage({ bas = false }: { bas?: boolean }) {
  return (
    <div aria-hidden className={`absolute inset-x-0 z-[3] ${bas ? "bottom-0" : "top-0"} h-[8.5%]`}
      style={{
        clipPath: DENTS,
        transform: bas ? "scaleY(-1)" : undefined,
        background: `repeating-linear-gradient(90deg, rgba(40,25,0,.45) 0 2px, rgba(255,255,255,.14) 2px 3px, rgba(40,25,0,.12) 3px 5px),
          linear-gradient(180deg,#6e4c0d,#e7c25c 30%,#fff1b8 52%,#a9791f 78%,#7a5510)`,
        boxShadow: "inset 0 1px 0 rgba(255,240,190,.6), inset 0 -1px 0 rgba(0,0,0,.65)",
      }} />
  );
}

export default function SachetPack({ design }: {
  design: DesignPack;
  // Conservé pour compatibilité des appels ; le nouveau design
  // n'affiche plus de mention sur le sachet.
  boostersRestants?: number | null;
}) {
  const bientot = design.statut === "bientot";
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const plein = packPleinOr(design.albumId);
  const nom = nomPack(design.albumId);
  const bande = bandePack(design.albumId);
  // Nom sur une ligne, taille ajustée comme la référence (96px max
  // sur 1024, réduit jusqu'à tenir dans 84 % de la largeur).
  const tailleNom = nom.length <= 5 ? "13cqw" : nom.length <= 8 ? "11cqw"
    : nom.length <= 12 ? "9.2cqw" : nom.length <= 16 ? "7.6cqw" : "6.4cqw";
  return (
    <div aria-hidden className="relative mx-auto aspect-[10/17] w-full max-w-[150px] select-none overflow-hidden rounded-none"
      style={{
        containerType: "inline-size",
        background: "linear-gradient(168deg,#1d1a13,#0b0a08 52%,#1a160d)",
        boxShadow: "0 22px 38px rgba(0,0,0,.75), 0 4px 10px rgba(0,0,0,.6), inset 0 0 0 1px rgba(255,255,255,.14), inset 14px 0 22px -12px rgba(0,0,0,.85), inset -14px 0 22px -12px rgba(0,0,0,.85)",
        filter: bientot ? "saturate(.82) brightness(.92)" : undefined,
      }}>
      {/* Poussière d'or du modèle, plein cadre */}
      {/* eslint-disable-next-line @next/next/no-img-element -- texture fond-or du modèle */}
      <img draggable={false} src="/pack-modele/fond-or.svg" alt="" aria-hidden
        className="absolute inset-0 h-full w-full object-cover" />
      {/* Voile sombre pour détacher l'emblème (référence) */}
      <div className="absolute inset-0" style={{
        background: "linear-gradient(180deg, transparent 20%, rgba(5,4,3,.55) 50%, transparent 75%)",
      }} />
      <Sertissage />
      <Sertissage bas />
      {/* Losange CC central (cy = 43 % de la hauteur, référence) */}
      <svg viewBox="0 0 1024 1932" className="absolute inset-0 z-[2] h-full w-full" aria-hidden>
        <defs>
          <linearGradient id={`or-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#7a5510" /><stop offset=".22" stopColor="#f3d577" />
            <stop offset=".45" stopColor="#a9791f" /><stop offset=".62" stopColor="#fff1b8" />
            <stop offset=".82" stopColor="#8c6415" /><stop offset="1" stopColor="#e7c25c" />
          </linearGradient>
        </defs>
        <g style={{ filter: "drop-shadow(0 24px 30px rgba(0,0,0,.9))" }}>
          <polygon points="512,376 867,831 512,1286 157,831" fill={`url(#or-${uid})`} />
          <polygon points="512,415 834,831 512,1247 190,831"
            fill={plein ? `url(#or-${uid})` : "#0a0806"} />
          <polygon points="512,455 802,831 512,1207 222,831" fill="none"
            stroke={plein ? "#2a1d04" : `url(#or-${uid})`} strokeWidth="6" />
        </g>
        <g fontFamily="Garamond, 'Times New Roman', serif" fontWeight="700" fontSize="430"
          textAnchor="middle" dominantBaseline="middle"
          style={{ filter: "drop-shadow(0 12px 11px rgba(0,0,0,.85))" }}>
          <text x="446" y="783" fill={plein ? "#0a0806" : `url(#or-${uid})`}
            stroke="#fff0b8" strokeWidth="4">C</text>
          <text x="584" y="901" fill={plein ? "#0a0806" : `url(#or-${uid})`}
            stroke="#fff0b8" strokeWidth="4">C</text>
        </g>
      </svg>
      {/* Nom de l'album, une seule fois, bande de couleurs dessous */}
      <div className="absolute inset-x-0 top-[71.5%] z-[4] px-[4%] text-center">
        <span className="block whitespace-nowrap font-bold uppercase leading-none"
          style={{
            fontFamily: "'Times New Roman', 'Liberation Serif', serif",
            fontSize: tailleNom, letterSpacing: "0.06em",
            background: OR, WebkitBackgroundClip: "text", backgroundClip: "text",
            color: "transparent", filter: "drop-shadow(0 2px 5px rgba(0,0,0,.9))",
          }}>
          {nom}
        </span>
        <span className="mx-auto mt-[3.2cqw] flex h-[1.9cqw] w-[35%]" aria-hidden>
          {bande.map((couleur, i) => (
            <span key={i} className="h-full flex-1" style={{ background: couleur }} />
          ))}
        </span>
      </div>
    </div>
  );
}
