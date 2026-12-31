"use client";
import { useId } from "react";
import { bandePack, fondPack, lignesNomPack, packPleinOr, type DesignPack } from "@/lib/designs-pack";

// Pack de Matteo : losange CC central (or plein et lettres noires pour
// le Premium), nom de l'album écrit UNE fois, fine bande de couleurs
// dessous. v5 (pour-muse_5.zip, 2026-12-31) : un design par album —
// fond propre (fonds-albums), métal or ou argent, ornement étoiles
// (Ligue des champions) ou laurier (Icônes, fond clair avec plaque
// sous le nom). Ligue 1 et Premium inchangés : poussière d'or.
// Aucun logo officiel de compétition ou de club. Même rendu accueil,
// boutique, page album ; texture 3D d'ouverture alignée
// (OuverturePackModele, art() de source/pack.js).
// Le CC dessiné est conservé : le vrai logo CC est une extraction JPEG
// à fond noir rectangulaire, pas propre dans le losange.
const DENTS = "polygon(0 0,100% 0,100% 72%,97.5% 100%,95% 72%,92.5% 100%,90% 72%,87.5% 100%,85% 72%,82.5% 100%,80% 72%,77.5% 100%,75% 72%,72.5% 100%,70% 72%,67.5% 100%,65% 72%,62.5% 100%,60% 72%,57.5% 100%,55% 72%,52.5% 100%,50% 72%,47.5% 100%,45% 72%,42.5% 100%,40% 72%,37.5% 100%,35% 72%,32.5% 100%,30% 72%,27.5% 100%,25% 72%,22.5% 100%,20% 72%,17.5% 100%,15% 72%,12.5% 100%,10% 72%,7.5% 100%,5% 72%,2.5% 100%,0 72%)";
const OR = "linear-gradient(135deg,#7a5510,#f3d577 22%,#a9791f 45%,#fff1b8 62%,#8c6415 82%,#e7c25c)";
const ARGENT = "linear-gradient(135deg,#5d6674,#f4f7fb 22%,#8a93a3 45%,#ffffff 62%,#6f7888 82%,#dfe5ee)";
const STOPS_OR = ["#7a5510", "#f3d577", "#a9791f", "#fff1b8", "#8c6415", "#e7c25c"];
const STOPS_ARGENT = ["#5d6674", "#f4f7fb", "#8a93a3", "#ffffff", "#6f7888", "#dfe5ee"];

function Sertissage({ bas = false, argent = false }: { bas?: boolean; argent?: boolean }) {
  return (
    <div aria-hidden className={`absolute inset-x-0 z-[3] ${bas ? "bottom-0" : "top-0"} h-[8.5%]`}
      style={{
        clipPath: DENTS,
        transform: bas ? "scaleY(-1)" : undefined,
        background: `repeating-linear-gradient(90deg, rgba(40,25,0,.45) 0 2px, rgba(255,255,255,.14) 2px 3px, rgba(40,25,0,.12) 3px 5px),
          ${argent
            ? "linear-gradient(180deg,#4d5563,#dfe5ee 30%,#ffffff 52%,#8a93a3 78%,#5d6674)"
            : "linear-gradient(180deg,#6e4c0d,#e7c25c 30%,#fff1b8 52%,#a9791f 78%,#7a5510)"}`,
        boxShadow: "inset 0 1px 0 rgba(255,240,190,.6), inset 0 -1px 0 rgba(0,0,0,.65)",
      }} />
  );
}

