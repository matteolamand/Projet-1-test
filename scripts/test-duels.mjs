// Tests duels refontés : deux comptes locaux sur une fausse base en
// mémoire (aucun secret, aucune production touchée). Vérifie niveaux,
// mêmes questions, anti-répétition, timer serveur, score adverse masqué,
// récompenses idempotentes, badge, revanche et ancien duel compatible.
import assert from "node:assert";
import { ObjectId } from "mongodb";
import {
  MODES_DUEL, QUESTIONS_PAR_DUEL, badgeDuels, creerDuel, etatDuel,
  listerDuels, repondreDuel,
} from "../src/lib/duels-serveur.ts";

// --- Fausse base Mongo minimale (opérateurs utilisés par les services) ---
const get = (doc, chemin) => chemin.split(".").reduce((o, k) => o?.[k], doc);
const set = (doc, chemin, valeur) => {
  const parties = chemin.split(".");
  let o = doc;
  for (const k of parties.slice(0, -1)) o = o[k] ??= {};
  o[parties.at(-1)] = valeur;
};
const egal = (a, b) => String(a) === String(b);
function correspond(doc, filtre) {
  return Object.entries(filtre).every(([cle, condition]) => {
    if (cle === "$or") return condition.some(f => correspond(doc, f));
    if (cle === "$and") return condition.every(f => correspond(doc, f));
    const valeur = get(doc, cle);
    if (condition && typeof condition === "object" && !(condition instanceof Date)
        && !(condition instanceof ObjectId) && !Array.isArray(condition)) {
      return Object.entries(condition).every(([op, attendu]) => {
        if (op === "$ne") return !egal(valeur, attendu);
        if (op === "$gte") return valeur >= attendu;
        if (op === "$lt") return valeur < attendu;
        if (op === "$exists") return (valeur !== undefined) === attendu;
        throw new Error(`opérateur non géré ${op}`);
      });
    }
    return egal(valeur, condition);
  });
}
class Collection {
  constructor(nom, docs) { this.nom = nom; this.docs = docs; }
  find(filtre = {}) {
    let resultat = this.docs.filter(d => correspond(d, filtre));
    const curseur = {
      sort: (tri) => {
        const [cle, sens] = Object.entries(tri)[0];
        resultat = [...resultat].sort((a, b) =>
          (new Date(get(a, cle)) - new Date(get(b, cle))) * sens);
        return curseur;
      },
      limit: (n) => { resultat = resultat.slice(0, n); return curseur; },
      toArray: async () => resultat,
    };
    return curseur;
  }
  async findOne(filtre) { return this.docs.find(d => correspond(d, filtre)) ?? null; }
  async countDocuments(filtre) {
    return this.docs.filter(d => correspond(d, filtre)).length;
  }
  async insertOne(doc) {
    if (this.nom === "transactions_points" && doc.cle
        && this.docs.some(d => d.cle === doc.cle))
      throw new Error("duplicate cle");
    doc._id ??= new ObjectId();
    this.docs.push(doc);
    return { insertedId: doc._id };
  }
  appliquer(doc, maj, insertion = false) {
    for (const [op, champs] of Object.entries(maj)) {
      for (const [cle, valeur] of Object.entries(champs)) {
        if (op === "$set") set(doc, cle, valeur);
        else if (op === "$setOnInsert") { if (insertion) set(doc, cle, valeur); }
        else if (op === "$inc") set(doc, cle, (get(doc, cle) ?? 0) + valeur);
        else if (op === "$addToSet") {
          const liste = get(doc, cle) ?? [];
          if (!liste.includes(valeur)) liste.push(valeur);
          set(doc, cle, liste);
        } else throw new Error(`opérateur non géré ${op}`);
      }
    }
  }
  async updateOne(filtre, maj, options = {}) {
    const doc = this.docs.find(d => correspond(d, filtre));
    if (!doc) {
      if (!options.upsert) return { matchedCount: 0, modifiedCount: 0 };
      const nouveau = {};
      for (const [cle, valeur] of Object.entries(filtre))
        if (!cle.startsWith("$") && typeof valeur !== "object") set(nouveau, cle, valeur);
      this.appliquer(nouveau, maj, true);
      nouveau._id ??= new ObjectId();
      this.docs.push(nouveau);
      return { matchedCount: 0, modifiedCount: 0, upsertedCount: 1 };
    }
    this.appliquer(doc, maj);
    return { matchedCount: 1, modifiedCount: 1 };
  }
  async findOneAndUpdate(filtre, maj) {
    const doc = this.docs.find(d => correspond(d, filtre));
    if (!doc) return null;
    this.appliquer(doc, maj);
    return doc;
  }
}
const collections = new Map();
const db = {
  collection: (nom) => {
    if (!collections.has(nom)) collections.set(nom, new Collection(nom, []));
    return collections.get(nom);
  },
};
const docs = (nom) => db.collection(nom).docs;

