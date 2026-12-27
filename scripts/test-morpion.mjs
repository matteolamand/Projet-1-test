// Tests refonte « Morpion foot » : draft des critères tour à tour,
// critères équipe/nation/coupe/coéquipier/poste, grilles jouables,
// validation du croisement, règle un joueur une fois, ordinateur, barèmes.
// Lancer : npx jiti scripts/test-morpion.mjs
import assert from "node:assert";
import {
  ANCRES_DRAFT_MORPION, CLUBS_DRAFT_MORPION, CRITERES_DRAFT_MORPION,
  MODES_MORPION, NATIONS_DRAFT_MORPION, NOMS_JOUEURS_MORPION,
  PALMARES_MORPION, PROFILS_MORPION,
  appliquerChoixDraft, choixDraftOrdinateur, correspond, coupOrdinateur,
  criteresManquesMorpion,
  draftVideMorpion, emplacementDraft, gagnant, genererGrille,
  grilleDepuisDraft, ligneGagnante, normaliserNomMorpion,
  propositionsDraftMorpion, satisfait, scoreMorpion, solutionsCase,
  trouverJoueur,
} from "../src/lib/morpion-serveur.ts";

const rngGraine = graineInitiale => {
  let graine = graineInitiale >>> 0;
  return () => {
    graine = (graine * 1664525 + 1013904223) >>> 0;
    return graine / 4294967296;
  };
};

assert.ok(PROFILS_MORPION.length > 250, `pool trop petit: ${PROFILS_MORPION.length}`);
assert.equal(NOMS_JOUEURS_MORPION.length, PROFILS_MORPION.length);

// Validation du croisement : exemples connus des sites de tic-tac-toe foot.
const club = valeur => ({ type: "club", valeur, cle: normaliserNomMorpion(valeur) });
const nat = (valeur, cle) => ({ type: "nationalite", valeur, cle });
assert.ok(correspond("Kylian Mbappé", club("Real Madrid"), nat("France", "france")));
assert.ok(correspond("Kylian Mbappe", club("Paris Saint-Germain"), nat("France", "france")));
assert.ok(!correspond("Kylian Mbappé", club("Real Madrid"), nat("Espagne", "espagne")));
assert.ok(!correspond("Joueur Inconnu", club("Real Madrid"), nat("France", "france")));
assert.equal(trouverJoueur("haaland")?.nom, "Erling Haaland");
// Coupe : palmarès limité documenté, croisement coupe × club et coupe × nation.
assert.ok(correspond("Kylian Mbappé",
  { type: "coupe", cle: "coupe-du-monde", valeur: "Vainqueur Coupe du Monde" },
  club("Real Madrid")));
assert.ok(!correspond("Erling Haaland",
  { type: "coupe", cle: "coupe-du-monde", valeur: "Vainqueur Coupe du Monde" },
  nat("Norvège", "norvege")));
for (const [cle, { joueurs }] of Object.entries(PALMARES_MORPION))
  assert.ok(PROFILS_MORPION.filter(p => p.coupes.has(cle)).length >= 4,
    `palmarès ${cle} trop pauvre`);
// « J'ai joué avec » : période commune datée dans le même club.
assert.ok(correspond("Kylian Mbappé",
  { type: "coequipier", cle: "gianluigi donnarumma", valeur: "Joué avec Gianluigi Donnarumma" },
  club("Paris Saint-Germain")));
assert.ok(!correspond("Gianluigi Donnarumma",
  { type: "coequipier", cle: "gianluigi donnarumma", valeur: "Joué avec Gianluigi Donnarumma" },
  club("Paris Saint-Germain")), "on ne joue pas avec soi-même");
assert.ok(PROFILS_MORPION.filter(p => p.coequipiers.size >= 5).length >= 20,
  "ancres coéquipier trop peu nombreuses");
assert.equal(trouverJoueur(""), null);

