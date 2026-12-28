// Tests refonte « 4 indices 1 joueur » : niveaux, exactement 4 indices de
// types distincts, leurres stricts anti-ambiguïté, barème, historique.
import assert from "node:assert/strict";
import {
  MODES_QUATRE_INDICES, pointsPotentielsQuatreIndices,
} from "../src/lib/quatre-indices-config.ts";
import {
  manchePourNomQuatreIndices, stockQuatreIndices,
  taillesViviersQuatreIndices, tirerManchesQuatreIndices,
} from "../src/lib/quatre-indices-serveur.ts";
import { PROFILS_MORPION, normaliserNomMorpion } from "../src/lib/morpion-serveur.ts";

const rngGraine = graine => {
  let a = graine >>> 0 || 1;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const tailles = taillesViviersQuatreIndices();
console.log("Viviers :", tailles);
assert.ok(tailles.facile >= 100 && tailles.intermediaire >= 1000
  && tailles.difficile >= 1000, "viviers trop petits");

// Stock précis : sujets des viviers, sujets effectivement jouables et
// combinaisons sujet + 4 faits d'indices compatibles avec les leurres
// stricts (formulations, ordre et leurres non multipliés).
const stock = stockQuatreIndices();
console.log("Stock 4 indices :", stock);
for (const mode of ["facile", "intermediaire", "difficile"]) {
  assert.equal(stock[mode].sujetsVivier, tailles[mode],
    `${mode} : vivier du stock différent`);
  assert.ok(stock[mode].sujetsJouables > 0
    && stock[mode].sujetsJouables <= stock[mode].sujetsPossibles,
  `${mode} : sujets jouables incohérents`);
  assert.ok(stock[mode].combinaisons >= stock[mode].sujetsJouables,
    `${mode} : combinaisons incohérentes`);
}
assert.equal(stock.difficile.sujetsPossibles,
  stock.difficile.sujetsVivier + stock.difficile.starsAjoutees,
  "difficile : star ajoutée non comptée");

const parNom = new Map(PROFILS_MORPION.map(p => [p.nom, p]));
const typesVus = new Set();
let manchesTestees = 0;
for (const mode of ["facile", "intermediaire", "difficile"]) {
  for (let graine = 0; graine < 40; graine++) {
    const manches = tirerManchesQuatreIndices(mode, [], rngGraine(1000 + graine * 97));
    assert.equal(manches.length, 5, `${mode} : 5 manches`);
    assert.equal(new Set(manches.map(m => m.joueur)).size, 5,
      `${mode} : sujets distincts`);
    for (const manche of manches) {
      manchesTestees += 1;
      assert.equal(manche.indices.length, 4, `${manche.joueur} : 4 indices`);
      assert.equal(new Set(manche.indices.map(i => i.type)).size, 4,
        `${manche.joueur} : types distincts ${manche.indices.map(i => i.type)}`);
      manche.indices.forEach(i => typesVus.add(i.type));
      assert.equal(manche.choix.length, 4);
      assert.ok(manche.choix.includes(manche.joueur));
      const cible = parNom.get(manche.joueur);
      const profilsChoix = manche.choix.map(n => parNom.get(n));
      assert.ok(profilsChoix.every(Boolean), "choix présents dans le pool");
      assert.equal(new Set(profilsChoix.map(p => p.nationalite)).size, 4,
        `${manche.joueur} : 4 nationalités distinctes`);
      assert.equal(new Set(profilsChoix.map(p => p.poste)).size, 4,
        `${manche.joueur} : 4 postes distincts`);
      for (const leurre of profilsChoix.filter(p => p.nom !== manche.joueur)) {
        assert.ok(![...leurre.clubs].some(c => cible.clubs.has(c)),
          `${leurre.nom} partage un club avec ${manche.joueur}`);
        for (const indice of manche.indices) {
          if (indice.type === "coupe")
            assert.ok(!leurre.coupes.has(indice.cle.slice(6)),
              `${leurre.nom} satisfait l'indice coupe de ${manche.joueur}`);
          if (indice.type === "coequipier")
            assert.ok(!leurre.coequipiers.has(indice.cle.slice(11)),
              `${leurre.nom} satisfait l'indice coéquipier de ${manche.joueur}`);
          if (indice.type === "nationalite")
            assert.notEqual(leurre.nationalite, cible.nationalite);
          if (indice.type === "poste")
            assert.notEqual(leurre.poste, cible.poste);
        }
      }
      for (const indice of manche.indices)
        assert.ok(!indice.texte.includes(manche.joueur),
          `indice révèle le nom : ${indice.texte}`);
    }
  }
}
console.log(`Manches strictes vérifiées : ${manchesTestees}, types : ${[...typesVus].join(", ")}`);
assert.ok(typesVus.size >= 6, "indices pas assez variés");

// Historique anti-répétition : les sujets exclus ne reviennent pas.
const premiere = tirerManchesQuatreIndices("intermediaire", [], rngGraine(42));
const exclus = premiere.map(m => m.joueur);
const seconde = tirerManchesQuatreIndices("intermediaire", exclus, rngGraine(43));
assert.ok(seconde.every(m => !exclus.includes(m.joueur)),
  "un sujet déjà vu est revenu");

// Exemples Matteo / faits 2026 : Cubarsí champion du monde 2026,
// Zidane LDC + Real Madrid dans le pool élargi.
const cubarsi = manchePourNomQuatreIndices("Pau Cubarsí", "difficile", rngGraine(7));
assert.ok(cubarsi && cubarsi.indices.length === 4, "Cubarsí jouable");
const zidane = manchePourNomQuatreIndices("Zinedine Zidane", "intermediaire", rngGraine(8));
assert.ok(zidane && zidane.indices.length === 4, "Zidane jouable");

// Barème : premier indice gratuit, indices et faux dégressifs, planchers.
assert.equal(pointsPotentielsQuatreIndices(1, 0, "facile"), 60);
assert.equal(pointsPotentielsQuatreIndices(4, 0, "facile"), 36);
assert.equal(pointsPotentielsQuatreIndices(1, 1, "intermediaire"), 75);
assert.equal(pointsPotentielsQuatreIndices(4, 3, "intermediaire"), 25);
assert.equal(pointsPotentielsQuatreIndices(1, 0, "difficile"), 125);
assert.equal(pointsPotentielsQuatreIndices(4, 0, "difficile"), 65);
assert.equal(pointsPotentielsQuatreIndices(4, 3, "difficile"), 25);
for (const config of Object.values(MODES_QUATRE_INDICES)) {
  assert.ok(config.seuilPack1 <= config.pointsManche * 5,
    `${config.id} : seuil pack atteignable`);
  assert.ok(config.pointsCommuns === 0
    || config.seuilPointsCommuns <= config.pointsManche * 5,
    `${config.id} : seuil points communs atteignable`);
}
assert.ok(normaliserNomMorpion("Pau Cubarsí") === "pau cubarsi");
console.log("OK test-quatre-indices");