// --- Deux comptes locaux + un troisième pour l'intermédiaire ---
const A = "a@test.local", B = "b@test.local", C = "c@test.local";
const idA = new ObjectId(), idB = new ObjectId(), idC = new ObjectId();
docs("utilisateurs").push(
  { _id: idA, email: A, nom: "Alice" },
  { _id: idB, email: B, nom: "Bruno" },
  { _id: idC, email: C, nom: "Chloé" },
);

assert.equal(QUESTIONS_PAR_DUEL, 10);
assert.equal(MODES_DUEL.facile.secondes, 20);
assert.equal(MODES_DUEL.intermediaire.secondes, 15);
assert.equal(MODES_DUEL.difficile.secondes, 10);

const listeA = await listerDuels(db, A);
assert.equal(listeA.adversaires.length, 2);
assert.ok(listeA.adversaires.every(a => !("email" in a)), "aucun e-mail exposé");

// Défi facile A -> B, mêmes questions, badge des deux côtés.
const duel1 = await creerDuel(db, A, { adversaireId: String(idB), niveau: "facile" });
assert.equal(duel1.niveau, "facile");
assert.equal(await badgeDuels(db, A), 1);
assert.equal(await badgeDuels(db, B), 1);
await assert.rejects(
  () => creerDuel(db, B, { adversaireId: String(idA), niveau: "facile" }),
  /déjà en cours/);
const doc1 = docs("duels").find(d => String(d._id) === duel1.id);
assert.equal(doc1.questionsSnapshot.length, 10);
assert.equal(new Set(doc1.questionIds).size, 10);

// Manche de A : tout juste, score adverse masqué, pas de correction.
let maintenant = 1_700_000_000_000;
let etat = await etatDuel(db, A, duel1.id, { commencer: true, maintenant });
assert.ok(etat.question);
assert.equal(etat.correction, null);
assert.equal(etat.scoreAdversaire, null);
for (let i = 0; i < 10; i++) {
  const q = doc1.questionsSnapshot[i];
  const choix = doc1.ordresDefiateur[i].indexOf(q.bonne);
  maintenant += 3000;
  etat = await repondreDuel(db, A, duel1.id,
    { choix, indexAttendu: i, maintenant });
  assert.equal(etat.correct, true);
  assert.ok(etat.points > MODES_DUEL.facile.base);
  maintenant += 1200; // retour visuel avant la question suivante
  if (i === 0)
    await assert.rejects(
      () => repondreDuel(db, A, duel1.id, { choix, indexAttendu: 0, maintenant }),
      /déjà enregistrée/);
}
assert.equal(etat.mancheTerminee, true);
assert.equal(etat.statut, "en-cours");
assert.equal(etat.scoreAdversaire, null, "score adverse masqué");
assert.equal(etat.correction, null, "correction masquée avant la fin");
assert.equal(await badgeDuels(db, A), 0, "A a joué, en attente de B");
assert.equal(await badgeDuels(db, B), 1);

