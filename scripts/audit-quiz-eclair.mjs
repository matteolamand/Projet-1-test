// Audit et mise à jour de la banque Quiz éclair (10 000 questions/niveau).
//
// Demande Matteo (2026-12-28) : élargir très largement pour éviter les
// répétitions, vérifier les informations, toutes bonnes et mises à jour
// au fur et à mesure, exactitude prioritaire sur la quantité.
//
// La banque n'est pas un fichier de questions figé : elle est générée côté
// serveur (src/lib/quiz-serveur.ts) depuis des données auditées et datées :
// - questions manuelles vérifiées fin 2026 (FIFA/FFF/UEFA) ;
// - joueurs Wikidata CC0 (scripts/collecter-joueurs-morpion.mjs) ;
// - palmarès audité Wikidata CC0 + Wikipédia CC BY-SA + graine manuelle
//   (scripts/audit-palmares.mjs, garde-fous anti-faux-positifs, incertains
//   écartés, aucun scraping Flashscore sans autorisation) ;
// - albums Ligue des champions / Ligue 1 saison 2025-2026.
//
// Usage :
//   npx -y jiti scripts/audit-quiz-eclair.mjs
//     -> audit seul : comptages par niveau et par modèle, doublons,
//        réponses uniques, faits 2026, échantillons affichés.
//   npx -y jiti scripts/audit-quiz-eclair.mjs --refresh
//     -> mise à jour complète et automatisable (cron / GitHub Actions) :
//        collecte joueurs, audit palmarès, puis cet audit. Arrêt net si
//        une source limite les requêtes (429) : relancer plus tard, les
//        caches reprennent où ils s'étaient arrêtés. Aucun secret requis.
// Le palmarès est en plus mis à jour chaque semaine par
// .github/workflows/audit-palmares.yml une fois le workflow activé par le
// propriétaire ; le catalogue quiz se reconstruit au déploiement suivant.

import { spawnSync } from "node:child_process";
import assert from "node:assert";
import {
  catalogueQuiz, statistiquesQuiz, tirerQuestionsQuiz,
  CIBLE_QUESTIONS_PAR_NIVEAU,
} from "../src/lib/quiz-serveur.ts";

if (process.argv.includes("--refresh")) {
  for (const script of [
    "scripts/collecter-joueurs-morpion.mjs",
    "scripts/audit-palmares.mjs",
  ]) {
    console.log(`\n=== Mise à jour : ${script} --refresh ===`);
    const r = spawnSync("npx", ["-y", "jiti", script, "--refresh"],
      { stdio: "inherit" });
    if (r.status !== 0) {
      console.error(`Arrêt : ${script} a échoué (limite de requêtes ?). `
        + "Relancer plus tard, reprise depuis le cache.");
      process.exit(r.status ?? 1);
    }
  }
}

const debut = Date.now();
const catalogue = catalogueQuiz();
const ids = new Set();
const textes = new Set();
for (const [niveau, questions] of Object.entries(catalogue)) {
  assert.equal(questions.length, CIBLE_QUESTIONS_PAR_NIVEAU,
    `${niveau} : ${questions.length} questions`);
  for (const q of questions) {
    assert.equal(q.niveau, niveau);
    assert.equal(q.reponses.length, 4, q.question);
    assert.equal(new Set(q.reponses).size, 4, q.question);
    assert.ok(q.bonne >= 0 && q.bonne < 4, q.question);
    assert.ok(!ids.has(q.id), `identifiant en double : ${q.id}`);
    assert.ok(!textes.has(q.question), `question en double : ${q.question}`);
    ids.add(q.id);
    textes.add(q.question);
  }
}

// Faits 2026 vérifiés (corrections Matteo) toujours présents et justes.
const reponseManuelle = (fragment) => {
  const q = Object.values(catalogue).flat()
    .find(q => q.modele === "manuel" && q.question.includes(fragment));
  assert.ok(q, fragment);
  return q.reponses[q.bonne];
};
assert.equal(reponseManuelle("meilleur buteur de l'histoire de l'équipe de France"),
  "Kylian Mbappé");
assert.equal(reponseManuelle("Coupe du Monde 2026 ?"), "Espagne");
assert.equal(reponseManuelle("Ballon d'Or 2026 ?"), "Harry Kane");

// Historique anti-répétition : 5 000 questions déjà vues exclues du tirage.
const vues = catalogue.difficile.slice(0, 5000).map(q => q.id);
const tirage = tirerQuestionsQuiz("difficile", vues, 10, () => 0.42);
assert.equal(tirage.length, 10);
assert.ok(tirage.every(q => !vues.includes(q.id)));
assert.equal(new Set(tirage.map(q => q.sujet)).size, 10);

for (const stat of statistiquesQuiz())
  console.log(`${stat.niveau} : ${stat.total} questions`,
    JSON.stringify(stat.modeles));
console.log(`Audit Quiz éclair OK en ${Date.now() - debut} ms : `
  + `${ids.size} questions uniques, aucun doublon, faits 2026 justes, `
  + "historique anti-répétition vérifié.");
for (const niveau of Object.keys(catalogue)) {
  const exemples = catalogue[niveau]
    .filter(q => q.modele.startsWith("criteres")).slice(0, 2);
  for (const q of exemples)
    console.log(`  [${niveau}] ${q.question} -> ${q.reponses[q.bonne]}`);
}
