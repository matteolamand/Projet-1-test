// Tests Jour de match (pronostic score type MPP) : logique pure
// (scoring, calendrier configurable, défi hebdo, classement) et
// règlement idempotent sur une fausse base en mémoire — aucun Mongo,
// aucun secret, aucune production touchée.
// Lancer : npx jiti scripts/test-jour-match.mjs
import assert from "node:assert";
import {
  RECOMPENSES_JOUR_MATCH, analyserCalendrier, buteursDisponiblesMatch,
  choisirMatchVedette,
  cleCoinsJourMatch, clePackJourMatch, defiHebdo, enregistrerPronostic,
  etatJourMatch, evaluerPronostic, normaliserNomButeur,
  prochainSamedi21hParis, reglerPronostics, trierClassementPronos,
  validerPronostic,
} from "../src/lib/jour-match-serveur.ts";

// --- Récompenses de l'ébauche ---
assert.equal(RECOMPENSES_JOUR_MATCH.coinsScoreExact, 100);
assert.equal(RECOMPENSES_JOUR_MATCH.packButeurAlbum, "ligue-1");

// --- Scoring ---
const resultat = { domicile: 2, exterieur: 1,
  buteurs: ["Dembélé", "Greenwood"], source: "test", saisiLe: null };
// Score exact + buteur (accents/casse ignorés) : 40 pts, 100 Coins, pack.
assert.deepEqual(
  evaluerPronostic({ domicile: 2, exterieur: 1, buteur: "dembele" }, resultat),
  { bonResultat: true, scoreExact: true, buteurTrouve: true,
    pointsClassement: 40, coins: 100, packLigue1: true });
// Bon résultat seul : 10 pts, aucune récompense Coins/pack.
assert.deepEqual(
  evaluerPronostic({ domicile: 3, exterieur: 0, buteur: null }, resultat),
  { bonResultat: true, scoreExact: false, buteurTrouve: false,
    pointsClassement: 10, coins: 0, packLigue1: false });
// Mauvais résultat mais buteur trouvé : 10 pts + pack, pas de Coins.
assert.deepEqual(
  evaluerPronostic({ domicile: 0, exterieur: 2, buteur: "Greenwood" }, resultat),
  { bonResultat: false, scoreExact: false, buteurTrouve: true,
    pointsClassement: 10, coins: 0, packLigue1: true });
// Tout faux : 0.
assert.equal(evaluerPronostic(
  { domicile: 0, exterieur: 0, buteur: "Personne" }, resultat)
  .pointsClassement, 0);
// Nul exact sans buteur : 10 + 20 = 30 pts et les 100 Coins.
const nul = evaluerPronostic({ domicile: 0, exterieur: 0, buteur: null },
  { domicile: 0, exterieur: 0, buteurs: [], source: null, saisiLe: null });
assert.equal(nul.pointsClassement, 30);
assert.equal(nul.coins, 100);
assert.equal(nul.packLigue1, false);
assert.equal(normaliserNomButeur("  Ousmane   Dembélé "), "ousmane dembele");

// --- Validation du pronostic ---
assert.deepEqual(validerPronostic({ domicile: 1, exterieur: 1, buteur: "  " }),
  { domicile: 1, exterieur: 1, buteur: null, buteurId: null });
for (const mauvais of [
  { domicile: 16, exterieur: 0 }, { domicile: -1, exterieur: 0 },
  { domicile: 1.5, exterieur: 0 }, { domicile: "2", exterieur: 0 },
  { domicile: 1, exterieur: 0, buteur: "x".repeat(61) },
]) assert.throws(() => validerPronostic(mauvais), /score|buteur/i);

// --- Calendrier configurable : source obligatoire, rien de deviné ---
const calendrier = analyserCalendrier(JSON.stringify([
  { id: "psg-om-2027-01-16", domicile: "Paris Saint-Germain",
    exterieur: "Marseille", competition: "Ligue 1",
    coupEnvoi: "2027-01-16T20:00:00Z",
    source: "Calendrier officiel (exemple de test)",
    sourceDate: "2026-12-30" },
  { id: "sans-source", domicile: "Lyon", exterieur: "Nice",
    coupEnvoi: "2027-01-17T20:00:00Z" }, // ignoré : pas de source
  { id: "meme-club", domicile: "Lyon", exterieur: "Lyon",
    coupEnvoi: "2027-01-17T20:00:00Z", source: "test" }, // ignoré
  { id: "date-invalide", domicile: "Lyon", exterieur: "Nice",
    coupEnvoi: "bientôt", source: "test" }, // ignoré
  "n'importe quoi",
]));
assert.equal(calendrier.length, 1);
assert.equal(calendrier[0].fictif, false);
assert.equal(calendrier[0].albumDomicile, "ligue-1");
assert.equal(calendrier[0].resultat, null);
assert.deepEqual(analyserCalendrier("{json cassé"), []);
assert.deepEqual(analyserCalendrier(undefined), []);

