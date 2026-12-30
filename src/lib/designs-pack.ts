// Designs de pack (Matteo, 2026-12-30) — meilleure solution retenue :
// UN seul système de sachet commun, paramétré par album (couleurs,
// motif, emblème, nom, accroche), plutôt qu'un modèle séparé par album.
// Le même design habille le carrousel de l'accueil (SachetPack) et la
// texture du sachet 3D d'ouverture (OuverturePackModele) : ajouter un
// album = ajouter une ligne ici, aucun nouveau modèle à maintenir.
export interface DesignPack {
  albumId: string;
  nom: string;
  accroche: string;
  fond1: string; // haut du sachet
  fond2: string; // bas du sachet
  accent: string; // liserés, motif, badge
  motif: "etoiles" | "rayures" | "laurier" | "signature" | "terrain" | "continents";
  statut: "disponible" | "bientot";
  premium?: boolean; // pack commun toutes cartes : noir/or + arc-en-ciel discret
}

// Prix d'ouverture en Coins (Matteo 2026-12-30), affichés partout à
// l'identique ; le serveur reste seul juge du débit. Sachet d'album :
// uniquement les cartes de cet album. Pack premium commun, plus cher :
// toutes les cartes de tous les albums actifs.
export type QuantitePack = 1 | 5 | 10;
export const QUANTITES_PACK: QuantitePack[] = [1, 5, 10];
export const PRIX_PACK_ALBUM: Record<QuantitePack, number> = { 1: 200, 5: 900, 10: 1700 };
export const PRIX_PACK_PREMIUM: Record<QuantitePack, number> = { 1: 350, 5: 1600, 10: 3000 };
export const prixPack = (premium: boolean, quantite: QuantitePack): number =>
  (premium ? PRIX_PACK_PREMIUM : PRIX_PACK_ALBUM)[quantite];
export const formatCoins = (n: number): string => n.toLocaleString("fr-FR");

export const DESIGNS_PACK: DesignPack[] = [
  { albumId: "premium", nom: "Pack Premium",
    accroche: "Toutes les cartes, tous les albums",
    fond1: "#171208", fond2: "#050403", accent: "#f3d577",
    motif: "etoiles", statut: "disponible", premium: true },
  { albumId: "ligue-des-champions", nom: "Ligue des champions",
    accroche: "36 clubs, les soirées européennes",
    fond1: "#0a1e4a", fond2: "#050914", accent: "#d4af37",
    motif: "etoiles", statut: "disponible" },
  { albumId: "ligue-1", nom: "Ligue 1",
    accroche: "18 clubs, le championnat de France",
    fond1: "#123a24", fond2: "#06130b", accent: "#f6e27a",
    motif: "terrain", statut: "disponible" },
  { albumId: "icones", nom: "Icônes",
    accroche: "Les légendes éternelles",
    fond1: "#1c1708", fond2: "#070605", accent: "#f3d577",
    motif: "laurier", statut: "disponible" },
  { albumId: "stars-signees", nom: "Stars signées",
    accroche: "La star de chaque club, signée or",
    fond1: "#2a1030", fond2: "#0d0512", accent: "#e7c25c",
    motif: "signature", statut: "disponible" },
  { albumId: "coachs", nom: "Coachs",
    accroche: "Les stratèges du banc",
    fond1: "#10262e", fond2: "#050d10", accent: "#d4af37",
    motif: "terrain", statut: "disponible" },
  { albumId: "ligue-europa", nom: "Ligue Europa",
    accroche: "Les jeudis européens arrivent",
    fond1: "#3a1c05", fond2: "#140a02", accent: "#f0a13c",
    motif: "etoiles", statut: "bientot" },
  { albumId: "coupe-du-monde", nom: "Coupe du Monde",
    accroche: "Le rendez-vous planétaire",
    fond1: "#2e2405", fond2: "#100c02", accent: "#f6e27a",
    motif: "continents", statut: "bientot" },
  { albumId: "can", nom: "CAN",
    accroche: "La fête du football africain",
    fond1: "#12300f", fond2: "#060f04", accent: "#e7c25c",
    motif: "continents", statut: "bientot" },
  { albumId: "copa-america", nom: "Copa América",
    accroche: "Le football sud-américain",
    fond1: "#0d2a3a", fond2: "#04101a", accent: "#f3d577",
    motif: "continents", statut: "bientot" },
  { albumId: "coupe-asie", nom: "Coupe d'Asie",
    accroche: "Le continent asiatique en jeu",
    fond1: "#30102a", fond2: "#12040e", accent: "#e7c25c",
    motif: "continents", statut: "bientot" },
  { albumId: "coupe-oceanie", nom: "Coupe d'Océanie",
    accroche: "Les îles du Pacifique",
    fond1: "#07303a", fond2: "#021014", accent: "#f6e27a",
    motif: "continents", statut: "bientot" },
];

export const designPack = (albumId: string): DesignPack =>
  DESIGNS_PACK.find(d => d.albumId === albumId)
  ?? DESIGNS_PACK.find(d => d.albumId === "ligue-des-champions")!;

// Dernières sorties de l'accueil : le pack premium commun en premier
// (visible sans glisser), puis les packs d'album ouverts, puis les
// albums annoncés — ordre éditorial, modifiable ici.
export const SORTIES_ACCUEIL: string[] = [
  "premium", "ligue-des-champions", "ligue-1", "stars-signees", "icones", "coachs",
  "ligue-europa", "coupe-du-monde", "coupe-asie", "coupe-oceanie",
];
