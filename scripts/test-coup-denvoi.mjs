// Tests « Coup d'envoi » nouveau concept (Matteo 2027-01-01) :
// collectif FC, 8 temps, énergie, remplaçants, questions, actions,
// serveur sur fausse base. Lancer : npx -y jiti scripts/test-coup-denvoi.mjs
import assert from "node:assert";
import { ObjectId } from "mongodb";
import {
  ACTIONS_COUP, choisirAvantageCoup, choisirTactiqueCoup,
  collectifCarte, collectifTotal, coutCoup, creerMatchCoup,
  divisionValeur, forceBase, jouerTempsCoup, liensEquipe,
  repondreQuestionCoup, suggererEquipe, valeurEquipe, vueMatchCoup,
} from "../src/lib/coup-denvoi.ts";
import {
  demarrerMatchCoup, enregistrerEquipeCoup, etatCoup, etatDemoCoup,
  repondreCoup, tactiqueCoup, validerTempsCoup, avantageCoup,
} from "../src/lib/coup-denvoi-serveur.ts";

let ok = 0;
const verifie = (nom, fn) => { fn(); ok++; console.log("✓", nom); };
let graine = 42;
const rng = () => { graine = (graine * 1103515245 + 12345) % 2147483648;
  return graine / 2147483648; };
const demo = etatDemoCoup();

verifie("démo : 11+8 vraies cartes, photos présentes", () => {
  assert.equal(demo.equipe.titulaires.length, 11);
  assert.equal(demo.equipe.remplacants.length, 8);
  const photos = [...demo.equipe.titulaires, ...demo.equipe.remplacants]
    .filter(c => c.photo).length;
  assert.ok(photos >= 14, `photos=${photos}`);
  assert.equal(demo.equipe.leaders.length, 3);
});
verifie("coût/force du concept", () => {
  assert.deepEqual(["effectif", "confirme", "star", "icone", "legende"]
    .map(s => [coutCoup({ statut: s }), forceBase({ statut: s })]),
    [[1, 3], [2, 5], [4, 8], [5, 10], [6, 12]]);
  assert.equal(divisionValeur(44), "Découverte");
  assert.equal(divisionValeur(60), "Diamant");
});
verifie("collectif FC : seuils, losanges, traits voisins", () => {
  const total = collectifTotal(demo.equipe);
  assert.ok(total >= 20 && total <= 33, `collectif=${total}`);
  const saliba = demo.equipe.titulaires[2];
  const d = collectifCarte(demo.equipe, saliba, 2);
  assert.equal(d.club.compteur, 1);
  assert.ok(d.pays.points >= 2);
  assert.ok(d.losanges >= 2);
  assert.ok(d.conseil.length > 0);
  const liens = liensEquipe(demo.equipe);
  assert.ok(liens.length >= 12);
  assert.ok(liens.some(l => l.score === 3), "un trait vert vif");
  console.log(`  collectif démo ${total}/33, valeur ${valeurEquipe(demo.equipe)}`);
});
verifie("suggestion d'équipe depuis la collection démo", () => {
  const s = suggererEquipe(demo.collection, "4-4-2");
  assert.equal(s.titulaires.length, 11);
  assert.equal(s.remplacants.length, 8);
  assert.equal(new Set([...s.titulaires, ...s.remplacants]
    .map(c => c.joueur.toLowerCase())).size, 19);
});

let etat = creerMatchCoup(demo.equipe, demo.adversaire, rng);
verifie("départ : temps 1, main 4, énergie 2, prochaine visible", () => {
  const vue = vueMatchCoup(etat, 0);
  assert.equal(vue.temps, 1);
  assert.equal(vue.main.length, 4);
  assert.equal(vue.energie, 2);
  assert.ok(vue.prochaine);
  assert.equal(vue.banc.length, 8);
});
let questions = 0, avantages = 0;
for (let garde = 0; garde < 40 && !etat.fini; garde++) {
  if (etat.phase === "question") {
    questions++;
    etat.question.justeIa = false;
    repondreQuestionCoup(etat, etat.question.generee.bonne,
      etat.question.debut + 2000, rng);
    assert.equal(etat.phase, "avantage");
    assert.equal(etat.choixAvantage.renforcer.length, 3);
    assert.equal(etat.choixAvantage.gener.length, 2);
    choisirAvantageCoup(etat, avantages % 2 ? "gener" : "renforcer",
      (avantages % 2 ? etat.choixAvantage.gener
        : etat.choixAvantage.renforcer)[0]);
    avantages++;
    assert.equal(etat.phase, "pose");
    assert.ok(etat.moi.actions.length >= 1);
  } else if (etat.phase === "tactique") {
    choisirTactiqueCoup(etat, "couloirs", demo.collection, rng);
    assert.equal(etat.temps, 5);
  } else if (etat.phase === "pose") {
    const abordable = etat.moi.main.find(c => coutCoup(c) <= etat.moi.energie);
    const entreeBancId = etat.temps === 3 && etat.moi.banc.length
      ? etat.moi.banc[0].carteId : null;
    const zoneLibre = [0, 1, 2].find(z =>
      etat.zonesMoi[z].length < 4) ?? 1;
    jouerTempsCoup(etat, {
      poses: abordable ? [{ carteId: abordable.carteId, zone: zoneLibre }] : [],
      entreeBancId,
    }, demo.collection, rng);
  }
}
verifie("partie complète : 8 temps, 3 questions, buts, résultat", () => {
  assert.equal(etat.fini, true);
  assert.equal(questions, 3);
  assert.equal(avantages, 3);
  assert.ok(["victoire", "nul", "defaite"].includes(etat.resultat));
  assert.ok(etat.butsMoi + etat.butsIa <= 6);
  assert.ok(etat.moi.entreesBanc >= 1);
  console.log(`  score ${etat.butsMoi}-${etat.butsIa}, ${etat.resultat}`);
});
verifie("18 cartes action, 9 renforcer + 9 gêner", () => {
  assert.equal(ACTIONS_COUP.length, 18);
  assert.equal(ACTIONS_COUP.filter(a => a.cote === "renforcer").length, 9);
  assert.equal(ACTIONS_COUP.filter(a => a.cote === "gener").length, 9);
});
verifie("énergie insuffisante refusée", () => {
  const e = creerMatchCoup(demo.equipe, demo.adversaire, rng);
  const chere = e.moi.main.find(c => coutCoup(c) > 2);
  if (chere) assert.throws(() => jouerTempsCoup(e, {
    poses: [{ carteId: chere.carteId, zone: 1 }],
  }, demo.collection, rng), /Énergie/);
});

