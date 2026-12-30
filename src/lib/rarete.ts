import { ALBUMS, type Album } from "./albums";
import type { CarteAlbum } from "./cartes-ldc";
import { BOOSTERS, CATEGORIES_JOUEURS } from "./config-jeu";

// Rareté et chances (page /rarete) : calcul exact à partir des mêmes
// sources que le tirage réel (tirage.ts) — CATEGORIES_JOUEURS pour la
// chance de chaque catégorie à chaque carte tirée, et le nombre réel de
// cartes de la catégorie dans l'album (categorieTirage posé par albums.ts).
// Aucun chiffre codé en dur ici : si les chances ou les effectifs changent
// dans config-jeu.ts / albums.ts, cette page suit automatiquement.

export type CategorieRarete = (typeof CATEGORIES_JOUEURS)[number]["id"];

/** Albums à boosters : les seuls dont les cartes se tirent par catégorie. */
export const ALBUMS_RARETE: Album[] = ALBUMS.filter(a => a.boosters && a.actif);

export interface ChanceCarte {
  carte: CarteAlbum;
  categorie: CategorieRarete;
  nomCategorie: string;
  /** Probabilité (0..1) d'obtenir cette carte précise à un tirage. */
  parCarte: number;
  /** Probabilité (0..1) d'en obtenir au moins un exemplaire dans un booster. */
  parBooster: number;
}

export interface SectionRarete {
  categorie: CategorieRarete;
  nom: string;
  /** Chance de la catégorie à chaque carte tirée (0..1), ex. 0,01 pour Icône. */
  chanceCategorie: number;
  /** Nombre de cartes de cette catégorie dans l'album. */
  nombre: number;
  /** Cartes triées par nom (à chance égale dans la catégorie). */
  cartes: ChanceCarte[];
}

export interface RareteAlbum {
  album: Album;
  totalCartes: number;
  cartesParBooster: number;
  /** Sections dans l'ordre de rareté : Icône, Star, Confirmé, Effectif. */
  sections: SectionRarete[];
  /** Toutes les cartes, triées par rareté puis par nom. */
  cartes: ChanceCarte[];
}

/**
 * Probabilité d'au moins un succès en `tirages` tirages indépendants :
 * 1 - (1 - p)^tirages. Approximation à libeller comme telle côté affichage
 * (elle suppose les 5 cartes du booster indépendantes les unes des autres).
 */
export function chanceAuMoinsUne(p: number, tirages: number = BOOSTERS.cartesParBooster): number {
  if (p <= 0) return 0;
  if (p >= 1) return 1;
  return 1 - Math.pow(1 - p, tirages);
}

/**
 * Chances exactes d'un album à boosters : pour chaque carte,
 * par tirage = chance de sa catégorie / nombre de cartes de la catégorie
 * dans l'album (tirage uniforme dans la catégorie, comme tirerBooster).
 * Renvoie null si l'album n'existe pas ou n'a pas de boosters.
 */
export function rareteAlbum(albumId: string): RareteAlbum | null {
  const album = ALBUMS_RARETE.find(a => a.id === albumId);
  if (!album) return null;
  const sections: SectionRarete[] = CATEGORIES_JOUEURS.map(cat => {
    const cartesAlbum = album.cartes
      .filter(c => (c.categorieTirage ?? "effectif") === cat.id)
      .sort((a, b) => a.joueur.localeCompare(b.joueur, "fr"));
    const parCarte = cartesAlbum.length > 0 ? cat.chance / cartesAlbum.length : 0;
    return {
      categorie: cat.id,
      nom: cat.nom,
      chanceCategorie: cat.chance,
      nombre: cartesAlbum.length,
      cartes: cartesAlbum.map(carte => ({
        carte,
        categorie: cat.id,
        nomCategorie: cat.nom,
        parCarte,
        parBooster: chanceAuMoinsUne(parCarte),
      })),
    };
  });
  return {
    album,
    totalCartes: album.cartes.length,
    cartesParBooster: BOOSTERS.cartesParBooster,
    sections,
    cartes: sections.flatMap(s => s.cartes),
  };
}

/**
 * Formate une probabilité (0..1) en pourcentage français, avec assez de
 * décimales pour que les petites chances restent lisibles et distinctes :
 * 0,75 → « 75 % », 0,001 → « 0,100 % », 0,000886 → « 0,0886 % ».
 */
export function formaterPourcent(p: number): string {
  const valeur = p * 100;
  const decimales = valeur >= 10 ? 1 : valeur >= 1 ? 2 : valeur >= 0.1 ? 3 : 4;
  return `${valeur.toLocaleString("fr-FR", {
    minimumFractionDigits: decimales,
    maximumFractionDigits: decimales,
  })} %`;
}

/** Normalise pour la recherche : minuscules, sans accents. */
export function normaliserRecherche(texte: string): string {
  return texte.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}