// Manche de B : tout faux, dernière question au temps écoulé.
etat = await etatDuel(db, B, duel1.id, { commencer: true, maintenant });
for (let i = 0; i < 10; i++) {
  const q = doc1.questionsSnapshot[i];
  const bonne = doc1.ordresDefie[i].indexOf(q.bonne);
  const choix = i === 9 ? bonne : (bonne + 1) % 4;
  maintenant += i === 9 ? 30_000 : 3000;
  etat = await repondreDuel(db, B, duel1.id,
    { choix, indexAttendu: i, maintenant });
  assert.equal(etat.correct, false);
  if (i === 9) assert.equal(etat.tempsEcoule, true);
  maintenant += 1200;
}
assert.equal(etat.statut, "termine");
assert.equal(etat.resultat, "defaite");
// Échelle unique /100 (ergonomie) : B tout faux = 0, A ~740/800 = 93.
assert.equal(etat.scoreMax100, 100);
assert.equal(etat.score100, 0);
assert.equal(etat.monScore100, 0);
assert.equal(etat.scoreAdversaire100, 93);
assert.ok(etat.correction?.length === 10);
assert.equal(etat.recompenses.coins, MODES_DUEL.facile.coinsDefaite);
assert.equal(etat.recompenses.packsBonus, 0);
const solde = (email) => docs("portefeuilles").find(p => p.email === email)?.solde ?? 0;
assert.equal(solde(A), 500 + MODES_DUEL.facile.coinsVictoire);
assert.equal(solde(B), 500 + MODES_DUEL.facile.coinsDefaite);
assert.equal(docs("bonus_packs").length, 0, "pas de pack en facile");
assert.equal(await badgeDuels(db, A), 1, "résultat non vu pour A");
const listeApres = await listerDuels(db, A, { marquerResultatsVus: true });
assert.equal(listeApres.badge, 0, "badge retombé après ouverture des duels");
assert.equal(listeApres.duels[0].resultat, "victoire");

// Revanche : même niveau, aucune question répétée.
const revanche = await creerDuel(db, B, { revancheDe: duel1.id });
assert.equal(revanche.niveau, "facile");
const docRevanche = docs("duels").find(d => String(d._id) === revanche.id);
assert.ok(docRevanche.questionIds.every(id => !doc1.questionIds.includes(id)),
  "anti-répétition entre duel et revanche");

// Intermédiaire A -> C : victoire = pack + Coins + points communs, une fois.
const duel2 = await creerDuel(db, A, { adversaireId: String(idC), niveau: "intermediaire" });
const doc2 = docs("duels").find(d => String(d._id) === duel2.id);
for (const [email, ordres] of [[A, doc2.ordresDefiateur], [C, doc2.ordresDefie]]) {
  await etatDuel(db, email, duel2.id, { commencer: true, maintenant });
  for (let i = 0; i < 10; i++) {
    const q = doc2.questionsSnapshot[i];
    const bonne = ordres[i].indexOf(q.bonne);
    maintenant += 2000;
    etat = await repondreDuel(db, email, duel2.id, {
      choix: email === A ? bonne : (bonne + 1) % 4,
      indexAttendu: i, maintenant,
    });
    maintenant += 1200;
  }
}
assert.equal(etat.statut, "termine");
const etatA2 = await etatDuel(db, A, duel2.id);
assert.equal(etatA2.resultat, "victoire");
assert.equal(etatA2.recompenses.packsBonus, 1);
assert.equal(etatA2.recompenses.pointsCommuns, 5);
assert.equal(docs("bonus_packs").filter(p => p.email === A).length, 1);
assert.equal(docs("points_communs").find(p => p.email === A)?.solde, 5);
assert.equal(docs("parties").filter(p => p.jeu === "duel").length, 4,
  "une partie de classement par joueur et par duel terminé");