// orner() de source/pack.js v5, mêmes coordonnées (cx=512, cy=831 sur
// 1024×1932) : arc de 7 étoiles ou couronne de laurier.
function Ornement({ type, fill }: { type: "etoiles" | "laurier"; fill: string }) {
  const cx = 512, cy = 831;
  const ombre = { filter: "drop-shadow(0 8px 9px rgba(0,0,0,.55))" };
  if (type === "etoiles") {
    const etoile = (x: number, y: number, r: number) =>
      Array.from({ length: 10 }, (_, i) => {
        const a = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * 0.42 : r;
        return `${(x + Math.cos(a) * k).toFixed(1)},${(y + Math.sin(a) * k).toFixed(1)}`;
      }).join(" ");
    return (
      <g fill={fill} style={ombre} aria-hidden>
        {[-3, -2, -1, 0, 1, 2, 3].map(i => (
          <polygon key={i} points={etoile(cx + i * 105, cy - 590 + i * i * 17, 44 - Math.abs(i) * 5)} />
        ))}
      </g>
    );
  }
  return (
    <g fill={fill} stroke={fill} style={ombre} aria-hidden>
      {[-1, 1].map(s => {
        const P = (a: number): [number, number] => [cx + s * Math.sin(a) * 430, cy + Math.cos(a) * 510];
        const branche = Array.from({ length: 41 }, (_, i) => {
          const [x, y] = P(0.22 + i / 40 * 2.35);
          return `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
        }).join(" ");
        const feuilles = Array.from({ length: 14 }, (_, i) => {
          const a = 0.3 + i * 0.155, [x, y] = P(a), [x2, y2] = P(a + 0.05);
          const t = Math.atan2(y2 - y, x2 - x);
          return [-1, 1].map(d => {
            const r = t + d * 0.62, L = 46 - i * 1.2;
            return { cx: x + Math.cos(r) * L, cy: y + Math.sin(r) * L, L, r };
          });
        }).flat();
        return (
          <g key={s}>
            <path d={branche} fill="none" strokeWidth="8" />
            {feuilles.map((f, i) => (
              <ellipse key={i} cx={f.cx} cy={f.cy} rx={f.L} ry={f.L * 0.34}
                transform={`rotate(${(f.r * 180 / Math.PI).toFixed(1)} ${f.cx.toFixed(1)} ${f.cy.toFixed(1)})`}
                stroke="none" />
            ))}
          </g>
        );
      })}
    </g>
  );
}

export default function SachetPack({ design }: {
  design: DesignPack;
  // Conservé pour compatibilité des appels ; le design
  // n'affiche plus de mention sur le sachet.
  boostersRestants?: number | null;
}) {
  const bientot = design.statut === "bientot";
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const plein = packPleinOr(design.albumId);
  const fond = fondPack(design.albumId);
  const argent = fond?.metal === "argent";
  const lignes = lignesNomPack(design.albumId);
  const bande = bandePack(design.albumId);
  const stops = argent ? STOPS_ARGENT : STOPS_OR;
  // Nom sur une ligne (deux pour la Ligue des champions, art() v5),
  // taille ajustée comme la référence (96px max sur 1024, réduit
  // jusqu'à tenir dans 84 % de la largeur).
  const plusLongue = Math.max(...lignes.map(l => l.length));
  const tailleNom = plusLongue <= 5 ? "13cqw" : plusLongue <= 8 ? "11cqw"
    : plusLongue <= 12 ? "9.2cqw" : plusLongue <= 16 ? "7.6cqw" : "6.4cqw";
  return (
    <div aria-hidden className="relative mx-auto aspect-[10/17] w-full max-w-[150px] select-none overflow-hidden rounded-none"
      style={{
        containerType: "inline-size",
        background: "linear-gradient(168deg,#1d1a13,#0b0a08 52%,#1a160d)",
        boxShadow: "0 22px 38px rgba(0,0,0,.75), 0 4px 10px rgba(0,0,0,.6), inset 0 0 0 1px rgba(255,255,255,.14), inset 14px 0 22px -12px rgba(0,0,0,.85), inset -14px 0 22px -12px rgba(0,0,0,.85)",
        filter: bientot ? "saturate(.82) brightness(.92)" : undefined,
      }}>
      {/* Fond de l'album plein cadre (v5), poussière d'or sinon */}
      {/* eslint-disable-next-line @next/next/no-img-element -- texture du modèle */}
      <img draggable={false} src={fond?.src ?? "/pack-modele/fond-or.svg"} alt="" aria-hidden
        className="absolute inset-0 h-full w-full object-cover" />
      {/* Voile sombre pour détacher l'emblème (référence), sauf fond clair */}
      {!fond?.clair && (
        <div className="absolute inset-0" style={{
          background: "linear-gradient(180deg, transparent 20%, rgba(5,4,3,.55) 50%, transparent 75%)",
        }} />
      )}
      <Sertissage argent={argent} />
      <Sertissage bas argent={argent} />
      {/* Losange CC central (cy = 43 % de la hauteur, référence) */}
      <svg viewBox="0 0 1024 1932" className="absolute inset-0 z-[2] h-full w-full" aria-hidden>
        <defs>
          <linearGradient id={`metal-${uid}`} x1="0" y1="0" x2="1" y2="1">
            {stops.map((c, i) => (
              <stop key={c} offset={i / (stops.length - 1)} stopColor={c} />
            ))}
          </linearGradient>
        </defs>
        {fond?.orne && <Ornement type={fond.orne} fill={`url(#metal-${uid})`} />}
        <g style={{ filter: "drop-shadow(0 24px 30px rgba(0,0,0,.9))" }}>
          <polygon points="512,376 867,831 512,1286 157,831" fill={`url(#metal-${uid})`} />
          <polygon points="512,415 834,831 512,1247 190,831"
            fill={plein ? `url(#metal-${uid})` : "#0a0806"} />
          <polygon points="512,455 802,831 512,1207 222,831" fill="none"
            stroke={plein ? "#2a1d04" : `url(#metal-${uid})`} strokeWidth="6" />
        </g>
        <g fontFamily="Garamond, 'Times New Roman', serif" fontWeight="700" fontSize="430"
          textAnchor="middle" dominantBaseline="middle"
          style={{ filter: "drop-shadow(0 12px 11px rgba(0,0,0,.85))" }}>
          <text x="446" y="783" fill={plein ? "#0a0806" : `url(#metal-${uid})`}
            stroke={argent ? "#ffffff" : "#fff0b8"} strokeWidth="4">C</text>
          <text x="584" y="901" fill={plein ? "#0a0806" : `url(#metal-${uid})`}
            stroke={argent ? "#ffffff" : "#fff0b8"} strokeWidth="4">C</text>
        </g>
      </svg>
      {/* Nom de l'album, une seule fois, bande de couleurs dessous.
          Fond clair (Icônes) : plaque sombre bordée d'or (art() v5) ;
          sinon dégradé sombre derrière le nom, comme la texture 3D. */}
      <div className="absolute inset-x-0 top-[71.5%] z-[4] px-[4%] text-center">
        <div className={fond?.clair ? "mx-auto w-[86%] rounded-[3.5cqw] px-[2%] py-[3.2cqw]" : undefined}
          style={fond?.clair
            ? { background: "rgba(14,11,6,.94)", border: "0.8cqw solid #c9a13c", boxShadow: "0 6px 14px rgba(0,0,0,.45)" }
            : { background: "linear-gradient(180deg, transparent, rgba(5,4,3,.92) 25%, rgba(5,4,3,.92) 75%, transparent)", margin: "-4cqw -4% 0", padding: "4cqw 4% 3cqw" }}>
          {lignes.map(ligne => (
            <span key={ligne} className="block whitespace-nowrap font-bold uppercase leading-[1.08]"
              style={{
                fontFamily: "'Times New Roman', 'Liberation Serif', serif",
                fontSize: tailleNom, letterSpacing: "0.06em",
                background: argent ? ARGENT : OR, WebkitBackgroundClip: "text", backgroundClip: "text",
                color: "transparent", filter: "drop-shadow(0 2px 5px rgba(0,0,0,.9))",
              }}>
              {ligne}
            </span>
          ))}
          <span className="mx-auto mt-[3.2cqw] flex h-[1.9cqw] w-[35%]" aria-hidden>
            {bande.map((couleur, i) => (
              <span key={i} className="h-full flex-1" style={{ background: couleur }} />
            ))}
          </span>
        </div>
      </div>
    </div>
  );
}
