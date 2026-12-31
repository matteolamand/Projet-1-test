"use client";
import { useId } from "react";
import { GABARITS_NIVEAUX } from "./cartes-niveaux-templates";
import { teintePoussiereClub } from "@/lib/config-jeu";
import { codePays } from "@/lib/couleurs-clubs";
import { logoClub } from "@/lib/logos-clubs";
import { photoSiVisible } from "@/lib/licences-photos";
import { estPhotoDetouree, placementPhoto } from "@/lib/cadrage-photos";
import { photoSignalee, usePhotosSignalees } from "@/lib/photos-signalees";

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
  portrait, logo, animee = false, carteId }: {
  joueur: string; club: string; niveau: number; numero?: number | string;
  poste?: string; nationalite?: string; portrait?: string; logo?: string;
  carteId?: string;
  // Étape 4 animations par niveau : vrai seulement pour la carte ouverte
  // en grand (focus, ouverture une par une) et l'aperçu démo, jamais
  // dans les grilles d'album (fluidité téléphone).
  animee?: boolean;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const signalees = usePhotosSignalees();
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
  // Section 2 (Matteo) : uniquement une photo détourée transparente
  // (/cutout/, sinon /render/), jamais strThumb/action/décor, aucun
  // filtre de couleur. Cadrage buste uniforme sur les 8 niveaux,
  // mesuré par scripts/mesurer-cadrage-photos.py (cadrage-photos.ts) :
  // bords transparents rognés, tête ≈ 34 % de la carte centrée, crâne
  // à ≈ 18 % de la hauteur, bas derrière le bandeau poste/nom. Sans
  // mesure (nouvelle photo pas encore collectée) : repli sur l'ancien
  // placement 416x416 ancré en bas. Réglage licences inchangé, et
  // photo signalée mauvais maillot (/controle-photos) = silhouette.
  const buste = estPhotoDetouree(portrait) &&
    !photoSignalee(signalees, club, portrait, carteId)
    ? photoSiVisible(portrait) : undefined;
  // Photo absente, non détourée, ancien club signalé ou licence non
  // libre : la silhouette joueur de Matteo, la même pour tous.
  // Silhouette joueur de Matteo (2026-12-31, silhouette-joueur.svg
  // repris tel quel) : même taille et même position que les vraies
  // photos, crâne à 126, bas du buste derrière le bandeau du nom.
  // Remplace partout l'ancien rond doré.
  const silhouette = club === "À découvrir" ? "" :
    `<defs><linearGradient id="sil-c-${uid}" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0" stop-color="#4a3c1c"/><stop offset="1" stop-color="#15110a"/></linearGradient>` +
    `<linearGradient id="sil-l-${uid}" x1="0" y1="0" x2="1" y2="0">` +
    `<stop offset="0" stop-color="#8c6415"/><stop offset=".5" stop-color="#f3d577"/>` +
    `<stop offset="1" stop-color="#8c6415"/></linearGradient></defs>` +
    `<g transform="translate(-20 70) scale(1.08)" fill="url(#sil-c-${uid})" ` +
    `stroke="url(#sil-l-${uid})" stroke-width="3" stroke-linejoin="round">` +
    `<path d="M250 52C203 52 176 85 178 134C178 146 181 157 184 164C175 161 172 172 176 185C179 198 186 206 193 206C199 229 209 246 220 257L218 293C200 306 162 314 125 329C89 344 73 376 64 425L52 500H448L436 425C427 376 411 344 375 329C338 314 300 306 282 293L280 257C291 246 301 229 307 206C314 206 321 198 324 185C328 172 325 161 316 164C319 157 322 146 322 134C324 85 297 52 250 52Z"/>` +
    `<path fill="none" d="M214 297C222 322 236 336 250 340C264 336 278 322 286 297M128 330C143 372 146 430 138 500M372 330C357 372 354 430 362 500"/></g>`;
  const placement = buste ? placementPhoto(buste) : null;
  const images = buste
    ? placement
      ? `<image decoding="async" href="${echapper(buste)}" x="${placement.x.toFixed(1)}" y="${placement.y.toFixed(1)}" width="${placement.width.toFixed(1)}" height="${placement.height.toFixed(1)}" preserveAspectRatio="none"/>`
      : `<image decoding="async" href="${echapper(buste)}" x="42" y="192" width="416" height="416" preserveAspectRatio="xMidYMax meet"/>`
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
