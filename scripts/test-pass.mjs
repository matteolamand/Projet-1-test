// Tests du Passe premium (2026-12-30) : logique pure uniquement
// (dates Paris, périodes, clés d'idempotence, catalogue), aucun Mongo,
// aucun secret, aucune production touchée.
// Lancer : npx jiti scripts/test-pass.mjs
import assert from "node:assert";
import { DEFS_PASS, PASSE_PREMIUM_EN_PREPARATION, PASS_PREMIUM,
  bornesSemaineParis, cataloguePass, cleReclamation,
  defPassParId, finPremiumPour, instantMinuitParis, libelleRecompense,
  lundiSemaineParis, periodePour, premiumActif }
  from "../src/lib/pass-serveur.ts";

// --- Catalogue : passe en préparation, contenu/prix non figés ---
// Les valeurs internes provisoires ne sont ni affichées ni vendues :
// le catalogue public ne porte ni prix ni durée, achat fermé.
assert.equal(PASSE_PREMIUM_EN_PREPARATION, true);
assert.deepEqual({ ...PASS_PREMIUM }, { prixCoins: 1500, dureeJours: 30 });
const catalogue = cataloguePass(new Date("2026-12-30T11:00:00Z"));
assert.equal(catalogue.premium.enPreparation, true);
assert.equal("prixCoins" in catalogue.premium, false);
assert.equal("dureeJours" in catalogue.premium, false);
const standard = defPassParId("standard-coins-jour");
assert.equal(standard.palier, "standard");
assert.equal(standard.rythme, "quotidien");
assert.deepEqual({ ...standard.recompense }, { type: "coins", montant: 50 });
const packJour = defPassParId("premium-pack-jour");
assert.equal(packJour.palier, "premium");
assert.deepEqual({ ...packJour.recompense }, { type: "pack", montant: 1 });
const pointsSemaine = defPassParId("premium-points-semaine");
assert.equal(pointsSemaine.rythme, "hebdomadaire");
assert.deepEqual({ ...pointsSemaine.recompense }, { type: "points", montant: 100 });
// Missions premium : toutes hebdomadaires, avec objectif vérifiable.
const missions = DEFS_PASS.filter(d => d.type === "mission");
assert.equal(missions.length, 3);
for (const m of missions) {
  assert.equal(m.palier, "premium");
  assert.equal(m.rythme, "hebdomadaire");
  assert.ok(m.objectif >= 1, m.id);
}
// Identifiants uniques (les clés de réclamation en dépendent).
assert.equal(new Set(DEFS_PASS.map(d => d.id)).size, DEFS_PASS.length);
assert.equal(defPassParId("inconnu"), null);
assert.equal(libelleRecompense({ type: "coins", montant: 50 }), "+50 Coins");
assert.equal(libelleRecompense({ type: "pack", montant: 1 }), "+1 pack bonus");
assert.equal(libelleRecompense({ type: "points", montant: 100 }), "+100 Points");

// --- Lundi de semaine, heure de Paris ---
// Mercredi 2026-12-30 (midi Paris) -> lundi 2026-12-28.
assert.equal(lundiSemaineParis(new Date("2026-12-30T11:00:00Z")), "2026-12-28");
// Dimanche soir Paris appartient encore à la semaine du lundi précédent.
assert.equal(lundiSemaineParis(new Date("2027-01-03T22:30:00Z")), "2026-12-28");
// Lundi 00 h 30 Paris (23 h 30 UTC la veille) : nouvelle semaine.
assert.equal(lundiSemaineParis(new Date("2027-01-03T23:30:00Z")), "2027-01-04");
// Été (UTC+2) : lundi 2026-07-06, dimanche 23 h 30 Paris = 21 h 30 UTC.
assert.equal(lundiSemaineParis(new Date("2026-07-12T21:30:00Z")), "2026-07-06");
assert.equal(lundiSemaineParis(new Date("2026-07-12T22:30:00Z")), "2026-07-13");

// --- Périodes et clés d'idempotence ---
const mercredi = new Date("2026-12-30T11:00:00Z");
assert.equal(periodePour(standard, mercredi), "2026-12-30");
assert.equal(periodePour(pointsSemaine, mercredi), "2026-12-28");
assert.equal(cleReclamation("a@exemple.fr", "standard-coins-jour", "2026-12-30"),
  "pass:a@exemple.fr:standard-coins-jour:2026-12-30");
// Même récompense, autre jour ou autre joueur : clés différentes.
assert.notEqual(
  cleReclamation("a@exemple.fr", "standard-coins-jour", "2026-12-30"),
  cleReclamation("a@exemple.fr", "standard-coins-jour", "2026-12-31"));
assert.notEqual(
  cleReclamation("a@exemple.fr", "premium-pack-jour", "2026-12-30"),
  cleReclamation("b@exemple.fr", "premium-pack-jour", "2026-12-30"));
// Deux jours de la même semaine partagent la période hebdomadaire.
assert.equal(periodePour(pointsSemaine, new Date("2026-12-28T10:00:00Z")),
  periodePour(pointsSemaine, new Date("2027-01-03T10:00:00Z")));

// --- Minuit parisien et bornes de semaine (heure d'été incluse) ---
assert.equal(instantMinuitParis("2026-12-28").toISOString(), "2026-12-27T23:00:00.000Z");
assert.equal(instantMinuitParis("2026-07-06").toISOString(), "2026-07-05T22:00:00.000Z");
const bornes = bornesSemaineParis(mercredi);
assert.equal(bornes.lundi, "2026-12-28");
assert.equal(bornes.debut.toISOString(), "2026-12-27T23:00:00.000Z");
assert.equal(bornes.fin.toISOString(), "2027-01-03T23:00:00.000Z");
// Semaine du changement d'heure (dimanche 2026-03-29) : 167 h, pas 168.
const bornesDst = bornesSemaineParis(new Date("2026-03-25T11:00:00Z"));
assert.equal(bornesDst.lundi, "2026-03-23");
assert.equal((bornesDst.fin - bornesDst.debut) / 3600000, 167);

// --- Durée premium : 30 jours, actif strictement avant la fin ---
const debut = new Date("2026-12-30T11:00:00Z");
const fin = finPremiumPour(debut);
assert.equal(fin.toISOString(), "2027-01-29T11:00:00.000Z");
assert.equal(premiumActif(fin, debut), true);
assert.equal(premiumActif(fin, new Date(fin.getTime() - 1)), true);
assert.equal(premiumActif(fin, fin), false);
assert.equal(premiumActif(null, debut), false);
assert.equal(premiumActif("pas-une-date", debut), false);

console.log("test-pass : OK (en préparation, semaines Paris, clés, premium existant)");
