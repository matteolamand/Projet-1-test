"use client";
import { useRef, useState } from "react";
import { PALIERS, palier } from "@/lib/albums";
import { codePays, couleursClub } from "@/lib/couleurs-clubs";
import { CLUB_LEGENDE_ICONE, logoClub } from "@/lib/logos-clubs";
import { nationaliteFr, posteFr } from "@/lib/traductions";
import type { InfoJoueur } from "@/lib/infos-joueurs";
import { photoSiVisible } from "@/lib/licences-photos";
import CadreCarteJoueur from "./CadreCarteJoueur";

// Carte joueur généralisée (validation Matteo 2026-12-25) : le cadre SVG
// final qu'il a fourni (CadreCarteJoueur, viewBox 500x700, ratio 5:7) est
// appliqué à TOUS les joueurs — album LDC, Icônes, Coachs, Stars signées,
// ouverture, récap, focus, vitrine niveaux. Écusson de chaque club à
// droite, couleurs du cadre aux tons réels du club (variables --club-1/2/3),
// drapeau flag-icons par code pays, numéro/poste/nom par joueur.
// Couches images (prompt Matteo) sous le cadre à intérieur transparent :
// fond noir halo, grand portrait derrière, explosion bas, joueur en action
// petit devant sans cacher le visage. Niveaux 1-6 : effets de bordure
// (gemmes/diamants/paillettes/reflet), signature dès Star, trophée Légende+.
const CODES_POSTE: Record<string, string> = {
  "Gardien": "GK", "Défenseur central": "CB", "Défenseur gauche": "LB",
  "Défenseur droit": "RB", "Défenseur": "DF", "Milieu défensif": "CDM",
  "Milieu central": "CM", "Milieu offensif": "CAM", "Milieu gauche": "LM",
  "Milieu droit": "RM", "Milieu": "CM", "Ailier gauche": "LW",
  "Ailier droit": "RW", "Ailier": "W", "Avant-centre": "ST",
  "Attaquant": "ST", "Attaquant de soutien": "SS", "Entraîneur": "COACH",
};
const EFFETS = [
  { gemme: "#f6e27a", densite: 0.5, diamants: 0, reflet: false },
  { gemme: "#bcd6ff", densite: 0.7, diamants: 4, reflet: false },
  { gemme: "#f0c8ff", densite: 0.9, diamants: 8, reflet: true },
  { gemme: "#fff3b0", densite: 1.1, diamants: 12, reflet: true },
  { gemme: "#ffffff", densite: 1.5, diamants: 16, reflet: true },
  { gemme: "#7fe7ff", densite: 1.8, diamants: 20, reflet: true },
];
/** Assombrit une couleur hex (tons profonds du cadre, --club-3). */
function assombrir(hex: string, facteur: number): string {
  const m = hex.match(/^#([0-9a-f]{6})$/i);
  if (!m) return hex;
  const n = parseInt(m[1], 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255]
    .map(v => Math.max(0, Math.min(255, Math.round(v * facteur))));
  return `#${c.map(v => v.toString(16).padStart(2, "0")).join("")}`;
}
export default function CarteNouveauDesign({ joueur, club, photo, photoAction, portrait, action,
  info, numeroMaillot, codePoste, poste, pays, categorie = "joueur", eager = false,
  exemplaires, mention, grand = false, photoContain, tiltActif = true, vivante = false, pleinCadre = false }: {
  joueur: string; club: string; photo?: string; photoAction?: string;
  portrait?: string; action?: string; info?: InfoJoueur;
  numeroMaillot?: number; codePoste?: string; poste?: string;
  bordure?: "or"; pays?: "PT" | "FR";
  categorie?: "joueur" | "icone" | "coach" | "star"; eager?: boolean;
  exemplaires?: number; mention?: string; grand?: boolean;
  photoContain?: boolean; tiltActif?: boolean; vivante?: boolean; pleinCadre?: boolean;
}) {
  const clubCadre = categorie === "icone" ? (CLUB_LEGENDE_ICONE[joueur] ?? club) : club;
  const cc = couleursClub(clubCadre);
  const inconnu = exemplaires === 0;
  const { actuel, suivant } = palier(exemplaires ?? 1);
  const niveau = categorie !== "joueur" ? 4 : actuel ? PALIERS.indexOf(actuel) : -1;
  const nomComplet = info?.nomComplet ?? joueur;
  const mots = nomComplet.trim().split(/\s+/);
  const prenom = mots.length > 1 ? mots[0] : "";
  const nom = (mots.length > 1 ? mots.slice(1).join(" ") : mots[0]).toUpperCase();
  const logo = logoClub(club, joueur, categorie);
  const nationalite = nationaliteFr(info?.nationalite);
  const codePaysJoueur = pays ? pays.toLowerCase()
    : codePays(info?.nationalite) ?? codePays(nationalite);
  const code = codePoste ?? CODES_POSTE[posteFr(poste ?? info?.poste) ?? ""] ?? (categorie === "coach" ? "COACH" : undefined);
  const matchs = info?.carriere?.reduce((s, e) => s + (e.matchs ?? 0), 0) ?? 0;
  const buts = info?.carriere?.reduce((s, e) => s + (e.buts ?? 0), 0) ?? 0;
  // Réglage licences (config-jeu.ts) : masquer les photos sans licence
  // vérifiée. Désactivé par défaut, les photos restent visibles.
  photo = photoSiVisible(photo); photoAction = photoSiVisible(photoAction);
  portrait = photoSiVisible(portrait); action = photoSiVisible(action);
  const imgDerriere = pleinCadre ? undefined : portrait ?? (photoContain !== false && photoAction && photoAction !== photo ? photoAction : undefined);
  const imgDevant = pleinCadre ? undefined : action ?? (photoContain === false ? undefined : photo);
  const imgPlein = pleinCadre ? (photoAction ?? photo) : !imgDevant && !imgDerriere ? photo : undefined;
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const refCarte = useRef<HTMLDivElement>(null);
  const inclinable = tiltActif && !inconnu && (vivante || (niveau === 5 && categorie === "joueur"));
  function incliner(e: React.PointerEvent) {
    if (!inclinable || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = refCarte.current?.getBoundingClientRect(); if (!r) return;
    setTilt({ x: ((e.clientY - r.top) / r.height - .5) * -14, y: ((e.clientX - r.left) / r.width - .5) * 16 });
  }
  const texteMention = mention ?? (exemplaires !== undefined && !inconnu
    ? `${exemplaires} exemplaire${exemplaires > 1 ? "s" : ""}${suivant && categorie === "joueur" ? ` · +${suivant.seuil - exemplaires} pour Niveau ${suivant.niveau} ${suivant.nom}` : categorie === "joueur" ? " · niveau max !" : ""}`
    : undefined);
  const ef = categorie === "icone"
    ? { gemme: "#ffffff", densite: 1.4, diamants: 16, reflet: true }
    : EFFETS[Math.max(0, niveau)];
  const diamants = Array.from({ length: ef.diamants }, (_, i) => {
    const cote = i % 2 === 0; const rang = Math.floor(i / 2);
    const total = Math.max(1, Math.ceil(ef.diamants / 2) - 1);
    return { cote, top: `${8 + (rang / total) * 84}%` };
  });
  return (
    <div ref={refCarte} onPointerMove={incliner} onPointerLeave={() => setTilt({ x: 0, y: 0 })}
      className={`cc-carte-anim relative [container-type:inline-size] ${grand ? "w-64 sm:w-72" : "w-full"} ${inclinable ? "cc-tilt" : ""}`}
      style={{ filter: niveau >= 3 && !inconnu ? "drop-shadow(0 22px 38px rgba(212,175,55,.4))" : "drop-shadow(0 22px 38px rgba(0,0,0,.7))",
        ...(inclinable ? { transform: `perspective(700px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` } : {}) }}>
      <div className={`relative aspect-[5/7] overflow-hidden rounded-[6%] ${niveau === 5 && !inconnu ? "cc-holo" : ""}`}
        style={{ background: inconnu ? "#101010" : "#07070a" }}>
        <span aria-hidden className="absolute inset-0"
          style={{ background: inconnu
            ? "linear-gradient(170deg,#242424,#0c0c0c 78%)"
            : `radial-gradient(75% 42% at 50% 22%, ${cc.accent}66, transparent 62%), radial-gradient(60% 34% at 50% 18%, rgba(255,110,40,.4), transparent 66%), linear-gradient(170deg,#140b06,#07070a 72%)` }} />
        {!inconnu && <span aria-hidden className="absolute inset-0 opacity-40"
          style={{ backgroundImage: "radial-gradient(rgba(255,180,90,.95) 1.1px, transparent 1.7px), radial-gradient(rgba(255,255,255,.75) 1px, transparent 1.5px)",
            backgroundSize: "47px 53px, 61px 37px", backgroundPosition: "9px 15px, 24px 5px" }} />}
        {niveau >= 1 && !inconnu && <div aria-hidden className="cc-etoiles absolute inset-0" />}
        {imgDerriere && !inconnu && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imgDerriere} alt="" aria-hidden loading={eager ? "eager" : "lazy"}
            // Buste carré : mêmes proportions que le placement exact
            // x=42 y=192 width=416 height=416 (viewBox 500x700) demandé
            // par Matteo, ancré en bas au centre (xMidYMax meet).
            className={portrait
              ? "absolute left-[8.4%] top-[27.43%] h-[59.43%] w-[83.2%] max-w-none object-contain object-bottom"
              : "absolute inset-x-0 top-0 h-[72%] w-full scale-110 object-cover object-[50%_14%]"}
            style={{ filter: portrait
                ? "drop-shadow(0 14px 26px rgba(0,0,0,.85)) saturate(1.22) contrast(1.08) brightness(1.05)"
                : "brightness(.72) saturate(1.15) contrast(1.06)",
              ...(portrait ? {} : {
                maskImage: "linear-gradient(180deg,#000 72%,transparent 98%)",
                WebkitMaskImage: "linear-gradient(180deg,#000 72%,transparent 98%)" }) }} />
        )}
        {imgPlein && !inconnu && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imgPlein} alt={joueur} loading={eager ? "eager" : "lazy"}
            className="absolute inset-0 h-full w-full object-cover object-[50%_16%]"
            style={{ filter: "saturate(1.15) contrast(1.05) brightness(1.02)",
              maskImage: "linear-gradient(180deg,#000 80%,transparent 98%)",
              WebkitMaskImage: "linear-gradient(180deg,#000 80%,transparent 98%)" }} />
        )}
        {!inconnu && <>
          <span aria-hidden className="absolute inset-x-[-8%] bottom-[10%] h-[30%]"
            style={{ background: "radial-gradient(60% 90% at 50% 100%, rgba(255,224,170,.95), rgba(255,122,40,.68) 44%, transparent 74%)", filter: "blur(2px)" }} />
          <span aria-hidden className="absolute inset-x-0 bottom-[12%] h-[15%]"
            style={{ background: "linear-gradient(180deg,transparent,rgba(20,8,4,.9))",
              clipPath: "polygon(0 58%,18% 38%,38% 55%,58% 34%,78% 52%,100% 40%,100% 100%,0 100%)" }} />
        </>}
        {niveau >= 3 && !inconnu && <div aria-hidden className="cc-halo-joueur absolute inset-0" />}
        {imgDevant && !inconnu ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imgDevant} alt={joueur} loading={eager ? "eager" : "lazy"}
            className="absolute bottom-[13%] left-1/2 z-10 h-[42%] max-w-none -translate-x-1/2 object-contain object-bottom"
            style={{ filter: niveau >= 3
              ? "drop-shadow(0 0 22px rgba(246,226,122,.8)) saturate(1.2) contrast(1.07)"
              : "drop-shadow(0 16px 18px rgba(0,0,0,.85)) saturate(1.18) contrast(1.07)" }} />
        ) : !inconnu && !imgPlein && !imgDerriere ? (
          <>
            <svg viewBox="0 0 100 100" className="absolute inset-x-0 bottom-[16%] z-10 mx-auto h-[62%]" aria-hidden>
              <circle cx="50" cy="28" r="16" fill="rgba(0,0,0,0.62)" />
              <path d="M10 100c4-26 20-37 40-37s36 11 40 37z" fill="rgba(0,0,0,0.62)" />
            </svg>
            <span className="absolute left-1/2 top-[18%] z-10 -translate-x-1/2 font-display text-[13cqw] font-black text-white/85"
              style={{ textShadow: "0 3px 14px rgba(0,0,0,.8)" }}>
              {joueur.split(/[\s-]+/).map(m => m[0]).slice(0, 2).join("").toUpperCase()}
            </span>
          </>
        ) : inconnu ? (
          <span className="absolute inset-0 z-10 flex items-center justify-center font-display text-[22cqw] font-black text-white/35">?</span>
        ) : null}
        {niveau === 5 && !inconnu && <div aria-hidden className="cc-holo-voile pointer-events-none absolute inset-0 z-20" />}
        {niveau >= 4 && categorie === "joueur" && !inconnu && (
          <span aria-hidden className="absolute right-[13%] top-[9%] z-20 text-[6.5cqw] drop-shadow">🏆</span>
        )}
        {((niveau >= 2 && categorie === "joueur") || categorie === "star") && !inconnu && (
          <p aria-hidden className="absolute inset-x-[14%] bottom-[16.5%] z-20 truncate text-center font-signature text-[9cqw] leading-none text-[#f6e27a]"
            style={{ textShadow: "0 2px 10px rgba(0,0,0,.95)" }}>
            {nomComplet}
          </p>
        )}
        <div className="absolute inset-0 z-30">
          <CadreCarteJoueur
            numero={inconnu ? "" : numeroMaillot ?? ""}
            logoClub={inconnu ? "" : logo}
            pays={inconnu ? "" : codePaysJoueur ?? ""}
            poste={inconnu ? "" : code ?? ""}
            prenom={inconnu ? "À" : prenom}
            nom={inconnu ? "DÉCOUVRIR" : nom}
            couleurCadre={inconnu ? "#333333" : cc.cadre}
            couleurCadre2={inconnu ? "#1c1c1c" : assombrir(cc.cadre, 0.62)}
            couleurCadre3={inconnu ? "#101010" : assombrir(cc.cadre2.startsWith("#") ? cc.cadre2 : cc.cadre, 0.55)}
            fondTransparent />
        </div>
        {!inconnu && <>
          {niveau >= 4 && <div aria-hidden className="cc-paillettes pointer-events-none absolute inset-0 z-40" />}
          {diamants.map((d, i) => (
            <span key={i} aria-hidden className="cc-diamant pointer-events-none absolute z-40"
              style={{ top: d.top, [d.cote ? "left" : "right"]: "0.35%",
                background: `linear-gradient(135deg,#ffffff,${ef.gemme} 55%,#8a6414)`,
                boxShadow: `0 0 6px ${ef.gemme}, inset 0 0 2px #fff`,
                animationDelay: `${(i % 6) * 0.35}s` }} />
          ))}
          {ef.reflet && <span aria-hidden className="cc-reflet-bordure pointer-events-none absolute inset-0 z-40" />}
        </>}
        {vivante && !inconnu && <span aria-hidden className="cc-eclat-carte pointer-events-none absolute inset-0 z-40" />}
        <span aria-hidden className="cc-reflet-carte pointer-events-none absolute inset-0 z-40" />
        {!inconnu && (niveau >= 4 && categorie === "joueur" && (matchs > 0 || buts > 0) ? (
          <p className="absolute left-1/2 top-[8.5%] z-40 max-w-[92%] -translate-x-1/2 truncate rounded-full bg-black/55 px-[3cqw] py-[0.6cqw] text-[3cqw] font-bold text-[#f6e27a]">
            🏆 {matchs > 0 ? `${matchs} matchs connus` : ""}{matchs > 0 && buts > 0 ? " · " : ""}{buts > 0 ? `${buts} buts` : ""}
          </p>
        ) : texteMention ? (
          <p className="absolute left-1/2 top-[8.5%] z-40 max-w-[92%] -translate-x-1/2 truncate rounded-full bg-black/55 px-[3cqw] py-[0.6cqw] text-[3cqw] font-bold text-[#fadfb5]">
            {texteMention}
          </p>
        ) : null)}
      </div>
    </div>
  );
}