// Ancien duel (5 questions manuelles) : reste jouable et payé comme avant.
const legacyId = new ObjectId();
docs("duels").push({
  _id: legacyId, defiateur: A, defie: C, questions: [0, 1, 2, 3, 4],
  scoreDefiateur: 100, scoreDefie: null, statut: "en-cours",
  gagnant: null, date: new Date(),
});
etat = await etatDuel(db, C, String(legacyId), { commencer: true, maintenant });
assert.equal(etat.totalQuestions, 5);
assert.equal(etat.scoreMax, 100);
assert.equal(etat.scoreAdversaire, null);
const { QUESTIONS } = await import("../src/lib/questions.ts");
for (let i = 0; i < 5; i++) {
  maintenant += 2000;
  etat = await repondreDuel(db, C, String(legacyId), {
    choix: (QUESTIONS[i].bonne + 1) % 4, indexAttendu: i, maintenant,
  });
  maintenant += 1200;
}
assert.equal(etat.statut, "termine");
assert.equal(etat.scoreAdversaire, 100);
assert.equal(etat.scoreAdversaire100, 100, "ancien duel déjà sur /100");
assert.equal(etat.score100, 0);
assert.equal(docs("bonus_packs").filter(p => p.email === A).length, 2,
  "pack de l'ancien duel versé au vainqueur");

// --- Bug Matteo : manche terminée, adversaire « ordinateur » qui ne
// joue jamais -> le duel en attente ne bloque plus une relance. ---
const duel3 = await creerDuel(db, A, { adversaireId: String(idC), niveau: "facile" });
const doc3 = docs("duels").find(d => String(d._id) === duel3.id);
await etatDuel(db, A, duel3.id, { commencer: true, maintenant });
for (let i = 0; i < 10; i++) {
  maintenant += 2000;
  etat = await repondreDuel(db, A, duel3.id, { choix: 0, indexAttendu: i, maintenant });
  maintenant += 1200;
}
assert.equal(etat.mancheTerminee, true);
assert.equal(etat.statut, "en-cours", "en attente de l'adversaire");
const listeAttente = await listerDuels(db, A);
const advC = listeAttente.adversaires.find(a => a.nom === "Chloé");
assert.equal(advC.duelEnCours, false, "ne bloque plus la relance");
assert.equal(advC.enAttenteAdversaire, true);
const duel4 = await creerDuel(db, A, { adversaireId: String(idC), niveau: "facile" });
assert.ok(duel4.id !== duel3.id, "relance possible malgré le duel en attente");
await assert.rejects(
  () => creerDuel(db, A, { adversaireId: String(idC), niveau: "facile" }),
  /déjà en cours/, "bloqué tant que la nouvelle manche n'est pas jouée");
await assert.rejects(
  () => creerDuel(db, C, { adversaireId: String(idA), niveau: "facile" }),
  /déjà en cours/, "bloqué pour celui qui doit encore jouer");
assert.ok(doc3.statut === "en-cours", "le duel en attente reste ouvert");

// --- Migration : deux manches finies, statut/récompenses jamais clos. ---
const D = "d@test.local", E = "e@test.local", F = "f@test.local";
const idD = new ObjectId(), idE = new ObjectId(), idF = new ObjectId();
docs("utilisateurs").push(
  { _id: idD, email: D, nom: "Dora" },
  { _id: idE, email: E, nom: "Elias" },
  { _id: idF, email: F, nom: "Farid" },
);
const progressionFinie = (score) => ({
  index: 10, score, bonnes: 5, serie: 0, debutQuestion: null,
  reponses: [], termineeLe: new Date(),
});
const duelBloqueId = new ObjectId();
docs("duels").push({
  _id: duelBloqueId, defiateur: D, defie: E, niveau: "intermediaire",
  questionIds: doc1.questionIds, questionsSnapshot: doc1.questionsSnapshot,
  ordresDefiateur: doc1.ordresDefiateur, ordresDefie: doc1.ordresDefie,
  progressionDefiateur: progressionFinie(600),
  progressionDefie: progressionFinie(300),
  scoreDefiateur: 600, scoreDefie: 300, statut: "en-cours",
  gagnant: null, resultatsVus: [], date: new Date(),
});
const listeD = await listerDuels(db, D);
const duelReconcilie = listeD.duels.find(d => d.id === String(duelBloqueId));
assert.equal(duelReconcilie.statut, "termine", "clôturé par réconciliation");
assert.equal(duelReconcilie.resultat, "victoire");
assert.equal(duelReconcilie.monScore100, 60, "600/1000 normalisé");
assert.equal(duelReconcilie.scoreAdversaire100, 30, "300/1000 normalisé");
assert.equal(duelReconcilie.recompenses.coins, 80);
assert.equal(duelReconcilie.recompenses.packsBonus, 1);
assert.equal(duelReconcilie.recompenses.pointsCommuns, 5);
assert.equal(solde(D), 500 + 80);
assert.equal(solde(E), 500 + 20);
const soldesAvant = [solde(D), solde(E)];
await listerDuels(db, D);
await badgeDuels(db, E);
assert.deepEqual([solde(D), solde(E)], soldesAvant, "aucun double crédit Coins");
assert.equal(docs("bonus_packs")
  .filter(p => p.cle === `duel:${duelBloqueId}:${D}`).length, 1,
  "aucun double pack");