// --- Liste déroulante du buteur : tous les joueurs des deux équipes ---
const effectifsPsgOm = buteursDisponiblesMatch(calendrier[0]);
assert.ok(effectifsPsgOm.length >= 40,
  `effectifs PSG + Marseille trop courts : ${effectifsPsgOm.length}`);
assert.deepEqual([...new Set(effectifsPsgOm.map(b => b.club))],
  ["Paris Saint-Germain", "Marseille"]);
assert.equal(new Set(effectifsPsgOm.map(b => b.id)).size,
  effectifsPsgOm.length);
const dembele = effectifsPsgOm.find(b => b.nom === "Ousmane Dembélé");
assert.ok(dembele, "Dembélé doit être dans l'effectif du PSG");
assert.equal(dembele.club, "Paris Saint-Germain");
assert.ok(effectifsPsgOm.some(b => b.club === "Marseille"
  && /Greenwood/.test(b.nom)), "Greenwood doit être dans l'effectif de Marseille");
assert.ok(!effectifsPsgOm.some(b => /Mbappé/.test(b.nom)),
  "aucun joueur d'une autre équipe dans la liste");
// Choix par identifiant (liste déroulante) : nom canonique retrouvé.
assert.deepEqual(
  validerPronostic({ domicile: 2, exterieur: 1, buteurId: dembele.id },
    effectifsPsgOm),
  { domicile: 2, exterieur: 1, buteur: "Ousmane Dembélé",
    buteurId: dembele.id });
// Ancien client : nom de famille sans ambiguïté rattaché au joueur.
assert.equal(
  validerPronostic({ domicile: 2, exterieur: 1, buteur: "dembele" },
    effectifsPsgOm).buteurId, dembele.id);
// Joueur hors des deux effectifs, identifiant inconnu ou incohérent : refus.
for (const mauvais of [
  { domicile: 1, exterieur: 0, buteur: "Kylian Mbappé" },
  { domicile: 1, exterieur: 0, buteurId: "l1-real-madrid-mbappe" },
  { domicile: 1, exterieur: 0, buteurId: dembele.id, buteur: "Greenwood" },
]) assert.throws(
  () => validerPronostic(mauvais, effectifsPsgOm), /effectifs|correspond/i);
// Résultat saisi au nom de famille, prono au nom complet : trouvé.
assert.equal(evaluerPronostic(
  { domicile: 2, exterieur: 1, buteur: "Ousmane Dembélé" }, resultat)
  .buteurTrouve, true);

// Match vedette : prochain configuré à venir ; passé ignoré ; repli
// défi hebdo étiqueté fictif si rien n'est configuré.
const mercredi = new Date("2026-12-30T11:00:00Z"); // midi à Paris
assert.equal(choisirMatchVedette(calendrier, mercredi).id, "psg-om-2027-01-16");
const repli = choisirMatchVedette([], mercredi);
assert.equal(repli.fictif, true);
assert.match(repli.source, /simulé/);
assert.equal(repli.id, "defi-hebdo-2027-01-02");
assert.equal(repli.coupEnvoi, "2027-01-02T20:00:00.000Z"); // sam. 21 h Paris
// Été (UTC+2) : samedi 21 h Paris = 19 h UTC.
assert.equal(prochainSamedi21hParis(new Date("2026-07-01T10:00:00Z"))
  .toISOString(), "2026-07-04T19:00:00.000Z");
// Samedi après 21 h : on passe au samedi suivant.
assert.equal(defiHebdo(new Date("2027-01-02T21:30:00Z")).id,
  "defi-hebdo-2027-01-09");
// Rotation : deux semaines de suite, pas la même paire.
assert.notEqual(defiHebdo(mercredi).domicile,
  defiHebdo(new Date("2027-01-06T11:00:00Z")).domicile);

