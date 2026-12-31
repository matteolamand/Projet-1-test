// Tests « Coup d'envoi » entraînement : règles pures du prototype
// + serveur sur fausse base en mémoire. Lancer :
// npx -y jiti scripts/test-coup-denvoi.mjs
import assert from "node:assert";
import { ObjectId } from "mongodb";
import {
  COMPOSITION_DECK, CONDITIONS_COUP, bilanCoup, conditionParId,
  coutCoup, joueOrdinateurCoup, mainDepart, puissanceBase,
  puissancesCoup, versCarteCoup,
} from "../src/lib/coup-denvoi.ts";
import {
  demarrerMatchCoup, enregistrerDeckCoup, etatCoup,
  repondrePropositionCoup, toutDonnerCoup, validerTourCoup,
} from "../src/lib/coup-denvoi-serveur.ts";
import { ALBUMS } from "../src/lib/albums.ts";
import { joueurDepuisCarte } from "../src/lib/ballon-serveur.ts";

let ok = 0;
const verifie = (nom, fn) => { fn(); ok++; console.log("✓", nom); };
const carte = (posteCode, statut, niveauCarte = 1, club = "A",
  pays = "France", id = Math.random().toString()) => ({
  carteId: id, joueur: id, club, pays, posteCode, statut, niveauCarte,
  album: "demo",
});

verifie("coût/puissance du prompt + bonus niveau +0 à +3", () => {
  assert.deepEqual(["effectif", "confirme", "star", "icone", "legende"]
    .map(s => [coutCoup(carte("M", s)), puissanceBase(carte("M", s))]),
    [[1, 2], [2, 4], [4, 8], [5, 11], [6, 14]]);
  assert.equal(puissanceBase(carte("M", "effectif", 8)), 5);
  assert.equal(puissanceBase(carte("M", "legende", 7)), 17);
});
verifie("mauvais poste -3, collectif max +3, pouvoirs de poste", () => {
  const g = carte("G", "confirme", 1, "A", "France", "g");
  const d1 = carte("D", "effectif", 1, "A", "France", "d1");
  const d2 = carte("D", "effectif", 1, "B", "Espagne", "d2");
  const [a] = puissancesCoup([g, d1, d2], [], 0, null);
  // g: 4 + collectif 1 (d1) + gardien 4 = 9
  // d1: 2 + collectif 1 + charnière 2 = 5 ; d2: 2 + charnière 2 = 4
  assert.deepEqual(a, [9, 5, 4]);
  const att = carte("A", "star", 1, "A", "France", "att");
  const [b] = puissancesCoup([att], [], 0, null);
  assert.equal(b[0], 8 - 3); // mauvais poste, zone non menée
});
verifie("milieu +1 aux autres, attaquant +3 si zone menée", () => {
  const m = carte("M", "effectif", 1, "A", "France", "m");
  const a1 = carte("A", "effectif", 1, "B", "Espagne", "a1");
  const adv = carte("A", "star", 1, "C", "Italie", "adv");
  const [a, b] = puissancesCoup([m, a1], [adv], 2, null);
  // m: 2-3 mauvais poste +1 (pas d'autre milieu) -> 0, puis pas attaquant
  // a1: 2 +1 milieu = 3, zone menée (3<8) +3 = 6 ; adv: 8
  assert.deepEqual(a, [0, 6]); assert.deepEqual(b, [8]);
});
verifie("conditions du prototype", () => {
  assert.equal(CONDITIONS_COUP.length, 7);
  const derby = conditionParId("derby");
  const x = carte("M", "effectif", 1, "A", "France", "x");
  const y = carte("M", "effectif", 1, "B", "France", "y");
  const [a] = puissancesCoup([x, y], [], 1, derby);
  assert.equal(a[0], 2 + 1 + 1 + 3); // collectif + milieu + derby
  assert.equal(conditionParId("terrain-lourd").max, 3);
  const pluie = conditionParId("pluie");
  const [p] = puissancesCoup([carte("A", "star", 1, "A", "F", "p")], [], 2, pluie);
  assert.equal(p[0], 6);
});
verifie("bilan : 2 zones, égalité départagée par la puissance", () => {
  const fort = [carte("M", "legende", 8, "A", "F", "f")];
  const faible = [carte("M", "effectif", 1, "B", "E", "w")];
  let b = bilanCoup([fort, faible, []], [faible, fort, []], [], 7);
  assert.equal(b.zonesMoi, 1); assert.equal(b.zonesAdversaire, 1);
  assert.equal(b.resultat, -1); // zones égales, puissance adverse supérieure
  b = bilanCoup([fort, [], []], [faible, [], []], [], 7);
  assert.equal(b.resultat, 1);
});
verifie("main de départ : 4 cartes dont une coût 1", () => {
  const deck = COMPOSITION_DECK.map((p, i) =>
    carte(p, i === 5 ? "effectif" : "star", 1, "A", "F", `c${i}`));
  const { main, deck: reste } = mainDepart(deck);
  assert.equal(main.length, 4); assert.equal(reste.length, 7);
  assert.ok(main.some(c => coutCoup(c) === 1));
});
verifie("ordinateur : énergie du tour et max par zone respectés", () => {
  const mainIA = COMPOSITION_DECK.map((p, i) =>
    carte(p, "effectif", 1, "A", "F", `ia${i}`));
  const zonesIA = [[], [], []];
  const poses = joueOrdinateurCoup({ tour: 3, mainIA, zonesIA,
    zonesMoi: [[], [], []], conditions: ["terrain-lourd", null, null],
    aleatoire: () => 0.5 });
  assert.ok(poses.reduce((s, p) => s + coutCoup(p.carte), 0) <= 3);
  assert.ok(zonesIA[0].length <= 3);
});

