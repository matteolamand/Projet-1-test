// Tests ergonomie côté serveur (2026-12-29) : bonus de classement
// 8 niveaux sans perte, comptes de test exclus, état packs cohérent
// (détail = total), score duels normalisé /100. Fausse base en
// mémoire, aucun secret, aucune production touchée.
// Lancer : npx jiti scripts/test-ergonomie-serveur.mjs
import assert from "node:assert";
import { BONUS_CLASSEMENT_NIVEAU, NIVEAUX_CARTES, SAISON_ACTUELLE }
  from "../src/lib/config-jeu.ts";
import { calculerClassement, estCompteTest, niveauCarteClassement,
  pointsCarteClassement } from "../src/lib/classement-serveur.ts";
import { consommerPack, etatPacks, jourParis }
  from "../src/lib/packs-serveur.ts";
import { scoreDuelSur100 } from "../src/lib/duels-serveur.ts";

// --- Fausse base Mongo minimale (opérateurs utilisés ici) ---
const egal = (a, b) => String(a) === String(b);
function correspond(doc, filtre) {
  return Object.entries(filtre).every(([cle, condition]) => {
    const valeur = doc[cle];
    if (condition && typeof condition === "object"
        && !(condition instanceof Date) && !Array.isArray(condition)) {
      return Object.entries(condition).every(([op, attendu]) => {
        if (op === "$ne") return !egal(valeur, attendu);
        if (op === "$lt") return valeur < attendu;
        if (op === "$exists") return (valeur !== undefined) === attendu;
        throw new Error(`opérateur non géré ${op}`);
      });
    }
    return egal(valeur, condition);
  });
}
class Collection {
  constructor(docs) { this.docs = docs; }
  find(filtre = {}) {
    let resultat = this.docs.filter(d => correspond(d, filtre));
    const curseur = {
      sort: (tri) => {
        const [cle, sens] = Object.entries(tri)[0];
        resultat = [...resultat].sort((a, b) =>
          (new Date(a[cle]) - new Date(b[cle])) * sens);
        return curseur;
      },
      toArray: async () => resultat,
    };
    return curseur;
  }
  async findOne(filtre) { return this.docs.find(d => correspond(d, filtre)) ?? null; }
  async insertOne(doc) { this.docs.push(doc); return { insertedId: doc._id }; }
  async updateOne(filtre, maj) {
    const doc = this.docs.find(d => correspond(d, filtre));
    if (!doc) return { matchedCount: 0, modifiedCount: 0 };
    for (const [op, champs] of Object.entries(maj))
      for (const [cle, valeur] of Object.entries(champs)) {
        if (op === "$set") doc[cle] = valeur;
        else if (op === "$inc") doc[cle] = (doc[cle] ?? 0) + valeur;
        else throw new Error(`opérateur non géré ${op}`);
      }
    return { matchedCount: 1, modifiedCount: 1 };
  }
  async updateMany(filtre, pipeline) {
    let n = 0;
    for (const doc of this.docs.filter(d => correspond(d, filtre))) {
      for (const etape of pipeline)
        for (const [cle, valeur] of Object.entries(etape.$set ?? {}))
          doc[cle] = typeof valeur === "string" && valeur.startsWith("$")
            ? doc[valeur.slice(1)] : valeur;
      n += 1;
    }
    return { matchedCount: n, modifiedCount: n };
  }
}
const fausseDb = (donnees) => {
  const collections = new Map(Object.entries(donnees)
    .map(([nom, docs]) => [nom, new Collection(docs)]));
  return { collection: (nom) => {
    if (!collections.has(nom)) collections.set(nom, new Collection([]));
    return collections.get(nom);
  } };
};

// --- 1. Bonus classement : 8 niveaux, aucun point perdu ---
assert.deepEqual([...BONUS_CLASSEMENT_NIVEAU],
  [0, 20, 50, 100, 250, 500, 750, 1000]);
assert.deepEqual(NIVEAUX_CARTES.map(n => n.nom),
  ["Bronze", "Argent", "Or", "Or noir", "Émeraude", "Rubis",
   "Diamant", "Holographique"]);