// Audit faux négatifs (2026-12-27, capture Matteo) : coéquipiers actuels
// du même effectif, palmarès élargi, et refus factuellement justes.
{
  const psg = club("Paris Saint-Germain");
  const nuno = { type: "coequipier", cle: "nuno mendes", valeur: "Joué avec Nuno Mendes" };
  // Dembélé et Nuno Mendes sont coéquipiers actuels au PSG : doit valider.
  assert.ok(correspond("Ousmane Dembélé", nuno, psg),
    "Dembélé a joué avec Nuno Mendes au PSG");
  assert.ok(correspond("Nuno Mendes",
    { type: "coequipier", cle: "ousmane dembele", valeur: "Joué avec Ousmane Dembélé" }, psg));
  assert.ok(!correspond("Nuno Mendes", nuno, psg), "pas avec soi-même");
  assert.ok(PROFILS_MORPION.filter(p => p.coequipiers.size > 0).length > 1000,
    "coéquipiers actuels reliés pour presque tout le pool");
  const cdm = { type: "coupe", cle: "coupe-du-monde", valeur: "Vainqueur Coupe du Monde" };
  const defenseur = { type: "poste", cle: "defenseur", valeur: "Défenseur" };
  // Upamecano (finaliste 2022) n'a pas gagné la Coupe du Monde : refus
  // juste, et le détail nomme le critère manquant.
  assert.ok(!correspond("Dayot Upamecano", cdm, defenseur),
    "Upamecano pas vainqueur CDM");
  assert.deepEqual(criteresManquesMorpion("Dayot Upamecano", cdm, defenseur)
    .map(c => c.cle), ["coupe-du-monde"],
    "Upamecano : seul le critère CDM manque");
  // Espagne championne du monde 2026 (1-0 Argentine, 19 juillet 2026) :
  // Cubarsí, meilleur jeune du tournoi, valide en défenseur, comme les
  // autres champions 2026 présents dans le pool.
  assert.ok(correspond("Pau Cubarsí", cdm, defenseur),
    "Cubarsí vainqueur CDM 2026 défenseur");
  for (const nom of ["Lamine Yamal", "Rodri", "Pedri", "Marc Cucurella",
    "Ferran Torres", "David Raya", "Aymeric Laporte", "Nico Williams"])
    assert.ok(trouverJoueur(nom).coupes.has("coupe-du-monde"),
      `${nom} champion du monde 2026`);
  // Audit palmarès 2026 : Ballon d'Or Kane, LDC/Ligue 1 PSG, Premier
  // League Arsenal, Liga Barça, Serie A Inter, Bundesliga Bayern.
  const coupe2 = cle => ({ type: "coupe", cle, valeur: PALMARES_MORPION[cle].label });
  assert.ok(correspond("Harry Kane", coupe2("ballon-or"), nat("Angleterre", "angleterre")));
  assert.ok(correspond("Illia Zabarnyi", coupe2("ligue-des-champions"), psg));
  assert.ok(correspond("Nuno Mendes", coupe2("ligue-1"), psg));
  assert.ok(correspond("Bukayo Saka", coupe2("premier-league"), nat("Angleterre", "angleterre")));
  assert.ok(correspond("Pau Cubarsí", coupe2("liga"), nat("Espagne", "espagne")));
  assert.ok(correspond("Nicolò Barella", coupe2("serie-a"), nat("Italie", "italie")));
  assert.ok(correspond("Luis Díaz", coupe2("bundesliga"), nat("Colombie", "colombie")));
  // Vrais défenseurs vainqueurs de la Coupe du Monde présents dans le pool.
  for (const nom of ["Benjamin Pavard", "Lucas Hernandez", "Cristian Romero",
    "Nicolás Otamendi", "Sergio Ramos", "Nahuel Molina"])
    assert.ok(correspond(nom, cdm, defenseur), `${nom} vainqueur CDM défenseur`);
  // Palmarès élargi : Euro 2024/2020, LDC PSG 2025 / Real 2024 / City 2023.
  const coupe = cle => ({ type: "coupe", cle, valeur: PALMARES_MORPION[cle].label });
  assert.ok(correspond("Nico Williams", coupe("euro"), nat("Espagne", "espagne")));
  assert.ok(correspond("Alessandro Bastoni", coupe("euro"), nat("Italie", "italie")));
  assert.ok(correspond("Nuno Mendes", coupe("ligue-des-champions"), psg));
  assert.ok(correspond("Rodrygo", coupe("ligue-des-champions"), club("Real Madrid")));
  assert.ok(correspond("Cole Palmer", coupe("ligue-des-champions"), club("Manchester City")));
  // Arrivées après le titre : pas vainqueurs, refus juste.
  assert.ok(!correspond("Jérémy Doku", coupe("ligue-des-champions"), club("Manchester City")),
    "Doku arrivé à City après la LDC 2023");
}

