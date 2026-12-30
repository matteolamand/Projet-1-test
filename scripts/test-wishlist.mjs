// Tests wishlist + échanges encadrés : règles pures et intégration sur
// une fausse base en mémoire (aucun secret, aucune production touchée).
// Vérifie : wishlist idempotente bornée, recherche catalogue sans
// accents, amis possédant un doublon wishlist, échange amis seulement /
// doublons seulement / même catégorie / aucune contrepartie, limites
// anti multi-compte, acceptation idempotente sans perte d'exemplaires.
import assert from "node:assert";
import { ObjectId } from "mongodb";
import { ALBUMS } from "../src/lib/albums.ts";
import {
  LIMITES_COMMUNAUTE, ajouterWishlist, champContrepartieInterdite,
  filtrerCatalogue, listerCommunaute, proposerEchange, raisonEchangeImpossible,
  raisonLimiteEchange, raisonWishlistImpossible, rechercherCatalogue,
  repondreEchange, retirerWishlist, suivreJoueur,
} from "../src/lib/communaute-serveur.ts";

// --- Règles pures : échange encadré ---
const base = {
  memeJoueur: false, memeCarte: false, stockOfferte: 2, stockDemandee: 3,
  possedeDemandee: false, ami: true, categorieOfferte: "effectif",
  categorieDemandee: "effectif", destinatairePossedeOfferte: false,
};
assert.equal(raisonEchangeImpossible(base), null, "échange valide");
assert.match(raisonEchangeImpossible({ ...base, memeJoueur: true }), /toi-même/);
assert.match(raisonEchangeImpossible({ ...base, ami: false }), /amis/);
assert.match(raisonEchangeImpossible({ ...base, memeCarte: true }), /différentes/);
assert.match(
  raisonEchangeImpossible({ ...base, categorieDemandee: "star" }),
  /même catégorie.*Effectif.*Star/);
assert.match(raisonEchangeImpossible({ ...base, stockOfferte: 1 }), /en double/);
assert.match(raisonEchangeImpossible({ ...base, stockDemandee: 1 }), /en double/);
assert.match(raisonEchangeImpossible({ ...base, possedeDemandee: true }), /déjà/);
assert.match(
  raisonEchangeImpossible({ ...base, destinatairePossedeOfferte: true }),
  /ami possède déjà/);

// --- Règles pures : wishlist ---
const wl = {
  carteConnue: true, dejaPossedee: false, dejaDansWishlist: false,
  tailleWishlist: 0,
};
assert.equal(raisonWishlistImpossible(wl), null);
assert.match(raisonWishlistImpossible({ ...wl, carteConnue: false }), /inconnue/);
assert.match(raisonWishlistImpossible({ ...wl, dejaPossedee: true }), /déjà/);
assert.equal(
  raisonWishlistImpossible({
    ...wl, dejaDansWishlist: true, dejaPossedee: true,
    tailleWishlist: LIMITES_COMMUNAUTE.wishlistMax,
  }),
  null, "ré-ajout idempotent même pleine");
assert.match(
  raisonWishlistImpossible({ ...wl, tailleWishlist: LIMITES_COMMUNAUTE.wishlistMax }),
  /pleine/);

// --- Règles pures : limites anti multi-compte ---
const limites = {
  enAttente: 0, enAttenteAvecAmi: 0,
  acceptes24hProposant: 0, acceptes24hDestinataire: 0,
};
assert.equal(raisonLimiteEchange(limites), null);
assert.match(raisonLimiteEchange({
  ...limites, enAttente: LIMITES_COMMUNAUTE.propositionsEnAttenteMax,
}), /en attente maximum/);
assert.match(raisonLimiteEchange({
  ...limites, enAttenteAvecAmi: LIMITES_COMMUNAUTE.propositionsParAmiMax,
}), /par ami/);
assert.match(raisonLimiteEchange({
  ...limites, acceptes24hProposant: LIMITES_COMMUNAUTE.echangesAcceptesPar24hMax,
}), /24 h/);
assert.match(raisonLimiteEchange({
  ...limites, acceptes24hDestinataire: LIMITES_COMMUNAUTE.echangesAcceptesPar24hMax,
}), /24 h/);

