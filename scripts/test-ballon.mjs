// Tests « Le ballon » étape 1 (ordinateur) : logique pure, serveur
// autoritaire sur fausse base en mémoire (aucun secret, aucune
// production), comptes de questions par catégorie.
// Lancer : npx -y jiti scripts/test-ballon.mjs
import assert from "node:assert";
import { ObjectId } from "mongodb";
import {
  FORMATIONS, MODES_BALLON, choixOrdinateur,
  choixParDefaut, collectifJoueur, divisionBallon, famillePoste,
  noteJoueur, notesEquipe, resoudreManche,
} from "../src/lib/ballon.ts";
import {
  abandonnerBallon, avancerBallon, choisirJoueurBallon,
  demarrerMatchBallon, enregistrerEquipeBallon, etatBallon,
  repondreBallon, statistiquesCategoriesBallon,
} from "../src/lib/ballon-serveur.ts";
import { genererQuestionBallon, phraseContexte }
  from "../src/lib/ballon-questions.ts";
import { MODES_DUEL } from "../src/lib/duels-serveur.ts";
import { ALBUMS } from "../src/lib/albums.ts";

let ok = 0;
const verifie = (nom, fn) => { fn(); ok++; console.log("✓", nom); };

// --- Logique pure : notes ---------------------------------------------------
const joueur = (statut, niveauCarte, poste = "Milieu", club = "A", pays = "France") =>
  ({ carteId: "x", joueur: "X", club, pays, poste, statut, niveauCarte, album: "ligue-1" });
verifie("note = base + niveau - 1 (table du prompt, niveau 8)", () => {
  assert.equal(noteJoueur(joueur("effectif", 8), "milieu", 0).note, 75);
  assert.equal(noteJoueur(joueur("confirme", 8), "milieu", 0).note, 83);
  assert.equal(noteJoueur(joueur("star", 8), "milieu", 0).note, 91);
  assert.equal(noteJoueur(joueur("icone", 8), "milieu", 0).note, 97);
  assert.equal(noteJoueur(joueur("legende", 8), "milieu", 0).note, 99);
  assert.equal(noteJoueur(joueur("effectif", 1), "milieu", 0).note, 68);
});
verifie("mauvais poste -10, gardien hors poste aussi", () => {
  assert.equal(noteJoueur(joueur("star", 1, "Attaquant"), "defense", 0).note, 74);
  assert.equal(noteJoueur(joueur("star", 1, "Attaquant"), "gardien", 0).note, 74);
  assert.equal(noteJoueur(joueur("star", 1, "Gardien"), "attaque", 0).note, 74);
  assert.equal(noteJoueur(joueur("star", 1, "Gardien"), "gardien", 0).note, 84);
  assert.equal(famillePoste("Défenseur central"), "defense");
  assert.equal(famillePoste("Ailier droit"), "attaque");
  assert.equal(famillePoste("Entraîneur"), null);
});
verifie("collectif +1/coéquipier même club OU même pays, max +3", () => {
  const eq = [
    joueur("effectif", 1, "Milieu", "PSG", "France"),
    joueur("effectif", 1, "Milieu", "PSG", "France"), // club+pays = 1
    joueur("effectif", 1, "Milieu", "OM", "France"), // pays
    joueur("effectif", 1, "Milieu", "PSG", "Espagne"), // club
    joueur("effectif", 1, "Milieu", "Real", "Espagne"), // rien
    joueur("effectif", 1, "Milieu", "PSG", "Italie"), // club (4e, plafonné)
  ];
  assert.equal(collectifJoueur(eq, 0), 3);
  assert.equal(collectifJoueur(eq.slice(0, 4), 0), 3);
  assert.equal(collectifJoueur(eq.slice(0, 3), 0), 2);
  assert.equal(collectifJoueur([eq[0], eq[4]], 0), 0);
});
verifie("formations : 11 postes, 1 gardien", () => {
  for (const [nom, postes] of Object.entries(FORMATIONS)) {
    assert.equal(postes.length, 11, nom);
    assert.equal(postes.filter(p => p.ligne === "gardien").length, 1, nom);
  }
});
verifie("sans choix : restant le moins fort", () => {
  assert.equal(choixParDefaut([80, 65, 90, 65], [0, 1, 2, 3]), 1);
  assert.equal(choixParDefaut([80, 65, 90], [0, 2]), 0);
});
verifie("IA : plus fort en camp/fin, tiers médian au milieu", () => {
  const notes = [60, 70, 80, 90];
  assert.equal(choixOrdinateur(notes, [0, 1, 2, 3], 1, 0, () => 0), 3);
  assert.equal(choixOrdinateur(notes, [0, 1, 2, 3], 0, 9, () => 0), 3);
  assert.ok([1, 2].includes(choixOrdinateur(notes, [0, 1, 2, 3], 0, 0, () => 0.99)));
});