// --- Classement : points, puis scores exacts, puis buteurs, puis pseudo ---
const classement = trierClassementPronos([
  { pseudo: "Zoe", moi: false, points: 30, pronos: 2, scoresExacts: 1, buteurs: 0 },
  { pseudo: "Al", moi: true, points: 30, pronos: 2, scoresExacts: 0, buteurs: 2 },
  { pseudo: "Max", moi: false, points: 40, pronos: 1, scoresExacts: 1, buteurs: 1 },
]);
assert.deepEqual(classement.map(l => [l.rang, l.pseudo]),
  [[1, "Max"], [2, "Zoe"], [3, "Al"]]);

// --- Fausse base en mémoire (collections utilisées par le module) ---
function correspond(doc, filtre) {
  return Object.entries(filtre).every(([cle, attendu]) => {
    if (attendu && typeof attendu === "object" && !(attendu instanceof Date)) {
      if ("$ne" in attendu && doc[cle] === attendu.$ne) return false;
      if ("$gte" in attendu && !(doc[cle] >= attendu.$gte)) return false;
      if ("$lt" in attendu && !(doc[cle] < attendu.$lt)) return false;
      return true;
    }
    return String(doc[cle]) === String(attendu);
  });
}
function fausseDb() {
  const collections = new Map();
  const docs = nom => {
    if (!collections.has(nom)) collections.set(nom, []);
    return collections.get(nom);
  };
  return {
    _docs: docs,
    collection: nom => ({
      createIndex: async () => {},
      countDocuments: async f => docs(nom).filter(d => correspond(d, f)).length,
      findOne: async f => docs(nom).find(d => correspond(d, f)) ?? null,
      insertOne: async d => { docs(nom).push({ _id: `id-${docs(nom).length}`, ...d }); },
      find: (f = {}) => {
        let lignes = docs(nom).filter(d => correspond(d, f));
        const curseur = {
          sort: spec => {
            const [[cle, sens]] = Object.entries(spec);
            lignes = [...lignes].sort((a, b) =>
              (a[cle] > b[cle] ? 1 : a[cle] < b[cle] ? -1 : 0) * sens);
            return curseur;
          },
          limit: n => { lignes = lignes.slice(0, n); return curseur; },
          toArray: async () => lignes,
        };
        return curseur;
      },
      updateOne: async (filtre, maj, options = {}) => {
        let doc = docs(nom).find(d => correspond(d, filtre));
        if (!doc) {
          if (!options.upsert) return { matchedCount: 0, modifiedCount: 0 };
          doc = { _id: `id-${docs(nom).length}` };
          for (const [cle, v] of Object.entries(filtre))
            if (!v || typeof v !== "object") doc[cle] = v;
          Object.assign(doc, maj.$setOnInsert ?? {});
          docs(nom).push(doc);
        }
        Object.assign(doc, maj.$set ?? {});
        for (const [cle, v] of Object.entries(maj.$inc ?? {}))
          doc[cle] = (doc[cle] ?? 0) + v;
        return { matchedCount: 1, modifiedCount: 1 };
      },
      findOneAndUpdate: async (filtre, maj) => {
        const doc = docs(nom).find(d => correspond(d, filtre));
        if (!doc) return null;
        for (const [cle, v] of Object.entries(maj.$inc ?? {}))
          doc[cle] = (doc[cle] ?? 0) + v;
        return doc;
      },
    }),
  };
}

// Match configuré (env) avec résultat saisi côté serveur : règlement
// seulement après le coup d'envoi, une seule fois malgré les rejeux.
process.env.JOUR_MATCH_CALENDRIER_JSON = JSON.stringify([{
  id: "test-psg-om", domicile: "Paris Saint-Germain", exterieur: "Marseille",
  competition: "Ligue 1", coupEnvoi: "2027-01-02T20:00:00Z",
  source: "Calendrier de test", sourceDate: "2026-12-30",
  resultat: { domicile: 2, exterieur: 1, buteurs: ["Dembélé"],
    source: "Saisie serveur de test", saisiLe: "2027-01-02T22:00:00Z" },
}]);
const db = fausseDb();
db._docs("utilisateurs").push(
  { _id: "u1", email: "moi@exemple.fr", nom: "Lamand" },
  { _id: "u2", email: "ami@exemple.fr", nom: "Copain" },
  { _id: "u3", email: "test-rival@cardcollector.local", nom: "Test Rival" });
db._docs("amis").push({ de: "moi@exemple.fr", vers: "ami@exemple.fr" });

const avant = new Date("2027-01-01T11:00:00Z");
const apres = new Date("2027-01-03T11:00:00Z");