// --- Règles pures : aucune contrepartie (revente / euro / Coins) ---
assert.equal(champContrepartieInterdite({ carteOfferte: "x" }), null);
assert.equal(champContrepartieInterdite({ prix: 0, coins: "" }), null);
assert.equal(champContrepartieInterdite({ prix: 5 }), "prix");
assert.equal(champContrepartieInterdite({ Euros: 2 }), "Euros");
assert.equal(champContrepartieInterdite({ coins: 100 }), "coins");

// --- Recherche catalogue pure : accents, club, borne ---
assert.deepEqual(filtrerCatalogue("d"), [], "2 caractères minimum");
assert.ok(filtrerCatalogue("dembele").some(c => c.joueur.includes("Dembélé")),
  "recherche sans accent trouve Dembélé");
assert.ok(filtrerCatalogue("paris saint").length > 0, "recherche par club");
assert.ok(filtrerCatalogue("a").length === 0);
assert.ok(filtrerCatalogue("martin", 5).length <= 5, "résultats bornés");
assert.ok(filtrerCatalogue("dembele").every(c => c.categorieLibelle),
  "catégorie exposée dans les résultats");

// --- Fausse base Mongo minimale (opérateurs utilisés par le service) ---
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
    const valeur = get(doc, cle);
    if (condition && typeof condition === "object" && !(condition instanceof Date)
        && !(condition instanceof ObjectId) && !Array.isArray(condition)) {
      return Object.entries(condition).every(([op, attendu]) => {
        if (op === "$gte") return valeur >= attendu;
        if (op === "$ne") return !egal(valeur, attendu);
        throw new Error(`opérateur non géré ${op}`);
      });
    }
    return egal(valeur, condition);
  });
}
class Collection {
  constructor(nom, docs) { this.nom = nom; this.docs = docs; }
  async createIndex() { return "index"; }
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
    doc._id ??= new ObjectId();
    this.docs.push(doc);
    return { insertedId: doc._id };
  }
  async deleteOne(filtre) {
    const i = this.docs.findIndex(d => correspond(d, filtre));
    if (i < 0) return { deletedCount: 0 };
    this.docs.splice(i, 1);
    return { deletedCount: 1 };
  }
  appliquer(doc, maj, insertion = false) {
    for (const [op, champs] of Object.entries(maj)) {
      for (const [cle, valeur] of Object.entries(champs)) {
        if (op === "$set") set(doc, cle, valeur);
        else if (op === "$setOnInsert") { if (insertion) set(doc, cle, valeur); }
        else if (op === "$inc") set(doc, cle, (get(doc, cle) ?? 0) + valeur);
        else throw new Error(`opérateur non géré ${op}`);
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
}
const collections = new Map();
const db = {
  collection: (nom) => {
    if (!collections.has(nom)) collections.set(nom, new Collection(nom, []));
    return collections.get(nom);
  },
};
const docs = (nom) => db.collection(nom).docs;

// Cartes réelles du catalogue : effectif (même catégorie) + une star.
const toutes = ALBUMS.flatMap(a => a.cartes);
const effectif = toutes.filter(c => c.categorieTirage === "effectif");
const star = toutes.find(c => c.categorieTirage === "star");
const [x, y, z, w, v, u] = effectif;
assert.ok(x && y && z && w && v && u && star, "catalogue suffisant pour les tests");

const A = "a@test.local", B = "b@test.local", C = "c@test.local";
const idA = new ObjectId(), idB = new ObjectId(), idC = new ObjectId();
docs("utilisateurs").push(
  { _id: idA, email: A, nom: "Alice" },
  { _id: idB, email: B, nom: "Bruno" },
  { _id: idC, email: C, nom: "Chloé" },
);
const exemplaire = (email, carte, nombre) => docs("exemplaires").push({
  email, carteId: carte.id, album: carte.album, saison: "2025-2026",
  club: carte.club, joueur: carte.joueur, nombre, niveau: 1,
  categorieTirage: carte.categorieTirage ?? "effectif",
});
const stockDe = (email, carte) =>
  docs("exemplaires").find(e => e.email === email && e.carteId === carte.id)?.nombre ?? 0;
const totalExemplaires = () =>
  docs("exemplaires").reduce((s, e) => s + e.nombre, 0);

exemplaire(A, x, 2); exemplaire(A, w, 2); exemplaire(A, v, 2);
exemplaire(B, y, 2); exemplaire(B, z, 2); exemplaire(B, star, 2);
exemplaire(C, y, 3); // Chloé a aussi le doublon wishlist, mais pas amie

// --- Wishlist : ajout/retrait idempotents, bornes, recherche annotée ---
let res = await ajouterWishlist(db, A, y.id);
assert.deepEqual([res.dejaPresente, res.tailleWishlist], [false, 1]);
res = await ajouterWishlist(db, A, y.id);
assert.deepEqual([res.dejaPresente, res.tailleWishlist], [true, 1],
  "ré-ajout idempotent, pas de doublon");
assert.equal(docs("wishlist").length, 1);
await assert.rejects(() => ajouterWishlist(db, A, x.id), /déjà/,
  "carte possédée refusée en wishlist");
await assert.rejects(() => ajouterWishlist(db, A, "carte-inconnue"), /inconnue/);
const recherche = await rechercherCatalogue(db, A, y.joueur);
const trouvee = recherche.resultats.find(c => c.carteId === y.id);
assert.ok(trouvee?.dansWishlist && !trouvee.possedee, "recherche annotée wishlist");
res = await retirerWishlist(db, A, y.id);
assert.equal(res.retiree, true);
res = await retirerWishlist(db, A, y.id);
assert.equal(res.retiree, false, "retrait idempotent");
await ajouterWishlist(db, A, y.id);

// --- Amis possédant un doublon wishlist : amis seulement ---
let etat = await listerCommunaute(db, A);
assert.equal(etat.maWishlist.length, 1);
assert.deepEqual(etat.maWishlist[0].amisAvecDoublon, [],
  "Bruno/Chloé non suivis : aucun ami avec doublon affiché");
await suivreJoueur(db, A, String(idB), true);
etat = await listerCommunaute(db, A);
assert.deepEqual(
  etat.maWishlist[0].amisAvecDoublon.map(a => a.pseudo), ["Bruno"],
  "seul l'ami suivi avec doublon est montré (pas Chloé)");
assert.ok(!JSON.stringify(etat).includes("@test.local"), "aucun e-mail exposé");

// --- Propositions encadrées ---
await assert.rejects(
  () => proposerEchange(db, A, { joueurId: String(idA), carteOfferte: x.id, carteDemandee: y.id }),
  /toi-même/, "pas d'échange avec soi-même");
await assert.rejects(
  () => proposerEchange(db, A, { joueurId: String(idC), carteOfferte: x.id, carteDemandee: y.id }),
  /amis/, "échange refusé avec un non-ami");
await assert.rejects(
  () => proposerEchange(db, A, { joueurId: String(idB), carteOfferte: x.id, carteDemandee: star.id }),
  /même catégorie/, "catégories différentes refusées");
await assert.rejects(
  () => proposerEchange(db, A, { joueurId: String(idB), carteOfferte: x.id, carteDemandee: y.id, prix: 5 }),
  /aucune revente/, "contrepartie en euros refusée");
await assert.rejects(
  () => proposerEchange(db, A, { joueurId: String(idB), carteOfferte: u.id, carteDemandee: y.id }),
  /en double/, "carte offerte non possédée en double refusée");

const proposition = await proposerEchange(db, A,
  { joueurId: String(idB), carteOfferte: x.id, carteDemandee: y.id });
assert.equal(proposition.dejaPropose, false);
const reproposition = await proposerEchange(db, A,
  { joueurId: String(idB), carteOfferte: x.id, carteDemandee: y.id });
assert.deepEqual(
  [reproposition.dejaPropose, reproposition.echangeId],
  [true, proposition.echangeId], "reproposition idempotente");
// Proposition inverse en double bloquée (Bruno suit Alice d'abord).
await suivreJoueur(db, B, String(idA), true);
await assert.rejects(
  () => proposerEchange(db, B, { joueurId: String(idA), carteOfferte: y.id, carteDemandee: x.id }),
  /déjà proposé/, "pas de proposition inverse en double");

// Limite par ami : 2 en attente max vers Bruno.
await proposerEchange(db, A, { joueurId: String(idB), carteOfferte: w.id, carteDemandee: z.id });
await assert.rejects(
  () => proposerEchange(db, A, { joueurId: String(idB), carteOfferte: v.id, carteDemandee: star.id }),
  /même catégorie/, "catégorie vérifiée avant la limite");
exemplaire(B, u, 2);
await assert.rejects(
  () => proposerEchange(db, A, { joueurId: String(idB), carteOfferte: v.id, carteDemandee: u.id }),
  /par ami/, "3e proposition en attente vers le même ami refusée");

// --- Acceptation : transfert croisé, wishlist nettoyée, idempotente ---
const totalAvant = totalExemplaires();
res = await repondreEchange(db, B, { echangeId: proposition.echangeId, action: "accepter" });
assert.equal(res.statut, "accepte");
assert.equal(stockDe(A, x), 1, "Alice garde sa carte, donne le doublon");
assert.equal(stockDe(A, y), 1, "Alice reçoit la carte wishlist");
assert.equal(stockDe(B, y), 1, "Bruno garde sa carte, donne le doublon");
assert.equal(stockDe(B, x), 1, "Bruno reçoit la carte offerte");
assert.equal(totalExemplaires(), totalAvant, "aucun exemplaire créé ni perdu");
assert.equal(docs("wishlist").filter(wl2 => wl2.email === A).length, 0,
  "carte reçue retirée de la wishlist");
res = await repondreEchange(db, B, { echangeId: proposition.echangeId, action: "accepter" });
assert.equal(res.statut, "accepte", "ré-acceptation idempotente");
assert.equal(totalExemplaires(), totalAvant, "pas de double transfert");
assert.equal(stockDe(A, y), 1);

// --- Stock parti entre proposition et acceptation : rien ne bouge ---
const proposition2 = docs("echanges").find(e =>
  e.de === A && e.carteOfferte === w.id && e.statut === "en-attente");
assert.ok(proposition2, "2e proposition toujours en attente");
docs("exemplaires").find(e => e.email === B && e.carteId === z.id).nombre = 1;
const stocksAvant = [stockDe(A, w), stockDe(A, z), stockDe(B, w), stockDe(B, z)];
await assert.rejects(
  () => repondreEchange(db, B, { echangeId: String(proposition2._id), action: "accepter" }),
  /en double|annulé/, "acceptation refusée si le doublon a disparu");
assert.deepEqual(
  [stockDe(A, w), stockDe(A, z), stockDe(B, w), stockDe(B, z)], stocksAvant,
  "aucun stock touché, aucune carte perdue");
assert.equal(proposition2.statut, "refuse", "proposition clôturée proprement");

// --- Amitié retirée : acceptation bloquée, proposition conservée ---
await ajouterWishlist(db, A, u.id);
const proposition3 = await proposerEchange(db, A,
  { joueurId: String(idB), carteOfferte: v.id, carteDemandee: u.id });
await suivreJoueur(db, A, String(idB), false);
await assert.rejects(
  () => repondreEchange(db, B, { echangeId: proposition3.echangeId, action: "accepter" }),
  /amis/, "plus amis : acceptation bloquée");
assert.equal(
  docs("echanges").find(e => String(e._id) === proposition3.echangeId).statut,
  "en-attente", "proposition conservée si l'amitié revient");
await suivreJoueur(db, A, String(idB), true);
res = await repondreEchange(db, B, { echangeId: proposition3.echangeId, action: "accepter" });
assert.equal(res.statut, "accepte");
assert.equal(stockDe(A, u), 1);
assert.equal(stockDe(A, v), 1, "Alice garde toujours sa carte offerte");

console.log("Wishlist + échanges encadrés OK : wishlist idempotente bornée "
  + `(${LIMITES_COMMUNAUTE.wishlistMax}), recherche catalogue sans accents annotée, `
  + "amis avec doublon wishlist (amis seulement), échange amis/doublons/même "
  + "catégorie, aucune contrepartie, limites anti multi-compte, proposition "
  + "idempotente sans inverse, acceptation idempotente sans perte "
  + "d'exemplaires, stock parti et amitié retirée gérés, aucun e-mail exposé.");
