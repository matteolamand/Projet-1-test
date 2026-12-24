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
// dramatique. Correction Matteo 2026-12-24 (image Nuno Mendes plein
// écran) : pas d'hexagones séparés, le CADRE porte les infos dans le
// même ordre — drapeau trapèze allongé haut centre intégré à la bordure,
// numéro grand blanc dans le panneau latéral gauche couleurs du club,
// logo club dans le panneau latéral droit, poste trapèze bas juste
// au-dessus du nom, bandeau bas couleurs du club, contour métal du
// niveau (doré sur la référence) + diagonales géométriques.
// Niveaux par doublons : 1 Recrue doré/club, 2 Titulaire bleu + étoiles,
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
  "linear-gradient(150deg,#7a5510,#f6e27a 28%,#c9972f 52%,#fff3b0 74%,#8a6414)", // 1 doré
  "linear-gradient(150deg,#123a7d,#6ea8ff 30%,#1d4e9e 52%,#bcd6ff 74%,#0b2a5e)", // 2 bleu
  "linear-gradient(150deg,#4F1C51,#c77ddb 30%,#7a2d80 52%,#f0c8ff 74%,#35103a)", // 3 violet
  "linear-gradient(150deg,#111111,#d4af37 42%,#2a2416 58%,#f6e27a 78%,#000000)", // 4 noir/or
  "linear-gradient(150deg,#8a6414,#e8c766 28%,#b98a24 52%,#f6e27a 74%,#7a5510)", // 5 or
  "linear-gradient(150deg,#ff8ac2,#ffd166 24%,#8affd1 46%,#7fe7ff 66%,#c8a2ff 84%,#ff8ac2)", // 6 holo
];
// Effets de bordure par palier (Matteo 2026-12-24 : différences pas assez
// visibles) : couleurs gardées, or/diamants/paillettes/reflets progressifs.
const EFFETS = [
  { gemme: "#f6e27a", densite: 0.5, diamants: 0, reflet: false },   // 1 Recrue doré pailleté fin
  { gemme: "#bcd6ff", densite: 0.7, diamants: 4, reflet: false },   // 2 Titulaire gemmes bleues coins
  { gemme: "#f0c8ff", densite: 0.9, diamants: 8, reflet: true },    // 3 Star diamants violets + reflet
  { gemme: "#fff3b0", densite: 1.1, diamants: 12, reflet: true },   // 4 Élite diamants or
  { gemme: "#ffffff", densite: 1.5, diamants: 16, reflet: true },   // 5 Légende paillettes denses
  { gemme: "#7fe7ff", densite: 1.8, diamants: 20, reflet: true },   // 6 GOAT diamants holo
];
export default function CarteNouveauDesign({ joueur, club, photo, photoAction, portrait, action,
  info, numeroMaillot, codePoste, poste, bordure, pays, categorie = "joueur", eager = false,
  exemplaires, mention, grand = false, photoContain, tiltActif = true, vivante = false, pleinCadre = false }: {
  joueur: string; club: string; photo?: string; photoAction?: string;
  portrait?: string; action?: string; info?: InfoJoueur;
  numeroMaillot?: number; codePoste?: string; poste?: string;
  bordure?: "or"; pays?: "PT" | "FR";
  categorie?: "joueur" | "icone" | "coach" | "star"; eager?: boolean;
  exemplaires?: number; mention?: string; grand?: boolean;
  photoContain?: boolean; tiltActif?: boolean; vivante?: boolean; pleinCadre?: boolean;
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
  const imgDerriere = pleinCadre ? undefined : portrait ?? (photoContain !== false && photoAction && photoAction !== photo ? photoAction : undefined);
  const imgDevant = pleinCadre ? undefined : action ?? (photoContain === false ? undefined : photo);
  const imgPlein = pleinCadre ? (photoAction ?? photo) : !imgDevant && !imgDerriere ? photo : undefined;
  const metal = inconnu
    ? "linear-gradient(150deg,#3a3a3a,#141414 55%,#2e2e2e)"
    : categorie === "icone"
      ? "linear-gradient(150deg,#ffffff,#d4af37 42%,#fff8dc 60%,#b8860b)"
      : categorie === "star" ? METAUX[4]
      : bordure === "or" ? METAUX[4]
      : METAUX[Math.max(0, niveau)];
  const metalFin = niveau === 5 ? "#7fe7ff" : niveau === 2 ? "#e9c8ff" : niveau === 1 ? "#bcd6ff" : "#e8c766";
  // Tons réels du club (2026-12-24, demande Matteo) : cadre principal vif
  // (PSG marine, Arsenal rouge, Bayern cramoisi…), cadre2 = panneaux
  // secondaires (marine Arsenal comme sur la référence Saliba).
  const cadre = inconnu
    ? "linear-gradient(165deg,#2e2e2e,#101010 78%)"
    : categorie === "icone"
      ? "linear-gradient(165deg,#fdf8ea,#e8cf8f 55%,#b8860b 130%)"
      : `linear-gradient(172deg, ${cc.cadre} 0%, ${cc.cadre} 55%, ${cc.cadre2} 135%)`;
  const panneau2 = inconnu ? "#1c1c1c" : categorie === "icone" ? "#b8860b" : cc.cadre2;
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
  const inclinable = tiltActif && !inconnu && (vivante || (niveau === 5 && categorie === "joueur"));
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
      className={`cc-carte-anim relative [container-type:inline-size] ${grand ? "w-64 sm:w-72" : "w-full"} ${inclinable ? "cc-tilt" : ""}`}
      style={{ filter: niveau >= 3 && !inconnu ? "drop-shadow(0 22px 38px rgba(212,175,55,.4))" : "drop-shadow(0 22px 38px rgba(0,0,0,.7))",
        ...(inclinable ? { transform: `perspective(700px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` } : {}) }}>
      <div className={`relative aspect-[72/100] overflow-hidden rounded-[7%/5%] p-[1.6%] ${niveau === 5 && !inconnu ? "cc-holo" : ""}`}
        style={niveau === 5 && !inconnu ? undefined : { background: metal }}>
        {niveau >= 4 && !inconnu && <div aria-hidden className="cc-paillettes pointer-events-none absolute inset-0 z-40" />}
        {/* Bordure dorée pailletée sur les côtés (capture Matteo 2026-12-24),
            présente sur toutes les cartes, plus dense à chaque palier */}
        {!inconnu && (() => { const ef = categorie === "icone"
            ? { gemme: "#ffffff", densite: 1.4, diamants: 16, reflet: true }
            : EFFETS[Math.max(0, niveau)];
          const diamants = Array.from({ length: ef.diamants }, (_, i) => {
            const cote = i % 2 === 0; const rang = Math.floor(i / 2);
            const total = Math.max(1, Math.ceil(ef.diamants / 2) - 1);
            return { cote, top: `${8 + (rang / total) * 84}%` };
          });
          return (<>
            <span aria-hidden className="cc-bordure-pailletee pointer-events-none absolute inset-y-0 left-0 z-40 w-[2.2%]"
              style={{ opacity: Math.min(1, ef.densite), ["--gemme" as string]: ef.gemme }} />
            <span aria-hidden className="cc-bordure-pailletee pointer-events-none absolute inset-y-0 right-0 z-40 w-[2.2%]"
              style={{ opacity: Math.min(1, ef.densite), ["--gemme" as string]: ef.gemme }} />
            <span aria-hidden className="cc-bordure-pailletee pointer-events-none absolute inset-x-0 top-0 z-40 h-[1.4%]"
              style={{ opacity: Math.min(1, ef.densite * .8), ["--gemme" as string]: ef.gemme }} />
            <span aria-hidden className="cc-bordure-pailletee pointer-events-none absolute inset-x-0 bottom-0 z-40 h-[1.4%]"
              style={{ opacity: Math.min(1, ef.densite * .8), ["--gemme" as string]: ef.gemme }} />
            {diamants.map((d, i) => (
              <span key={i} aria-hidden className="cc-diamant pointer-events-none absolute z-40"
                style={{ top: d.top, [d.cote ? "left" : "right"]: "0.35%",
                  background: `linear-gradient(135deg,#ffffff,${ef.gemme} 55%,#8a6414)`,
                  boxShadow: `0 0 6px ${ef.gemme}, inset 0 0 2px #fff`,
                  animationDelay: `${(i % 6) * 0.35}s` }} />
            ))}
            {ef.reflet && <span aria-hidden className="cc-reflet-bordure pointer-events-none absolute inset-0 z-40" />}
          </>); })()}
        <div className="relative h-full w-full overflow-hidden rounded-[6%/4.4%]" style={{ background: cadre }}>
          {/* Panneaux latéraux segmentés du cadre (références Nuno/Saliba) :
              gauche ton principal, droite ton secondaire, coupes diagonales */}
          <span aria-hidden className="absolute bottom-[14.8%] left-0 top-[5.8%] z-[5] w-[10%]"
            style={{ background: `linear-gradient(180deg, ${inconnu ? "#2e2e2e" : cc.cadre}, ${panneau2} 130%)`,
              clipPath: "polygon(0 0,100% 3.5%,100% 30%,55% 36%,100% 42%,100% 66%,55% 72%,100% 78%,100% 100%,0 100%)" }} />
          <span aria-hidden className="absolute bottom-[14.8%] right-0 top-[5.8%] z-[5] w-[10%]"
            style={{ background: `linear-gradient(180deg, ${panneau2}, ${inconnu ? "#2e2e2e" : cc.cadre} 140%)`,
              clipPath: "polygon(0 3.5%,100% 0,100% 100%,0 100%,0 78%,45% 72%,0 66%,0 42%,45% 36%,0 30%)" }} />
          {/* Fines rayures verticales métal en bas des panneaux (référence) */}
          <span aria-hidden className="absolute bottom-[15.4%] left-[1.2%] z-[6] h-[13%] w-[7.6%] opacity-70"
            style={{ backgroundImage: `repeating-linear-gradient(90deg, ${metalFin} 0 1.5px, transparent 1.5px 4.5px)`,
              clipPath: "polygon(0 22%,100% 0,100% 100%,0 100%)" }} />
          <span aria-hidden className="absolute bottom-[15.4%] right-[1.2%] z-[6] h-[13%] w-[7.6%] opacity-70"
            style={{ backgroundImage: `repeating-linear-gradient(90deg, ${metalFin} 0 1.5px, transparent 1.5px 4.5px)`,
              clipPath: "polygon(0 0,100% 22%,100% 100%,0 100%)" }} />
          {/* Diagonales métal multiples aux coins supérieurs (référence) */}
          <span aria-hidden className="absolute left-0 top-0 z-[6] h-[10%] w-[24%] opacity-90"
            style={{ backgroundImage: `repeating-linear-gradient(135deg, ${metalFin} 0 2px, transparent 2px 6px)`,
              clipPath: "polygon(0 55%,58% 0,100% 0,34% 100%,0 100%)" }} />
          <span aria-hidden className="absolute right-0 top-0 z-[6] h-[10%] w-[24%] opacity-90"
            style={{ backgroundImage: `repeating-linear-gradient(45deg, ${metalFin} 0 2px, transparent 2px 6px)`,
              clipPath: "polygon(42% 0,100% 55%,100% 100%,66% 100%,0 0)" }} />
          {/* Diagonales métal du cadre couleurs du club (référence Nuno) */}
          <span aria-hidden className="absolute left-0 top-0 z-10 h-[11%] w-[19%]"
            style={{ background: metal, clipPath: "polygon(0 58%,72% 0,88% 0,16% 100%,0 100%)" }} />
          <span aria-hidden className="absolute right-0 top-0 z-10 h-[11%] w-[19%]"
            style={{ background: metal, clipPath: "polygon(28% 0,100% 58%,100% 100%,84% 100%,12% 0)" }} />
          <span aria-hidden className="absolute left-0 top-[29%] z-10 h-[3.4%] w-[10%]"
            style={{ background: metal, clipPath: "polygon(0 0,100% 62%,100% 100%,0 38%)" }} />
          <span aria-hidden className="absolute right-0 top-[29%] z-10 h-[3.4%] w-[10%]"
            style={{ background: metal, clipPath: "polygon(0 62%,100% 0,100% 38%,0 100%)" }} />
          <span aria-hidden className="absolute left-0 top-[63%] z-10 h-[3.4%] w-[10%]"
            style={{ background: metal, clipPath: "polygon(0 38%,100% 0,100% 38%,0 100%)" }} />
          <span aria-hidden className="absolute right-0 top-[63%] z-10 h-[3.4%] w-[10%]"
            style={{ background: metal, clipPath: "polygon(0 0,100% 38%,100% 100%,0 38%)" }} />
          {/* Liseré métal autour de la fenêtre centrale */}
          <span aria-hidden className="absolute bottom-[14.6%] left-[9.3%] right-[9.3%] top-[5.5%] z-0"
            style={{ background: metal,
              clipPath: "polygon(6% 0,94% 0,100% 4.5%,100% 96%,90% 100%,10% 100%,0 96%,0 4.5%)" }} />

          {/* Fenêtre centrale */}
          <div className="absolute bottom-[15.2%] left-[10%] right-[10%] top-[6.1%] overflow-hidden"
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
            {niveau >= 4 && categorie === "joueur" && !inconnu && (
              <span aria-hidden className="absolute right-[4%] top-[3%] z-30 text-[7cqw] drop-shadow">🏆</span>
            )}
            {/* Signature stylisée dès le Niveau 3 Star (l'écriture de Yamal) */}
            {((niveau >= 2 && categorie === "joueur") || categorie === "star") && !inconnu && (
              <p aria-hidden className="absolute inset-x-[4%] bottom-[7%] z-30 truncate text-center font-signature text-[9.5cqw] leading-none text-[#f6e27a]"
                style={{ textShadow: "0 2px 10px rgba(0,0,0,.95)" }}>
                {nomComplet}
              </p>
            )}
            <span aria-hidden className="absolute inset-0 z-30 pointer-events-none"
              style={{ boxShadow: `inset 0 0 0 2px ${metalFin}, inset 0 -42px 52px rgba(0,0,0,.42)` }} />
          </div>

          {/* Drapeau : trapèze allongé haut centre, intégré à la bordure */}
          {drapeau && !inconnu && (
            <span title={nationalite} aria-label={nationalite}
              className="absolute left-1/2 top-[0.5%] z-30 flex h-[5.4%] w-[28%] -translate-x-1/2 items-center justify-center"
              style={{ background: metal, clipPath: "polygon(10% 0,90% 0,100% 50%,90% 100%,10% 100%,0 50%)",
                filter: "drop-shadow(0 3px 6px rgba(0,0,0,.7))" }}>
              <span className="flex h-[86%] w-[96%] items-center justify-center overflow-hidden text-[10.5cqw] leading-none"
                style={{ clipPath: "polygon(10% 0,90% 0,100% 50%,90% 100%,10% 100%,0 50%)" }}>
                {drapeau}
              </span>
            </span>
          )}
          {/* Numéro grand blanc dans le panneau latéral gauche du cadre */}
          {numeroMaillot !== undefined && !inconnu && (
            <span title={`Numéro ${numeroMaillot}`} aria-label={`Numéro ${numeroMaillot}`}
              className={`absolute left-0 top-[47%] z-30 w-[11%] text-center font-display ${numeroMaillot >= 10 ? "text-[6.1cqw]" : "text-[7.7cqw]"} font-black leading-none tracking-tighter ${categorie === "icone" ? "text-[#5a3d05]" : "text-white"}`}
              style={{ textShadow: "0 3px 9px rgba(0,0,0,.75)" }}>
              {numeroMaillot}
            </span>
          )}
          {/* Logo du club dans le panneau latéral droit du cadre */}
          {logo && !inconnu && (
            <span title={club} className="absolute right-0 top-[47%] z-30 flex w-[10%] items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={logo} alt={club} loading={eager ? "eager" : "lazy"}
                className="w-[82%] object-contain"
                style={{ filter: "drop-shadow(0 3px 6px rgba(0,0,0,.85))" }} />
            </span>
          )}

          {/* Bandeau bas couleurs du club, liseré métal, poste en trapèze */}
          <span aria-hidden className="absolute inset-x-0 bottom-0 z-10 h-[15.6%]"
            style={{ background: metal, clipPath: "polygon(0 16%,14% 2%,86% 2%,100% 16%,100% 100%,0 100%)" }} />
          <div className="absolute inset-x-0 bottom-0 z-20 flex h-[15%] flex-col items-center justify-end px-[5%] pb-[2.4%] text-center"
            style={{ background: inconnu
                ? "linear-gradient(90deg,#1c1c1c,#333333 52%,#1c1c1c)"
                : categorie === "icone"
                  ? "linear-gradient(90deg,#8a6414,#d4af37 52%,#8a6414)"
                  : cadre,
              clipPath: "polygon(0 18%,14% 4%,86% 4%,100% 18%,100% 100%,0 100%)" }}>
            <p className="max-w-full truncate font-display text-[8cqw] font-black leading-none tracking-tight text-white"
              style={{ textShadow: "0 3px 10px rgba(0,0,0,.65)" }}>
              {inconnu ? "À découvrir" : <>{prenom}{nom && <> <span className="uppercase">{nom}</span></>}</>}
            </p>
            {niveau >= 4 && categorie === "joueur" && !inconnu && (matchs > 0 || buts > 0) ? (
              <p className="mt-[0.5cqw] max-w-full truncate font-label text-[3.3cqw] font-bold uppercase tracking-wider text-[#f6e27a]">
                🏆 {matchs > 0 ? `${matchs} matchs connus` : ""}{matchs > 0 && buts > 0 ? " · " : ""}{buts > 0 ? `${buts} buts` : ""}
              </p>
            ) : texteMention ? (
              <p className="mt-[0.5cqw] max-w-full truncate text-[3.3cqw] font-bold text-[#fadfb5]">{texteMention}</p>
            ) : (
              <p className="mt-[0.5cqw] max-w-full truncate text-[3.3cqw] font-semibold uppercase tracking-wider text-white/85">
                {club}{nationalite && !inconnu ? ` · ${nationalite}` : ""}
              </p>
            )}
          </div>
          {vivante && !inconnu && <span aria-hidden className="cc-eclat-carte pointer-events-none absolute inset-0 z-40" />}
          <span aria-hidden className="cc-reflet-carte pointer-events-none absolute inset-0 z-40" />
          {code && !inconnu && (
            <span title={code} aria-label={code}
              className="absolute bottom-[11.4%] left-1/2 z-30 flex h-[5%] w-[36%] -translate-x-1/2 items-center justify-center"
              style={{ background: metal, clipPath: "polygon(9% 0,91% 0,100% 100%,0 100%)",
                filter: "drop-shadow(0 3px 6px rgba(0,0,0,.7))" }}>
              <span className="flex h-[80%] w-[95%] items-center justify-center font-display text-[4.7cqw] font-black leading-none tracking-[0.18em] text-white"
                style={{ background: categorie === "icone" ? "linear-gradient(90deg,#8a6414,#b8860b)" : `linear-gradient(90deg, ${panneau2}, ${panneau2})`,
                  clipPath: "polygon(9% 0,91% 0,100% 100%,0 100%)",
                  textShadow: "0 2px 7px rgba(0,0,0,.8)" }}>
                {code}
              </span>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
