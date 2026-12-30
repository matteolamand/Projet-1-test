// Tests missions / objectifs / série / pass de saison (2026-12-30) :
// logique pure uniquement (définitions, périodes Paris, série, XP,
// niveaux), aucun Mongo, aucun secret, aucune production touchée.
// Lancer : npx jiti scripts/test-missions.mjs
import assert from "node:assert";
import { DEFS_HEBDOMADAIRES, DEFS_MISSIONS, DEFS_NIVEAUX_PASS,
  DEFS_OBJECTIFS, DEFS_QUOTIDIENNES, ID_SERIE, NIVEAUX_PASS_SAISON,
  OPTIONS_CLUB_COEUR, RECOMPENSE_SERIE, ajouterJours, calculerSerie,
  catalogueMissions, cleMission, cosmetiquePremiumNiveau,
  defMissionParId, debutSaisonPass, idNiveauPass, libelleRecompenseMission,
  niveauDepuisXp, niveauPassDepuisId, optionClubCoeur, periodeMission,
  progressionMission, recompenseNiveauPass, xpCumuleePourNiveau,
  xpDepuisActivite }
  from "../src/lib/missions-serveur.ts";

// --- Quotidiennes : 3 missions, +40 Coins au total ---
assert.equal(DEFS_QUOTIDIENNES.length, 3);
assert.equal(DEFS_QUOTIDIENNES.reduce(
  (s, d) => s + (d.recompense.type === "coins" ? d.recompense.montant : 0), 0), 40);
for (const d of DEFS_QUOTIDIENNES) assert.equal(d.rythme, "quotidienne");

// --- Hebdomadaires : pack bonus, 200 Points, 150 Coins ---
assert.equal(DEFS_HEBDOMADAIRES.length, 3);
assert.deepEqual(DEFS_HEBDOMADAIRES.map(d => ({ ...d.recompense })), [
  { type: "pack-bonus", montant: 1 },
  { type: "points", montant: 200 },
  { type: "coins", montant: 150 },
]);

// --- Objectifs : collection, album, club de cœur, récompenses annoncées ---
const metriques = new Set(DEFS_OBJECTIFS.map(d => d.metrique));
assert.deepEqual([...metriques].sort(),
  ["album-pourcent", "club-coeur-pourcent", "collection-cartes"]);
for (const d of DEFS_OBJECTIFS) {
  assert.equal(d.rythme, "saison");
  assert.ok(d.recompense.montant > 0 && d.xp > 0, d.id);
}
assert.equal(new Set(DEFS_MISSIONS.map(d => d.id)).size, DEFS_MISSIONS.length);
assert.equal(defMissionParId("inconnue"), null);
assert.equal(libelleRecompenseMission({ type: "coins", montant: 15 }), "+15 Coins");
assert.equal(libelleRecompenseMission({ type: "points", montant: 200 }), "+200 Points");
assert.equal(libelleRecompenseMission({ type: "pack-bonus", montant: 1 }), "+1 pack bonus");
assert.equal(libelleRecompenseMission(RECOMPENSE_SERIE), "+1 pack album bonus");

// --- Périodes Paris : jour, lundi de semaine, saison ---
const mercredi = new Date("2026-12-30T11:00:00Z"); // mercredi midi Paris
assert.equal(periodeMission(DEFS_QUOTIDIENNES[0], mercredi), "2026-12-30");
assert.equal(periodeMission(DEFS_HEBDOMADAIRES[0], mercredi), "2026-12-28");
assert.equal(periodeMission(DEFS_OBJECTIFS[0], mercredi), "2025-2026");
// Lundi 00 h 30 Paris : nouvelle journée et nouvelle semaine.
const lundiTot = new Date("2027-01-03T23:30:00Z");
assert.equal(periodeMission(DEFS_QUOTIDIENNES[0], lundiTot), "2027-01-04");
assert.equal(periodeMission(DEFS_HEBDOMADAIRES[0], lundiTot), "2027-01-04");
// Clés d'idempotence : joueur, mission et période distinguent tout.
assert.equal(cleMission("a@exemple.fr", "jour-pack", "2026-12-30"),
  "missions:a@exemple.fr:2025-2026:jour-pack:2026-12-30");
assert.notEqual(cleMission("a@exemple.fr", "jour-pack", "2026-12-30"),
  cleMission("a@exemple.fr", "jour-pack", "2026-12-31"));
assert.notEqual(cleMission("a@exemple.fr", ID_SERIE, "2026-12-30"),
  cleMission("b@exemple.fr", ID_SERIE, "2026-12-30"));
// Début de saison : 1er août 2025, minuit Paris (22 h UTC, heure d'été).
assert.equal(debutSaisonPass().toISOString(), "2025-07-31T22:00:00.000Z");

// --- Série de jours actifs : bonus au 7e jour, puis tous les 7 ---
assert.equal(ajouterJours("2026-12-30", 2), "2027-01-01");
const jours = (debut, n) => Array.from({ length: n }, (_, i) => ajouterJours(debut, i));
let s = calculerSerie([], "2026-12-30");
assert.deepEqual([s.serie, s.jourCycle, s.jalons, s.prochainBonusDans], [0, 0, [], 7]);
s = calculerSerie(jours("2026-12-24", 7), "2026-12-30"); // 24 → 30 inclus
assert.equal(s.serie, 7);
assert.equal(s.actifAujourdhui, true);
assert.deepEqual(s.jalons, ["2026-12-30"]);
assert.equal(s.jourCycle, 7);
s = calculerSerie(jours("2026-12-17", 14), "2026-12-30");
assert.equal(s.serie, 14);
assert.deepEqual(s.jalons, ["2026-12-23", "2026-12-30"]);
// Aujourd'hui pas encore actif : la série d'hier tient toujours.
s = calculerSerie(jours("2026-12-23", 7), "2026-12-30");
assert.equal(s.serie, 7);
assert.equal(s.actifAujourdhui, false);
assert.deepEqual(s.jalons, ["2026-12-29"]);
// Un trou casse la série.
s = calculerSerie([...jours("2026-12-20", 5), ...jours("2026-12-28", 3)], "2026-12-30");
assert.equal(s.serie, 3);
assert.equal(s.jourCycle, 3);
assert.equal(s.prochainBonusDans, 4);
// Série ancienne sans activité récente : repartie à zéro.
s = calculerSerie(jours("2026-12-01", 10), "2026-12-30");
assert.equal(s.serie, 0);

