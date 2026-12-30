// Tests sachets album / pack premium commun (Matteo 2026-12-30) :
// prix config x1/x5/x10, tirage album seul vs pool premium tous
// albums, catégories mappées, rare, niveaux fixes, points doublon,
// logique pure d'idempotence. Aucune base, aucun secret.
// Lancer : npx jiti scripts/test-packs-premium.mjs
import assert from "node:assert";
import { PRIX_PACKS_COINS, cataloguePrixPacks, categorieTirageCarte,
  estCarteRare, estQuantitePack, niveauFixeAlbum, prixPackCoins }
  from "../src/lib/config-jeu.ts";
import { decisionIdempotence, empreinteOuverture, estRare,
  preparerCartesAlbum, preparerPoolPremium, tirerBooster, tirerPacks }
  from "../src/lib/tirage.ts";
import { pointsDoublon } from "../src/lib/points-serveur.ts";

// --- Prix config : album 400/1800/3400, premium 600/2700/5100 ---
assert.deepEqual(PRIX_PACKS_COINS, {
  album: { 1: 400, 5: 1800, 10: 3400 },
  premium: { 1: 600, 5: 2700, 10: 5100 },
});
assert.equal(prixPackCoins("album", 5), 1800);
assert.equal(prixPackCoins("premium", 10), 5100);
assert.ok(prixPackCoins("premium", 1) > prixPackCoins("album", 1));
for (const q of [1, 5, 10]) assert.ok(estQuantitePack(q));
for (const q of [0, 2, 3, "5", null, undefined]) assert.ok(!estQuantitePack(q));
const catalogue = cataloguePrixPacks();
assert.deepEqual(catalogue.album.map(l => [l.quantite, l.prixCoins, l.totalCartes]),
  [[1, 400, 5], [5, 1800, 25], [10, 3400, 50]]);
assert.deepEqual(catalogue.premium.map(l => [l.quantite, l.prixCoins, l.totalCartes]),
  [[1, 600, 5], [5, 2700, 25], [10, 5100, 50]]);
assert.equal(catalogue.cartesParPack, 5);

// --- Albums fictifs : catégories, niveaux fixes, points doublon ---
const carte = (id, album, categorieTirage) =>
  ({ id, album, club: "Club", joueur: id, numero: 1, categorieTirage });
const albums = [
  { id: "ligue-des-champions", cartes: [
    carte("ldc-icone", "ligue-des-champions", "icone"),
    carte("ldc-star", "ligue-des-champions", "star"),
    carte("ldc-confirme", "ligue-des-champions", "confirme"),
    carte("ldc-effectif", "ligue-des-champions", "effectif")] },
  { id: "ligue-1", cartes: [carte("l1-effectif", "ligue-1", "effectif")] },
  { id: "icones", cartes: [carte("icone-zidane", "icones")] },
  { id: "stars-signees", cartes: [carte("star-mbappe", "stars-signees", "star")] },
  { id: "coachs", cartes: [carte("coach-psg", "coachs")] },
];
assert.equal(categorieTirageCarte("icones"), "icone");
assert.equal(categorieTirageCarte("stars-signees", "effectif"), "star");
assert.equal(categorieTirageCarte("coachs"), "confirme");
assert.equal(categorieTirageCarte("ligue-1", "star"), "star");
assert.equal(categorieTirageCarte("ligue-1"), "effectif");
assert.equal(niveauFixeAlbum("icones"), 7);
assert.equal(niveauFixeAlbum("stars-signees"), 6);
assert.equal(niveauFixeAlbum("coachs"), 4);
assert.equal(niveauFixeAlbum("ligue-des-champions"), null);
assert.equal(niveauFixeAlbum("ligue-1"), null);
assert.equal(pointsDoublon("icone"), 100);
assert.equal(pointsDoublon("star"), 30);
assert.equal(pointsDoublon(categorieTirageCarte("coachs")), 10); // Coach = 10
assert.equal(pointsDoublon("effectif"), 5);

// --- Rare : Icône/Star/Coach ou niveau >= 4, rien d'autre ---
assert.ok(estCarteRare("icone", 1));
assert.ok(estCarteRare("star", 1));
assert.ok(estCarteRare("coach", 1));
assert.ok(estCarteRare("confirme", 4, "coachs"));
assert.ok(estCarteRare("effectif", 4));
assert.ok(estCarteRare("confirme", 8));
assert.ok(!estCarteRare("confirme", 3));
assert.ok(!estCarteRare("effectif", 1));
assert.ok(estRare({ categorieTirage: "confirme", album: "coachs" }, 4));
assert.ok(!estRare({ categorieTirage: "effectif", album: "ligue-1" }, 3));