assert.equal(docs("transactions_points")
  .filter(t => t.cle === `minijeu:${duelBloqueId}:${D}`).length, 1,
  "aucun double crédit points");

// Réclamation interrompue à mi-paiement : reprise sans repayer le déjà payé.
const duelCasseId = new ObjectId();
docs("duels").push({
  _id: duelCasseId, defiateur: F, defie: D, niveau: "intermediaire",
  questionIds: doc1.questionIds, questionsSnapshot: doc1.questionsSnapshot,
  ordresDefiateur: doc1.ordresDefiateur, ordresDefie: doc1.ordresDefie,
  progressionDefiateur: progressionFinie(700),
  progressionDefie: progressionFinie(200),
  scoreDefiateur: 700, scoreDefie: 200, statut: "termine",
  gagnant: F, resultatsVus: [], recompensesEnCours: true,
  date: new Date(), termineLe: new Date(),
});
docs("bonus_packs").push({ email: F, nombre: 1, source: "duel",
  cle: `duel:${duelCasseId}:${F}`, date: new Date() });
docs("portefeuilles").push({ email: F, solde: 500 + 80, date: new Date() });
docs("transactions_coins").push({ email: F, montant: 80, source: "duel",
  libelle: "Duel quiz intermédiaire",
  cle: `duel:${duelCasseId}:${F}:coins`, date: new Date() });
docs("points_communs").push({ email: F, saison: "2025-2026", solde: 5 });
docs("transactions_points").push({ email: F, montant: 5, source: "mini-jeu",
  cle: `minijeu:${duelCasseId}:${F}`, date: new Date() });
const soldeDAvantCasse = solde(D);
const listeF = await listerDuels(db, F);
const duelRepare = listeF.duels.find(d => d.id === String(duelCasseId));
assert.equal(duelRepare.statut, "termine");
assert.equal(duelRepare.recompenses.coins, 80);
assert.equal(solde(F), 500 + 80, "Coins du vainqueur non repayés");
assert.equal(docs("bonus_packs")
  .filter(p => p.cle === `duel:${duelCasseId}:${F}`).length, 1,
  "pack du vainqueur non redoublé");
assert.equal(docs("transactions_points")
  .filter(t => t.cle === `minijeu:${duelCasseId}:${F}`).length, 1,
  "points du vainqueur non redoublés");
assert.equal(solde(D), soldeDAvantCasse + 20,
  "l'autre joueur reçoit enfin ses Coins de défaite");

console.log("Duels OK : 3 niveaux 20/15/10 s, 10 mêmes questions, "
  + "anti-répétition duel/revanche, timer serveur, score adverse et "
  + "correction masqués, récompenses par niveau, badge, revanche, "
  + "ancien duel compatible, aucun e-mail exposé, relance possible "
  + "en attente de l'adversaire, réconciliation des duels bloqués "
  + "sans double crédit.");
