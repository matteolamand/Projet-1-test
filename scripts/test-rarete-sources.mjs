// Tests rareté sourcée (Matteo 2026-12-30) : Ballon d'Or 2026,
// équipe de la semaine L'Équipe J14, planchers sans rétrogradation,
// probabilités inchangées.
// Lancer : npx jiti scripts/test-rarete-sources.mjs
import assert from "node:assert";
import { ALBUMS } from "../src/lib/albums.ts";
import { CATEGORIES_JOUEURS } from "../src/lib/config-jeu.ts";
import { appliquerPlancherBallon, BALLON_DOR_2026, badgesRarete,
  ballonDorJoueur, categoriePlancherBallon, EQUIPE_SEMAINE,
  equipeSemaineJoueur, estRareSemaine,
  titreBallonDor } from "../src/lib/rarete-sources.ts";
import { estRare } from "../src/lib/tirage.ts";

// Probabilités de tirage inchangées.
assert.deepEqual(CATEGORIES_JOUEURS.map(c => [c.id, c.chance]),
  [["icone", 0.01], ["star", 0.06], ["confirme", 0.18], ["effectif", 0.75]]);

// Classement complet : 30 nominés, deux 29es, Kane vainqueur.
assert.equal(BALLON_DOR_2026.length, 30);
assert.equal(BALLON_DOR_2026[0].nom, "Harry Kane");
assert.equal(BALLON_DOR_2026.filter(j => j.rang === 29).length, 2);
assert.ok(!BALLON_DOR_2026.some(j => j.rang === 30));

// Mapping catégories selon le rang.
assert.equal(categoriePlancherBallon(1), "icone");
assert.equal(categoriePlancherBallon(5), "icone");
assert.equal(categoriePlancherBallon(6), "star");
assert.equal(categoriePlancherBallon(10), "star");
assert.equal(categoriePlancherBallon(11), "confirme");
assert.equal(categoriePlancherBallon(29), "confirme");
assert.match(titreBallonDor(1), /Légende Ballon d'Or 2026/);

// Plancher seulement, jamais de rétrogradation.
assert.equal(appliquerPlancherBallon("effectif", "Kane", "Harry Kane"), "icone");
assert.equal(appliquerPlancherBallon("star", "Hakimi", "Achraf Hakimi"), "star");
assert.equal(appliquerPlancherBallon("effectif", "Saliba", "William Saliba"), "confirme");
assert.equal(appliquerPlancherBallon("effectif", "Joueur Inconnu"), "effectif");

// Équipe de la semaine : 11 joueurs, rare animation, badge daté.
assert.equal(EQUIPE_SEMAINE.length, 11);
assert.ok(estRareSemaine("Gouiri", "Amine Gouiri"));
assert.ok(estRare({ categorieTirage: "effectif", joueur: "Gouiri",
  info: { nomComplet: "Amine Gouiri" } }, 1));
assert.ok(!estRare({ categorieTirage: "effectif", joueur: "Joueur Inconnu" }, 1));
assert.ok(badgesRarete("Gouiri", "Amine Gouiri")[0].includes("J14"));

// Application réelle dans les albums à boosters : aucun nominé
// présent sous son plancher, comptes de catégories rapportés.
for (const album of ALBUMS.filter(a => a.boosters)) {
  const comptes = {};
  for (const c of album.cartes) comptes[c.categorieTirage] = (comptes[c.categorieTirage] ?? 0) + 1;
  for (const c of album.cartes) {
    const attendu = appliquerPlancherBallon(c.categorieTirage, c.joueur, c.info?.nomComplet);
    assert.equal(c.categorieTirage, attendu, `${album.id} ${c.joueur}`);
  }
  console.log(album.id, comptes);
}
const ldc = ALBUMS.find(a => a.id === "ligue-des-champions");
const kane = ldc.cartes.find(c => c.info?.nomComplet === "Harry Kane" || c.joueur === "Kane");
assert.equal(kane?.categorieTirage, "icone");
const presents = BALLON_DOR_2026.filter(j => ALBUMS.some(a => a.actif
  && a.cartes.some(c => badgesRarete(c.joueur, c.info?.nomComplet)
    .some(b => b.includes(`Ballon d'Or 2026`) && (c.joueur === j.nom
      || c.info?.nomComplet === j.nom || j.alias.includes(c.joueur))))));
console.log(`nominés Ballon d'Or présents dans les albums actifs : ${presents.length}/30`);
const cartesActives = ALBUMS.filter(a => a.actif)
  .flatMap(a => a.cartes.map(c => ({ ...c, albumActif: a.id })));
console.log("absents Ballon d'Or :", BALLON_DOR_2026
  .filter(j => !cartesActives.some(c =>
    ballonDorJoueur(c.joueur, c.info?.nomComplet)?.nom === j.nom))
  .map(j => `${j.rang}. ${j.nom}`).join(", "));
console.log("équipe semaine présente :", EQUIPE_SEMAINE.map(j =>
  `${j.nom} [${cartesActives.filter(c =>
    equipeSemaineJoueur(c.joueur, c.info?.nomComplet)?.nom === j.nom)
    .map(c => `${c.albumActif}:${c.club}`).join("|") || "absent"}]`).join("; "));
console.log("test-rarete-sources : OK");