// Pools curatés du draft (demande Matteo) : ~20 grands clubs, ~20 grandes
// nations, coupes majeures, grands noms pour « j'ai joué avec ».
{
  const parType = t => CRITERES_DRAFT_MORPION.filter(c => c.type === t);
  assert.equal(parType("club").length, CLUBS_DRAFT_MORPION.length);
  assert.ok(parType("club").length >= 20 && parType("club").length <= 22);
  assert.equal(parType("nationalite").length, NATIONS_DRAFT_MORPION.length);
  assert.ok(parType("nationalite").length >= 20 && parType("nationalite").length <= 22);
  assert.deepEqual(parType("coequipier").map(c => c.valeur.replace("Joué avec ", "")).sort(),
    [...ANCRES_DRAFT_MORPION].sort());
  for (const cle of ["ligue-des-champions", "ligue-europa", "coupe-du-monde",
    "euro", "ligue-1", "premier-league", "liga", "serie-a", "bundesliga",
    "copa-america", "ballon-or"])
    assert.ok(parType("coupe").some(c => c.cle === cle), `coupe ${cle} absente du draft`);
  // Exemples des nouvelles coupes, vainqueurs avérés.
  const coupe = cle => ({ type: "coupe", cle, valeur: PALMARES_MORPION[cle].label });
  assert.ok(correspond("Ademola Lookman", coupe("ligue-europa"), nat("Nigéria", "nigeria")));
  assert.ok(correspond("Eden Hazard", coupe("ligue-1"), nat("Belgique", "belgique")));
  assert.ok(correspond("Erling Haaland", coupe("premier-league"), nat("Norvège", "norvege")));
  assert.ok(correspond("Lamine Yamal", coupe("liga"), nat("Espagne", "espagne")));
  assert.ok(correspond("Victor Osimhen", coupe("serie-a"), nat("Nigéria", "nigeria")));
  assert.ok(correspond("Harry Kane", coupe("bundesliga"), nat("Angleterre", "angleterre")));
  assert.ok(correspond("Lionel Messi", coupe("copa-america"), nat("Argentine", "argentine")));
  assert.ok(!correspond("Neymar", coupe("copa-america"), nat("Brésil", "bresil")),
    "Neymar n'a pas gagné la Copa América");
}

// Audit palmarès automatisé (2026-12-27, demande Matteo : vérifier les
// palmarès de tous les joueurs, base extérieure gratuite, mise à jour
// automatique) : Wikidata + Wikipédia croisés avec les 1 399 profils.
{
  const coupe = cle => ({ type: "coupe", cle, valeur: PALMARES_MORPION[cle].label });
  const compte = cle => PROFILS_MORPION.filter(p => p.coupes.has(cle)).length;
  // Couverture après audit (avant : CDM 50, Euro 35, LDC 79, Europa 15,
  // PL 38, Copa 15 ; Ligue 1/Liga/Serie A/Bundesliga/Ballon d'Or en graine
  // manuelle, collecte Wikidata reportée après un 429, reprise auto).
  assert.ok(compte("ligue-des-champions") >= 90, "LDC élargie par Wikidata");
  assert.ok(compte("ligue-europa") >= 35, "Europa élargie par Wikidata");
  assert.ok(compte("premier-league") >= 70, "PL élargie par Wikipédia");
  assert.ok(compte("copa-america") >= 20, "Copa élargie par les effectifs");
  assert.ok(compte("euro") >= 37, "Euro élargi par Wikipédia");
  // Nouveaux vainqueurs avérés.
  assert.ok(correspond("Fermín López", coupe("euro"), nat("Espagne", "espagne")));
  assert.ok(correspond("Cristiano Ronaldo", coupe("premier-league"), nat("Portugal", "portugal")));
  assert.ok(correspond("Edinson Cavani", coupe("copa-america"), nat("Uruguay", "uruguay")));
  assert.ok(correspond("Joshua Kimmich", coupe("ligue-des-champions"), club("Bayern Munich")));
  assert.ok(correspond("Zlatan Ibrahimović", coupe("ligue-europa"), club("Manchester United")));
  // Faux positifs écartés : prêt/frange/homonymes/arrivée après le titre.
  for (const [nom, cle] of [["Kylian Mbappé", "ligue-des-champions"],
    ["Jérémy Doku", "ligue-des-champions"], ["Takefusa Kubo", "ligue-des-champions"],
    ["Zlatan Ibrahimović", "ligue-des-champions"],
    ["Bruno Fernandes", "ligue-des-champions"],
    ["Dani Olmo", "ligue-des-champions"], ["Neymar", "copa-america"],
    ["Ricardinho", "coupe-du-monde"], ["Pêpê", "euro"]])
    assert.ok(!trouverJoueur(nom).coupes.has(cle), `${nom} pas vainqueur ${cle}`);
}

