// Tests étape 2 : séparation des albums, catégories, tirages, boosters.
// Lancer : npx jiti scripts/test-etape2.mjs
import assert from "node:assert";
import { ALBUMS } from "../src/lib/albums.ts";
import { tirerBooster } from "../src/lib/tirage.ts";
import { jourParis, prochainMinuitParis } from "../src/lib/packs-serveur.ts";

const ldc = ALBUMS.find(a => a.id === "ligue-des-champions");
const l1 = ALBUMS.find(a => a.id === "ligue-1");
assert(ldc?.boosters && l1?.boosters, "albums à boosters");
assert.equal(new Set(l1.cartes.map(c => c.club)).size, 18, "18 clubs Ligue 1");
assert(l1.cartes.every(c => c.album === "ligue-1" && c.id.startsWith("l1-")), "ids Ligue 1 propres");
assert(ldc.cartes.every(c => c.album === "ligue-des-champions"), "ids LDC propres");
assert.equal(new Set([...ldc.cartes, ...l1.cartes].map(c => c.id)).size,
  ldc.cartes.length + l1.cartes.length, "aucun id partagé entre albums");
for (const album of [ldc, l1]) {
  const parCat = {};
  for (const c of album.cartes) parCat[c.categorieTirage] = (parCat[c.categorieTirage] ?? 0) + 1;
  console.log(album.id, album.cartes.length, "cartes", parCat,
    "photos", album.cartes.filter(c => c.photo).length,
    "numéros", album.cartes.filter(c => c.numeroMaillot).length);
  assert(parCat.icone <= 10 && parCat.star <= 40 && parCat.confirme <= 90, "plafonds catégories");
  assert(parCat.icone >= 1 && parCat.star >= 20 && parCat.confirme >= 50, "catégories remplies");
}
// Tirages déterministes : rng forcé dans chaque tranche de catégorie.
const rngSeq = valeurs => { let i = 0; return () => valeurs[i++ % valeurs.length]; };
for (const [album, nom] of [[ldc, "LDC"], [l1, "L1"]]) {
  const icone = tirerBooster(album.cartes, rngSeq([0.001, 0]));
  assert(icone.every(c => c.categorieTirage === "icone" && c.album === album.id), `tirage Icône ${nom}`);
  const star = tirerBooster(album.cartes, rngSeq([0.03, 0.5]));
  assert(star.every(c => c.categorieTirage === "star"), `tirage Star ${nom}`);
  const confirme = tirerBooster(album.cartes, rngSeq([0.15, 0.5]));
  assert(confirme.every(c => c.categorieTirage === "confirme"), `tirage Confirmé ${nom}`);
  const effectif = tirerBooster(album.cartes, rngSeq([0.9, 0.5]));
  assert(effectif.every(c => c.categorieTirage === "effectif"), `tirage Effectif ${nom}`);
  assert.equal(icone.length, 5, "5 cartes par booster");
}
// Distribution statistique grossière sur 20 000 cartes.
let compte = { icone: 0, star: 0, confirme: 0, effectif: 0 };
for (let i = 0; i < 4000; i++) for (const c of tirerBooster(l1.cartes)) compte[c.categorieTirage]++;
console.log("distribution L1 /20000", compte);
assert(compte.icone > 100 && compte.icone < 300, "Icône ~1 %");
assert(compte.star > 900 && compte.star < 1500, "Star ~6 %");
assert(compte.confirme > 3200 && compte.confirme < 4000, "Confirmé ~18 %");
// Journée Paris / minuit.
assert.match(jourParis(new Date("2026-12-25T22:30:00Z")), /^\d{4}-\d{2}-\d{2}$/);
assert.equal(jourParis(new Date("2026-12-25T23:30:00Z")), "2026-12-26");
const minuit = prochainMinuitParis(new Date("2026-12-25T22:30:00Z"));
assert(minuit > new Date("2026-12-25T22:30:00Z") && minuit < new Date("2026-12-26T01:00:00Z"), "minuit Paris");
console.log("Tests étape 2 OK");
