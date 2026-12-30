import type { CarteAlbum } from "./cartes-ldc";
import { BOOSTERS, categorieTirageCarte, estCarteRare, tirerCategorie,
  type QuantitePack, type TypePack } from "./config-jeu";
import { estRareSemaine } from "./rarete-sources";

// Tirage des sachets (étape 2, premium Matteo 2026-12-30) : chaque pack
// = 5 cartes, chaque carte d'abord classée par catégorie selon les
// chances de config-jeu.ts (Icône 1 %, Star 6 %, Confirmé 18 %,
// Effectif 75 %), puis tirée au hasard dans la catégorie du pool.
// - Sachet d'album : pool = cartes de cet album uniquement (LDC, Ligue 1,
//   Icônes, Stars signées, Coachs). Album spécial = une seule catégorie
//   (icone/star/confirme), le repli pool entier donne donc toujours une
//   carte de l'album.
// - Pack premium commun : pool = cartes de TOUS les albums actifs,
//   catégories mappées par album d'origine (icones=icone, stars=star,
//   coachs=confirme, LDC/Ligue 1 = leur categorieTirage), mêmes chances.
// Chaque carte du pool est tamponnée de son album d'origine et de sa
// categorieTirage : le résultat d'ouverture les expose tels quels.
export type CarteTirage = CarteAlbum & { album: string; categorieTirage: NonNullable<CarteAlbum["categorieTirage"]> };

export function preparerCartesAlbum(album: string, cartes: CarteAlbum[]): CarteTirage[] {
  return cartes.map(c => ({ ...c, album,
    categorieTirage: categorieTirageCarte(album, c.categorieTirage) as CarteTirage["categorieTirage"] }));
}
export function preparerPoolPremium(
  albums: { id: string; cartes: CarteAlbum[] }[]): CarteTirage[] {
  return albums.flatMap(a => preparerCartesAlbum(a.id, a.cartes));
}

export function tirerCartes(cartes: CarteTirage[], nombre: number,
  rng: () => number = Math.random,
  options: { rareGarantie?: boolean } = {}): CarteTirage[] {
  const parCategorie = new Map<string, CarteTirage[]>();
  for (const c of cartes) {
    const cat = c.categorieTirage ?? "effectif";
    parCategorie.set(cat, [...(parCategorie.get(cat) ?? []), c]);
  }
  const choisies: CarteTirage[] = [];
  const ids = new Set<string>();
  const piocher = (pool: CarteTirage[]) => {
    const libres = pool.filter(c => !ids.has(c.id));
    const restantes = cartes.filter(c => !ids.has(c.id));
    const source = libres.length ? libres : restantes.length ? restantes : pool;
    const carte = source[Math.floor(rng() * source.length)];
    ids.add(carte.id); choisies.push(carte);
  };
  // Garantie transparente : une Star ou mieux (repli Coach rare des
  // albums spéciaux) dans le pack, jamais deux fois la même carte.
  if (options.rareGarantie) {
    const rares = cartes.filter(c => ["icone", "star"].includes(c.categorieTirage)
      || c.album === "coachs");
    if (rares.length) piocher(rares);
  }
  while (choisies.length < nombre) {
    const cat = tirerCategorie(rng);
    const pool = parCategorie.get(cat)?.length ? parCategorie.get(cat)! : cartes;
    piocher(pool);
  }
  return choisies;
}
export const contientRareGarantie = (cartes: CarteTirage[]): boolean =>
  cartes.some(c => ["icone", "star"].includes(c.categorieTirage) || c.album === "coachs");
export function tirerBooster(cartes: CarteAlbum[], rng: () => number = Math.random): CarteAlbum[] {
  // Compatibilité historique : pool déjà classé (categorieTirage posée),
  // album d'origine conservé tel quel sur chaque carte.
  return tirerCartes(cartes as CarteTirage[], BOOSTERS.cartesParBooster, rng);
}
// Ouverture x1/x5/x10 : quantite packs de 5 cartes, dans l'ordre.
export function tirerPacks(cartes: CarteTirage[], quantite: QuantitePack,
  rng: () => number = Math.random,
  garanties: boolean[] = []): CarteTirage[][] {
  return Array.from({ length: quantite }, (_, i) =>
    tirerCartes(cartes, BOOSTERS.cartesParBooster, rng,
      { rareGarantie: !!garanties[i] }));
}
// Animation spéciale seulement si rare (voir estCarteRare, config-jeu),
// ou si le joueur est dans l'équipe de la semaine L'Équipe en cours
// (rarete-sources.ts) : badge temporaire daté, probabilité inchangée.
export const estRare = (carte: { categorieTirage?: string; album?: string;
    joueur?: string; info?: { nomComplet?: string } },
  niveau: number): boolean =>
  estCarteRare(carte.categorieTirage ?? "effectif", niveau, carte.album)
  || (!!carte.joueur && estRareSemaine(carte.joueur, carte.info?.nomComplet));

// --- Idempotence forte des ouvertures (logique pure, testée) ---
// Le client envoie une cleIdempotence par ouverture voulue. Le serveur
// « réclame » la clé (collection ouvertures_packs, _id email:clé) avant
// tout débit/tirage, puis y stocke le résultat complet. Même clé +
// mêmes paramètres = rejeu du même résultat, sans double débit ni
// double tirage. Même clé + autres paramètres = conflit 409. Échec de
// fonds/stock = claim libéré, la clé redevient utilisable.
export interface ParametresOuverture {
  type: TypePack; album: string | null; quantite: QuantitePack; payerCoins: boolean;
}
export function empreinteOuverture(p: ParametresOuverture): string {
  return JSON.stringify({ type: p.type, album: p.album ?? null,
    quantite: p.quantite, payerCoins: !!p.payerCoins });
}
export type DecisionIdempotence = "nouveau" | "rejeu" | "conflit" | "en-cours";
export function decisionIdempotence(
  existant: { empreinte?: unknown; statut?: unknown; [cle: string]: unknown } | null | undefined,
  empreinte: string): DecisionIdempotence {
  if (!existant) return "nouveau";
  if (existant.empreinte !== empreinte) return "conflit";
  return existant.statut === "termine" ? "rejeu" : "en-cours";
}