// Pool élargi actifs + anciens (2026-12-27 soir, demande Matteo :
// « élargir le spectre à tous les joueurs en activité et même les
// anciens », exemple LDC + Real Madrid = Zinédine Zidane). Collecte
// Wikidata scripts/collecter-joueurs-morpion.mjs, palmarès recroisé par
// scripts/audit-palmares.mjs sur toutes les éditions.
{
  assert.ok(PROFILS_MORPION.length >= 8000,
    `pool élargi trop petit: ${PROFILS_MORPION.length}`);
  const coupe = cle => ({ type: "coupe", cle, valeur: PALMARES_MORPION[cle].label });
  // L'exemple de Matteo, avec et sans accents.
  assert.ok(correspond("Zinédine Zidane", coupe("ligue-des-champions"), club("Real Madrid")),
    "Zidane LDC + Real Madrid");
  assert.ok(correspond("Zinedine Zidane", coupe("coupe-du-monde"), nat("France", "france")));
  assert.ok(correspond("Zinédine Zidane", coupe("ballon-or"), club("Juventus")));
  assert.ok(correspond("Zinédine Zidane", coupe("liga"), club("Real Madrid")));
  assert.ok(correspond("Zinédine Zidane", coupe("serie-a"), club("Juventus")));
  assert.ok(!correspond("Zinédine Zidane", coupe("ligue-des-champions"), club("Paris Saint-Germain")),
    "Zidane n'a pas joué au PSG");
  // Légendes anciennes, tous critères.
  assert.ok(correspond("Pelé", coupe("coupe-du-monde"), nat("Brésil", "bresil")));
  assert.ok(correspond("Diego Maradona", coupe("coupe-du-monde"), club("Naples")));
  assert.ok(correspond("Johan Cruijff", coupe("ligue-des-champions"), club("Ajax")));
  assert.ok(correspond("Johan Cruijff", coupe("ballon-or"), nat("Pays-Bas", "pays bas")));
  assert.ok(correspond("Michel Platini", coupe("euro"), nat("France", "france")));
  assert.ok(correspond("Michel Platini", coupe("ligue-des-champions"), club("Juventus")));
  assert.ok(correspond("Paolo Maldini", coupe("ligue-des-champions"), club("AC Milan")));
  assert.ok(correspond("Ronaldo", coupe("coupe-du-monde"), club("Real Madrid")));
  assert.ok(correspond("Ronaldinho", coupe("ligue-des-champions"), club("FC Barcelone")));
  assert.ok(correspond("Franz Beckenbauer", coupe("coupe-du-monde"), nat("Allemagne", "allemagne")));
  assert.ok(correspond("Marco van Basten", coupe("euro"), club("AC Milan")));
  assert.ok(correspond("Alfredo Di Stéfano", coupe("ligue-des-champions"), club("Real Madrid")));
  assert.ok(correspond("Xavi", coupe("coupe-du-monde"), club("FC Barcelone"))
    || correspond("Xavi Hernández", coupe("coupe-du-monde"), club("FC Barcelone")),
    "Xavi champion du monde + Barça");
  // Sélection senior compte pour « j'ai joué avec » (2026-12-27, Matteo :
  // joué avec Bellingham + joué avec Neuer = Harry Kane, Neuer en club au
  // Bayern, Bellingham en sélection anglaise).
  const avec = nom => ({ type: "coequipier",
    cle: normaliserNomMorpion(nom), valeur: `Joué avec ${nom}` });
  assert.ok(correspond("Harry Kane", avec("Jude Bellingham"), avec("Manuel Neuer")),
    "Kane : Bellingham en sélection + Neuer en club");
  assert.ok(correspond("Jude Bellingham", avec("Harry Kane"), club("Real Madrid")),
    "relation sélection symétrique");
  assert.ok(correspond("Harry Kane", avec("Jude Bellingham"), nat("Angleterre", "angleterre")));
  // Générations différentes, même sélection : jamais reliés.
  assert.ok(!correspond("Zinedine Zidane", avec("Kylian Mbappé"), nat("France", "france")),
    "Zidane et Mbappé, France mais générations différentes");
  assert.ok(!correspond("Steven Gerrard", avec("Jude Bellingham"), nat("Angleterre", "angleterre")),
    "Gerrard et Bellingham, Angleterre mais générations différentes");
  assert.ok(!correspond("Paolo Maldini", avec("Gianluigi Donnarumma"), nat("Italie", "italie")),
    "Maldini et Donnarumma, Italie mais générations différentes");
  assert.ok(!correspond("Harry Kane", avec("Kylian Mbappé"), nat("Angleterre", "angleterre")),
    "Kane n'a joué ni en club ni en sélection avec Mbappé");
  console.log(`Coéquipiers sélection OK : ${PROFILS_MORPION.filter(p =>
    p.coequipiers.size > 0).length} profils reliés, ancres ` +
    ANCRES_DRAFT_MORPION.map(n => `${n.split(" ").pop()}:` +
      (trouverJoueur(n)?.coequipiers.size ?? 0)).join(" "));
  // Anciens récents et coéquipier d'ancre via période commune.
  assert.ok(correspond("Fernando Torres",
    { type: "coequipier", cle: "gianluigi donnarumma", valeur: "Joué avec Gianluigi Donnarumma" },
    club("AC Milan")), "Torres a joué avec Donnarumma à Milan");
  // Refus justes malgré le pool élargi.
  assert.ok(!correspond("Pelé", coupe("ligue-des-champions"), nat("Brésil", "bresil")),
    "Pelé n'a pas gagné la LDC");
  assert.ok(!correspond("Diego Maradona", coupe("ligue-des-champions"), club("Naples")),
    "Maradona n'a pas gagné la LDC");
  // Couverture palmarès après recroisement sur le pool élargi.
  const compte = cle => PROFILS_MORPION.filter(p => p.coupes.has(cle)).length;
  assert.ok(compte("ligue-des-champions") >= 400, `LDC ${compte("ligue-des-champions")}`);
  assert.ok(compte("coupe-du-monde") >= 250, `CDM ${compte("coupe-du-monde")}`);
  assert.ok(compte("ballon-or") >= 40, `Ballon d'Or ${compte("ballon-or")}`);
  console.log(`Pool élargi OK : ${PROFILS_MORPION.length} profils, ` +
    `LDC ${compte("ligue-des-champions")}, CDM ${compte("coupe-du-monde")}, ` +
    `Ballon d'Or ${compte("ballon-or")}.`);
}

