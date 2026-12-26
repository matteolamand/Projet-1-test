// Tests étape 3 : points par album, doublons, mission, mini-jeux,
// club complété, coûts d'amélioration, idempotence, Vitrine.
// Fausse base Mongo en mémoire (mêmes opérations que points-serveur).
// Lancer : npx jiti scripts/test-etape3.mjs
import assert from "node:assert";
import { ameliorerCarte, coutAmelioration, crediterClubComplete,
  crediterMiniJeu, crediterMissionJour, crediterPoints, pointsDoublon,
  soldePoints } from "../src/lib/points-serveur.ts";
import { COUTS_AMELIORATION } from "../src/lib/config-jeu.ts";

// --- Fausse base : findOne/find/countDocuments/insertOne/updateOne ---
function correspond(doc, filtre) {
  return Object.entries(filtre).every(([k, v]) => {
    if (v && typeof v === "object" && !(v instanceof Date)) {
      if ("$gte" in v) return (doc[k] ?? 0) >= v.$gte;
      if ("$lt" in v) return (doc[k] ?? 0) < v.$lt;
      if ("$exists" in v) return (k in doc) === v.$exists;
      if ("$ne" in v) return doc[k] !== v.$ne;
    }
    return doc[k] === v;
  });
}
function fausseDb() {
  const collections = new Map();
  const coll = nom => {
    if (!collections.has(nom)) collections.set(nom, []);
    const docs = collections.get(nom);
    return {
      docs,
      findOne: async f => docs.find(d => correspond(d, f)) ?? null,
      find: f => ({ toArray: async () => docs.filter(d => correspond(d, f)) }),
      countDocuments: async f => docs.filter(d => correspond(d, f)).length,
      insertOne: async doc => {
        if (nom === "transactions_points" && docs.some(d => d.cle === doc.cle))
          throw new Error("duplicate key");
        docs.push({ ...doc }); return { insertedId: docs.length };
      },
      updateOne: async (filtre, maj, options = {}) => {
        let doc = docs.find(d => correspond(d, filtre));
        if (!doc) {
          if (!options.upsert) return { matchedCount: 0 };
          doc = {}; docs.push(doc);
        }
        for (const [k, v] of Object.entries(maj.$set ?? {})) doc[k] = v;
        for (const [k, v] of Object.entries(maj.$inc ?? {})) doc[k] = (doc[k] ?? 0) + v;
        return { matchedCount: 1 };
      },
    };
  };
  return { collection: coll, collections };
}

const email = "test@exemple.fr";
const LDC = "ligue-des-champions", L1 = "ligue-1";

// Barèmes du prompt.
assert.equal(pointsDoublon("icone"), 100);
assert.equal(pointsDoublon("star"), 30);
assert.equal(pointsDoublon("confirme"), 10);
assert.equal(pointsDoublon("effectif"), 5);
assert.equal(pointsDoublon(undefined), 5);
assert.deepEqual(COUTS_AMELIORATION.slice(1), [50, 100, 200, 350, 600, 1000, 2000]);
assert.equal(coutAmelioration(1), 50);
assert.equal(coutAmelioration(7), 2000);
assert.equal(coutAmelioration(8), null);

const db = fausseDb();
// Soldes séparés par album + idempotence des crédits.
assert.equal(await crediterPoints(db, email, LDC, 30, "doublon", "doublon:p1:0:x"), true);
assert.equal(await crediterPoints(db, email, LDC, 30, "doublon", "doublon:p1:0:x"), false,
  "même clé = pas de double crédit");
assert.equal(await soldePoints(db, email, LDC), 30);
assert.equal(await soldePoints(db, email, L1), 0, "soldes séparés par album");
// Mission du jour : une fois par jour et par album.
assert.equal(await crediterMissionJour(db, email, LDC), true);
assert.equal(await crediterMissionJour(db, email, LDC), false);
assert.equal(await crediterMissionJour(db, email, L1), true);
assert.equal(await soldePoints(db, email, LDC), 40);
assert.equal(await soldePoints(db, email, L1), 10);
// Mini-jeu gagné : +5, 3 fois par jour et par album max, clé par partie.
for (let i = 1; i <= 3; i++) {
  const r = await crediterMiniJeu(db, email, L1, "Morpion foot", `partie-${i}`);
  assert.equal(r.credite, true, `mini-jeu ${i} crédité`);
}
assert.equal((await crediterMiniJeu(db, email, L1, "Morpion foot", "partie-4")).credite, false,
  "4e mini-jeu du jour refusé");
assert.equal((await crediterMiniJeu(db, email, LDC, "Quiz éclair", "partie-4")).credite, true,
  "limite par album, pas globale");
assert.equal(await soldePoints(db, email, L1), 25);
// Club complété : +200 une fois par saison et par club.
assert.equal(await crediterClubComplete(db, email, LDC, "Paris Saint-Germain"), true);
assert.equal(await crediterClubComplete(db, email, LDC, "Paris Saint-Germain"), false);
assert.equal(await soldePoints(db, email, LDC), 245);

// Amélioration : possession, solde, niveau attendu, Vitrine.
const carte = { id: "ldc-test-joueur", club: "Paris Saint-Germain", joueur: "Test" };
let r = await ameliorerCarte(db, email, LDC, carte, 1);
assert.equal(r.ok, false); assert.equal(r.statut, 404, "carte non possédée refusée");
await db.collection("exemplaires").insertOne(
  { email, carteId: carte.id, album: LDC, nombre: 3, niveau: 1 });
r = await ameliorerCarte(db, email, LDC, carte, 2);
assert.equal(r.ok, false); assert.equal(r.statut, 409, "niveau attendu faux refusé");
r = await ameliorerCarte(db, email, LDC, carte, 1);
assert.deepEqual([r.ok, r.niveau, r.cout, r.solde], [true, 2, 50, 195], "Bronze → Argent 50 pts");
r = await ameliorerCarte(db, email, LDC, carte, 1);
assert.equal(r.ok, false, "double amélioration même niveau refusée");
assert.equal(await soldePoints(db, email, LDC), 195, "pas de double débit");
r = await ameliorerCarte(db, email, LDC, carte, 2);
assert.deepEqual([r.ok, r.niveau, r.cout, r.solde], [true, 3, 100, 95], "Argent → Or 100 pts");
r = await ameliorerCarte(db, email, LDC, carte, 3);
assert.equal(r.ok, false); assert.equal(r.statut, 402, "solde insuffisant (200 > 95)");
// Les points Ligue 1 ne paient pas une carte LDC et réciproquement.
r = await ameliorerCarte(db, email, L1, carte, 3);
assert.equal(r.ok, false, "mauvais album refusé par le solde");
// Vitrine permanente à jour au niveau atteint.
const vitrine = await db.collection("vitrine").findOne({ email, carteId: carte.id });
assert.equal(vitrine?.niveau, 3, "Vitrine au niveau 3");
// Ancien exemplaire sans niveau stocké : migration douce.
await crediterPoints(db, email, L1, 200, "doublon", "doublon:p2:0:y");
await db.collection("exemplaires").insertOne(
  { email, carteId: "l1-ancien", album: L1, nombre: 6 });
r = await ameliorerCarte(db, email, L1, { id: "l1-ancien", club: "Lille", joueur: "Ancien" }, 3);
assert.deepEqual([r.ok, r.niveau, r.cout], [true, 4, 200],
  "ancien niveau par seuils conservé puis amélioré");
console.log("Étape 3 OK : barèmes, soldes séparés, mission, mini-jeux 3/jour/album,",
  "club complété, coûts 50→2000, idempotence, Vitrine, migration.");
