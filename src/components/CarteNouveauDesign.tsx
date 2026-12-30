"use client";
import { useEffect, useRef } from "react";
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
export default function CarteNouveauDesign({ joueur, club, photo, portrait, carteId,
  info, numeroMaillot, codePoste, poste, pays, categorie = "joueur", eager = false,
  exemplaires, mention, grand = false, tiltActif = true, vivante = false, niveauForce }: {
  joueur: string; club: string; photo?: string; carteId?: string;
  // Conservées pour compatibilité des appels, jamais affichées
  // (section 2 : détourée seule, pas d'action ni de plein cadre).
  photoAction?: string;
  portrait?: string; info?: InfoJoueur;
  numeroMaillot?: number; codePoste?: string; poste?: string;
  bordure?: "or"; pays?: "PT" | "FR";
  categorie?: "joueur" | "icone" | "coach" | "star"; eager?: boolean;
  exemplaires?: number; mention?: string; grand?: boolean;
  photoContain?: boolean; tiltActif?: boolean; vivante?: boolean; pleinCadre?: boolean; niveauForce?: number;
}) {
  void eager;
  const inconnu = exemplaires === 0;
  const niveau = niveauForce ?? niveauAffiche(exemplaires ?? 1, categorie);
  const nomNiveau = NIVEAUX_CARTES[niveau - 1].nom;
  const clubCadre = categorie === "icone" ? (CLUB_LEGENDE_ICONE[joueur] ?? club) : club;
  const nomComplet = info?.nomComplet ?? joueur;
  const logo = logoClub(club, joueur, categorie);
  const nationalite = pays === "PT" ? "Portugal" : pays === "FR" ? "France"
    : nationaliteFr(info?.nationalite) ?? info?.nationalite;
  const code = codePoste ?? CODES_POSTE[posteFr(poste ?? info?.poste) ?? ""]
    ?? (categorie === "coach" ? "COACH" : undefined);
  // Section 2 : le buste est la photo détourée seule ; CarteNiveau
  // rejette tout ce qui n'est pas /cutout/ ou /render/ (silhouette).
  const buste = portrait ?? photo;
  const refCarte = useRef<HTMLDivElement>(null);
  const rafTilt = useRef(0);
  const inclinable = tiltActif && !inconnu && (vivante || niveau >= 7);
  // Étape 4 : niveau 8 Holographique ouvert en grand, les couleurs
  // bougent à l'inclinaison du téléphone (gyroscope quand le navigateur
  // le donne sans permission ; iOS demande une permission explicite,
  // on ne la force pas : le doigt/souris prend le relais) ou de la souris.
  const holoVivante = vivante && !inconnu && niveau === 8;
  useEffect(() => {
    if (!holoVivante || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const surOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma === null || e.beta === null || raf) return;
      const gamma = Math.max(-1, Math.min(1, e.gamma / 35));
      const beta = Math.max(-1, Math.min(1, (e.beta - 45) / 35));
      raf = requestAnimationFrame(() => {
        raf = 0;
        const el = refCarte.current; if (!el) return;
        el.style.setProperty("--cc-holo-x", String(gamma));
        el.style.setProperty("--cc-holo-y", String(beta));
      });
    };
    window.addEventListener("deviceorientation", surOrientation);
    return () => { window.removeEventListener("deviceorientation", surOrientation); if (raf) cancelAnimationFrame(raf); };
  }, [holoVivante]);
  // Inclinaison en transform direct sur le DOM, throttlee par rAF :
  // aucun re-rendu React (donc aucun re-rendu du SVG) par mouvement.
  function incliner(e: React.PointerEvent) {
    if (!inclinable || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = refCarte.current; if (!el || rafTilt.current) return;
    const { clientX, clientY } = e;
    rafTilt.current = requestAnimationFrame(() => {
      rafTilt.current = 0;
      const r = el.getBoundingClientRect();
      const x = ((clientY - r.top) / r.height - .5) * -14;
      const y = ((clientX - r.left) / r.width - .5) * 16;
      el.style.transform = `perspective(700px) rotateX(${x}deg) rotateY(${y}deg)`;
      if (niveau === 8) {
        el.style.setProperty("--cc-holo-x", String(((clientX - r.left) / r.width - .5) * 2));
        el.style.setProperty("--cc-holo-y", String(((clientY - r.top) / r.height - .5) * 2));
      }
    });
  }
  function redresser() {
    if (rafTilt.current) cancelAnimationFrame(rafTilt.current);
    rafTilt.current = 0;
    if (refCarte.current) {
      refCarte.current.style.transform = "";
      refCarte.current.style.removeProperty("--cc-holo-x");
      refCarte.current.style.removeProperty("--cc-holo-y");
    }
  }
  const texteMention = mention ?? (exemplaires !== undefined && !inconnu
    ? `${nomNiveau} · ${exemplaires} exemplaire${exemplaires > 1 ? "s" : ""}` : undefined);
  return (
    <div ref={refCarte} onPointerMove={incliner} onPointerLeave={redresser}
      className={`cc-carte-anim relative flex flex-col [container-type:inline-size] ${grand ? "w-64 sm:w-72" : "w-full"} ${inclinable ? "cc-tilt" : ""}`}>
      <div className="relative aspect-[5/7] overflow-hidden rounded-[6%] [&_svg]:block [&_svg]:h-full [&_svg]:w-full"
        style={{ boxShadow: "0 18px 34px rgba(0,0,0,.65)" }}>
        {inconnu ? (
          <>
            <CarteNiveau joueur="À DÉCOUVRIR" club="À découvrir" niveau={1} />
            <span className="absolute inset-0 z-10 flex items-center justify-center font-display text-[22cqw] font-black text-white/35">?</span>
          </>
        ) : (
          <CarteNiveau joueur={nomComplet} club={clubCadre} niveau={niveau}
            numero={numeroMaillot} poste={code} nationalite={nationalite}
            portrait={buste} logo={logo} animee={vivante} carteId={carteId} />
        )}
        {!inconnu && categorie === "star" && (
          <p aria-hidden className="absolute inset-x-[14%] bottom-[16.5%] z-20 truncate text-center font-signature text-[9cqw] leading-none text-[#f6e27a]"
            style={{ textShadow: "0 2px 10px rgba(0,0,0,.95)" }}>{nomComplet}</p>
        )}
      </div>
      {/* Point 5 etiquettes : la pastille niveau/exemplaires vit SOUS la
          carte, jamais dessus ni en chevauchement. */}
      {!inconnu && texteMention && (
        <p className="mx-auto mt-2 max-w-full truncate rounded-full bg-white/10 px-3 py-1 text-center text-[11px] font-bold leading-tight text-[#fadfb5] ring-1 ring-white/15">
          {texteMention}
        </p>
      )}
    </div>
  );
}