// --- Serveur sur fausse base ----------------------------------------------
function fausseDb() {
  const collections = new Map();
  const coll = nom => {
    if (!collections.has(nom)) collections.set(nom, []);
    const docs = collections.get(nom);
    const correspond = (doc, filtre) => Object.entries(filtre)
      .every(([cle, cond]) => {
        if (cond && typeof cond === "object" && "$ne" in cond)
          return doc[cle] !== cond.$ne;
        return String(doc[cle]) === String(cond);
      });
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

// Collection réelle : une carte par slot de la composition.
const pool = ALBUMS.filter(a => a.actif && a.id !== "coachs")
  .flatMap(a => a.cartes)
  .map(c => versCarteCoup(joueurDepuisCarte(c, 1))).filter(Boolean);
const deckIds = [];
{
  const utilises = new Set();
  for (const poste of COMPOSITION_DECK) {
    const c = pool.find(x => x.posteCode === poste
      && !utilises.has(x.carteId) && x.statut === "effectif")
      ?? pool.find(x => x.posteCode === poste && !utilises.has(x.carteId));
    utilises.add(c.carteId); deckIds.push(c.carteId);
  }
}
const db = fausseDb();
for (const carteId of deckIds)
  await db.collection("exemplaires").insertOne({
    _id: new ObjectId(), email: "test@example.fr", carteId,
    nombre: 1, saison: "2025-2026",
  });

const etat = await etatCoup(db, "test@example.fr");
verifie("état : collection et suggestion 1G 3D 4M 3A", () => {
  assert.equal(etat.collection.length, 11);
  assert.equal(etat.suggestion.length, 11);
});
await assert.rejects(
  enregistrerDeckCoup(db, "test@example.fr", [...deckIds].reverse()),
  /1 gardien/);
console.log("✓ deck mauvaise composition refusé"); ok++;
await enregistrerDeckCoup(db, "test@example.fr", deckIds);

let graine = 42;
const rng = () => { graine = (graine * 1103515245 + 12345) % 2147483648;
  return graine / 2147483648; };
let match = await demarrerMatchCoup(db, "test@example.fr", rng);
verifie("départ : tour 1, main 4, conditions cachées sauf défense", () => {
  assert.equal(match.tour, 1);
  assert.equal(match.main.length, 4);
  assert.ok(match.zones[0].condition);
  assert.equal(match.zones[1].condition, null);
  assert.equal(match.zones[2].condition, null);
  assert.equal(match.mainAdversaire, 4);
});
await assert.rejects(toutDonnerCoup(db, "test@example.fr", rng),
  /pas disponible/);
console.log("✓ Tout donner refusé avant le tour 3"); ok++;
await assert.rejects(validerTourCoup(db, "test@example.fr",
  match.main.slice(0, 2).map(c => ({ carteId: c.carteId, zone: 0 })), rng),
  /Énergie|Zone pleine/);
console.log("✓ pose au-delà de l'énergie refusée"); ok++;

// Partie complète : je pose une carte abordable par tour si possible.
for (let tour = 1; tour <= 6 && !match.fini; tour++) {
  if (match.propositionIA)
    match = await repondrePropositionCoup(db, "test@example.fr", true);
  const abordable = match.main.find(c => coutCoup(c) <= match.tour);
  const poses = abordable
    ? [{ carteId: abordable.carteId,
        zone: { G: 0, D: 0, M: 1, A: 2 }[abordable.posteCode] }]
    : [];
  match = await validerTourCoup(db, "test@example.fr", poses, rng);
}
verifie("partie complète en 6 tours, résultat et points", () => {
  assert.equal(match.fini, true);
  assert.ok(["victoire", "nul", "defaite"].includes(match.resultat));
  assert.ok(Math.abs(match.gain) <= 4);
  assert.ok(match.totalPoints >= 0);
});
const etat2 = await etatCoup(db, "test@example.fr");
verifie("points comptés une fois, plus de partie en cours", () => {
  assert.equal(etat2.totalPoints, match.totalPoints);
  assert.equal(etat2.match, null);
});

console.log(`\n${ok} vérifications Coup d'envoi OK`);