// RNG déterministe : suite de valeurs cyclique.
const rngSuite = (valeurs) => { let i = 0; return () => valeurs[i++ % valeurs.length]; };

// --- Sachet album : seulement les cartes de l'album, tamponnées ---
const poolCoachs = preparerCartesAlbum("coachs", albums[4].cartes);
assert.equal(poolCoachs[0].album, "coachs");
assert.equal(poolCoachs[0].categorieTirage, "confirme");
const packsCoachs = tirerPacks(poolCoachs, 5, rngSuite([0.5, 0]));
assert.equal(packsCoachs.length, 5);
assert.ok(packsCoachs.flat().every(c => c.album === "coachs"
  && c.categorieTirage === "confirme"));
const poolIcones = preparerCartesAlbum("icones", albums[2].cartes);
assert.ok(tirerPacks(poolIcones, 1, rngSuite([0.99, 0])).flat()
  .every(c => c.categorieTirage === "icone")); // repli pool entier

// --- Premium : pool tous albums actifs, catégories mappées ---
const poolPremium = preparerPoolPremium(albums);
assert.deepEqual([...new Set(poolPremium.map(c => c.album))].sort(),
  ["coachs", "icones", "ligue-1", "ligue-des-champions", "stars-signees"]);
assert.equal(poolPremium.find(c => c.id === "coach-psg").categorieTirage, "confirme");
assert.equal(poolPremium.find(c => c.id === "icone-zidane").categorieTirage, "icone");
// Chances existantes : r < 0,01 = Icône, tirée dans le pool Icône commun
// (LDC + album Icônes) ; 0,01..0,07 Star ; 0,07..0,25 Confirmé (coachs
// inclus) ; sinon Effectif.
const parCategorie = (r) => tirerPacks(poolPremium, 1, rngSuite([r, 0]))[0][0];
assert.equal(parCategorie(0.001).categorieTirage, "icone");
assert.equal(parCategorie(0.03).categorieTirage, "star");
assert.equal(parCategorie(0.10).categorieTirage, "confirme");
assert.equal(parCategorie(0.50).categorieTirage, "effectif");
// x10 = 10 packs de 5, toutes cartes du pool premium.
const packs10 = tirerPacks(poolPremium, 10, rngSuite([0.001, 0.9, 0.03, 0.2, 0.1, 0.5]));
assert.equal(packs10.length, 10);
assert.ok(packs10.every(p => p.length === 5));
assert.ok(packs10.flat().every(c => poolPremium.some(p => p.id === c.id && p.album === c.album)));
// Compatibilité historique tirerBooster : 5 cartes.
assert.equal(tirerBooster(albums[0].cartes, rngSuite([0.5, 0])).length, 5);

// --- Idempotence pure : empreinte et décision ---
const params = { type: "premium", album: null, quantite: 5, payerCoins: true };
const empreinte = empreinteOuverture(params);
assert.equal(empreinte, empreinteOuverture({ ...params }));
assert.notEqual(empreinte, empreinteOuverture({ ...params, quantite: 10 }));
assert.notEqual(empreinte, empreinteOuverture({ ...params, type: "album", album: "ligue-1" }));
assert.notEqual(empreinte, empreinteOuverture({ ...params, payerCoins: false }));
assert.equal(decisionIdempotence(null, empreinte), "nouveau");
assert.equal(decisionIdempotence(undefined, empreinte), "nouveau");
assert.equal(decisionIdempotence({ empreinte, statut: "termine" }, empreinte), "rejeu");
assert.equal(decisionIdempotence({ empreinte, statut: "en-cours" }, empreinte), "en-cours");
assert.equal(decisionIdempotence({ empreinte, statut: "erreur" }, empreinte), "en-cours");
assert.equal(decisionIdempotence({ empreinte: "autre", statut: "termine" }, empreinte), "conflit");
assert.equal(decisionIdempotence({ empreinte: "autre", statut: "en-cours" }, empreinte), "conflit");

console.log("OK test-packs-premium : prix, tirage album/premium, rare, idempotence");