// --- Logique pure : manches -------------------------------------------------
verifie("but : 2 avances depuis le milieu, retour au milieu", () => {
  let r = resoudreManche({ position: 0, noteMoi: 80, noteAdversaire: 70,
    justeMoi: true, justeAdversaire: false, tempsMoiMs: 3000, tempsAdversaireMs: null });
  assert.equal(r.nouvellePosition, 1); assert.equal(r.but, null);
  r = resoudreManche({ position: 1, noteMoi: 80, noteAdversaire: 70,
    justeMoi: true, justeAdversaire: true, tempsMoiMs: 3000, tempsAdversaireMs: 4000 });
  assert.equal(r.but, "moi"); assert.equal(r.nouvellePosition, 0);
  r = resoudreManche({ position: -1, noteMoi: 60, noteAdversaire: 90,
    justeMoi: false, justeAdversaire: true, tempsMoiMs: null, tempsAdversaireMs: 2000 });
  assert.equal(r.but, "adversaire"); assert.equal(r.nouvellePosition, 0);
});
verifie("aucune réponse juste : ballon immobile même si forces différentes", () => {
  const r = resoudreManche({ position: 1, noteMoi: 99, noteAdversaire: 58,
    justeMoi: false, justeAdversaire: false, tempsMoiMs: 1000, tempsAdversaireMs: 1000 });
  assert.equal(r.gagnant, null); assert.equal(r.nouvellePosition, 1);
  assert.equal(r.raison, "aucune-juste");
});
verifie("égalité de force : juste la plus rapide gagne", () => {
  // 80+15 contre 95+15 : pas égal. Égalité : 80+15 = 95+0 mais adv faux…
  // cas réel : les deux justes, notes égales, temps départage.
  let r = resoudreManche({ position: 0, noteMoi: 80, noteAdversaire: 80,
    justeMoi: true, justeAdversaire: true, tempsMoiMs: 2500, tempsAdversaireMs: 6000 });
  assert.equal(r.gagnant, "moi"); assert.equal(r.raison, "rapidite");
  // Une seule juste mais forces égales (note inférieure de 15) : elle gagne.
  r = resoudreManche({ position: 0, noteMoi: 70, noteAdversaire: 85,
    justeMoi: true, justeAdversaire: false, tempsMoiMs: 9000, tempsAdversaireMs: null });
  assert.equal(r.forceMoi, r.forceAdversaire); assert.equal(r.gagnant, "moi");
  // Force supérieure malgré réponse fausse contre juste plus faible :
  // 99+0 > 70+15, le gagnant avance (une réponse est juste).
  r = resoudreManche({ position: 0, noteMoi: 99, noteAdversaire: 70,
    justeMoi: false, justeAdversaire: true, tempsMoiMs: null, tempsAdversaireMs: 1000 });
  assert.equal(r.gagnant, "moi");
});
verifie("récompenses = duel quiz, divisions Bronze/Argent/Or", () => {
  for (const niveau of ["facile", "intermediaire", "difficile"]) {
    assert.equal(MODES_BALLON[niveau].coinsVictoire, MODES_DUEL[niveau].coinsVictoire);
    assert.equal(MODES_BALLON[niveau].coinsNul, MODES_DUEL[niveau].coinsNul);
    assert.equal(MODES_BALLON[niveau].coinsDefaite, MODES_DUEL[niveau].coinsDefaite);
    assert.equal(MODES_BALLON[niveau].packsVictoire, MODES_DUEL[niveau].packsVictoire);
    assert.equal(MODES_BALLON[niveau].pointsCommunsVictoire, MODES_DUEL[niveau].pointsCommunsVictoire);
  }
  assert.equal(MODES_BALLON.facile.probaJusteIA, 0.45);
  assert.equal(MODES_BALLON.intermediaire.probaJusteIA, 0.65);
  assert.equal(MODES_BALLON.difficile.probaJusteIA, 0.80);
  assert.equal(divisionBallon(0).nom, "Bronze");
  assert.equal(divisionBallon(10).nom, "Argent");
  assert.equal(divisionBallon(30).nom, "Or");
});
// --- Audit couverture données + questions liées aux joueurs ---------------
const stats = statistiquesCategoriesBallon();
console.log("Couverture données joueurs :", stats);
verifie("audit : lieu de naissance et pied fort absents (désactivés)", () => {
  assert.equal(stats.lieuNaissance, 0);
  assert.equal(stats.piedFort, 0);
  assert.ok(stats.dateNaissance > 1000 && stats.nationalite > 3000);
  assert.ok(stats.numero > 3000 && stats.carriereDeuxClubs > 500);
});
verifie("générateur : 4 réponses uniques, une bonne, explication, équité", () => {
  const pool = ALBUMS.filter(a => a.actif && a.id !== "coachs")
    .flatMap(a => a.cartes).slice(0, 800).map(c => ({
      carteId: c.id, joueur: c.joueur, club: c.club,
      pays: c.info?.nationalite, poste: c.poste ?? c.info?.poste,
      statut: "effectif", niveauCarte: 1, album: c.album,
      numeroMaillot: c.numeroMaillot,
      dateNaissance: c.info?.dateNaissance,
      carriereClubs: c.info?.carriere?.map(e => e.club),
    }));
  let graineQ = 7;
  const rngQ = () => { graineQ = (graineQ * 1103515245 + 12345) % 2147483648;
    return graineQ / 2147483648; };
  const compteurs = { moi: 0, adversaire: 0 };
  const types = ["identite", "parcours", "face-a-face", "profil"];
  const cibles = { moi: 0, adversaire: 0, deux: 0 };
  for (let i = 0; i < 220; i++) {
    const moi = pool[Math.floor(rngQ() * pool.length)];
    const adv = pool[Math.floor(rngQ() * pool.length)];
    const q = genererQuestionBallon({ type: types[i % 4], moi,
      adversaire: adv, pool, compteurs, aleatoire: rngQ });
    assert.equal(q.reponses.length, 4, q.question);
    assert.equal(new Set(q.reponses.map(r => r.toLowerCase())).size, 4,
      `réponses en double : ${q.question} ${q.reponses}`);
    assert.ok(q.bonne >= 0 && q.bonne < 4);
    assert.ok(q.explication.length > 10);
    assert.ok(!/pied|né à|formé/.test(q.question),
      `question désactivée générée : ${q.question}`);
    cibles[q.cible]++;
    if (q.cible !== "adversaire") compteurs.moi++;
    if (q.cible !== "moi") compteurs.adversaire++;
  }
  console.log("Cibles sur 220 questions :", cibles, compteurs);
  assert.ok(Math.abs(compteurs.moi - compteurs.adversaire) <= 2,
    "équité des cibles");
  assert.equal(phraseContexte(0, "A", "B"),
    "Milieu de terrain : A vient au duel avec B.");
});

