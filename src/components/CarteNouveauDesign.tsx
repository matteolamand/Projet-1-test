"use client";
import { useRef, useState } from "react";
import { PALIERS, palier } from "@/lib/albums";
import { couleursClub, DRAPEAUX } from "@/lib/couleurs-clubs";
import { logoClub } from "@/lib/logos-clubs";
import { nationaliteFr, posteFr } from "@/lib/traductions";
import type { InfoJoueur } from "@/lib/infos-joueurs";

// Nouveau design généralisé (feu vert Matteo 2026-12-23), fidèle à ses
// références Nuno Mendes / Saliba : carte portrait ~72/100, bordure
// métallique, cadre géométrique couleurs du club à panneaux latéraux
// anguleux, portrait très grand derrière, montage action devant, fond
// dramatique, pays hexagone haut centre, numéro de maillot grand à
// gauche (quand connu, jamais inventé), logo club petit à droite, poste
// hexagones 6 côtés (drapeau, numéro, club, poste) bordure métal du niveau.
// Niveaux par doublons : 1 Recrue argent/club, 2 Titulaire bleu + étoiles,
// 3 Star violet + signature stylisée (c'est l'écriture vue sur Yamal),
// 4 Élite noir/or + halo, 5 Légende or + paillettes/trophée/stats,
// 6 GOAT holographique + inclinaison 3D. Icône blanc/or, Coach noir/or.
const CODES_POSTE: Record<string, string> = {
  "Gardien": "GK", "Défenseur central": "CB", "Défenseur gauche": "LB",
  "Défenseur droit": "RB", "Défenseur": "DF", "Milieu défensif": "CDM",
  "Milieu central": "CM", "Milieu offensif": "CAM", "Milieu gauche": "LM",
  "Milieu droit": "RM", "Milieu": "CM", "Ailier gauche": "LW",
  "Ailier droit": "RW", "Ailier": "W", "Avant-centre": "ST",
  "Attaquant": "ST", "Attaquant de soutien": "SS", "Entraîneur": "COACH",
};
const METAUX = [
  "linear-gradient(150deg,#6b7280,#e2e8f0 28%,#94a3b8 52%,#ffffff 74%,#64748b)", // 1 argent
  "linear-gradient(150deg,#123a7d,#6ea8ff 30%,#1d4e9e 52%,#bcd6ff 74%,#0b2a5e)", // 2 bleu
  "linear-gradient(150deg,#4F1C51,#c77ddb 30%,#7a2d80 52%,#f0c8ff 74%,#35103a)", // 3 violet
  "linear-gradient(150deg,#111111,#d4af37 42%,#2a2416 58%,#f6e27a 78%,#000000)", // 4 noir/or
  "linear-gradient(150deg,#8a6414,#e8c766 28%,#b98a24 52%,#f6e27a 74%,#7a5510)", // 5 or
  "linear-gradient(150deg,#ff8ac2,#ffd166 24%,#8affd1 46%,#7fe7ff 66%,#c8a2ff 84%,#ff8ac2)", // 6 holo
];
// Hexagone à 6 côtés (demande Matteo 2026-12-24, comme ses visuels) :
// bordure métallique selon le niveau, fond noir mat, contenu centré.
const HEXA = "polygon(25% 0,75% 0,100% 50%,75% 100%,25% 100%,0 50%)";
function Hexagone({ metal, className = "", style, children, titre }: {
  metal: string; className?: string; style?: React.CSSProperties;
  children: React.ReactNode; titre?: string;
}) {
  return (
    <span title={titre} aria-label={titre}
      className={`flex items-center justify-center ${className}`}
      style={{ ...style, background: metal, clipPath: HEXA,
        filter: "drop-shadow(0 4px 8px rgba(0,0,0,.75))" }}>
      <span className="flex h-[86%] w-[88%] items-center justify-center overflow-hidden bg-[#0a0908]/92"
        style={{ clipPath: HEXA,
          backgroundImage: "radial-gradient(90% 90% at 50% 18%, rgba(246,226,122,.20), transparent 62%)" }}>
        {children}
      </span>
    </span>
  );
}
export default function CarteNouveauDesign({ joueur, club, photo, photoAction, portrait, action,
  info, numeroMaillot, codePoste, poste, bordure, pays, categorie = "joueur", eager = false,
  exemplaires, mention, grand = false, photoContain, tiltActif = true }: {
  joueur: string; club: string; photo?: string; photoAction?: string;
  portrait?: string; action?: string; info?: InfoJoueur;
  numeroMaillot?: number; codePoste?: string; poste?: string;
  bordure?: "or" | "argent"; pays?: "PT" | "FR";
  categorie?: "joueur" | "icone" | "coach"; eager?: boolean;
  exemplaires?: number; mention?: string; grand?: boolean;
  photoContain?: boolean; tiltActif?: boolean;
}) {
  const cc = couleursClub(club);
  const inconnu = exemplaires === 0;
  const { actuel, suivant } = palier(exemplaires ?? 1);
  const niveau = categorie !== "joueur" ? 4 : actuel ? PALIERS.indexOf(actuel) : -1;
  const nomComplet = info?.nomComplet ?? joueur;
  const mots = nomComplet.split(" ");
  const prenom = mots[0];
  const nom = mots.length > 1 ? mots[mots.length - 1] : "";
  const logo = logoClub(club, joueur, categorie);
  const nationalite = nationaliteFr(info?.nationalite);
  const drapeau = pays === "PT" ? "🇵🇹" : pays === "FR" ? "🇫🇷"
    : info?.nationalite ? (DRAPEAUX[info.nationalite] ?? (nationalite ? DRAPEAUX[nationalite] : undefined)) : undefined;
  const code = codePoste ?? CODES_POSTE[posteFr(poste ?? info?.poste) ?? ""] ?? (categorie === "coach" ? "COACH" : undefined);
  const matchs = info?.carriere?.reduce((s, e) => s + (e.matchs ?? 0), 0) ?? 0;
  const buts = info?.carriere?.reduce((s, e) => s + (e.buts ?? 0), 0) ?? 0;
  // Double image : portrait/photo d'action derrière, détouré devant.
  // Une seule photo = devant seulement (pas de visage doublé).
  const imgDerriere = portrait ?? (photoContain !== false && photoAction && photoAction !== photo ? photoAction : undefined);
  const imgDevant = action ?? (photoContain === false ? undefined : photo);
  const imgPlein = !imgDevant && !imgDerriere ? photo : undefined;
  const metal = inconnu
    ? "linear-gradient(150deg,#3a3a3a,#141414 55%,#2e2e2e)"
    : categorie === "icone"
      ? "linear-gradient(150deg,#ffffff,#d4af37 42%,#fff8dc 60%,#b8860b)"
      : bordure === "or" ? METAUX[4] : bordure === "argent" ? METAUX[0]
      : METAUX[Math.max(0, niveau)];
  const metalFin = niveau === 5 ? "#7fe7ff" : niveau === 2 ? "#e9c8ff" : niveau === 1 ? "#bcd6ff" : "#e8c766";
  const cadre = inconnu
    ? "linear-gradient(165deg,#2e2e2e,#101010 78%)"
    : categorie === "icone"
      ? "linear-gradient(165deg,#fdf8ea,#e8cf8f 55%,#b8860b 130%)"
      : cc.fond;
  const fondFenetre = inconnu
    ? "linear-gradient(170deg,#242424,#0c0c0c 78%)"
    : categorie === "icone"
      ? "radial-gradient(80% 55% at 68% 24%, rgba(255,255,255,.95), transparent 58%), linear-gradient(170deg,#f3e3b3,#8a6414 130%)"
      : niveau === 2
        ? `radial-gradient(80% 55% at 68% 24%, rgba(199,125,219,.72), transparent 58%), radial-gradient(70% 50% at 20% 16%, ${cc.accent}88, transparent 62%), linear-gradient(170deg,#2e0f30,#0d0518 78%)`
        : niveau >= 3
          ? `radial-gradient(80% 55% at 68% 24%, rgba(246,226,122,.72), transparent 58%), radial-gradient(70% 50% at 20% 16%, ${cc.accent}77, transparent 62%), linear-gradient(170deg,#241a08,#050505 80%)`
          : `radial-gradient(80% 55% at 68% 24%, ${cc.accent}aa, transparent 58%), radial-gradient(70% 50% at 20% 16%, ${cc.accent2}55, transparent 62%), linear-gradient(170deg,#1a0d08,#070b1d 78%)`;
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const refCarte = useRef<HTMLDivElement>(null);
  const inclinable = niveau === 5 && categorie === "joueur" && tiltActif && !inconnu;
  function incliner(e: React.PointerEvent) {
    if (!inclinable || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = refCarte.current?.getBoundingClientRect(); if (!r) return;
    setTilt({ x: ((e.clientY - r.top) / r.height - .5) * -14, y: ((e.clientX - r.left) / r.width - .5) * 16 });
  }
  const texteMention = mention ?? (exemplaires !== undefined
    ? inconnu ? "Ouvre un pack pour la révéler"
      : `${exemplaires} exemplaire${exemplaires > 1 ? "s" : ""}${suivant && categorie === "joueur" ? ` · +${suivant.seuil - exemplaires} pour Niveau ${suivant.niveau} ${suivant.nom}` : categorie === "joueur" ? " · niveau max !" : ""}`
    : undefined);
  return (
    <div ref={refCarte} onPointerMove={incliner} onPointerLeave={() => setTilt({ x: 0, y: 0 })}
      className={`relative [container-type:inline-size] ${grand ? "w-64 sm:w-72" : "w-full"} ${inclinable ? "cc-tilt" : ""}`}
      style={{ filter: niveau >= 3 && !inconnu ? "drop-shadow(0 22px 38px rgba(212,175,55,.4))" : "drop-shadow(0 22px 38px rgba(0,0,0,.7))",
        ...(inclinable ? { transform: `perspective(700px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` } : {}) }}>
      <div className={`relative aspect-[72/100] overflow-hidden rounded-[7%/5%] p-[1.6%] ${niveau === 5 && !inconnu ? "cc-holo" : ""}`}
        style={niveau === 5 && !inconnu ? undefined : { background: metal }}>
        {niveau >= 4 && !inconnu && <div aria-hidden className="cc-paillettes pointer-events-none absolute inset-0 z-40" />}
        <div className="relative h-full w-full overflow-hidden rounded-[6%/4.4%]" style={{ background: cadre }}>
          <span aria-hidden className="absolute left-0 top-0 z-10 h-[6.5%] w-[28%]"
            style={{ background: metal, clipPath: "polygon(0 0,100% 0,58% 100%,0 42%)", opacity: .95 }} />
          <span aria-hidden className="absolute right-0 top-0 z-10 h-[6.5%] w-[28%]"
            style={{ background: metal, clipPath: "polygon(0 0,100% 0,100% 42%,42% 100%)", opacity: .95 }} />
          <span aria-hidden className="absolute bottom-0 left-0 z-10 h-[10%] w-[24%]"
            style={{ background: metal, clipPath: "polygon(0 58%,42% 0,100% 100%,0 100%)", opacity: .9 }} />
          <span aria-hidden className="absolute bottom-0 right-0 z-10 h-[10%] w-[24%]"
            style={{ background: metal, clipPath: "polygon(58% 0,100% 58%,100% 100%,0 100%)", opacity: .9 }} />
          <span aria-hidden className="absolute left-0 top-[16%] z-10 h-[62%] w-[13.5%]"
            style={{ background: `linear-gradient(180deg, ${inconnu ? "#2e2e2e" : cc.accent}, rgba(0,0,0,.62))`,
              clipPath: "polygon(0 0,100% 7%,30% 34%,100% 52%,30% 78%,100% 100%,0 100%)" }} />
          <span aria-hidden className="absolute right-0 top-[16%] z-10 h-[62%] w-[13.5%]"
            style={{ background: `linear-gradient(180deg, ${inconnu ? "#242424" : cc.accent2}, rgba(0,0,0,.62))`,
              clipPath: "polygon(100% 0,0 7%,70% 34%,0 52%,70% 78%,0 100%,100% 100%)" }} />
          <span aria-hidden className="absolute left-[1.2%] top-[24%] z-10 h-[44%] w-[3.5%] opacity-70"
            style={{ background: `repeating-linear-gradient(180deg, ${metalFin} 0 2px, transparent 2px 7px)` }} />
          <span aria-hidden className="absolute right-[1.2%] top-[24%] z-10 h-[44%] w-[3.5%] opacity-70"
            style={{ background: `repeating-linear-gradient(180deg, ${metalFin} 0 2px, transparent 2px 7px)` }} />

          {/* Fenêtre centrale */}
          <div className="absolute bottom-[12.5%] left-[11%] right-[11%] top-[7.2%] overflow-hidden"
            style={{ background: fondFenetre,
              clipPath: "polygon(7% 0,93% 0,100% 5%,100% 94%,88% 100%,12% 100%,0 94%,0 5%)",
              boxShadow: `inset 0 0 0 2px ${metalFin}` }}>
            <span aria-hidden className="absolute inset-0 opacity-35"
              style={{ backgroundImage: "radial-gradient(rgba(255,214,140,.95) 1.2px, transparent 1.8px), radial-gradient(rgba(255,255,255,.8) 1px, transparent 1.6px)",
                backgroundSize: "53px 47px, 37px 61px", backgroundPosition: "8px 14px, 22px 4px" }} />
            {niveau >= 1 && !inconnu && <div aria-hidden className="cc-etoiles absolute inset-0" />}
            {logo && !inconnu && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logo} alt="" aria-hidden loading={eager ? "eager" : "lazy"}
                className="absolute -right-[16%] top-[4%] w-[72%] object-contain opacity-[.10] mix-blend-screen" />
            )}
            {imgDerriere && !inconnu && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={imgDerriere} alt="" aria-hidden loading={eager ? "eager" : "lazy"}
                className={portrait
                  ? "absolute -top-[6%] right-[-36%] h-[100%] max-w-none object-contain object-top"
                  : "absolute inset-0 h-full w-full scale-110 object-cover object-[50%_18%]"}
                style={{ filter: portrait
                    ? "drop-shadow(-14px 18px 26px rgba(0,0,0,.8)) saturate(1.22) contrast(1.08) brightness(1.04)"
                    : "brightness(.58) saturate(1.1) contrast(1.05) blur(1px)",
                  maskImage: "linear-gradient(180deg,#000 76%,transparent 99%)",
                  WebkitMaskImage: "linear-gradient(180deg,#000 76%,transparent 99%)" }} />
            )}
            {imgPlein && !inconnu && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={imgPlein} alt={joueur} loading={eager ? "eager" : "lazy"}
                className="absolute inset-0 h-full w-full object-cover object-[50%_18%]"
                style={{ filter: "saturate(1.15) contrast(1.05) brightness(1.02)",
                  maskImage: "linear-gradient(180deg,#000 82%,transparent 99%)",
                  WebkitMaskImage: "linear-gradient(180deg,#000 82%,transparent 99%)" }} />
            )}
            <span aria-hidden className="absolute inset-x-[-10%] bottom-[3%] h-[34%]"
              style={{ background: "radial-gradient(62% 92% at 50% 100%, rgba(255,224,170,.98), rgba(255,122,40,.72) 42%, transparent 74%)",
                filter: "blur(2px)", opacity: inconnu ? .25 : 1 }} />
            <span aria-hidden className="absolute inset-x-0 bottom-0 h-[18%]"
              style={{ background: "linear-gradient(180deg,transparent,rgba(20,8,4,.88))",
                clipPath: "polygon(0 58%,18% 38%,38% 55%,58% 34%,78% 52%,100% 40%,100% 100%,0 100%)" }} />
            {niveau >= 3 && !inconnu && <div aria-hidden className="cc-halo-joueur absolute inset-0" />}
            {imgDevant && !inconnu ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={imgDevant} alt={joueur} loading={eager ? "eager" : "lazy"}
                className="absolute bottom-[-3%] left-1/2 z-20 h-[90%] max-w-none -translate-x-[47%] object-contain object-bottom"
                style={{ filter: niveau >= 3
                  ? "drop-shadow(0 0 24px rgba(246,226,122,.8)) saturate(1.2) contrast(1.07)"
                  : "drop-shadow(0 18px 20px rgba(0,0,0,.85)) saturate(1.18) contrast(1.07)" }} />
            ) : !inconnu && !imgPlein && !imgDerriere ? (
              <>
                <svg viewBox="0 0 100 100" className="absolute inset-x-0 bottom-[4%] z-20 mx-auto h-[82%]" aria-hidden>
                  <circle cx="50" cy="28" r="16" fill="rgba(0,0,0,0.62)" />
                  <path d="M10 100c4-26 20-37 40-37s36 11 40 37z" fill="rgba(0,0,0,0.62)" />
                </svg>
                <span className="absolute left-1/2 top-[16%] z-20 -translate-x-1/2 font-display text-[13cqw] font-black text-white/85"
                  style={{ textShadow: "0 3px 14px rgba(0,0,0,.8)" }}>
                  {joueur.split(/[\s-]+/).map(m => m[0]).slice(0, 2).join("").toUpperCase()}
                </span>
              </>
            ) : inconnu ? (
              <span className="absolute inset-0 z-20 flex items-center justify-center font-display text-[22cqw] font-black text-white/35">?</span>
            ) : null}
            {niveau === 5 && !inconnu && <div aria-hidden className="cc-holo-voile pointer-events-none absolute inset-0 z-30" />}
            {niveau >= 4 && !inconnu && (
              <span aria-hidden className="absolute right-[4%] top-[3%] z-30 text-[7cqw] drop-shadow">🏆</span>
            )}
            {/* Signature stylisée dès le Niveau 3 Star (l'écriture de Yamal) */}
            {niveau >= 2 && !inconnu && categorie === "joueur" && (
              <p aria-hidden className="absolute inset-x-[4%] bottom-[7%] z-30 truncate text-center font-signature text-[9.5cqw] leading-none text-[#f6e27a]"
                style={{ textShadow: "0 2px 10px rgba(0,0,0,.95)" }}>
                {nomComplet}
              </p>
            )}
            <span aria-hidden className="absolute inset-0 z-30 pointer-events-none"
              style={{ boxShadow: `inset 0 0 0 2px ${metalFin}, inset 0 -42px 52px rgba(0,0,0,.42)` }} />
          </div>

          {/* Pays hexagone haut centre */}
          {drapeau && !inconnu && (
            <Hexagone metal={metal} titre={nationalite}
              className="absolute left-1/2 top-[0.7%] z-30 h-[7%] w-[19%] -translate-x-1/2 text-[5.4cqw] leading-none">
              {drapeau}
            </Hexagone>
          )}
          {/* Badge niveau / catégorie haut gauche */}
          <span className="absolute left-[2%] top-[1.6%] z-30 rounded bg-black/65 px-[2cqw] py-[0.8cqw] font-label text-[3.1cqw] font-black uppercase tracking-[0.14em] text-[#f6e27a] ring-1 ring-[#d4af37]/60">
            {inconnu ? "?" : categorie === "icone" ? "★ Icône" : categorie === "coach" ? "🧠 Coach" : `Niv. ${actuel?.niveau} ${actuel?.nom}`}
          </span>
          {numeroMaillot !== undefined && !inconnu && (
            <Hexagone metal={metal} titre={`Numéro ${numeroMaillot}`}
              className="absolute left-[1%] top-[39%] z-30 aspect-[86/100] w-[15.5%] font-display text-[7.6cqw] font-black leading-none tracking-tighter text-white">
              <span style={{ textShadow: "0 2px 8px rgba(0,0,0,.95)" }}>{numeroMaillot}</span>
            </Hexagone>
          )}
          {logo && !inconnu && (
            <Hexagone metal={metal} titre={club}
              className="absolute right-[1%] top-[39%] z-30 aspect-[86/100] w-[15.5%]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={logo} alt={club} loading={eager ? "eager" : "lazy"}
                className="max-h-[78%] w-[72%] object-contain"
                style={{ filter: "drop-shadow(0 3px 6px rgba(0,0,0,.9))" }} />
            </Hexagone>
          )}

          <div className="absolute inset-x-[3%] bottom-[1.6%] z-20 px-[4%] pb-[2.2%] pt-[3.2%] text-center"
            style={{ background: inconnu
                ? "linear-gradient(90deg,#1c1c1c,#333333 52%,#1c1c1c)"
                : categorie === "icone"
                  ? "linear-gradient(90deg,#8a6414,#d4af37 52%,#8a6414)"
                  : `linear-gradient(90deg, rgba(0,0,0,.88), ${cc.accent} 52%, rgba(0,0,0,.88))`,
              clipPath: "polygon(0 30%,12% 0,88% 0,100% 30%,97% 100%,3% 100%)" }}>
            {code && !inconnu && (
              <Hexagone metal={metal} titre={code}
                className="mx-auto mb-[0.8cqw] h-[7.2cqw] w-fit min-w-[30cqw] px-[7cqw] text-center font-display text-[4.8cqw] font-black leading-none tracking-[0.14em] text-white">
                {code}
              </Hexagone>
            )}
            <p className="truncate font-display text-[7.2cqw] font-black leading-none text-white"
              style={{ textShadow: "0 3px 10px rgba(0,0,0,.65)" }}>
              {inconnu ? "À découvrir" : <>{prenom}{nom && <> <span className="uppercase">{nom}</span></>}</>}
            </p>
            <p className="mt-[0.6cqw] truncate text-[3.4cqw] font-semibold uppercase tracking-wider text-white/85">
              {club}{nationalite && !inconnu ? ` · ${nationalite}` : ""}
            </p>
            {niveau >= 4 && !inconnu && (matchs > 0 || buts > 0) && (
              <p className="mt-[0.4cqw] truncate font-label text-[3.3cqw] font-bold uppercase tracking-wider text-[#f6e27a]">
                🏆 {matchs > 0 ? `${matchs} matchs connus` : ""}{matchs > 0 && buts > 0 ? " · " : ""}{buts > 0 ? `${buts} buts` : ""}
              </p>
            )}
            {texteMention && (
              <p className="mt-[0.4cqw] truncate text-[3.4cqw] font-bold text-[#fadfb5]">{texteMention}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
