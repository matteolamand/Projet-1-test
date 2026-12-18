import { CARTES_LDC, type CarteAlbum } from "./cartes-ldc";
export interface Album { id: string; nom: string; icone: string; actif: boolean; cartes: CarteAlbum[] }
export const ALBUMS: Album[] = [
  { id: "ligue-des-champions", nom: "Ligue des champions", icone: "🏆", actif: true, cartes: CARTES_LDC },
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
  { id: "heros-legendes", nom: "Héros & Légendes", icone: "⭐", actif: false, cartes: [] },
  { id: "ballon-dor", nom: "Ballon d'Or", icone: "🥇", actif: false, cartes: [] },
];
export const PALIERS = [
  { nom: "Bronze", seuil: 1, couleur: "#cd7f32" },
  { nom: "Argent", seuil: 3, couleur: "#c0c0c0" },
  { nom: "Or", seuil: 6, couleur: "#ffd700" },
  { nom: "Élite", seuil: 10, couleur: "#44eebb" },
  { nom: "Légende", seuil: 20, couleur: "#b388ff" },
];
export function palier(exemplaires: number) {
  let actuel = null as null | typeof PALIERS[number];
  for (const p of PALIERS) if (exemplaires >= p.seuil) actuel = p;
  const suivant = PALIERS.find(p => exemplaires < p.seuil) ?? null;
  return { actuel, suivant };
}
export const PACK_TAILLE = 5;
export const PACKS_PAR_JOUR = 10;