// --- Serveur sur fausse base ------------------------------------------------
const get = (doc, chemin) => chemin.split(".").reduce((o, k) => o?.[k], doc);
function correspond(doc, filtre) {
  return Object.entries(filtre).every(([cle, cond]) => {
    if (cle === "$or") return cond.some(f => correspond(doc, f));
    if (cle === "$and") return cond.every(f => correspond(doc, f));
    const v = get(doc, cle);
    if (cond && typeof cond === "object" && !(cond instanceof Date)
      && !(cond instanceof ObjectId) && !Array.isArray(cond))
      return Object.entries(cond).every(([op, att]) => {
        if (op === "$exists") return (v !== undefined) === att;
        if (op === "$ne") return String(v) !== String(att);
        if (op === "$gte") return v >= att;
        if (op === "$lt") return v < att;
        if (op === "$in") return att.includes(v);
        throw new Error("opérateur non géré " + op);
      });
    return String(v) === String(cond);
  });
}
function fausseDb() {
  const collections = new Map();
  const coll = nom => {
    if (!collections.has(nom)) collections.set(nom, []);
    const docs = collections.get(nom);
    return {
      docs,
      find: (filtre = {}, opts = {}) => {
        let res = docs.filter(d => correspond(d, filtre));
        const curseur = {
          sort: tri => { const [[k, sens]] = Object.entries(tri);
            res = [...res].sort((a, b) => (a[k] > b[k] ? sens : -sens));
            return curseur; },
          limit: n => { res = res.slice(0, n); return curseur; },
          toArray: async () => res.map(d => ({ ...d })),
        };
        return curseur;
      },
      findOne: async (filtre = {}) =>
        docs.find(d => correspond(d, filtre)) ?? null,
      insertOne: async doc => {
        doc._id ??= new ObjectId();
        if (doc.cle && docs.some(d => d.cle === doc.cle))
          throw new Error("duplicate cle");
        docs.push(doc);
        return { insertedId: doc._id };
      },
      insertMany: async ds => { for (const d of ds) await coll(nom).insertOne(d); },
      updateOne: async (filtre, maj, opts = {}) => {
        let doc = docs.find(d => correspond(d, filtre));
        if (!doc) {
          if (!opts.upsert) return { modifiedCount: 0, matchedCount: 0 };
          doc = { _id: new ObjectId(), ...filtre };
          for (const [k, v] of Object.entries(maj.$setOnInsert ?? {})) doc[k] = v;
          for (const [k, v] of Object.entries(maj.$set ?? {})) doc[k] = v;
          docs.push(doc);
          return { modifiedCount: 0, matchedCount: 0, upsertedCount: 1 };
        }
        for (const [k, v] of Object.entries(maj.$set ?? {})) doc[k] = v;
        for (const [k, v] of Object.entries(maj.$inc ?? {}))
          doc[k] = (doc[k] ?? 0) + v;
        return { modifiedCount: 1, matchedCount: 1 };
      },
      findOneAndUpdate: async (filtre, maj) => {
        const doc = docs.find(d => correspond(d, filtre));
        if (!doc) return null;
        for (const [k, v] of Object.entries(maj.$inc ?? {}))
          doc[k] = (doc[k] ?? 0) + v;
        return { ...doc };
      },
      countDocuments: async (filtre = {}) =>
        docs.filter(d => correspond(d, filtre)).length,
    };
  };
  return { collection: coll, _collections: collections };
}

