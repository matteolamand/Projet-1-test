// Tests optimisation POST /api/packs (2026-12-31) : crédits de points en
// lot idempotent, mission du jour en $in, restauration exacte du booster
// selon sa source (quotidien/offert/bonus/acheté) et idempotente, état
// des packs, débit/remboursement Coins idempotents. Fausse Mongo en
// mémoire qui compte les allers-retours. Aucun secret, aucune vraie base.
// Lancer : npx jiti scripts/test-packs-optimisation.mjs
import assert from "node:assert";
import { creditClubCompleteLot, creditMissionJourLot, crediterPointsLot,
  missionJourFaite, soldePoints } from "../src/lib/points-serveur.ts";
import { consommerPackDetail, etatPacks, jourParis, restaurerPack }
  from "../src/lib/packs-serveur.ts";
import { crediterCoins, debiterCoins } from "../src/lib/coins-serveur.ts";
import { SAISON_ACTUELLE } from "../src/lib/config-jeu.ts";

function correspond(doc, filtre) {
  return Object.entries(filtre).every(([k, v]) => {
    if (v && typeof v === "object" && !(v instanceof Date)) {
      if ("$in" in v) return v.$in.includes(doc[k]);
      if ("$gte" in v) return (doc[k] ?? 0) >= v.$gte;
      if ("$lt" in v) return (doc[k] ?? 0) < v.$lt;
      if ("$gt" in v) return (doc[k] ?? 0) > v.$gt;
      if ("$exists" in v) return (k in doc) === v.$exists;
      if ("$ne" in v) return doc[k] !== v.$ne;
    }
    return doc[k] === v;
  });
}
function fausseDb() {
  const collections = new Map();
  const db = { ops: 0, masquerFindTx: false, collection: null, collections };
  const coll = nom => {
    if (!collections.has(nom)) collections.set(nom, []);
    const docs = collections.get(nom);
    const doublon = doc =>
      (doc._id !== undefined && docs.some(d => d._id === doc._id))
      || (nom === "transactions_points" && docs.some(d => d.cle === doc.cle));
    const appliquer = (doc, maj, upsert) => {
      if (upsert) for (const [k, v] of Object.entries(maj.$setOnInsert ?? {}))
        if (!(k in doc)) doc[k] = v;
      for (const [k, v] of Object.entries(maj.$set ?? {})) doc[k] = v;
      for (const [k, v] of Object.entries(maj.$inc ?? {}))
        doc[k] = (doc[k] ?? 0) + v;
    };
    return {
      docs,
      findOne: async f => { db.ops++;
        return docs.find(d => correspond(d, f)) ?? null; },
      find: f => ({ sort: () => ({ toArray: async () => { db.ops++;
          return docs.filter(d => correspond(d, f)); } }),
        toArray: async () => { db.ops++;
          if (nom === "transactions_points" && db.masquerFindTx) {
            db.masquerFindTx = false; return [];
          }
          return docs.filter(d => correspond(d, f)); } }),
      insertOne: async doc => { db.ops++;
        if (doublon(doc)) throw Object.assign(new Error("duplicate key"), { code: 11000 });
        docs.push({ ...doc }); return { insertedId: doc._id ?? docs.length }; },
      insertMany: async nouveaux => { db.ops++;
        const writeErrors = [];
        nouveaux.forEach((doc, index) => {
          if (doublon(doc)) writeErrors.push({ index, code: 11000 });
          else docs.push({ ...doc });
        });
        if (writeErrors.length)
          throw Object.assign(new Error("bulk write error"), { writeErrors });
        return { insertedCount: nouveaux.length }; },
      updateOne: async (filtre, maj, options = {}) => { db.ops++;
        let doc = docs.find(d => correspond(d, filtre));
        if (!doc) {
          if (!options.upsert) return { matchedCount: 0 };
          doc = {}; docs.push(doc);
          for (const [k, v] of Object.entries(filtre))
            if (!v || typeof v !== "object") doc[k] = v;
        }
        appliquer(doc, maj, options.upsert);
        return { matchedCount: 1 }; },
      updateMany: async (filtre, maj) => { db.ops++;
        // Pipeline d'expiration des bonus : consommes = nombre.
        for (const doc of docs.filter(d => correspond(d, filtre)))
          if (Array.isArray(maj)) doc.consommes = doc.nombre;
        return { modifiedCount: 0 }; },
      findOneAndUpdate: async (filtre, maj) => { db.ops++;
        const doc = docs.find(d => correspond(d, filtre));
        if (!doc) return null;
        appliquer(doc, maj, false);
        return doc; },
    };
  };
  db.collection = coll;
  return db;
}
const email = "test@exemple.fr";
const LDC = "ligue-des-champions";

