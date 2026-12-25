import { useId, type CSSProperties } from "react";
import { CADRE_CARTE_SVG } from "./cadre-carte-template";
import { DRAPEAUX_ENCADRES } from "@/lib/drapeaux-encadres";

/**
 * Cadre de la carte joueur — ÉTAPE 1 (prompt de Matteo, 2026-12-25).
 * Le SVG final est celui fourni par Matteo (réalisé avec Claude), repris à
 * l'identique : paths, dégradés, drapeau Portugal et police Kanit
 * embarquée inchangés. Seuls les éléments qui varient par joueur/club
 * sont paramétrés : numéro, logo, drapeau (code pays), poste, nom et
 * couleurs du cadre (variables CSS --club-1/2/3 déjà prévues dans le
 * fichier). Sans props, le rendu est celui du fichier d'origine
 * (Nuno Mendes, 25, LB, bleu nuit PSG, placeholder LOGO).
 * Intérieur volontairement vide : images et effets à l'étape 2.
 */
export type CadreCarteJoueurProps = {
  numero?: number | string;
  logoClub?: string;
  /** Code pays ISO2 (pt par défaut, drapeau d'origine du fichier). */
  pays?: string;
  poste?: string;
  prenom?: string;
  nom?: string;
  /** Couleurs du cadre ; sans valeur, les tons d'origine du fichier. */
  couleurCadre?: string;
  couleurCadre2?: string;
  couleurCadre3?: string;
  /** Intérieur transparent : les images du joueur sont rendues dessous. */
  fondTransparent?: boolean;
};

/** SVG officiel de la bibliothèque flag-icons, selon le code pays. */
function sourceDrapeau(pays: string): string | undefined {
  try {
    // Contexte webpack : le code pays reste une variable par joueur.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mod = require(`flag-icons/flags/4x3/${pays}.svg`);
    const img = mod?.default ?? mod;
    return typeof img === "string" ? img : img?.src;
  } catch {
    return undefined;
  }
}

const echapper = (v: string) =>
  v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export default function CadreCarteJoueur({
  numero = 25,
  logoClub,
  pays = "pt",
  poste = "LB",
  prenom = "Nuno",
  nom = "MENDES",
  couleurCadre,
  couleurCadre2,
  couleurCadre3,
  fondTransparent = false,
}: CadreCarteJoueurProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  let svg = CADRE_CARTE_SVG;

  // Identifiants uniques par instance (dégradés, clip, drapeau) :
  // aucun effet visuel, évite les collisions si plusieurs cartes.
  for (const id of ["gold", "navy2", "navy", "deep", "panel", "glow", "sh", "paillettes", "fc",
    "pt-a", "pt-b", "pt-c", "pt-d", "pt-e", "pt-f"]) {
    svg = svg
      .split(`id="${id}"`).join(`id="${id}-${uid}"`)
      .split(`url(#${id})`).join(`url(#${id}-${uid})`)
      .split(`href="#${id}"`).join(`href="#${id}-${uid}"`);
  }

  // Drapeau encadré fourni par Matteo (2026-12-25, document
  // drapeaux-encadres.svg : hexagone doré pailleté, drapeau entier
  // centré) : un fichier public/drapeaux-encadres/<code>.svg par
  // code utilisé, extrait par scripts/extraire-drapeaux-encadres.py
  // et mis en cache par le navigateur. Affiché en 100×64 réels,
  // centré sur le haut du cadre (250,36) — le groupe drapeau du
  // gabarit est réduit par une transformation (échelle ~0,68),
  // d'où les coordonnées locales 147×94 en (176,5,-6). L'ancien
  // contour d'hexagone allongé du gabarit est retiré pour ne pas
  // se superposer. Repli flag-icons pleine largeur 132×48 (v3)
  // si le code n'est pas dans le document.
  const code = pays.toLowerCase();
  {
    const debut = svg.indexOf("%%DRAPEAU_DEBUT%%");
    const fin = svg.indexOf("%%DRAPEAU_FIN%%") + "%%DRAPEAU_FIN%%".length;
    let remplacement = "";
    if (DRAPEAUX_ENCADRES.has(code)) {
      remplacement =
        `<image href="/drapeaux-encadres/${code}.svg" x="176.5" y="-6" width="147" height="94"/>`;
      // Retire les deux paths de l'ancien contour d'hexagone qui
      // suivent immédiatement le marqueur de fin.
      const apres = svg.slice(fin).replace(
        /^(<path d="M190\.2,47\.5[^>]+\/><path d="M190\.2,47\.5[^>]+\/>)/,
        "",
      );
      svg = svg.slice(0, debut) + remplacement + apres;
    } else {
      const drapeau = code ? sourceDrapeau(code) : undefined;
      remplacement = drapeau
        ? `<g clip-path="url(#fc-${uid})"><image href="${echapper(drapeau)}" x="184" y="17" width="132" height="48" preserveAspectRatio="none"/></g>`
        : "";
      svg = svg.slice(0, debut) + remplacement + svg.slice(fin);
    }
  }

  // Logo du club à la place du placeholder LOGO du fichier, centré au
  // milieu du panneau droit (462,357) et réduit à 36×36 à la demande de
  // Matteo (2026-12-25) ; sans logo, placeholder d'origine réduit aussi.
  const logo = logoClub === ""
    ? ""
    : logoClub
    ? `<image href="${echapper(logoClub)}" x="444" y="339" width="36" height="36" preserveAspectRatio="xMidYMid meet"/>`
    : `<circle cx="462" cy="357" r="17" fill="none" stroke="#fff" stroke-opacity=".5" stroke-dasharray="4 4"/><text x="462" y="360" text-anchor="middle" font-family="Kanit,sans-serif" font-size="9" font-weight="700" fill="#fff" filter="url(#sh-${uid})">LOGO</text>`;
  svg = svg.replace("%%LOGO%%", logo);

  svg = svg
    .replace("%%NUMERO%%", echapper(String(numero)))
    .replace("%%POSTE%%", echapper(poste))
    .replace("%%PRENOM%%", echapper(prenom))
    .replace("%%NOM%%", echapper(nom))
    .replace("%%ARIA%%", echapper(`Cadre de carte ${prenom} ${nom}, numéro ${numero}, poste ${poste}`));

  if (fondTransparent) {
    svg = svg
      .replace('<rect width="500" height="700" rx="30" fill="#05060a"/>', "")
      .replace(/<path d="M57\.9,60\.6[^>]*fill="url\(#glow-[^)]+\)"\/>/, "");
  }
  // Nom long : police réduite pour tenir dans le bandeau sans déborder.
  const longueurNom = `${prenom} ${nom}`.trim().length;
  if (longueurNom > 17) {
    svg = svg.replace('font-size="38"', `font-size="${Math.max(22, Math.floor(38 * 17 / longueurNom))}"`);
  }
  const style = {
    ...(couleurCadre ? { "--club-1": couleurCadre } : {}),
    ...(couleurCadre2 ? { "--club-2": couleurCadre2 } : {}),
    ...(couleurCadre3 ? { "--club-3": couleurCadre3 } : {}),
  } as CSSProperties;

  return <div style={style} dangerouslySetInnerHTML={{ __html: svg }} />;
}
