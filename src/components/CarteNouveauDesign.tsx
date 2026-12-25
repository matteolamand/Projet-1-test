"use client";
import { useRef, useState } from "react";
import { CLUB_LEGENDE_ICONE, logoClub } from "@/lib/logos-clubs";
import { nationaliteFr, posteFr } from "@/lib/traductions";
import type { InfoJoueur } from "@/lib/infos-joueurs";
import { NIVEAUX_CARTES, niveauAffiche } from "@/lib/config-jeu";
import CarteNiveau from "./CarteNiveau";

// Carte réelle généralisée (Matteo 2026-12-25) : les nouveaux designs
// 8 niveaux (CarteNiveau) sont appliqués partout — album LDC, Icônes,
// Coachs, Stars signées, ouverture, récap, focus. En attendant les
// étapes 2-3 (points/améliorations), le niveau affiché suit les
// exemplaires : 1 Bronze, 3 Argent, 6 Or, 10 Or noir, 20 Émeraude,
// 35 Rubis ; Diamant/Holographique réservés aux améliorations.
// Icônes = Diamant (7), Stars signées = Rubis (6), Coachs = Or noir (4).
const CODES_POSTE: Record<string, string> = {
  "Gardien": "GK", "Défenseur central": "CB", "Défenseur gauche": "LB",
  "Défenseur droit": "RB", "Défenseur": "DF", "Milieu défensif": "CDM",
  "Milieu central": "CM", "Milieu offensif": "CAM", "Milieu gauche": "LM",
  "Milieu droit": "RM", "Milieu": "CM", "Ailier gauche": "LW",
  "Ailier droit": "RW", "Ailier": "W", "Avant-centre": "ST",
  "Attaquant": "ST", "Attaquant de soutien": "SS", "Entraîneur": "COACH",
};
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
  void eager;
  const inconnu = exemplaires === 0;
  const niveau = niveauAffiche(exemplaires ?? 1, categorie);
  const nomNiveau = NIVEAUX_CARTES[niveau - 1].nom;
  const clubCadre = categorie === "icone" ? (CLUB_LEGENDE_ICONE[joueur] ?? club) : club;
  const nomComplet = info?.nomComplet ?? joueur;
  const logo = logoClub(club, joueur, categorie);
  const nationalite = pays === "PT" ? "Portugal" : pays === "FR" ? "France"
    : nationaliteFr(info?.nationalite) ?? info?.nationalite;
  const code = codePoste ?? CODES_POSTE[posteFr(poste ?? info?.poste) ?? ""]
    ?? (categorie === "coach" ? "COACH" : undefined);
  const buste = pleinCadre ? (photoAction ?? photo)
    : portrait ?? (photoContain === false ? photoAction ?? photo : photo);
  const petiteAction = pleinCadre ? undefined
    : action ?? (photoAction && photoAction !== buste ? photoAction : undefined);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const refCarte = useRef<HTMLDivElement>(null);
  const inclinable = tiltActif && !inconnu && (vivante || niveau >= 7);
  function incliner(e: React.PointerEvent) {
    if (!inclinable || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = refCarte.current?.getBoundingClientRect(); if (!r) return;
    setTilt({ x: ((e.clientY - r.top) / r.height - .5) * -14, y: ((e.clientX - r.left) / r.width - .5) * 16 });
  }
  const texteMention = mention ?? (exemplaires !== undefined && !inconnu
    ? `${nomNiveau} · ${exemplaires} exemplaire${exemplaires > 1 ? "s" : ""}` : undefined);
  return (
    <div ref={refCarte} onPointerMove={incliner} onPointerLeave={() => setTilt({ x: 0, y: 0 })}
      className={`cc-carte-anim relative [container-type:inline-size] ${grand ? "w-64 sm:w-72" : "w-full"} ${inclinable ? "cc-tilt" : ""}`}
      style={{ filter: "drop-shadow(0 22px 38px rgba(0,0,0,.7))",
        ...(inclinable ? { transform: `perspective(700px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` } : {}) }}>
      <div className="relative aspect-[5/7] overflow-hidden rounded-[6%] [&_svg]:block [&_svg]:h-full [&_svg]:w-full">
        {inconnu ? (
          <>
            <CarteNiveau joueur="À DÉCOUVRIR" club="À découvrir" niveau={1} />
            <span className="absolute inset-0 z-10 flex items-center justify-center font-display text-[22cqw] font-black text-white/35">?</span>
          </>
        ) : (
          <CarteNiveau joueur={nomComplet} club={clubCadre} niveau={niveau}
            numero={numeroMaillot} poste={code} nationalite={nationalite}
            portrait={buste} action={petiteAction} logo={logo} />
        )}
        {!inconnu && categorie === "star" && (
          <p aria-hidden className="absolute inset-x-[14%] bottom-[16.5%] z-20 truncate text-center font-signature text-[9cqw] leading-none text-[#f6e27a]"
            style={{ textShadow: "0 2px 10px rgba(0,0,0,.95)" }}>{nomComplet}</p>
        )}
        {vivante && !inconnu && <span aria-hidden className="cc-eclat-carte pointer-events-none absolute inset-0 z-40" />}
        {!inconnu && texteMention && (
          <p className="absolute left-1/2 top-[8.5%] z-40 max-w-[92%] -translate-x-1/2 truncate rounded-full bg-black/55 px-[3cqw] py-[0.6cqw] text-[3cqw] font-bold text-[#fadfb5]">
            {texteMention}
          </p>
        )}
      </div>
    </div>
  );
}