const db = fausseDb();
const email = "test-ballon@cardcollector.local";
await db.collection("utilisateurs").insertOne({ email, nom: "Test Ballon" });
// 11 cartes réelles des albums actifs, aux bons postes.
const ldc = ALBUMS.find(a => a.id === "ligue-des-champions").cartes;
const parLigne = { gardien: [], defense: [], milieu: [], attaque: [] };
for (const c of ldc) {
  const ligne = famillePoste(c.poste ?? c.info?.poste);
  if (ligne && parLigne[ligne].length < 6) parLigne[ligne].push(c);
}
const mesCartes = [parLigne.gardien[0], ...parLigne.defense.slice(0, 4),
  ...parLigne.milieu.slice(0, 3), ...parLigne.attaque.slice(0, 3)];
assert.equal(mesCartes.length, 11);
for (const c of mesCartes)
  await db.collection("exemplaires").insertOne({
    email, carteId: c.id, album: c.album, nombre: 6, niveau: 3,
    saison: "2025-2026" });

const etat0 = await etatBallon(db, email);
verifie("état : collection, suggestion de 11, division Bronze", () => {
  assert.equal(etat0.collection.length, 11);
  assert.equal(etat0.suggestion.length, 11);
  assert.equal(etat0.division.nom, "Bronze");
  assert.equal(etat0.recompensesRestantesAujourdhui, 3);
});
await enregistrerEquipeBallon(db, email, "4-3-3", mesCartes.map(c => c.id));