// Grilles : 3×3, critères distincts, minimum de solutions par mode, et
// remplissables par 9 joueurs différents (appariement vérifié en rejouant
// un backtracking indépendant sur les solutions serveur).
function appariement(solutions) {
  const ordre = solutions.map((s, i) => i).sort((a, b) => solutions[a].length - solutions[b].length);
  const utilises = new Set();
  const essayer = k => k === ordre.length || solutions[ordre[k]].some(nom => {
    const cle = normaliserNomMorpion(nom);
    if (utilises.has(cle)) return false;
    utilises.add(cle);
    const ok = essayer(k + 1);
    if (!ok) utilises.delete(cle);
    return ok;
  });
  return essayer(0);
}
const typesVus = new Set();
for (const mode of ["facile", "intermediaire", "difficile"]) {
  for (let i = 0; i < 60; i++) {
    const g = genererGrille(mode, rngGraine(4242 + i * 131 + mode.length * 100000));
    assert.equal(g.lignes.length, 3);
    assert.equal(g.colonnes.length, 3);
    assert.equal(g.cases.length, 9);
    const cles = [...g.lignes, ...g.colonnes].map(c => `${c.type}:${c.cle}`);
    assert.equal(new Set(g.lignes.map(c => c.cle)).size, 3, "lignes dupliquées");
    assert.equal(new Set(g.colonnes.map(c => c.cle)).size, 3, "colonnes dupliquées");
    for (const c of [...g.lignes, ...g.colonnes]) typesVus.add(c.type);
    if (mode === "facile") {
      assert.ok(g.lignes.every(c => c.type === "club"));
      assert.ok(g.colonnes.every(c => ["nationalite", "coupe"].includes(c.type)));
    }
    g.cases.forEach((c, idx) => {
      assert.ok(c.solutions.length >= MODES_MORPION[mode].solutionsMinParCase,
        `${mode} case ${idx}: ${c.solutions.length} solutions`);
      // Chaque solution serveur satisfait vraiment les deux critères.
      for (const nom of c.solutions) {
        const p = trouverJoueur(nom);
        assert.ok(p && satisfait(p, g.lignes[Math.floor(idx / 3)])
          && satisfait(p, g.colonnes[idx % 3]), `${nom} hors critères case ${idx}`);
      }
    });
    assert.ok(appariement(g.cases.map(c => c.solutions)),
      `${mode}: grille non remplissable par 9 joueurs différents`);
    assert.ok(cles.length === 6);
  }
}
assert.ok(["club", "nationalite", "poste"].every(t => typesVus.has(t)));