// Niveau retenu = max(seuil exemplaires, niveau stocké, fixe spécial).
assert.equal(niveauCarteClassement({ carteId: "ldc-x", nombre: 1 }), 1);
assert.equal(niveauCarteClassement({ carteId: "ldc-x", nombre: 3 }), 2);
assert.equal(niveauCarteClassement({ carteId: "ldc-x", nombre: 35 }), 6);
assert.equal(niveauCarteClassement(
  { carteId: "ldc-x", nombre: 1, niveau: 8 }), 8, "amélioration stockée");
assert.equal(niveauCarteClassement(
  { carteId: "ldc-x", nombre: 20, niveau: 2 }), 5,
  "seuil conservé si le niveau stocké est plus bas");
assert.equal(niveauCarteClassement({ carteId: "icone-zidane", nombre: 1 }), 7);
assert.equal(niveauCarteClassement({ carteId: "star-x", nombre: 1 }), 6);
assert.equal(niveauCarteClassement({ carteId: "coach-x", nombre: 1 }), 4);
assert.equal(niveauCarteClassement(
  { carteId: "ldc-x", nombre: 1, niveau: 99 }), 8, "niveau borné");
assert.equal(niveauCarteClassement({ carteId: "ldc-x" }), 1, "doc ancien");

// categorieTirage icone/star d'un album à boosters n'est pas un niveau
// fixe : seule la catégorie spéciale (préfixe/album) l'est.
assert.equal(pointsCarteClassement(
  { carteId: "ldc-paris-dembele", album: "ligue-des-champions",
    nombre: 1, niveau: 1, categorieTirage: "icone" }), 10);
assert.equal(pointsCarteClassement({ carteId: "icone-zidane", nombre: 1 }),
  10 + 750 + 250);
assert.equal(pointsCarteClassement({ carteId: "star-x", nombre: 40 }),
  10 + 500 + 150);
assert.equal(pointsCarteClassement({ carteId: "coach-x", nombre: 1 }),
  10 + 100 + 100);
assert.equal(pointsCarteClassement(
  { carteId: "ldc-x", nombre: 1, niveau: 7 }), 10 + 750);
assert.equal(pointsCarteClassement(
  { carteId: "ldc-x", nombre: 1, niveau: 8 }), 10 + 1000);

// Sans perte : nouveau >= ancien barème (10 + bonus palier 1..6 +
// prime spéciale) pour tout nombre / niveau stocké / catégorie.
const ancienBonus = [0, 20, 50, 100, 250, 500];
const seuils = [1, 3, 6, 10, 20, 35];
const ancien = (e) => {
  let palier = 0;
  seuils.forEach((s, i) => { if ((e.nombre ?? 0) >= s) palier = i + 1; });
  return 10 + (palier ? ancienBonus[palier - 1] : 0)
    + (e.carteId.startsWith("icone-") ? 250
      : e.carteId.startsWith("star-") ? 150
      : e.carteId.startsWith("coach-") ? 100 : 0);
};
for (const carteId of ["ldc-x", "l1-x", "icone-x", "star-x", "coach-x"])
  for (let nombre = 0; nombre <= 60; nombre++)
    for (const niveau of [undefined, 1, 2, 4, 6, 7, 8]) {
      const e = { carteId, nombre, niveau };
      assert.ok(pointsCarteClassement(e) >= ancien(e),
        `perte pour ${JSON.stringify(e)}`);
    }

// --- 2. Comptes de test : motifs précis, vrais joueurs épargnés ---
for (const [email, nom] of [
  ["test-athena@exemple.fr", "Athéna"],
  ["test-rival-2@exemple.fr", "Rival"],
  ["quelquun@cardcollector.local", "Quelqu'un"],
  ["x@dev.cardcollector.local", "X"],
  ["vrai@exemple.fr", "Test Rival"],
  ["vrai@exemple.fr", "test-athéna"],
]) assert.ok(estCompteTest(email, nom), `${email} / ${nom} = test`);
for (const [email, nom] of [
  ["testeur@exemple.fr", "Testeur"],
  ["prenom.test@exemple.fr", "Prénom"],
  ["athena@exemple.fr", "Athéna"],
  ["rival@exemple.fr", "Rival"],
  ["matteo@exemple.fr", "Lamand"],
  ["test@exemple.fr", "Test"],
]) assert.ok(!estCompteTest(email, nom), `${email} / ${nom} = vrai joueur`);

