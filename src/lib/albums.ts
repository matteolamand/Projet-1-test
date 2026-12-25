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
// Album Stars signées (Matteo 2026-12-24) : le meilleur joueur de chaque
// club LDC, 36 cartes sobres façon référence Baturina (cadre doré épais,
// photo action plein cadre, nom + signature dorée stylisée — pas la vraie
// signature copiée). Dérivées des cartes LDC existantes : mêmes photos et
// infos, identifiant propre « star-… », collection séparée.
const STARS_LDC: [string, string][] = [
  ["Paris Saint-Germain", "ldc-paris-saint-germain-dembele"], // Dembélé, Ballon d'Or
  ["Real Madrid", "ldc-real-madrid-mbappe"],
  ["FC Barcelone", "ldc-fc-barcelone-lamine-yamal"],
  ["Bayern Munich", "ldc-bayern-munich-kane"],
  ["Liverpool", "ldc-liverpool-salah"],
  ["Manchester City", "ldc-manchester-city-haaland"],
  ["Arsenal", "ldc-arsenal-saka"],
  ["Chelsea", "ldc-chelsea-palmer"],
  ["Inter Milan", "ldc-inter-milan-lautaro-martinez"],
  ["Borussia Dortmund", "ldc-borussia-dortmund-guirassy"],
  ["Atlético de Madrid", "ldc-atletico-de-madrid-julian-alvarez"],
  ["Bayer Leverkusen", "ldc-bayer-leverkusen-schick"],
  ["Newcastle", "ldc-newcastle-guimaraes"], // capitaine, Isak parti
  ["Tottenham", "ldc-tottenham-kudus"], // Son parti
  ["Juventus", "ldc-juventus-yldz"], // Kenan Yıldız
  ["Naples", "ldc-naples-de-bruyne"],
  ["Benfica", "ldc-benfica-pavlidis"],
  ["Sporting CP", "ldc-sporting-cp-trincao"], // Gyökeres parti
  ["Marseille", "ldc-marseille-greenwood"],
  ["Monaco", "ldc-monaco-akliouche"],
  ["Atalanta", "ldc-atalanta-lookman"],
  ["Villarreal", "ldc-villarreal-pepe"],
  ["Athletic Bilbao", "ldc-athletic-bilbao-nico-williams"],
  ["Eintracht Francfort", "ldc-eintracht-francfort-uzun"], // Ekitike parti
  ["Club Bruges", "ldc-club-bruges-vanaken"], // capitaine
  ["Galatasaray", "ldc-galatasaray-osimhen"],
  ["Olympiacos", "ldc-olympiacos-el-kaabi"],
  ["Slavia Prague", "ldc-slavia-prague-provod"],
  ["PSV Eindhoven", "ldc-psv-eindhoven-saibari"],
  ["Ajax", "ldc-ajax-gloukh"],
  ["Bodø/Glimt", "ldc-bod-glimt-hauge"],
  ["FC Copenhague", "ldc-fc-copenhague-elyounoussi"],
  ["Pafos FC", "ldc-pafos-fc-david-luiz"],
  ["Qarabağ", "ldc-qarabag-zoubir"],
  ["Kairat Almaty", "ldc-kairat-almaty-satpayev"], // pépite signée par Chelsea
  ["Union Saint-Gilloise", "ldc-union-saint-gilloise-david"], // Promise David
];
export const CARTES_STARS: CarteAlbum[] = STARS_LDC.flatMap(([club, id], i) => {
  const base = CARTES_LDC.find(c => c.id === id && c.club === club);
  return base ? [{ ...base, id: `star-${id.slice(4)}`, album: "stars-signees",
    numero: i + 1, categorie: "star" as const }] : [];
});
export interface Album { id: string; nom: string; icone: string; actif: boolean; cartes: CarteAlbum[] }
export const ALBUMS: Album[] = [
  { id: "ligue-des-champions", nom: "Ligue des champions", icone: "🏆", actif: true, cartes: CARTES_LDC },
  { id: "icones", nom: "Icônes", icone: "★", actif: true, cartes: CARTES_ICONES.map(c => ({ ...c, ...(NUMEROS_MAILLOT[c.id] !== undefined ? { numeroMaillot: NUMEROS_MAILLOT[c.id] } : {}) })) },
  { id: "coachs", nom: "Coachs", icone: "🧠", actif: true, cartes: CARTES_COACHS },
  { id: "stars-signees", nom: "Stars signées", icone: "✍️", actif: true, cartes: CARTES_STARS },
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
// Niveaux affichés par exemplaires (nouveaux designs 8 niveaux, Matteo
// 2026-12-25) : 1 Bronze, 3 Argent, 6 Or, 10 Or noir, 20 Émeraude,
// 35 Rubis. Diamant/Holographique réservés aux améliorations (étapes 2-3).
export const PALIERS = [
  { niveau: 1, nom: "Bronze", seuil: 1, couleur: "#7bc47f", fond: "linear-gradient(150deg, #2d4d31 0%, #1c3520 100%)", texte: "#fadfb5", reflet: false },
  { niveau: 2, nom: "Argent", seuil: 3, couleur: "#6ea8ff", fond: "linear-gradient(150deg, #122e76 0%, #0b1d4d 100%)", texte: "#eaf1ff", reflet: false },
  { niveau: 3, nom: "Or", seuil: 6, couleur: "#d18be0", fond: "linear-gradient(150deg, #4F1C51 0%, #2e0f30 100%)", texte: "#f7e8ff", reflet: true },
  { niveau: 4, nom: "Or noir", seuil: 10, couleur: "#fadfb5", fond: "linear-gradient(150deg, #333333 0%, #000000 100%)", texte: "#fadfb5", reflet: true },
  { niveau: 5, nom: "Émeraude", seuil: 20, couleur: "#ffd700", fond: "linear-gradient(150deg, #8a6414 0%, #d4af37 55%, #f6e27a 100%)", texte: "#2a1f00", reflet: true },
  { niveau: 6, nom: "Rubis", seuil: 35, couleur: "#7fe7ff", fond: "linear-gradient(150deg, #a5c8ff 0%, #e8fbff 45%, #b9f2ff 70%, #d9c8ff 100%)", texte: "#0b2a3a", reflet: true },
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
// 1 pack sur 25, une Star signée dans 1 pack sur 15, un Coach dans
// 1 pack sur 10, position aléatoire parmi les 5, communes à tous les albums.
export const PROBA_ICONE = 1 / 25;
export const PROBA_STAR = 1 / 15;
export const PROBA_COACH = 1 / 10;
