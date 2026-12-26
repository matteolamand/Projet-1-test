// Tests refonte « Qui suis-je ? » : pool, indices, points, réponses, tirage.
// Lancer : npx jiti scripts/test-qui-suis-je.mjs
import assert from "node:assert";
import { POOL_QUI_SUIS_JE, indicesJoueur, pointsPotentiels, reponseCorrecte, tirerManches } from "../src/lib/qui-suis-je.ts";

assert.ok(POOL_QUI_SUIS_JE.length > 150, `pool trop petit: ${POOL_QUI_SUIS_JE.length}`);
assert.ok(POOL_QUI_SUIS_JE.filter(j => !j.star).length > 100, "pas assez de joueurs non-stars");
assert.equal(new Set(POOL_QUI_SUIS_JE.map(j => j.nom.toLowerCase())).size, POOL_QUI_SUIS_JE.length);

for (const j of POOL_QUI_SUIS_JE) {
  const ind = indicesJoueur(j);
  assert.ok(ind.length >= 5 && ind.length <= 7, `${j.nom}: ${ind.length} indices`);
  assert.equal(ind[0].titre, "Club de départ");
  assert.ok(ind[0].texte.includes(j.clubs[0]));
  assert.ok(!ind.slice(0, -1).some(i => i.texte.includes(j.nom)), `${j.nom} révélé trop tôt`);
}
assert.equal(pointsPotentiels(1, 0), 100);
assert.equal(pointsPotentiels(2, 0), 88);
assert.equal(pointsPotentiels(1, 1), 85);
assert.equal(pointsPotentiels(7, 2), 10);
assert.ok(reponseCorrecte("mbappe", "Kylian Mbappé"));
assert.ok(reponseCorrecte("Kylian Mbappe", "Kylian Mbappé"));
assert.ok(!reponseCorrecte("Mbappé", "Kylian Mbappé") === false);
assert.ok(!reponseCorrecte("Haaland", "Kylian Mbappé"));
assert.ok(!reponseCorrecte("", "Kylian Mbappé"));
for (let i = 0; i < 50; i++) {
  const m = tirerManches();
  assert.equal(m.length, 5);
  assert.ok(m.filter(j => j.star).length <= 2);
  assert.equal(new Set(m.map(j => j.nom)).size, 5);
}
console.log(`OK pool=${POOL_QUI_SUIS_JE.length} stars=${POOL_QUI_SUIS_JE.filter(j => j.star).length}`);