const dbClassement = fausseDb({
  utilisateurs: [
    { email: "matteo@exemple.fr", nom: "Lamand" },
    { email: "test-athena@exemple.fr", nom: "Athéna test" },
    { email: "rival@cardcollector.local", nom: "Rival" },
    { email: "autre@exemple.fr", nom: "Test Rival" },
    { email: "testeur@exemple.fr", nom: "Testeur" },
  ],
  exemplaires: [
    { email: "matteo@exemple.fr", carteId: "ldc-x", album: "ligue-des-champions", nombre: 1, niveau: 8 },
    { email: "matteo@exemple.fr", carteId: "icone-zidane", album: "icones", nombre: 1 },
    { email: "test-athena@exemple.fr", carteId: "icone-pele", album: "icones", nombre: 99, niveau: 8 },
    { email: "rival@cardcollector.local", carteId: "icone-pele", album: "icones", nombre: 99, niveau: 8 },
    { email: "autre@exemple.fr", carteId: "icone-pele", album: "icones", nombre: 99, niveau: 8 },
    { email: "testeur@exemple.fr", carteId: "ldc-y", album: "ligue-des-champions", nombre: 3 },
  ],
  parties: [
    { email: "matteo@exemple.fr", jeu: "duel", score: 87, terminee: true },
    { email: "test-athena@exemple.fr", jeu: "duel", score: 100, terminee: true },
  ],
});
const classement = await calculerClassement(dbClassement);
assert.deepEqual(classement.map(l => l.nom), ["Lamand", "Testeur"],
  "comptes de test absents, vrai « testeur » présent");
assert.equal(classement[0].rang, 1);
assert.equal(classement[0].pointsCartes, 1010 + 1010);
assert.equal(classement[0].points,
  classement[0].pointsCartes + classement[0].pointsAlbumsCompletes
  + classement[0].meilleurScore);
assert.equal(classement[0].meilleurScore, 87, "duel déjà sur /100");

// --- 3. Packs : détail cohérent, total global = somme du détail ---
// Cas du prompt : accueil 10, album 8, boutique « 10 (2 offerts,
// 4 achetés) » — il manquait les 4 quotidiens dans le détail boutique.
const hier = new Date(Date.now() - 24 * 3600 * 1000);
const dbPacks = fausseDb({
  boosters_quotidiens: [],
  packs_offerts: [{ email: "a@exemple.fr", stock: 2 }],
  bonus_packs: [
    { email: "a@exemple.fr", nombre: 5, consommes: 1, permanent: true,
      source: "boutique-coins", date: hier },
    // Bonus d'hier jamais consommé : expiré par etatPacks (existant).
    { email: "a@exemple.fr", nombre: 3, source: "duel", date: hier },
  ],
});
const sommeDetail = (d) => Object.values(d.quotidiensParAlbum)
  .reduce((s, v) => s + v, 0) + d.offertsAnciens + d.bonus + d.achetes;

let etat = await etatPacks(dbPacks, "a@exemple.fr");
assert.deepEqual(etat.detail.quotidiensParAlbum,
  { "ligue-des-champions": 2, "ligue-1": 2 });
assert.equal(etat.detail.offertsAnciens, 2);
assert.equal(etat.detail.bonus, 0, "bonus d'hier expiré");
assert.equal(etat.detail.achetes, 4);
assert.equal(etat.totalGlobal, 10);
assert.equal(etat.total, 10, "sans album : total = global");
assert.equal(etat.totalTousAlbums, 10);
assert.equal(sommeDetail(etat.detail), etat.detail.total);

etat = await etatPacks(dbPacks, "a@exemple.fr", "ligue-des-champions");
assert.equal(etat.total, 8, "pour un album : 2 quotidiens + stock commun");
assert.equal(etat.disponiblesPourAlbum, 8);
assert.equal(etat.detail.total, 10, "le détail reste le total global");
assert.equal(etat.detail.disponiblesPourAlbum, 8);
assert.equal(sommeDetail(etat.detail), etat.totalGlobal);

// Consommation inchangée : quotidien album, puis ancien offert,
// puis bonus, puis achetés — et l'état reste cohérent à chaque pas.
assert.equal(await consommerPack(dbPacks, "a@exemple.fr",
  "ligue-des-champions"), "booster-quotidien");
