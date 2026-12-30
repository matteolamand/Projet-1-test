import assert from "node:assert/strict";
import { COUTS_AMELIORATION, ECONOMIE, prixPackCoins } from "../src/lib/config-jeu.ts";
import { tirerCartes, contientRareGarantie } from "../src/lib/tirage.ts";

assert.equal(prixPackCoins("album", 1, "ligue-1"), 400);
assert.equal(prixPackCoins("album", 5, "ligue-des-champions"), 1800);
assert.equal(prixPackCoins("album", 10, "coachs"), 5100);
assert.equal(prixPackCoins("album", 1, "stars-signees"), 1200);
assert.equal(prixPackCoins("album", 1, "icones"), 2000);
assert.equal(prixPackCoins("premium", 1), 600);
assert.equal(COUTS_AMELIORATION.slice(1).reduce((a, b) => a + b, 0), 3650);
assert.equal(ECONOMIE.plafondCoinsMiniJeuxJour, 150);
assert.equal(ECONOMIE.garantieRareAuPack, 10);

const pool = [
  ...Array.from({ length: 20 }, (_, i) => ({ id: `e${i}`, album: "ligue-1", club: "Lille", joueur: `E${i}`, numero: i, categorieTirage: "effectif" })),
  { id: "s1", album: "ligue-1", club: "Lille", joueur: "Star", numero: 99, categorieTirage: "star" },
];
for (let i = 0; i < 200; i++) {
  const pack = tirerCartes(pool, 5, Math.random, { rareGarantie: true });
  assert.equal(new Set(pack.map(c => c.id)).size, 5, "jamais deux fois la même carte");
  assert.ok(contientRareGarantie(pack), "rare garantie");
}
console.log("test-economie OK");