// --- Crédits en lot : 50 doublons en 3 allers-retours, idempotents ---
{
  const db = fausseDb();
  await db.collection("points_communs").insertOne(
    { email, saison: SAISON_ACTUELLE, solde: 0 });
  const credits = Array.from({ length: 50 }, (_, i) => ({
    montant: 5, source: "doublon", cle: `doublon:pack:${i}:carte-${i}`,
    detail: "Doublon", albumOrigine: LDC }));
  db.ops = 0;
  const credites = await crediterPointsLot(db, email, credits);
  assert.ok(credites.every(Boolean), "50 crédits appliqués");
  assert.equal(db.ops, 4, "lot de 50 = 4 opérations / 3 allers-retours (solde+$in parallèles, insertMany, $inc)");
  assert.equal(await soldePoints(db, email), 250);
  const rejeu = await crediterPointsLot(db, email, credits);
  assert.ok(rejeu.every(c => !c), "rejeu du même lot : aucun recrédit");
  assert.equal(await soldePoints(db, email), 250, "solde inchangé au rejeu");
  // Mix : clé existante, nouvelle, doublon dans le lot, montant nul.
  const mix = await crediterPointsLot(db, email, [
    credits[0],
    { montant: 10, source: "mission-jour", cle: "mission:nouvelle" },
    { montant: 10, source: "mission-jour", cle: "mission:nouvelle" },
    { montant: 0, source: "doublon", cle: "doublon:nul" },
  ]);
  assert.deepEqual(mix, [false, true, false, false]);
  assert.equal(await soldePoints(db, email), 260);
  // Course : la clé apparaît entre le $in et insertMany (find masqué) :
  // seuls les insérés comptent dans le solde, pas de double crédit.
  db.masquerFindTx = true;
  const course = await crediterPointsLot(db, email, [
    { montant: 10, source: "mission-jour", cle: "mission:nouvelle" },
    { montant: 30, source: "doublon", cle: "doublon:course" },
  ]);
  assert.deepEqual(course, [false, true], "doublon concurrent écarté, autre crédité");
  assert.equal(await soldePoints(db, email), 290);
  console.log("Lot de points OK : 50 crédits = 3 allers-retours, rejeu et course idempotents.");
}

// --- Mission du jour : un seul aller-retour $in, anciennes clés comptées ---
{
  const db = fausseDb();
  db.ops = 0;
  assert.equal(await missionJourFaite(db, email), false);
  assert.equal(db.ops, 1, "mission absente = 1 aller-retour");
  await db.collection("transactions_points").insertOne({ email,
    cle: `mission:${email}:${LDC}:${SAISON_ACTUELLE}:${jourParis()}` });
  db.ops = 0;
  assert.equal(await missionJourFaite(db, email), true, "ancienne clé par album comptée");
  assert.equal(db.ops, 1, "mission faite = 1 aller-retour (avant : jusqu'à 3)");
  // Éléments de lot mission/club : clés et montants inchangés.
  assert.equal(creditMissionJourLot(email, LDC).cle,
    `mission:${email}:${SAISON_ACTUELLE}:${jourParis()}`);
  assert.equal(creditMissionJourLot(email, LDC).montant, 10);
  assert.equal(creditClubCompleteLot(email, LDC, "Paris Saint-Germain").montant, 200);
  console.log("Mission $in OK : 1 aller-retour, clés mission/club inchangées.");
}

// --- Restauration exacte selon la source, idempotente ---
const jour = jourParis();
async function scenario(nom, preparer, verifierConsomme, verifierRestaure) {
  const db = fausseDb();
  await preparer(db);
  const consommation = await consommerPackDetail(db, email, LDC);
  assert.ok(consommation, `${nom} : consommation réussie`);
  verifierConsomme(db, consommation);
  assert.equal(await restaurerPack(db, email, LDC, consommation, `ouverture:${nom}`),
    true, `${nom} : restauration appliquée`);
  verifierRestaure(db);
  assert.equal(await restaurerPack(db, email, LDC, consommation, `ouverture:${nom}`),
    false, `${nom} : seconde restauration refusée (idempotente)`);
  verifierRestaure(db);
  console.log(`Restauration ${nom} OK : exacte et idempotente.`);
  return db;
}
// Quotidien : utilises 1 -> 2 -> restauré 1 (pas 0 : l'autre ouverture reste).
await scenario("quotidien",
  async db => db.collection("boosters_quotidiens").insertOne(
    { email, album: LDC, saison: SAISON_ACTUELLE, jour, utilises: 1 }),
  (db, c) => { assert.equal(c.source, "booster-quotidien"); assert.equal(c.jour, jour);
    assert.equal(db.collections.get("boosters_quotidiens")[0].utilises, 2); },
  db => assert.equal(db.collections.get("boosters_quotidiens")[0].utilises, 1));
