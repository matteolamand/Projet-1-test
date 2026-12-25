import { useId, type CSSProperties } from "react";
import { CADRE_CARTE_SVG } from "./cadre-carte-template";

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

  // Drapeau : pt = celui du fichier, à l'identique. Autre pays =
  // flag-icons officiel recadré dans le même hexagone clippé.
  const code = pays.toLowerCase();
  if (code !== "pt") {
    const drapeau = sourceDrapeau(code);
    const debut = svg.indexOf("%%DRAPEAU_DEBUT%%");
    const fin = svg.indexOf("%%DRAPEAU_FIN%%");
    const remplacement = drapeau
      ? `<g clip-path="url(#fc-${uid})"><image href="${echapper(drapeau)}" x="184" y="8" width="132" height="99" preserveAspectRatio="xMidYMid slice"/></g>`
      : "";
    svg = svg.slice(0, debut) + remplacement + svg.slice(fin);
  }
  svg = svg.replace("%%DRAPEAU_DEBUT%%", "").replace("%%DRAPEAU_FIN%%", "");

  // Logo du club à la place du placeholder LOGO du fichier, centré au
  // milieu du panneau droit (462,357) et réduit à 36×36 à la demande de
  // Matteo (2026-12-25) ; sans logo, placeholder d'origine réduit aussi.
  const logo = logoClub
    ? `<image href="${echapper(logoClub)}" x="444" y="339" width="36" height="36" preserveAspectRatio="xMidYMid meet"/>`
    : `<circle cx="462" cy="357" r="17" fill="none" stroke="#fff" stroke-opacity=".5" stroke-dasharray="4 4"/><text x="462" y="360" text-anchor="middle" font-family="Kanit,sans-serif" font-size="9" font-weight="700" fill="#fff" filter="url(#sh-${uid})">LOGO</text>`;
  svg = svg.replace("%%LOGO%%", logo);

  svg = svg
    .replace("%%NUMERO%%", echapper(String(numero)))
    .replace("%%POSTE%%", echapper(poste))
    .replace("%%PRENOM%%", echapper(prenom))
    .replace("%%NOM%%", echapper(nom))
    .replace("%%ARIA%%", echapper(`Cadre de carte ${prenom} ${nom}, numéro ${numero}, poste ${poste}`));

  const style = {
    ...(couleurCadre ? { "--club-1": couleurCadre } : {}),
    ...(couleurCadre2 ? { "--club-2": couleurCadre2 } : {}),
    ...(couleurCadre3 ? { "--club-3": couleurCadre3 } : {}),
  } as CSSProperties;

  return <div style={style} dangerouslySetInnerHTML={{ __html: svg }} />;
}
