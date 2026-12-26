// Tests refonte « Qui suis-je ? » : pool, indices, points, réponses, tirage.
// Lancer : npx jiti scripts/test-qui-suis-je.mjs
import assert from "node:assert";
import { POOL_QUI_SUIS_JE, choixReponses, indicesJoueur, pointsPotentiels, reponseCorrecte, tirerManches } from "../src/lib/qui-suis-je.ts";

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
assert.equal(pointsPotentiels(1, 1), 75);
assert.equal(pointsPotentiels(1, 2), 50);
assert.equal(pointsPotentiels(1, 3), 25);
assert.equal(pointsPotentiels(7, 3), 25); // plancher même avec indices payants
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

// Quatre choix plausibles pour chaque joueur du pool.
const parNom = new Map(POOL_QUI_SUIS_JE.map(j => [j.nom, j]));
const famille = poste => {
  const p = poste.toLowerCase();
  if (p.includes("gardien")) return "gardien";
  if (p.includes("défenseur")) return "défense";
  if (p.includes("milieu")) return "milieu";
  return "attaque";
};
let leurres = 0, memeFamille = 0, memeNationalite = 0, epoqueProche = 0, clubCommun = 0;
for (const [index, joueur] of POOL_QUI_SUIS_JE.entries()) {
  let graine = index + 1;
  const aleatoire = () => {
    graine = (graine * 1664525 + 1013904223) >>> 0;
    return graine / 4294967296;
  };
  const choix = choixReponses(joueur, aleatoire, ["Joueur exclu du test"]);
  assert.equal(choix.length, 4, `${joueur.nom}: ${choix.length} choix`);
  assert.equal(new Set(choix).size, 4, `${joueur.nom}: choix en double`);
  assert.ok(choix.includes(joueur.nom), `${joueur.nom}: bonne réponse absente`);
  assert.ok(!choix.includes("Joueur exclu du test"));
  for (const nom of choix.filter(n => n !== joueur.nom)) {
    const leurre = parNom.get(nom);
    assert.ok(leurre, `leurre inconnu ${nom}`);
    leurres++;
    if (famille(leurre.poste) === famille(joueur.poste)) memeFamille++;
    if (leurre.nationalite === joueur.nationalite) memeNationalite++;
    if (leurre.dateNaissance && joueur.dateNaissance &&
      Math.abs(Number(leurre.dateNaissance.slice(0, 4)) - Number(joueur.dateNaissance.slice(0, 4))) <= 10) epoqueProche++;
    if (leurre.clubs.some(club => joueur.clubs.includes(club))) clubCommun++;
  }
}
assert.ok(memeFamille / leurres > 0.9, `postes trop éloignés: ${memeFamille}/${leurres}`);
assert.ok(memeNationalite / leurres > 0.25, `nationalités trop éloignées: ${memeNationalite}/${leurres}`);
assert.ok(epoqueProche / leurres > 0.75, `époques trop éloignées: ${epoqueProche}/${leurres}`);
assert.ok(clubCommun / leurres > 0.2, `clubs trop éloignés: ${clubCommun}/${leurres}`);

// La bonne réponse ne doit pas rester à une position prévisible.
const positions = [0, 0, 0, 0];
for (let i = 0; i < 400; i++) {
  let graine = 1000 + i * 7919;
  const aleatoire = () => {
    graine = (graine * 1664525 + 1013904223) >>> 0;
    return graine / 4294967296;
  };
  const joueur = POOL_QUI_SUIS_JE[i % POOL_QUI_SUIS_JE.length];
  positions[choixReponses(joueur, aleatoire).indexOf(joueur.nom)]++;
}
assert.ok(positions.every(n => n > 60), `positions déséquilibrées: ${positions.join("/")}`);

console.log(
  `OK pool=${POOL_QUI_SUIS_JE.length} stars=${POOL_QUI_SUIS_JE.filter(j => j.star).length} ` +
  `leurres poste=${Math.round(memeFamille / leurres * 100)}% nationalité=${Math.round(memeNationalite / leurres * 100)}% ` +
  `époque=${Math.round(epoqueProche / leurres * 100)}% club=${Math.round(clubCommun / leurres * 100)}% positions=${positions.join("/")}`,
);
