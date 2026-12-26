"use client";
import { useId } from "react";
import { GABARITS_NIVEAUX } from "./cartes-niveaux-templates";
import { teintePoussiereClub } from "@/lib/config-jeu";
import { codePays } from "@/lib/couleurs-clubs";
import { logoClub } from "@/lib/logos-clubs";
import { photoSiVisible } from "@/lib/licences-photos";

// Composant carte unique 8 niveaux : reçoit joueur, club, niveau
// (1 Bronze … 8 Holographique). SVG en ligne réutilisé tel quel depuis
// les fichiers de Matteo, id uniques par carte, image de fond et police
// partagées. Règle 2026-12-25 : le cadre dépend du niveau, jamais du
// club ; niveaux 1-3 seule la poussière d'étoiles prend la teinte du
// club (filtre teinte), niveaux 4-8 fixes. Drapeau flag-icons slice.
const IDS = ["gold", "paillettes", "navy", "navy2", "deep", "panel", "glow", "sh",
  "fc", "fenetre", "decor", "teinte", "irise", "teinte-holo", "drapeau",
  "joueur", "numero", "poste", "nom", "etoiles", "eclats"];
const echapper = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
export function drapeauUrl(code?: string): string | undefined {
  if (!code) return undefined;
  try {
    const mod = require(`flag-icons/flags/4x3/${code}.svg`);
    return typeof mod === "string" ? mod : mod.default?.src ?? mod.src;
  } catch { return undefined; }
}
/** tableValues du filtre teinte : 5 couleurs → canaux R/G/B de 0 à 1. */
function tableTeinte(couleurs: string[], facteur: number): [string, string, string] {
  const canaux: number[][] = [[], [], []];
  for (const hex of couleurs) {
    const n = parseInt(hex.slice(1), 16);
    [n >> 16, (n >> 8) & 255, n & 255].forEach((v, i) =>
      canaux[i].push(Math.min(1, (v / 255) * facteur)));
  }
  return canaux.map(c => c.map(v => v.toFixed(3)).join(" ")) as [string, string, string];
}
export default function CarteNiveau({ joueur, club, niveau, numero, poste, nationalite,
  portrait, logo, animee = false }: {
  joueur: string; club: string; niveau: number; numero?: number | string;
  poste?: string; nationalite?: string; portrait?: string; logo?: string;
  // Étape 4 animations par niveau : vrai seulement pour la carte ouverte
  // en grand (focus, ouverture une par une) et l'aperçu démo, jamais
  // dans les grilles d'album (fluidité téléphone).
  animee?: boolean;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const niv = Math.max(1, Math.min(8, niveau));
  let svg = GABARITS_NIVEAUX[niv - 1];
  const mots = joueur.trim().split(/\s+/);
  const prenom = mots.length > 1 ? mots[0] : "";
  const nom = (mots.length > 1 ? mots.slice(1).join(" ") : mots[0]).toUpperCase();
  const tailleNom = Math.max(20, Math.min(38, Math.floor(340 / Math.max(6, joueur.length * 0.62))));
  svg = svg
    .replace(/(<text id="numero"[^>]*>)[^<]*(<\/text>)/, `$1${echapper(String(numero ?? ""))}$2`)
    .replace(/(<text id="poste"[^>]*>)[^<]*(<\/text>)/, `$1${echapper(poste ?? "")}$2`)
    .replace(/(<text id="nom"[^>]*font-size=")38(")/, `$1${tailleNom}$2`)
    .replace(/(<text id="nom"[^>]*>)<tspan>[^<]*<\/tspan><tspan>[^<]*<\/tspan>/,
      `$1<tspan>${echapper(prenom ? prenom + " " : "")}</tspan><tspan>${echapper(nom)}</tspan>`);
  // Drapeau nationalité, slice sans déformation dans l'hexagone du gabarit.
  const flag = drapeauUrl(codePays(nationalite) ?? nationalite?.toLowerCase());
  svg = svg.replace(/<image href="__DRAPEAU__"[^>]*\/>/, flag
    ? `<image decoding="async" href="${echapper(flag)}" x="214" y="20" width="72" height="42" preserveAspectRatio="xMidYMid slice"/>`
    : "");
  // Logo du club à la place du repère LOGO (36x36 centré, comme validé).
  const badge = logo ?? logoClub(club, joueur, "joueur");
  svg = svg.replace(
    /<circle cx="462" cy="357"[^>]*\/><text[^>]*>LOGO<\/text>/,
    badge ? `<image decoding="async" href="${echapper(badge)}" x="444" y="339" width="36" height="36" preserveAspectRatio="xMidYMid meet"/>` : "");
  // Photo détourée, aucun filtre de couleur. Buste (souvent carré) placé
  // exactement comme demandé par Matteo (2026-12-25) : x=42 y=192
  // width=416 height=416, ancré en bas au centre. Buste seul : la petite
  // photo d'action devant a été retirée à la demande de Matteo (2026-12-25).
  // Réglage licences : photo masquée si sans licence vérifiée (config).
  const buste = photoSiVisible(portrait);
  // Sans bonne photo (absente, douteuse avérée ou licence non libre) :
  // silhouette honnête aux couleurs du club, jamais un mauvais visage.
  const teintes = teintePoussiereClub(club).teinte;
  const silhouette = club === "À découvrir" ? "" :
    `<g opacity="0.9"><circle cx="250" cy="330" r="72" fill="${teintes[2]}"/>` +
    `<path d="M118 608c8-96 62-148 132-148s124 52 132 148z" fill="${teintes[2]}"/>` +
    `<circle cx="250" cy="330" r="72" fill="none" stroke="${teintes[3]}" stroke-width="3" opacity="0.65"/>` +
    `<path d="M118 608c8-96 62-148 132-148s124 52 132 148" fill="none" stroke="${teintes[3]}" stroke-width="3" opacity="0.65"/></g>`;
  const images = buste
    ? `<image decoding="async" href="${echapper(buste)}" x="42" y="192" width="416" height="416" preserveAspectRatio="xMidYMax meet"/>`
    : silhouette;
  svg = svg.replace(/(<g id="joueur"[^>]*>)<\/g>/, `$1${images}</g>`);
  // Teinte du fond aux couleurs du club (niveaux 1 à 3 seulement).
  // Paris niveaux 1-2 sans rouge : valeurs déjà dans les fichiers, on ne
  // touche pas. Autres clubs : niveau 2-3 = table, niveau 1 = table x 0,75.
  if (niv <= 3 && club !== "Paris Saint-Germain") {
    const [r, g, b] = tableTeinte(teintePoussiereClub(club).teinte, niv === 1 ? 0.75 : 1);
    let i = 0;
    svg = svg.replace(/tableValues="[^"]+"/g, () => `tableValues="${[r, g, b][i++]}"`);
  }
  for (const id of IDS) {
    svg = svg.split(`id="${id}"`).join(`id="${id}-${uid}"`)
      .split(`url(#${id})`).join(`url(#${id}-${uid})`)
      .split(`href="#${id}"`).join(`href="#${id}-${uid}"`);
  }
  // Niveau 7 Diamant animé : les éclats du gabarit scintillent (CSS).
  if (animee && niv === 7) {
    svg = svg.replace(`<g id="eclats-${uid}">`, `<g id="eclats-${uid}" class="cc-eclats-anim">`);
  }
  if (!animee || niv <= 2) {
    // Bronze et Argent : aucune animation (prompt section 8).
    return <div role="img" aria-label={`${joueur}, ${club}, niveau ${niv}`}
      dangerouslySetInnerHTML={{ __html: svg }} />;
  }
  return (
    <div role="img" aria-label={`${joueur}, ${club}, niveau ${niv}`}
      className="cc-anim-carte">
      <div dangerouslySetInnerHTML={{ __html: svg }} />
      {niv === 3 && <span aria-hidden className="cc-anim-voile cc-anim-reflet-or" />}
      {niv === 4 && <>
        <span aria-hidden className="cc-anim-voile cc-anim-halo cc-anim-halo-or" />
        <span aria-hidden className="cc-anim-voile cc-anim-particules-or" />
      </>}
      {niv === 5 && <span aria-hidden className="cc-anim-voile cc-anim-halo cc-anim-halo-emeraude" />}
      {niv === 6 && <span aria-hidden className="cc-anim-voile cc-anim-halo cc-anim-halo-rubis" />}
      {niv === 8 && <span aria-hidden className="cc-anim-voile cc-anim-holo" />}
    </div>
  );
}