// Offert ancien : quotidien épuisé, stock 1 -> 0 -> restauré 1.
await scenario("offert",
  async db => {
    await db.collection("boosters_quotidiens").insertOne(
      { email, album: LDC, saison: SAISON_ACTUELLE, jour, utilises: 2 });
    await db.collection("packs_offerts").insertOne({ email, stock: 1 });
  },
  (db, c) => { assert.equal(c.source, "offert");
    assert.equal(db.collections.get("packs_offerts")[0].stock, 0); },
  db => assert.equal(db.collections.get("packs_offerts")[0].stock, 1));
// Bonus : consommes du doc précis 0 -> 1 -> restauré 0.
await scenario("bonus",
  async db => {
    await db.collection("boosters_quotidiens").insertOne(
      { email, album: LDC, saison: SAISON_ACTUELLE, jour, utilises: 2 });
    await db.collection("bonus_packs").insertOne(
      { _id: "bonus-1", email, nombre: 2, consommes: 0, date: new Date() });
  },
  (db, c) => { assert.equal(c.source, "bonus"); assert.equal(c.bonusId, "bonus-1");
    assert.equal(db.collections.get("bonus_packs")[0].consommes, 1); },
  db => assert.equal(db.collections.get("bonus_packs")[0].consommes, 0));
// Acheté en Coins (permanent) : même restauration sur le doc précis.
await scenario("coins-achete",
  async db => {
    await db.collection("boosters_quotidiens").insertOne(
      { email, album: LDC, saison: SAISON_ACTUELLE, jour, utilises: 2 });
    await db.collection("bonus_packs").insertOne(
      { _id: "achete-1", email, nombre: 1, consommes: 0, permanent: true, date: new Date() });
  },
  (db, c) => { assert.equal(c.source, "coins");
    assert.equal(db.collections.get("bonus_packs")[0].consommes, 1); },
  db => assert.equal(db.collections.get("bonus_packs")[0].consommes, 0));

// --- État des packs : bonus expiré exclu, permanents = achetés ---
{
  const db = fausseDb();
  const hier = new Date(Date.now() - 24 * 3600 * 1000);
  await db.collection("bonus_packs").insertOne(
    { _id: "expire", email, nombre: 3, date: hier });
  await db.collection("bonus_packs").insertOne(
    { _id: "bonus", email, nombre: 2, consommes: 1, date: new Date() });
  await db.collection("bonus_packs").insertOne(
    { _id: "achete", email, nombre: 4, consommes: 1, permanent: true, date: hier });
  const etat = await etatPacks(db, email, LDC);
  assert.equal(etat.bonus, 1, "bonus expiré exclu, bonus du jour compté");
  assert.equal(etat.achetes, 3, "permanent jamais expiré");
  assert.equal(etat.total, etat.detail.disponiblesPourAlbum,
    "total album cohérent avec le détail");
  console.log("État des packs OK : expiration et séparation bonus/achetés inchangées.");
}

// --- Coins : débit et remboursement idempotents par clé ---
{
  const db = fausseDb();
  await db.collection("portefeuilles").insertOne({ email, solde: 1000 });
  assert.equal(await debiterCoins(db, email, 400, "packs", "Pack", "ouverture-pack:x"), 600);
  assert.equal(await debiterCoins(db, email, 400, "packs", "Pack", "ouverture-pack:x"), 600,
    "même clé : pas de double débit");
  assert.equal(await debiterCoins(db, email, 9999, "packs", "Pack", "ouverture-pack:y"), null,
    "fonds insuffisants");
  assert.equal(await crediterCoins(db, email, 400, "packs", "Remboursement",
    "remboursement-pack:x"), 1000, "remboursement");
  assert.equal(await crediterCoins(db, email, 400, "packs", "Remboursement",
    "remboursement-pack:x"), 1000, "remboursement idempotent");
  console.log("Coins OK : débit/remboursement idempotents, fonds insuffisants refusés.");
}
console.log("OK test-packs-optimisation");
