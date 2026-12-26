// Tests refonte « Qui suis-je ? » : pool, indices, points, réponses, tirage.
// Lancer : npx jiti scripts/test-qui-suis-je.mjs
import assert from "node:assert";
import { MODES_QUI_SUIS_JE, POOL_QUI_SUIS_JE, choixReponses, indicesJoueur, pointsPotentiels, reponseCorrecte, tirerManches } from "../src/lib/qui-suis-je.ts";

assert.ok(POOL_QUI_SUIS_JE.length > 150, `pool trop petit: ${POOL_QUI_SUIS_JE.length}`);
assert.ok(POOL_QUI_SUIS_JE.filter(j => !j.star).length > 100, "pas assez de joueurs non-stars");
assert.equal(new Set(POOL_QUI_SUIS_JE.map(j => j.nom.toLowerCase())).size, POOL_QUI_SUIS_JE.length);

// Indices variés à la première personne : types et ouvertures changent d'une
// manche à l'autre, le départ n'est plus systématique, aucun nom révélé tôt.
const rngGraine = graineInitiale => {
  let graine = graineInitiale >>> 0;
  return () => {
    graine = (graine * 1664525 + 1013904223) >>> 0;
    return graine / 4294967296;
  };
};
const premiersTypes = new Map(), typesVus = new Map();
let manchesTestees = 0, ouverturesDepart = 0, textesTresJeune = 0;
for (let i = 0; i < 1200; i++) {
  const j = POOL_QUI_SUIS_JE[i % POOL_QUI_SUIS_JE.length];
  const ind = indicesJoueur(j, rngGraine(12345 + i * 7919));
  manchesTestees++;
  assert.ok(ind.length >= 5 && ind.length <= 7, `${j.nom}: ${ind.length} indices`);
  assert.equal(ind[ind.length - 1].type, "final", `${j.nom}: dernier indice`);
  assert.ok(!ind.slice(0, -1).some(x => x.texte.includes(j.nom)), `${j.nom} révélé trop tôt`);
  assert.ok(new Set(ind.map(x => x.type)).size >= 4, `${j.nom}: types pas assez variés`);
  assert.ok(ind.some(x => ["club", "depart", "parcours", "retour", "longevite"].includes(x.type)), `${j.nom}: aucun indice club`);
  assert.ok(ind.some(x => !["club", "depart", "parcours", "retour", "longevite", "final"].includes(x.type)), `${j.nom}: que des indices club`);
  premiersTypes.set(ind[0].type, (premiersTypes.get(ind[0].type) ?? 0) + 1);
  if (ind[0].type === "depart") ouverturesDepart++;
  for (const x of ind) {
    typesVus.set(x.type, (typesVus.get(x.type) ?? 0) + 1);
    if (x.texte.includes("débuté très jeune")) textesTresJeune++;
    assert.ok(/\b(je|j'|mon|ma|mes|on me|on retient)\b/i.test(x.texte), `pas à la première personne: ${x.texte}`);
  }
}
assert.ok(premiersTypes.size >= 5, `ouvertures trop répétitives: ${[...premiersTypes]}`);
assert.ok(Math.max(...premiersTypes.values()) / manchesTestees < 0.4, `ouverture dominante: ${[...premiersTypes]}`);
assert.ok(ouverturesDepart / manchesTestees < 0.12, `départ trop souvent en premier: ${ouverturesDepart}/${manchesTestees}`);
assert.ok(textesTresJeune / manchesTestees < 0.12, `« débuté très jeune » trop répété: ${textesTresJeune}`);
for (const type of ["club", "nationalite", "poste", "moment", "statistique", "coequipier", "parcours"])
  assert.ok((typesVus.get(type) ?? 0) > 20, `type ${type} trop rare: ${typesVus.get(type) ?? 0}`);

// Exemples lisibles pour le rapport, avec graine fixe.
const exemples = ["Kylian Mbappé", "Mohamed Salah", "Achraf Hakimi"]
  .map(nom => POOL_QUI_SUIS_JE.find(j => j.nom === nom))
  .filter(Boolean)
  .map((j, i) => `${j.nom}: ${indicesJoueur(j, rngGraine(777 + i)).map(x => x.texte).join(" | ")}`);
assert.equal(pointsPotentiels(1, 0), 100);
assert.equal(pointsPotentiels(2, 0), 88);
assert.equal(pointsPotentiels(1, 1), 75);
assert.equal(pointsPotentiels(1, 2), 50);
assert.equal(pointsPotentiels(1, 3), 25);
assert.equal(pointsPotentiels(7, 3), 25); // plancher même avec indices payants
assert.equal(pointsPotentiels(1, 0, "facile"), 60);
assert.equal(pointsPotentiels(1, 1, "facile"), 45);
assert.equal(pointsPotentiels(7, 3, "facile"), 15);
assert.equal(pointsPotentiels(1, 0, "difficile"), 150);
assert.equal(pointsPotentiels(1, 1, "difficile"), 115);
assert.equal(pointsPotentiels(7, 3, "difficile"), 25);
assert.ok(MODES_QUI_SUIS_JE.facile.pointsCommuns < MODES_QUI_SUIS_JE.intermediaire.pointsCommuns);
assert.ok(MODES_QUI_SUIS_JE.difficile.pointsCommuns > MODES_QUI_SUIS_JE.intermediaire.pointsCommuns);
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

for (let i = 0; i < 50; i++) {
  assert.ok(tirerManches(rngGraine(5000 + i), "facile").every(j => j.star), "facile: que des stars");
  assert.ok(tirerManches(rngGraine(6000 + i), "difficile").every(j => !j.star), "difficile: pas de stars");
}
// Ouvertures par mode : directe en facile, indirecte en difficile.
const directs = new Set(["club", "moment", "coequipier", "statistique", "parcours", "longevite", "nationalite"]);
const indirects = new Set(["decennie", "epoque", "nombre-clubs", "changements", "poste"]);
for (let i = 0; i < 300; i++) {
  const facile = tirerManches(rngGraine(7000 + i), "facile")[0];
  assert.ok(directs.has(indicesJoueur(facile, rngGraine(7100 + i), [], "facile")[0].type), "facile: ouverture directe");
  const difficile = tirerManches(rngGraine(8000 + i), "difficile")[0];
  const indDifficile = indicesJoueur(difficile, rngGraine(8100 + i), [], "difficile");
  assert.ok(indirects.has(indDifficile[0].type), `difficile: ouverture indirecte, vu ${indDifficile[0].type}`);
  assert.ok(indirects.has(indDifficile[1].type), `difficile: deuxième indice indirect, vu ${indDifficile[1].type}`);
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
assert.ok(memeFamille / leurres > 0.55, `postes trop éloignés: ${memeFamille}/${leurres}`);
assert.ok(memeNationalite / leurres <= 1 / 3, `nationalités trop éloignées: ${memeNationalite}/${leurres}`);
assert.ok(epoqueProche / leurres > 0.75, `époques trop éloignées: ${epoqueProche}/${leurres}`);
assert.ok(clubCommun / leurres > 0.08, `clubs trop éloignés: ${clubCommun}/${leurres}`);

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

// Anti-ambiguïté, tous modes : jamais 3 leurres de la même nationalité que
// la cible, jamais plus d'un leurre par club de la cible (zéro en facile),
// secteur de poste borné. C'est le cas « Argentine + 3 Argentins » de Matteo.
const canonClub = club => club.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
let simulationsAmbiguite = 0;
for (const mode of ["facile", "intermediaire", "difficile"]) {
  const config = MODES_QUI_SUIS_JE[mode];
  for (let i = 0; i < 600; i++) {
    const cible = tirerManches(rngGraine(20000 + i * 31), mode)[i % 5];
    const choix = choixReponses(cible, rngGraine(30000 + i * 37), [], mode);
    const leurresChoix = choix.filter(n => n !== cible.nom).map(n => parNom.get(n));
    assert.ok(leurresChoix.filter(j => j.nationalite === cible.nationalite).length <= config.maxMemeNationalite,
      `${mode}/${cible.nom}: trop de leurres ${cible.nationalite}`);
    assert.ok(leurresChoix.filter(j => famille(j.poste) === famille(cible.poste)).length <= config.maxMemeFamillePoste,
      `${mode}/${cible.nom}: trop de leurres même secteur`);
    for (const club of new Set(cible.clubs.map(canonClub))) {
      assert.ok(leurresChoix.filter(j => j.clubs.some(c => canonClub(c) === club)).length <= config.maxMemeClubCite,
        `${mode}/${cible.nom}: trop de leurres ayant joué à ${club}`);
    }
    simulationsAmbiguite++;
  }
}

console.log(
  `OK pool=${POOL_QUI_SUIS_JE.length} stars=${POOL_QUI_SUIS_JE.filter(j => j.star).length} ` +
  `leurres poste=${Math.round(memeFamille / leurres * 100)}% nationalité=${Math.round(memeNationalite / leurres * 100)}% ` +
  `époque=${Math.round(epoqueProche / leurres * 100)}% club=${Math.round(clubCommun / leurres * 100)}% positions=${positions.join("/")} ` +
  `ouvertures=${[...premiersTypes.entries()].map(([t, n]) => `${t}:${Math.round(n / manchesTestees * 100)}%`).join(",")} ` +
  `types=${[...typesVus.entries()].map(([t, n]) => `${t}:${n}`).join(",")} ambiguite=${simulationsAmbiguite} simulations OK\n` + exemples.join("\n"),
);