// Un joueur utilisé ne ressort plus des solutions d'une case.
{
  const g = genererGrille("intermediaire", rngGraine(99));
  const nom = g.cases[0].solutions[0];
  const restantes = solutionsCase(g.lignes[0], g.colonnes[0],
    new Set([normaliserNomMorpion(nom)]));
  assert.ok(!restantes.some(p => p.nom === nom));
}

// Alignements et nul.
const plateau = symboles => symboles.map(s => ({ symbole: s, joueurPlace: null, solutions: [] }));
assert.equal(gagnant(plateau(["X","X","X",null,"O",null,"O",null,null])), "X");
assert.deepEqual(ligneGagnante(plateau(["X","X","X",null,"O",null,"O",null,null])), [0,1,2]);
assert.equal(gagnant(plateau(["X","O","X","X","O","O","O","X","X"])), "nul");
assert.equal(gagnant(plateau(["X",null,null,null,"O",null,null,null,null])), null);

// Ordinateur : gagne quand il peut, bloque sinon, ne rejoue jamais un
// joueur utilisé, et se trompe parfois en facile.
{
  const g = genererGrille("difficile", rngGraine(7));
  g.cases[0].symbole = "O"; g.cases[1].symbole = "O";
  g.cases[3].symbole = "X"; g.cases[4].symbole = "X";
  const coup = coupOrdinateur(g, new Set(), "difficile", rngGraine(1));
  assert.equal(coup.caseIndex, 2, "l'ordinateur doit prendre la victoire");
  assert.ok(g.cases[2].solutions.includes(coup.joueur));
}
{
  const g = genererGrille("intermediaire", rngGraine(8));
  g.cases[0].symbole = "X"; g.cases[1].symbole = "X";
  const utilises = new Set(g.cases[2].solutions.slice(0, -1).map(normaliserNomMorpion));
  const coup = coupOrdinateur(g, utilises, "intermediaire", () => 0.99);
  assert.equal(coup.caseIndex, 2, "l'ordinateur doit bloquer");
  assert.ok(!utilises.has(normaliserNomMorpion(coup.joueur)));
}
{
  let passes = 0;
  for (let i = 0; i < 40; i++) {
    const g = genererGrille("facile", rngGraine(1000 + i));
    if (!coupOrdinateur(g, new Set(), "facile", rngGraine(5000 + i * 7919))) passes++;
  }
  assert.ok(passes > 0 && passes < 40, `erreurs ordinateur facile: ${passes}/40`);
}