etat = await etatPacks(dbPacks, "a@exemple.fr", "ligue-des-champions");
assert.equal(etat.totalGlobal, 9);
assert.equal(etat.total, 7);
assert.equal(etat.detail.quotidiensParAlbum["ligue-1"], 2,
  "quotidien de l'autre album intact");
assert.equal(sommeDetail(etat.detail), etat.totalGlobal);
assert.equal(await consommerPack(dbPacks, "a@exemple.fr",
  "ligue-des-champions"), "booster-quotidien");
assert.equal(await consommerPack(dbPacks, "a@exemple.fr",
  "ligue-des-champions"), "offert", "ancien stock après les quotidiens");
assert.equal(await consommerPack(dbPacks, "a@exemple.fr",
  "ligue-des-champions"), "offert");
assert.equal(await consommerPack(dbPacks, "a@exemple.fr",
  "ligue-des-champions"), "coins", "achetés en dernier (bonus = 0)");
etat = await etatPacks(dbPacks, "a@exemple.fr");
assert.equal(etat.totalGlobal, 5); // 2 quotidiens Ligue 1 + 3 achetés
assert.equal(sommeDetail(etat.detail), etat.totalGlobal);

// Quotidien déjà entamé, doublons du jour sommés, compteurs bornés.
const dbPacks2 = fausseDb({
  boosters_quotidiens: [
    { email: "b@exemple.fr", album: "ligue-1", saison: SAISON_ACTUELLE,
      jour: jourParis(), utilises: 1 },
    // Doublons sans index unique : 2 + 1 utilisés = plafond atteint.
    { email: "b@exemple.fr", album: "ligue-des-champions",
      saison: SAISON_ACTUELLE, jour: jourParis(), utilises: 2 },
    { email: "b@exemple.fr", album: "ligue-des-champions",
      saison: SAISON_ACTUELLE, jour: jourParis(), utilises: 1 },
  ],
  packs_offerts: [{ email: "b@exemple.fr", stock: -2 }],
  bonus_packs: [
    { email: "b@exemple.fr", nombre: 2, consommes: 0, source: "duel",
      date: new Date() },
  ],
});
etat = await etatPacks(dbPacks2, "b@exemple.fr", "ligue-1");
assert.deepEqual(etat.detail.quotidiensParAlbum,
  { "ligue-des-champions": 0, "ligue-1": 1 });
assert.equal(etat.detail.offertsAnciens, 0);
assert.equal(etat.detail.bonus, 2);
assert.equal(etat.totalGlobal, 3);
assert.equal(etat.disponiblesPourAlbum, 3);
assert.equal(sommeDetail(etat.detail), etat.totalGlobal);
// Plafond atteint malgré le doublon : pas de quotidien supplémentaire,
// on passe au stock commun (bonus ici).
assert.equal(await consommerPack(dbPacks2, "b@exemple.fr",
  "ligue-des-champions"), "bonus");

// --- 4. Duels : une seule échelle /100 ---
assert.equal(scoreDuelSur100(800, 800), 100);   // facile parfait
assert.equal(scoreDuelSur100(400, 800), 50);
assert.equal(scoreDuelSur100(600, 1000), 60);   // intermédiaire
assert.equal(scoreDuelSur100(1200, 1200), 100); // difficile parfait
assert.equal(scoreDuelSur100(80, 100), 80);     // ancien duel
assert.equal(scoreDuelSur100(0, 1000), 0);
assert.equal(scoreDuelSur100(1500, 1000), 100, "borné");
assert.equal(scoreDuelSur100(50, 0), 0, "max invalide");

console.log("Ergonomie serveur OK : bonus classement 0/20/50/100/250/"
  + "500/750/1000 sans perte (seuil, niveau stocké, fixe icone7/"
  + "star6/coach4, prime spéciale conservée), comptes test-athena/"
  + "test-rival/@cardcollector.local exclus sans écarter les vrais "
  + "joueurs, packs détail quotidiens par album + offerts anciens + "
  + "bonus + achetés = total global (10) et disponible par album (8), "
  + "consommation inchangée, score duels normalisé /100.");
