import { CARTES_LDC as CARTES_LDC_BRUTES, type CarteAlbum } from "./cartes-ldc";
import { PHOTOS_LDC } from "./photos-ldc";
import { INFOS_JOUEURS } from "./infos-joueurs";
import { PHOTOS_CELEBRATION_LDC } from "./photos-celebration-ldc";
import { PHOTOS_ACTION_LDC } from "./photos-action-ldc";
import { PHOTOS_COMPLEMENT_LDC } from "./photos-complement-ldc";
import { CARTES_COACHS, CARTES_EFFECTIFS, CARTES_ICONES } from "./cartes-speciales";
import { NUMEROS_MAILLOT } from "./numeros-maillot";

// Album enrichi des photos TheSportsDB mises en cache (silhouette si absente).
const CARTES_LDC: CarteAlbum[] = [...CARTES_LDC_BRUTES, ...CARTES_EFFECTIFS].map(c => {
  const p = PHOTOS_LDC[c.id];
  const info = INFOS_JOUEURS[c.id];
  const celebration = PHOTOS_CELEBRATION_LDC[c.id];
  const complement = PHOTOS_COMPLEMENT_LDC[c.id];
  const action = PHOTOS_ACTION_LDC[c.id] ?? celebration?.photo ?? complement;
  return {
    ...c,
    ...(NUMEROS_MAILLOT[c.id] !== undefined ? { numeroMaillot: NUMEROS_MAILLOT[c.id] } : {}),
    // Design de base (retour demandé par Matteo 2026-12-22) : joueur
    // détouré au premier plan, photo d'action en fond. Sans détouré, la
    // meilleure photo disponible devient la photo principale plein cadre.
    ...(p ? { photo: p.photo, photoContain: p.cutout, poste: c.poste ?? p.poste }
      : complement ? { photo: complement, photoContain: false }
      : celebration ? { photo: celebration.photo, photoContain: false } : {}),
    ...(action ? { photoAction: action, photoType: celebration?.type } : {}),
    ...(info ? { info, poste: c.poste ?? p?.poste ?? info.poste } : {}),
  };
});
export interface Album { id: string; nom: string; icone: string; actif: boolean; cartes: CarteAlbum[] }
export const ALBUMS: Album[] = [
  { id: "ligue-des-champions", nom: "Ligue des champions", icone: "🏆", actif: true, cartes: CARTES_LDC },
  { id: "icones", nom: "Icônes", icone: "★", actif: true, cartes: CARTES_ICONES.map(c => ({ ...c, ...(NUMEROS_MAILLOT[c.id] !== undefined ? { numeroMaillot: NUMEROS_MAILLOT[c.id] } : {}) })) },
  { id: "coachs", nom: "Coachs", icone: "🧠", actif: true, cartes: CARTES_COACHS },
  { id: "ligue-europa", nom: "Ligue Europa", icone: "🟠", actif: false, cartes: [] },
  { id: "ligue-conference", nom: "Ligue Conférence", icone: "🟢", actif: false, cartes: [] },
  { id: "ligue-1", nom: "Ligue 1", icone: "🇫🇷", actif: false, cartes: [] },
  { id: "premier-league", nom: "Premier League", icone: "🏴󠁧󠁢󠁥󠁮󠁧󠁿", actif: false, cartes: [] },
  { id: "liga", nom: "Liga", icone: "🇪🇸", actif: false, cartes: [] },
  { id: "serie-a", nom: "Serie A", icone: "🇮🇹", actif: false, cartes: [] },
  { id: "bundesliga", nom: "Bundesliga", icone: "🇩🇪", actif: false, cartes: [] },
  { id: "euro", nom: "Euro à venir", icone: "🇪🇺", actif: false, cartes: [] },
  { id: "coupe-du-monde", nom: "Coupe du Monde à venir", icone: "🌍", actif: false, cartes: [] },
  { id: "can", nom: "CAN", icone: "🌍", actif: false, cartes: [] },
  { id: "copa-america", nom: "Copa América", icone: "🌎", actif: false, cartes: [] },
  { id: "stades", nom: "Stades", icone: "🏟️", actif: false, cartes: [] },
  { id: "ballon-dor", nom: "Ballon d'Or", icone: "🥇", actif: false, cartes: [] },
];
// Niveaux de rareté par doublons (noms validés par Matteo) : même design de
// base, le joueur devient plus vivant et la couleur évolue avec les exemplaires.
export const PALIERS = [
  { niveau: 1, nom: "Recrue", seuil: 1, couleur: "#7bc47f", fond: "linear-gradient(150deg, #2d4d31 0%, #1c3520 100%)", texte: "#fadfb5", reflet: false },
  { niveau: 2, nom: "Titulaire", seuil: 3, couleur: "#6ea8ff", fond: "linear-gradient(150deg, #122e76 0%, #0b1d4d 100%)", texte: "#eaf1ff", reflet: false },
  { niveau: 3, nom: "Star", seuil: 6, couleur: "#d18be0", fond: "linear-gradient(150deg, #4F1C51 0%, #2e0f30 100%)", texte: "#f7e8ff", reflet: true },
  { niveau: 4, nom: "Élite", seuil: 10, couleur: "#fadfb5", fond: "linear-gradient(150deg, #333333 0%, #000000 100%)", texte: "#fadfb5", reflet: true },
  { niveau: 5, nom: "Légende", seuil: 20, couleur: "#ffd700", fond: "linear-gradient(150deg, #8a6414 0%, #d4af37 55%, #f6e27a 100%)", texte: "#2a1f00", reflet: true },
  { niveau: 6, nom: "GOAT", seuil: 35, couleur: "#7fe7ff", fond: "linear-gradient(150deg, #a5c8ff 0%, #e8fbff 45%, #b9f2ff 70%, #d9c8ff 100%)", texte: "#0b2a3a", reflet: true },
];
export function palier(exemplaires: number) {
  let actuel = null as null | typeof PALIERS[number];
  for (const p of PALIERS) if (exemplaires >= p.seuil) actuel = p;
  const suivant = PALIERS.find(p => exemplaires < p.seuil) ?? null;
  return { actuel, suivant };
}
export const PACK_TAILLE = 5;
export const PACK_OFFERT_HEURES = 12;
export const PACKS_OFFERTS_MAX = 2;
// Cartes spéciales dans les packs (serveur fait foi) : une Icône dans
// 1 pack sur 25, un Coach dans 1 pack sur 10, position aléatoire parmi les 5.
export const PROBA_ICONE = 1 / 25;
export const PROBA_COACH = 1 / 10;
