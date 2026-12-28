// Tests Quiz éclair : banque par niveau, faits 2026, barèmes.
import assert from "node:assert";
import { MODES_QUIZ, QUESTIONS } from "../src/lib/questions.ts";
import {
  catalogueQuiz, tirerQuestionsQuiz, CIBLE_QUESTIONS_PAR_NIVEAU,
} from "../src/lib/quiz-serveur.ts";

assert.equal(QUESTIONS.length, 90);
for (const n of ["facile", "intermediaire", "difficile"])
  assert.equal(QUESTIONS.filter(q => q.niveau === n).length, 30, n);
const vues = new Set();
for (const q of QUESTIONS) {
  assert.equal(q.reponses.length, 4, q.question);
  assert.equal(new Set(q.reponses).size, 4, q.question);
  assert.ok(q.bonne >= 0 && q.bonne < 4, q.question);
  assert.ok(!vues.has(q.question), `doublon: ${q.question}`);
  vues.add(q.question);
}
const reponse = (frag) => {
  const q = QUESTIONS.find(q => q.question.includes(frag));
  assert.ok(q, frag);
  return q.reponses[q.bonne];
};
// Correction Matteo : Mbappé, pas Giroud.
assert.equal(reponse("meilleur buteur de l'histoire de l'équipe de France"), "Kylian Mbappé");
assert.equal(reponse("meilleur buteur de l'histoire de la Coupe du Monde"), "Kylian Mbappé");
assert.equal(reponse("Coupe du Monde 2026 ?"), "Espagne");
assert.equal(reponse("Ligue des champions 2026 ?"), "Paris Saint-Germain");
assert.equal(reponse("Ballon d'Or 2026 ?"), "Harry Kane");
assert.equal(reponse("Ballon d'Or 2025 ?"), "Ousmane Dembélé");
assert.equal(reponse("CAN 2025"), "Sénégal");
assert.equal(reponse("Premier League en 2025-2026"), "Arsenal");
assert.equal(reponse("Ligue Europa en 2026"), "Aston Villa");
// Barèmes croissants et atteignables.
const max = m => 10 * (m.base + m.bonusMax);
// Timers demandés par Matteo : 20 s facile, 15 s intermédiaire, 10 s difficile.
assert.equal(MODES_QUIZ.facile.secondes, 20);
assert.equal(MODES_QUIZ.intermediaire.secondes, 15);
assert.equal(MODES_QUIZ.difficile.secondes, 10);
for (const m of Object.values(MODES_QUIZ)) {
  assert.ok(m.seuilPack < m.seuilDeuxPacks && m.seuilDeuxPacks <= max(m));
}
assert.equal(MODES_QUIZ.facile.pointsCommuns, 0);
assert.ok(MODES_QUIZ.difficile.pointsCommuns > MODES_QUIZ.intermediaire.pointsCommuns);
// Banque élargie serveur (demande Matteo 2026-12-28) : 10 000 questions
// par niveau générées depuis les données auditées, dédupliquées, réponses
// uniques, historique du joueur exclu du tirage.
const catalogue = catalogueQuiz();
const ids = new Set();
const textes = new Set();
for (const niveau of ["facile", "intermediaire", "difficile"]) {
  assert.equal(catalogue[niveau].length, CIBLE_QUESTIONS_PAR_NIVEAU, niveau);
  const modeles = new Set(catalogue[niveau].map(q => q.modele));
  assert.ok(modeles.size >= 10, `${niveau} : modèles variés (${modeles.size})`);
  for (const q of catalogue[niveau]) {
    assert.equal(new Set(q.reponses).size, 4, q.question);
    assert.ok(q.bonne >= 0 && q.bonne < 4, q.question);
    assert.ok(!ids.has(q.id), q.id);
    assert.ok(!textes.has(q.question), q.question);
    ids.add(q.id);
    textes.add(q.question);
  }
}
// Sujets douteux écartés de la génération (homonymes fusionnés, mononymes).
for (const exclu of ["Bernardo Silva", "Jorginho", "Abby Wambach", "Lionel Scaloni"])
  assert.ok(!Object.values(catalogue).flat().some(q => q.sujet === exclu), exclu);
// Tirage sans répétition de l'historique, sujets distincts dans la partie.
const dejaVues = catalogue.facile.slice(0, 9000).map(q => q.id);
const tirage = tirerQuestionsQuiz("facile", dejaVues, 10, () => 0.123);
assert.equal(tirage.length, 10);
assert.ok(tirage.every(q => !dejaVues.includes(q.id)));
assert.equal(new Set(tirage.map(q => q.sujet)).size, 10);
console.log("Quiz éclair OK : 90 questions manuelles (30/niveau) + banque serveur "
  + "10 000/niveau dédupliquée, Mbappé corrigé, faits 2026, barèmes, "
  + "historique anti-répétition.");