// Draft des critères : 6 choix tour à tour (colonne, ligne, colonne…),
// propositions toujours complétables, ordinateur stratégique, grille finale
// jouable par 9 joueurs différents. Simulé en local (choix aléatoires parmi
// les propositions) et contre l'ordinateur.
{
  const typesDraft = new Set();
  for (const mode of ["facile", "intermediaire", "difficile"]) {
    for (let partie = 0; partie < 4; partie++) {
      const rng = rngGraine(777 + partie * 331 + mode.length * 10000);
      let draft = draftVideMorpion();
      while (draft.etape < 6) {
        const emplacement = emplacementDraft(draft.etape);
        assert.equal(emplacement.axe, draft.etape % 2 === 0 ? "colonnes" : "lignes");
        assert.equal(emplacement.symbole, draft.etape % 2 === 0 ? "X" : "O");
        if (emplacement.symbole === "O" && partie % 2 === 1) {
          const choix = choixDraftOrdinateur(draft, mode, rng);
          assert.ok(choix, `${mode}: ordinateur sans choix au draft`);
          draft = appliquerChoixDraft(draft, choix.critere);
        } else {
          const propositions = propositionsDraftMorpion(draft, mode, rng);
          assert.ok(propositions.length >= 1,
            `${mode}: aucune proposition à l'étape ${draft.etape}`);
          for (const p of propositions) {
            assert.ok(p.completion.cases.every(c =>
              c.solutions.length >= MODES_MORPION[mode].solutionsMinParCase),
              `${mode}: proposition non complétable ${p.critere.valeur}`);
          }
          const choisie = propositions[Math.floor(rng() * propositions.length)];
          draft = appliquerChoixDraft(draft, choisie.critere);
        }
      }
      const grille = grilleDepuisDraft(draft);
      const cles = [...grille.lignes, ...grille.colonnes]
        .map(c => `${c.type}:${c.cle}`);
      assert.equal(new Set(cles).size, 6, "6 critères différents après draft");
      for (const c of [...grille.lignes, ...grille.colonnes]) typesDraft.add(c.type);
      assert.ok(grille.cases.every(c =>
        c.solutions.length >= MODES_MORPION[mode].solutionsMinParCase));
      assert.ok(appariement(grille.cases.map(c => c.solutions)),
        `${mode}: grille draftée non remplissable par 9 joueurs différents`);
    }
  }
  assert.ok(typesDraft.has("club") && typesDraft.has("nationalite"));
  console.log(`Draft OK : 12 parties simulées, catégories ${[...typesDraft].join("/")}.`);
}

// Barèmes et récompenses croissants avec le niveau.
assert.ok(scoreMorpion("difficile", "X", 3, 0) > scoreMorpion("intermediaire", "X", 3, 0));
assert.ok(scoreMorpion("intermediaire", "X", 3, 0) > scoreMorpion("facile", "X", 3, 0));
assert.ok(scoreMorpion("intermediaire", "X", 3, 2) < scoreMorpion("intermediaire", "X", 3, 0));
assert.equal(MODES_MORPION.facile.packVictoire, 0);
assert.equal(MODES_MORPION.intermediaire.packVictoire, 1);
assert.ok(MODES_MORPION.difficile.pointsCommuns > MODES_MORPION.intermediaire.pointsCommuns);
assert.ok(MODES_MORPION.facile.secondesParTour > MODES_MORPION.difficile.secondesParTour);

console.log(`Morpion OK : pool ${PROFILS_MORPION.length} joueurs, ` +
  `180 grilles testées (60/mode), critères ${[...typesVus].join("/")}, ` +
  `ancres coéquipier ${PROFILS_MORPION.filter(p => p.coequipiers.size >= 5).length}.`);