// --- Serveur sur fausse base ----------------------------------------------
function fausseDb() {
  const collections = new Map();
  const coll = nom => {
    if (!collections.has(nom)) collections.set(nom, []);
    const docs = collections.get(nom);
    const correspond = (doc, filtre) => Object.entries(filtre)
      .every(([cle, cond]) => cond && typeof cond === "object" && "$ne" in cond
        ? doc[cle] !== cond.$ne
        : String(doc[cle]) === String(cond));
    return {
      docs,
      find: (filtre = {}) => ({
        toArray: async () => docs.filter(d => correspond(d, filtre))
          .map(d => ({ ...d })),
      }),
      findOne: async (filtre = {}, opts = {}) => {
        let res = docs.filter(d => correspond(d, filtre));
        if (opts.sort?.cree) res = res.sort((a, b) =>
          (a.cree - b.cree) * opts.sort.cree);
        return res[0] ?? null;
      },
      insertOne: async doc => { docs.push(doc); return { insertedId: doc._id }; },
      updateOne: async (filtre, maj, opts = {}) => {
        let doc = docs.find(d => correspond(d, filtre));
        if (!doc && opts.upsert) { doc = {}; docs.push(doc); }
        if (!doc) return { modifiedCount: 0 };
        Object.assign(doc, maj.$set ?? {});
        for (const [cle, val] of Object.entries(maj.$addToSet ?? {})) {
          doc[cle] ??= [];
          if (!doc[cle].includes(val)) doc[cle].push(val);
        }
        return { modifiedCount: 1 };
      },
    };
  };
  return { collection: coll, _collections: collections };
}
const db = fausseDb();
for (const carte of demo.collection)
  await db.collection("exemplaires").insertOne({
    _id: new ObjectId(), email: "test@example.fr", carteId: carte.carteId,
    nombre: 3, saison: "2025-2026",
  });
await db.collection("exemplaires").insertOne({
  _id: new ObjectId(), email: "test@example.fr",
  carteId: "coach-paris-saint-germain", nombre: 1, saison: "2025-2026",
});
const etatServeur = await etatCoup(db, "test@example.fr");
verifie("serveur : collection réelle, suggestion 11+8, coach", () => {
  assert.ok(etatServeur.collection.length >= 38);
  assert.equal(etatServeur.equipe.titulaires.length, 11);
  assert.equal(etatServeur.equipe.remplacants.length, 8);
  assert.ok(etatServeur.coachs.length >= 1);
});
await enregistrerEquipeCoup(db, "test@example.fr", {
  formation: "4-3-3",
  titulaireIds: demo.equipe.titulaires.map(c => c.carteId),
  remplacantIds: demo.equipe.remplacants.map(c => c.carteId),
  leaders: demo.equipe.leaders,
  coachId: "coach-paris-saint-germain", coachChoix: "championnat",
});
let match = await demarrerMatchCoup(db, "test@example.fr", rng);
verifie("serveur : match démarré, secrets adverses masqués", () => {
  assert.equal(match.temps, 1);
  assert.equal(match.main.length, 4);
  assert.equal(match.mainAdversaire, 4);
  assert.equal(match.prochaineAdversaire, null);
  assert.equal(match.question, null);
});
for (let garde = 0; garde < 40 && !match.fini; garde++) {
  if (match.phase === "question") {
    match = await repondreCoup(db, "test@example.fr", 0, rng);
    if (match.phase === "avantage")
      match = await avantageCoup(db, "test@example.fr", "renforcer",
        match.choixAvantage.renforcer[0].id);
  } else if (match.phase === "tactique") {
    match = await tactiqueCoup(db, "test@example.fr", "bloc-bas", rng);
  } else {
    const abordable = match.main.find(c => coutCoup(c) <= match.energie);
    const zoneLibre = [0, 1, 2].find(z =>
      match.zones[z].moi.length < 4) ?? 1;
    match = await validerTempsCoup(db, "test@example.fr", {
      poses: abordable ? [{ carteId: abordable.carteId, zone: zoneLibre }] : [],
    }, rng);
  }
}
assert.equal(match.fini, true);
const etat2 = await etatCoup(db, "test@example.fr");
assert.equal(etat2.totalPoints, match.totalPoints);
assert.equal(etat2.match, null);
console.log("✓ serveur : partie complète, points idempotents"); ok++;

console.log(`\n${ok} vérifications Coup d'envoi nouveau concept OK`);