// Résultat saisi d'avance : ni montré ni réglé avant le coup d'envoi.
const etatAvant = await etatJourMatch(db, "moi@exemple.fr", avant);
assert.equal(etatAvant.match.id, "test-psg-om");
assert.equal(etatAvant.match.resultat, null);
assert.equal(etatAvant.match.ouvert, true);
assert.ok(etatAvant.cartesVedette.length >= 2);
assert.ok(etatAvant.cartesVedette.every(c => c.lienAlbum === "/albums/ligue-1"));
assert.ok(etatAvant.buteursDisponibles.length >= 40);
assert.deepEqual([...new Set(etatAvant.buteursDisponibles.map(b => b.club))],
  ["Paris Saint-Germain", "Marseille"]);

// Un prono par joueur/match, modifiable avant la deadline.
await enregistrerPronostic(db, "moi@exemple.fr",
  { matchId: "test-psg-om", domicile: 1, exterieur: 0, buteur: null }, avant);
const modifie = await enregistrerPronostic(db, "moi@exemple.fr",
  { matchId: "test-psg-om", domicile: 2, exterieur: 1, buteur: "Dembélé" }, avant);
assert.equal(db._docs("pronostics_jour_match").length, 1);
assert.equal(modifie.monPronostic.domicile, 2);
assert.equal(modifie.monPronostic.buteur, "Ousmane Dembélé");
assert.ok(modifie.monPronostic.buteurId);
// Un buteur d'une autre équipe est refusé, sans écraser le prono.
await assert.rejects(
  enregistrerPronostic(db, "moi@exemple.fr",
    { matchId: "test-psg-om", domicile: 1, exterieur: 0,
      buteur: "Kylian Mbappé" }, avant),
  e => e.statut === 400 && /effectifs/.test(e.message));
assert.equal(db._docs("pronostics_jour_match")[0].buteur,
  "Ousmane Dembélé");
await enregistrerPronostic(db, "ami@exemple.fr",
  { matchId: "test-psg-om", domicile: 1, exterieur: 0, buteur: null }, avant);

// Après le coup d'envoi : plus de modification possible.
await assert.rejects(
  enregistrerPronostic(db, "moi@exemple.fr",
    { matchId: "test-psg-om", domicile: 0, exterieur: 0 }, apres),
  e => e.statut === 409);

// Règlement idempotent : rejoué 3 fois, payé une seule fois.
assert.equal((await reglerPronostics(db, apres)).regles, 2);
assert.equal((await reglerPronostics(db, apres)).regles, 0);
assert.equal((await reglerPronostics(db, apres)).regles, 0);
const transactions = db._docs("transactions_coins")
  .filter(t => t.cle === cleCoinsJourMatch("test-psg-om", "moi@exemple.fr"));
assert.equal(transactions.length, 1);
assert.equal(transactions[0].montant, 100);
// Solde : 500 de bienvenue + 100 du score exact, pas un Coin de plus.
assert.equal(db._docs("portefeuilles")
  .find(p => p.email === "moi@exemple.fr").solde, 600);
const packs = db._docs("bonus_packs")
  .filter(p => p.cle === clePackJourMatch("test-psg-om", "moi@exemple.fr"));
assert.equal(packs.length, 1);
assert.equal(packs[0].album, "ligue-1");
assert.equal(packs[0].consommes, 0);
// L'ami (bon résultat seul) : aucun Coins, aucun pack.
assert.equal(db._docs("transactions_coins")
  .filter(t => t.email === "ami@exemple.fr").length, 0);
assert.equal(db._docs("bonus_packs")
  .filter(p => p.email === "ami@exemple.fr").length, 0);

// Classements global et amis : pseudos seulement, jamais d'e-mail.
const etatApres = await etatJourMatch(db, "moi@exemple.fr", apres);
assert.deepEqual(etatApres.classement.global.map(l => [l.pseudo, l.points]),
  [["Lamand", 40], ["Copain", 10]]);
assert.deepEqual(etatApres.classement.amis.map(l => l.pseudo),
  ["Lamand", "Copain"]);
assert.ok(!JSON.stringify(etatApres).includes("@exemple.fr"));
assert.equal(etatApres.mesReglements.length, 1);
assert.equal(etatApres.mesReglements[0].evaluation.coins, 100);
assert.equal(etatApres.mesReglements[0].evaluation.packLigue1, true);

delete process.env.JOUR_MATCH_CALENDRIER_JSON;
console.log("test-jour-match : OK (scoring, effectifs buteur, calendrier, défi hebdo, "
  + "deadline, règlement idempotent, classements)");
