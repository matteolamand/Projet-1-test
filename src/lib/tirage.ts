import type { CarteAlbum } from "./cartes-ldc";
import { BOOSTERS, tirerCategorie } from "./config-jeu";

// Tirage d'un booster (étape 2) : 5 cartes de l'album uniquement, chaque
// carte d'abord classée par catégorie selon les chances de config-jeu.ts
// (Icône 1 %, Star 6 %, Confirmé 18 %, Effectif 75 %), puis joueur tiré
// au hasard dans la catégorie. Repli Effectif si une catégorie est vide.
export function tirerBooster(cartes: CarteAlbum[], rng: () => number = Math.random): CarteAlbum[] {
  const parCategorie = new Map<string, CarteAlbum[]>();
  for (const c of cartes) {
    const cat = c.categorieTirage ?? "effectif";
    parCategorie.set(cat, [...(parCategorie.get(cat) ?? []), c]);
  }
  return Array.from({ length: BOOSTERS.cartesParBooster }, () => {
    const cat = tirerCategorie(rng);
    const pool = parCategorie.get(cat)?.length ? parCategorie.get(cat)! : cartes;
    return pool[Math.floor(rng() * pool.length)];
  });
}