let graine = 42;
const rng = () => { graine = (graine * 1103515245 + 12345) % 2147483648;
  return graine / 2147483648; };
let maintenant = Date.now();
let match = await demarrerMatchBallon(db, email, "facile", maintenant, rng);
verifie("démarrage : phase choix, catégorie affichée, aucun secret envoyé", () => {
  assert.equal(match.phase, "choix");
  assert.ok(match.categorie);
  assert.equal(match.equipeIA.length, 11);
  const json = JSON.stringify(match);
  assert.ok(!json.includes('"bonne"'), "bonne réponse fuitée");
  assert.ok(!json.includes("choixIA") && !json.includes("reponseIA"));
  assert.equal(match.position, 0);
});
for (let manche = 0; manche < 11; manche++) {
  const restant = match.equipe.map((_, i) => i)
    .find(i => !match.utilisesMoi.includes(i));
  maintenant += 1000;
  match = await choisirJoueurBallon(db, email, restant, maintenant, rng);
  assert.equal(match.phase, "question");
  assert.equal(match.question.reponses.length, 4);
  assert.ok(match.contexte?.includes("vient au duel avec"));
  assert.equal(match.duelJoueurs.length, 2);
  assert.ok(match.duelJoueurs.every(j =>
    !("club" in j) && !("pays" in j) && !("poste" in j)
    && !("numeroMaillot" in j)), "infos cachées pendant la question");
  assert.ok(!JSON.stringify(match).includes('"bonne"'));
  maintenant += 3000;
  match = await repondreBallon(db, email, 0, maintenant, rng);
  assert.equal(match.phase, "revelation");
  assert.ok(match.derniereManche.bonneReponse);
  assert.ok(match.derniereManche.explication);
  maintenant += 4000;
  match = await avancerBallon(db, email, maintenant, rng);
}
verifie("match complet : 11 manches, résultat, récompense idempotente", async () => {});
assert.equal(match.phase, "termine");
assert.ok(["victoire", "nul", "defaite"].includes(match.resultat));
assert.equal(match.historique.length, 11);
assert.ok(match.recompenses.recompense);
assert.ok([60, 30, 20].includes(match.recompenses.coins));
const txCoins = db._collections.get("transactions_coins")
  .filter(t => t.source === "ballon");
assert.equal(txCoins.length, 1);
match = await avancerBallon(db, email, maintenant + 60000, rng);
assert.equal(db._collections.get("transactions_coins")
  .filter(t => t.source === "ballon").length, 1, "double crédit Coins");
console.log("✓ match terminé :", match.resultat,
  `${match.butsMoi}-${match.butsIA}`, "| récompense", match.recompenses);

// Anti-répétition : le match suivant ne répète aucune question.
const ids1 = new Set(db._collections.get("ballon_matchs")[0].questionIds);
maintenant += 1000;
let match2 = await demarrerMatchBallon(db, email, "facile", maintenant, rng);
const doc2 = db._collections.get("ballon_matchs").at(-1);
assert.ok(doc2.questionIds.slice(ids1.size)
  .every(id => !ids1.has(id)),
  "question répétée d'un match à l'autre");
console.log("✓ anti-répétition sur les 10 derniers matchs");

// Chronos serveur : choix expiré = moins fort restant, question expirée
// = pas de réponse, révélation 4 s incompressible.
maintenant += 8000;
match2 = await avancerBallon(db, email, maintenant, rng);
assert.equal(match2.phase, "question");
const notes = match2.notesMoi;
assert.equal(notes[match2.choixMoi], Math.min(...notes));
maintenant += 15000;
match2 = await avancerBallon(db, email, maintenant, rng);
assert.equal(match2.phase, "revelation");
assert.equal(match2.derniereManche.justeMoi, false);
const tropTot = await avancerBallon(db, email, maintenant + 1000, rng);
assert.equal(tropTot.phase, "revelation", "révélation sautée trop tôt");
console.log("✓ chronos serveur 8 s / 15 s / 4 s");
await abandonnerBallon(db, email);

console.log(`\n${ok} vérifications pures + scénario serveur : OK`);