// --- Progression depuis les stats serveur ---
const stats = { packsJour: 2, miniJeuxJour: 1, partiesJour: 3,
  packsSemaine: 10, miniJeuxSemaine: 4, duelsSemaine: 3,
  cartesCollection: 160, albumPourcent: 25, clubCoeurPourcent: null };
assert.equal(progressionMission(defMissionParId("jour-pack"), stats), 2);
assert.equal(progressionMission(defMissionParId("semaine-duels"), stats), 3);
assert.equal(progressionMission(defMissionParId("objectif-album-25"), stats), 25);
// Sans club de cœur choisi, la progression est null (pas un faux 0 %).
assert.equal(progressionMission(defMissionParId("objectif-club-coeur-50"), stats), null);

// --- Club de cœur : options réelles des albums à boosters ---
assert.ok(OPTIONS_CLUB_COEUR.length >= 36);
for (const o of OPTIONS_CLUB_COEUR) assert.ok(o.total > 0, o.club);
const premier = OPTIONS_CLUB_COEUR[0];
assert.equal(optionClubCoeur(premier.album, premier.club)?.club, premier.club);
assert.equal(optionClubCoeur(premier.album, "Club Inexistant"), null);
assert.equal(optionClubCoeur("album-inconnu", premier.club), null);

// --- Pass de saison : 30 niveaux, XP jouée jamais achetée ---
assert.equal(NIVEAUX_PASS_SAISON, 30);
assert.equal(DEFS_NIVEAUX_PASS.length, 30);
assert.equal(xpDepuisActivite({ packs: 10, miniJeux: 10, duels: 5 }), 250);
assert.equal(xpDepuisActivite({ packs: -3, miniJeux: 0, duels: 0 }), 0);
// Courbe : niveau 1 à 0 XP, paliers croissants, niveau 30 à 11 020 XP.
assert.equal(xpCumuleePourNiveau(1), 0);
assert.equal(xpCumuleePourNiveau(2), 100);
assert.equal(xpCumuleePourNiveau(3), 220);
assert.equal(xpCumuleePourNiveau(30), 11020);
for (let n = 2; n <= 30; n++)
  assert.ok(xpCumuleePourNiveau(n) > xpCumuleePourNiveau(n - 1));
assert.deepEqual(
  (({ niveau, progression, objectif }) => [niveau, progression, objectif])(
    niveauDepuisXp(0)), [1, 0, 100]);
assert.equal(niveauDepuisXp(99).niveau, 1);
assert.equal(niveauDepuisXp(100).niveau, 2);
assert.equal(niveauDepuisXp(11020).niveau, 30);
assert.equal(niveauDepuisXp(999999).niveau, 30);
assert.equal(niveauDepuisXp(999999).objectif, null);
// Récompenses gratuites annoncées de chaque niveau.
assert.deepEqual({ ...recompenseNiveauPass(1) }, { type: "coins", montant: 50 });
assert.deepEqual({ ...recompenseNiveauPass(2) }, { type: "points", montant: 50 });
assert.deepEqual({ ...recompenseNiveauPass(5) }, { type: "pack-bonus", montant: 1 });
assert.deepEqual({ ...recompenseNiveauPass(30) }, { type: "pack-bonus", montant: 2 });
for (const n of DEFS_NIVEAUX_PASS) assert.ok(n.recompense.montant > 0);
// Premium : cosmétique uniquement, aucun prix nulle part.
assert.match(cosmetiquePremiumNiveau(10), /Effet de carte/);
assert.match(cosmetiquePremiumNiveau(5), /Cadre de profil/);
assert.equal(idNiveauPass(12), "pass-niveau-12");
assert.equal(niveauPassDepuisId("pass-niveau-12"), 12);
assert.equal(niveauPassDepuisId("pass-niveau-31"), null);
assert.equal(niveauPassDepuisId("pass-niveau-0"), null);
assert.equal(niveauPassDepuisId("jour-pack"), null);

// --- Catalogue public : tout est annoncé, rien de personnel ---
const catalogue = catalogueMissions(mercredi);
assert.equal(catalogue.connecte, false);
assert.equal(catalogue.totalCoinsQuotidiennes, 40);
assert.equal(catalogue.quotidiennes.length, 3);
assert.equal(catalogue.hebdomadaires.length, 3);
assert.equal(catalogue.objectifs.length, DEFS_OBJECTIFS.length);
assert.equal(catalogue.pass.niveaux.length, 30);
assert.equal(catalogue.pass.xpAchetable, false);
assert.equal(catalogue.pass.premiumEnPreparation, true);
assert.equal(catalogue.aRecuperer, 0);
for (const d of [...catalogue.quotidiennes, ...catalogue.hebdomadaires,
  ...catalogue.objectifs]) {
  assert.equal(d.etat, "connexion-requise");
  assert.equal(d.progression, null);
}
assert.equal(JSON.stringify(catalogue).includes("prix"), false);

console.log("test-missions : OK (40 Coins/jour, hebdo, série jour 7, objectifs, pass 30 niveaux XP jouée)");
