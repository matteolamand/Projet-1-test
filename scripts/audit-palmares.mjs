// Audit palmarès Morpion — collecte automatisée depuis des sources ouvertes.
//
// Sources (gratuites, API autorisées, aucun scraping Flashscore) :
// - Wikidata (CC0) : éditions des compétitions (P3450), vainqueur (P1346),
//   appartenance des joueurs à l'équipe championne pendant la saison (P54
//   daté), Ballon d'Or (P166). https://query.wikidata.org
// - Wikipédia EN (CC BY-SA) : listes de joueurs vainqueurs Coupe du Monde /
//   Euro / Premier League et effectifs Copa América des nations championnes.
//   Seuls des noms de joueurs (faits) sont repris, croisés avec le pool.
// - Graine manuelle ci-dessous : vainqueurs vérifiés à la main lors des
//   tranches précédentes (ex. Espagne championne du monde 2026), conservés
//   même si une source structurée ne les connaît pas encore.
//
// Garde-fous anti-faux-positifs : appartenance datée obligatoire, fenêtre de
// saison bornée, arrivée « année seule » l'été du titre refusée (cas Doku /
// Mbappé LDC), âge minimal, club vainqueur présent dans la carrière connue
// du joueur du pool (homonymes écartés), prêt sur toute la saison écarté.
// Les cas écartés sont listés en fin de rapport (incertains, jamais ajoutés
// sans preuve).
//
// Usage : npx -y jiti scripts/audit-palmares.mjs [--refresh]
// Cache reprenable hors dépôt : ../cardcollector.palmares-cache.json
// (requêtes espacées, arrêt propre sur 429 ; relancer reprend du cache).
// Automatisation : .github/workflows/audit-palmares.yml (hebdomadaire,
// à ajouter au dépôt par le propriétaire : l'intégration GitHub refuse
// de pousser les workflows, 403 vérifié le 2026-12-27).
// Génère src/lib/palmares-morpion.ts. Aucun secret requis.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PROFILS_MORPION } from "../src/lib/morpion-serveur.ts";

const RACINE = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const CACHE = path.join(RACINE, "..", "cardcollector.palmares-cache.json");
const SORTIE = path.join(RACINE, "src/lib/palmares-morpion.ts");
const REFRESH = process.argv.includes("--refresh");
// Après un 429, finir la passe depuis le cache + Wikipédia sans rappeler
// Wikidata : PALMARES_CACHE_ONLY=1 npx -y jiti scripts/audit-palmares.mjs
const CACHE_ONLY = process.env.PALMARES_CACHE_ONLY === "1";
const UA = "CardCollector-audit-palmares/1.0 (jeu de collection, contact via GitHub matteolamand)";

const LABELS = {
  "coupe-du-monde": "Vainqueur Coupe du Monde",
  euro: "Vainqueur de l'Euro",
  "ligue-des-champions": "Vainqueur Ligue des champions",
  "ballon-or": "Ballon d'Or",
  "ligue-europa": "Vainqueur Ligue Europa",
  "ligue-1": "Champion de Ligue 1",
  "premier-league": "Champion de Premier League",
  liga: "Champion de Liga",
  "serie-a": "Champion de Serie A",
  bundesliga: "Champion de Bundesliga",
  "copa-america": "Vainqueur Copa América",
};

// Graine manuelle vérifiée (tranches 2026-12-26/27, sources FIFA/presse).
const SEED = {
 "coupe-du-monde": [
  "Lionel Messi",
  "Ángel Di María",
  "Lautaro Martínez",
  "Julián Alvarez",
  "Antoine Griezmann",
  "Paul Pogba",
  "N'Golo Kanté",
  "Kylian Mbappé",
  "Ousmane Dembélé",
  "Benjamin Pavard",
  "Olivier Giroud",
  "Manuel Neuer",
  "Toni Kroos",
  "Sergio Ramos",
  "Gerónimo Rulli",
  "Nicolás Tagliafico",
  "Corentin Tolisso",
  "Lucas Hernandez",
  "Florian Thauvin",
  "Djibril Sidibé",
  "Cristian Romero",
  "Nahuel Molina",
  "Nicolás Otamendi",
  "Enzo Fernández",
  "Alexis Mac Allister",
  "Exequiel Palacios",
  "Thiago Almada",
  "Mario Götze",
  "David Raya",
  "Marc Pubill",
  "Álex Grimaldo",
  "Eric García",
  "Marcos Llorente",
  "Mikel Merino",
  "Ferran Torres",
  "Fabián Ruiz",
  "Gavi",
  "Dani Olmo",
  "Pedro Porro",
  "Joan García",
  "Aymeric Laporte",
  "Álex Baena",
  "Rodri",
  "Nico Williams",
  "Martín Zubimendi",
  "Lamine Yamal",
  "Pedri",
  "Pau Cubarsí",
  "Unai Simón",
  "Marc Cucurella"
 ],
 "euro": [
  "Cristiano Ronaldo",
  "Bernardo Silva",
  "Lamine Yamal",
  "Rodri",
  "Pedri",
  "Gianluigi Donnarumma",
  "Sergio Ramos",
  "Nico Williams",
  "Dani Olmo",
  "Fabián Ruiz",
  "Mikel Merino",
  "Marc Cucurella",
  "Dani Carvajal",
  "Aymeric Laporte",
  "Robin Le Normand",
  "Unai Simón",
  "David Raya",
  "Martín Zubimendi",
  "Álex Baena",
  "Ferran Torres",
  "Ayoze Pérez",
  "Alessandro Bastoni",
  "Giovanni Di Lorenzo",
  "Leonardo Spinazzola",
  "Alex Meret",
  "Nicolò Barella",
  "Jorginho",
  "Manuel Locatelli",
  "Federico Chiesa",
  "Ciro Immobile",
  "Giacomo Raspadori",
  "Francesco Acerbi",
  "Emerson Palmieri",
  "Raphaël Guerreiro",
  "Anthony Lopes"
 ],
 "ligue-des-champions": [
  "Cristiano Ronaldo",
  "Lionel Messi",
  "Neymar",
  "Luka Modrić",
  "Toni Kroos",
  "Sergio Ramos",
  "Karim Benzema",
  "Gareth Bale",
  "Vinícius Júnior",
  "Jude Bellingham",
  "Thibaut Courtois",
  "Federico Valverde",
  "Rodri",
  "Erling Haaland",
  "Kevin De Bruyne",
  "Bernardo Silva",
  "Rúben Dias",
  "Phil Foden",
  "Mohamed Salah",
  "Virgil van Dijk",
  "Alisson Becker",
  "Trent Alexander-Arnold",
  "Robert Lewandowski",
  "Manuel Neuer",
  "Ousmane Dembélé",
  "Achraf Hakimi",
  "Marquinhos",
  "Vitinha",
  "Khvicha Kvaratskhelia",
  "Gianluigi Donnarumma",
  "Ángel Di María",
  "Julián Alvarez",
  "N'Golo Kanté",
  "Eden Hazard",
  "Sadio Mané",
  "Luis Suárez",
  "Nuno Mendes",
  "Fabián Ruiz",
  "Bradley Barcola",
  "Désiré Doué",
  "Warren Zaïre-Emery",
  "Lucas Hernandez",
  "João Neves",
  "Willian Pacho",
  "Matvey Safonov",
  "Gonçalo Ramos",
  "Lee Kang-in",
  "Senny Mayulu",
  "Lucas Beraldo",
  "Arnau Tenas",
  "Dani Carvajal",
  "Éder Militão",
  "Antonio Rüdiger",
  "Ferland Mendy",
  "Eduardo Camavinga",
  "Aurélien Tchouaméni",
  "Rodrygo",
  "Brahim Díaz",
  "Arda Güler",
  "Andriy Lunin",
  "Kepa Arrizabalaga",
  "Lucas Vázquez",
  "Fran García",
  "Dani Ceballos",
  "David Alaba",
  "John Stones",
  "Nathan Aké",
  "Manuel Akanji",
  "Rico Lewis",
  "Éderson",
  "Stefan Ortega",
  "Kalvin Phillips",
  "Cole Palmer",
  "Riyad Mahrez",
  "Aymeric Laporte",
  "Mateo Kovačić",
  "Lucas Chevalier",
  "Renato Marin",
  "Illia Zabarnyi"
 ],
 "ballon-or": [
  "Lionel Messi",
  "Cristiano Ronaldo",
  "Luka Modrić",
  "Karim Benzema",
  "Rodri",
  "Ousmane Dembélé",
  "Harry Kane"
 ],
 "ligue-europa": [
  "Eden Hazard",
  "N'Golo Kanté",
  "Olivier Giroud",
  "Paul Pogba",
  "Ademola Lookman",
  "Charles De Ketelaere",
  "Gianluca Scamacca",
  "Son Heung-min",
  "Cristian Romero",
  "James Maddison",
  "Dominic Solanke",
  "Brennan Johnson",
  "Antoine Griezmann",
  "Jan Oblak",
  "Koke"
 ],
 "ligue-1": [
  "Kylian Mbappé",
  "Ousmane Dembélé",
  "Marquinhos",
  "Achraf Hakimi",
  "Vitinha",
  "Khvicha Kvaratskhelia",
  "Neymar",
  "Ángel Di María",
  "Olivier Giroud",
  "Eden Hazard",
  "Gianluigi Donnarumma",
  "Fabián Ruiz",
  "Bradley Barcola",
  "Désiré Doué",
  "Warren Zaïre-Emery",
  "Lucas Hernandez",
  "Edinson Cavani",
  "Zlatan Ibrahimović",
  "Nuno Mendes",
  "João Neves",
  "Willian Pacho",
  "Gonçalo Ramos",
  "Lee Kang-in",
  "Senny Mayulu",
  "Lucas Beraldo",
  "Matvey Safonov",
  "Lucas Chevalier",
  "Renato Marin",
  "Illia Zabarnyi"
 ],
 "premier-league": [
  "Mohamed Salah",
  "Virgil van Dijk",
  "Alisson Becker",
  "Trent Alexander-Arnold",
  "Erling Haaland",
  "Kevin De Bruyne",
  "Bernardo Silva",
  "Rúben Dias",
  "Phil Foden",
  "N'Golo Kanté",
  "Riyad Mahrez",
  "Eden Hazard",
  "Olivier Giroud",
  "Gabriel Jesus",
  "Rodri",
  "İlkay Gündoğan",
  "David Raya",
  "William Saliba",
  "Gabriel Magalhães",
  "Jurriën Timber",
  "Ben White",
  "Declan Rice",
  "Martin Ødegaard",
  "Bukayo Saka",
  "Gabriel Martinelli",
  "Kai Havertz",
  "Leandro Trossard",
  "Mikel Merino",
  "Martín Zubimendi",
  "Eberechi Eze",
  "Viktor Gyökeres",
  "Noni Madueke",
  "Piero Hincapié",
  "Cristhian Mosquera",
  "Myles Lewis-Skelly",
  "Kepa Arrizabalaga",
  "Riccardo Calafiori",
  "Gabriel Jesus",
  "Ethan Nwaneri"
 ],
 "liga": [
  "Lionel Messi",
  "Cristiano Ronaldo",
  "Karim Benzema",
  "Luka Modrić",
  "Toni Kroos",
  "Sergio Ramos",
  "Jude Bellingham",
  "Vinícius Júnior",
  "Robert Lewandowski",
  "Lamine Yamal",
  "Pedri",
  "Luis Suárez",
  "Jan Oblak",
  "Koke",
  "Marcos Llorente",
  "Thibaut Courtois",
  "Federico Valverde",
  "Dani Carvajal",
  "Éder Militão",
  "Antonio Rüdiger",
  "Frenkie de Jong",
  "Raphinha",
  "Jules Koundé",
  "Joan García",
  "Pau Cubarsí",
  "Eric García",
  "Alejandro Balde",
  "Dani Olmo",
  "Ferran Torres",
  "Fermín López",
  "Gavi",
  "Marc Casadó",
  "Ronald Araújo",
  "Andreas Christensen",
  "Gerard Martín",
  "Marcus Rashford",
  "Roony Bardghji"
 ],
 "serie-a": [
  "Lautaro Martínez",
  "Alessandro Bastoni",
  "Federico Dimarco",
  "Henrikh Mkhitaryan",
  "Paul Pogba",
  "Cristiano Ronaldo",
  "Romelu Lukaku",
  "Victor Osimhen",
  "Khvicha Kvaratskhelia",
  "Scott McTominay",
  "Hakan Çalhanoğlu",
  "Marcus Thuram",
  "Denzel Dumfries",
  "Stefan de Vrij",
  "Matteo Darmian",
  "Giovanni Di Lorenzo",
  "Stanislav Lobotka",
  "André-Frank Zambo Anguissa",
  "Alex Meret",
  "Leonardo Spinazzola",
  "Rafael Leão",
  "Olivier Giroud",
  "Zlatan Ibrahimović",
  "Sandro Tonali",
  "Yann Sommer",
  "Francesco Acerbi",
  "Nicolò Barella",
  "Piotr Zieliński",
  "Davide Frattesi",
  "Manuel Akanji",
  "Ange-Yoan Bonny",
  "Petar Sučić",
  "Luis Henrique",
  "Andy Diouf"
 ],
 "bundesliga": [
  "Harry Kane",
  "Jamal Musiala",
  "Manuel Neuer",
  "Joshua Kimmich",
  "Florian Wirtz",
  "Jeremie Frimpong",
  "Jonathan Tah",
  "Edmond Tapsoba",
  "Patrik Schick",
  "Lukas Hradecky",
  "Robert Lewandowski",
  "Leroy Sané",
  "Serge Gnabry",
  "Leon Goretzka",
  "Alphonso Davies",
  "Dayot Upamecano",
  "Kim Min-jae",
  "Michael Olise",
  "Joshua Kimmich",
  "Leon Goretzka",
  "Aleksandar Pavlović",
  "Luis Díaz",
  "Jonathan Tah",
  "Konrad Laimer",
  "Raphaël Guerreiro",
  "Sacha Boey",
  "Hiroki Ito",
  "Tom Bischof",
  "Nicolas Jackson",
  "Jonas Urbig"
 ],
 "copa-america": [
  "Lionel Messi",
  "Ángel Di María",
  "Lautaro Martínez",
  "Julián Alvarez",
  "Alisson Becker",
  "Marquinhos",
  "Gabriel Jesus",
  "Richarlison",
  "Éder Militão",
  "Cristian Romero",
  "Alexis Mac Allister",
  "Enzo Fernández",
  "Nahuel Molina",
  "Nicolás Otamendi",
  "Nicolás Tagliafico"
 ]
};

// Exclusions vérifiées : appartenance au club champion sans être dans
// l'effectif vainqueur (prêt, frange, arrivée après le titre).
const EXCLUSIONS = {
  "ligue-des-champions": ["Takefusa Kubo", "Zlatan Ibrahimović",
    "Xavi Simons", "James Trafford", "Levi Colwill", "Nico O'Reilly",
    "Kō Itakura"],
  "ligue-europa": ["Caio Henrique", "Kevin De Bruyne", "Christian Pulisic"],
  // Homonymes de même nationalité dans les listes Wikipédia.
  "coupe-du-monde": ["Ricardinho"],
  euro: ["Pêpê", "João Mário"],
};

// Compétitions clubs Wikidata : éditions + équipe championne + membres datés.
const COMPETITIONS_CLUBS = {
  "ligue-des-champions": ["Q18756"],
  "ligue-europa": ["Q18760", "Q715496"], // Ligue Europa + Coupe UEFA (avant 2009)
  "ligue-1": ["Q13394"],
  "premier-league": ["Q9448"],
  liga: ["Q324867"],
  "serie-a": ["Q15804"],
  bundesliga: ["Q82595"],
};
// Listes Wikipédia de joueurs vainqueurs (nations + Premier League).
const LISTES_WIKIPEDIA = {
  "coupe-du-monde": "List of FIFA World Cup winning players",
  euro: "List of UEFA European Championship winning players",
  "premier-league": "List of Premier League winning players",
};
// Effectifs Copa América des nations championnes (pages squads Wikipédia).
const COPA_VAINQUEURS = {
  1975: "Peru", 1979: "Paraguay", 1983: "Uruguay", 1987: "Uruguay",
  1989: "Brazil", 1993: "Argentina", 1995: "Uruguay", 1997: "Brazil",
  1999: "Brazil", 2001: "Colombia",
  2004: "Brazil", 2007: "Brazil", 2011: "Uruguay", 2015: "Chile",
  2016: "Chile", 2019: "Brazil", 2021: "Argentina", 2024: "Argentina",
};

const norm = s => (s ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "")
  .toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const parNom = new Map(PROFILS_MORPION.map(p => [norm(p.nom), p]));
const attendre = ms => new Promise(r => setTimeout(r, ms));

let cache = {};
try { cache = JSON.parse(fs.readFileSync(CACHE, "utf8")); } catch { /* premier run */ }
// Le cache pèse des dizaines de Mo (toutes les éditions) : ne le réécrire
// qu'au plus toutes les 30 s pendant une passe, et de force aux arrêts.
let dernierSauve = 0;
const sauverCache = (force = false) => {
  if (!force && Date.now() - dernierSauve < 30000) return;
  fs.writeFileSync(CACHE, JSON.stringify(cache));
  dernierSauve = Date.now();
};

async function recuperer(cle, url, transformer) {
  const entree = cache[cle];
  if (!REFRESH && entree && Date.now() - entree.date < 7 * 24 * 3600e3) {
    console.log(`cache  ${cle}`);
    return entree.valeur;
  }
  if (CACHE_ONLY && url.includes("wikidata.org")) {
    const e = new Error(`cache seul, ${cle} reporté`); e.rateLimit = true; throw e;
  }
  for (let essai = 0; ; essai++) {
    let reponse;
    try {
      reponse = await fetch(url, { headers: { "User-Agent": UA } });
    } catch (e) {
      // Coupure réseau persistante : même traitement qu'un 429 (passe
      // partielle depuis le cache, reprise à la prochaine passe) plutôt
      // que de perdre toute la collecte déjà faite.
      if (essai >= 3) { sauverCache(true); e.rateLimit = true; throw e; }
      await attendre(5000 * (essai + 1));
      continue;
    }
    if (reponse.status === 429) {
      sauverCache(true);
      const e = new Error(`429 sur ${cle}`); e.rateLimit = true; throw e;
    }
    if (reponse.status >= 500 && essai < 2) { await attendre(5000 * (essai + 1)); continue; }
    if (!reponse.ok) throw new Error(`${cle} : HTTP ${reponse.status}`);
    let valeur;
    try {
      valeur = transformer(await reponse.json());
    } catch (e) {
      // Réponse tronquée/corrompue (grosses requêtes SPARQL) : réessayer,
      // puis passe partielle comme un 429.
      if (essai >= 3) { sauverCache(true); e.rateLimit = true; throw e; }
      await attendre(5000 * (essai + 1));
      continue;
    }
    cache[cle] = { date: Date.now(), valeur };
    sauverCache();
    console.log(`fetch  ${cle}`);
    await attendre(1200); // politesse envers les API publiques
    return valeur;
  }
}

const sparql = (cle, requete) => recuperer(cle,
  "https://query.wikidata.org/sparql?format=json&query=" + encodeURIComponent(requete),
  json => json.results.bindings.map(b =>
    Object.fromEntries(Object.entries(b).map(([k, v]) => [k, v.value]))));

const wikitext = titre => recuperer("wiki:" + titre,
  "https://en.wikipedia.org/w/api.php?action=parse&prop=wikitext&format=json&formatversion=2&page="
    + encodeURIComponent(titre),
  json => json.parse?.wikitext ?? "");

// Noms candidats d'un wikitext : liens (texte affiché et cible sans
// parenthèse) et modèles {{sortname|Prénom|Nom}}.
function nomsWikitext(texte) {
  const noms = new Set();
  for (const m of texte.matchAll(/\[\[([^\]|#]+)(?:\|([^\]]*))?\]\]/g)) {
    noms.add(m[1].replace(/\s*\([^)]*\)\s*$/, ""));
    if (m[2]) noms.add(m[2].replace(/\s*\([^)]*\)\s*$/, ""));
  }
  for (const m of texte.matchAll(/\{\{sortname\|([^|}]+)\|([^|}]+)/g))
    noms.add(`${m[1]} ${m[2]}`);
  return noms;
}

// Canonisation club vainqueur (libellé Wikidata fr/en) -> clubs du pool.
const ALIAS_CLUB = {
  "fc barcelona": "fc barcelone", "barcelona": "fc barcelone",
  "real madrid club de futbol": "real madrid",
  "fc internazionale milano": "inter milan", "internazionale": "inter milan",
  "inter": "inter milan", "ac milan": "ac milan", "milan ac": "ac milan",
  "ssc napoli": "naples", "napoli": "naples",
  "sl benfica": "benfica", "sporting clube de portugal": "sporting cp",
  "afc ajax": "ajax", "ajax amsterdam": "ajax",
  "olympique lyonnais": "lyon", "olympique de marseille": "marseille",
  "as monaco": "monaco", "losc lille": "lille", "lille osc": "lille",
  "montpellier hsc": "montpellier", "fc girondins de bordeaux": "bordeaux",
  "as saint etienne": "saint etienne", "fc nantes": "nantes",
  "rc lens": "lens", "stade rennais": "rennes", "stade rennais fc": "rennes",
  "sevilla fc": "seville", "fc seville": "seville",
  "valencia cf": "valence", "villarreal cf": "villarreal",
  "athletic club": "athletic bilbao", "athletic bilbao": "athletic bilbao",
  "club atletico de madrid": "atletico de madrid",
  "atletico madrid": "atletico de madrid", "ath madrid": "atletico de madrid",
  "real betis balompie": "real betis", "betis": "real betis",
  "rcd espanyol": "espanyol", "espanyol barcelone": "espanyol",
  "real sociedad": "real sociedad", "sociedad": "real sociedad",
  "celta de vigo": "celta vigo", "rc celta de vigo": "celta vigo",
  "deportivo la coruna": "deportivo la corogne",
  "ss lazio": "lazio", "as roma": "as roma", "roma": "as roma",
  "juventus fc": "juventus", "juventus": "juventus",
  "fc bayern munich": "bayern munich", "bayern munchen": "bayern munich",
  "borussia dortmund": "borussia dortmund",
  "bayer 04 leverkusen": "bayer leverkusen",
  "rasenballsport leipzig": "rb leipzig",
  "eintracht francfort": "eintracht frankfurt",
  "vfl wolfsburg": "wolfsburg", "vfb stuttgart": "stuttgart",
  "arsenal fc": "arsenal", "liverpool fc": "liverpool",
  "chelsea fc": "chelsea", "manchester city fc": "manchester city",
  "manchester united fc": "manchester united",
  "tottenham hotspur": "tottenham", "tottenham hotspur fc": "tottenham",
  "leicester city fc": "leicester city", "leicester": "leicester city",
  "blackburn rovers": "blackburn", "leeds united fc": "leeds united",
  "west ham united fc": "west ham united", "west ham": "west ham united",
  "newcastle united": "newcastle", "aston villa fc": "aston villa",
  "everton fc": "everton",
};
const clubCanon = label => {
  const n = norm(label).replace(/\s+(fc|cf|afc|sc)$/, "").trim();
  return ALIAS_CLUB[n] ?? ALIAS_CLUB[norm(label)] ?? n;
};

const palmares = Object.fromEntries(Object.keys(LABELS).map(cle =>
  [cle, new Map()])); // nom pool -> sources
const ajouter = (cle, nomPool, source) => {
  const sources = palmares[cle].get(nomPool) ?? new Set();
  sources.add(source);
  palmares[cle].set(nomPool, sources);
};
const incertains = [];
for (const [cle, joueurs] of Object.entries(SEED))
  for (const nom of joueurs) {
    const profil = parNom.get(norm(nom));
    if (profil) ajouter(cle, profil.nom, "manuel");
    else incertains.push(`${cle} : graine « ${nom} » absente du pool`);
  }

// 1. Compétitions clubs via Wikidata.
for (const [cle, qids] of Object.entries(COMPETITIONS_CLUBS)) {
  const valeurs = qids.map(q => `wd:${q}`).join(" ");
  let lignes;
  try {
    lignes = await sparql("wd:" + cle, `
    SELECT DISTINCT ?p ?pLabel ?winnerLabel ?editionLabel ?estart ?eend
      ?mstart ?mend ?dob WHERE {
      VALUES ?comp { ${valeurs} }
      ?edition wdt:P3450 ?comp; wdt:P1346 ?winner; wdt:P580 ?estart.
      OPTIONAL { ?edition wdt:P582 ?eend }
      # Toutes les éditions connues, pas seulement depuis 1990 : le pool
      # Morpion contient désormais les anciens (Zidane, Cruyff, Pelé...).
      ?p p:P54 ?st. ?st ps:P54 ?winner; pq:P580 ?mstart.
      OPTIONAL { ?st pq:P582 ?mend }
      # Fenêtre d'appartenance bornée à l'édition (±1 an, le tri fin est
      # refait en JS) : sans elle, la jointure édition × membre de tous
      # les temps explose (Serie A : réponse SPARQL de 75 Mo corrompue).
      FILTER(YEAR(?mstart) <= YEAR(COALESCE(?eend, ?estart)) + 1
        && (!BOUND(?mend) || YEAR(?mend) >= YEAR(?estart) - 1))
      OPTIONAL { ?p wdt:P569 ?dob }
      SERVICE wikibase:label { bd:serviceParam wikibase:language "fr,en" }
    }`);
  } catch (e) {
    if (!e.rateLimit) throw e;
    console.log(`429 Wikidata : ${cle} et suivantes reportées à la prochaine passe (cache + graine conservés)`);
    break;
  }
  // Autres appartenances (prêts) des joueurs du pool, pour écarter les
  // joueurs prêtés ailleurs pendant toute la saison du titre.
  // Prêts : claims P54 des seuls candidats du pool, via l'API Wikidata
  // par lots de 50 (cache), plutôt qu'une requête SPARQL trop lourde.
  const candidats = new Map(); // nom pool -> QID
  for (const l of lignes) {
    const profil = parNom.get(norm(l.pLabel));
    if (profil && l.p) candidats.set(profil.nom, l.p.split("/").pop());
  }
  const prets = [];
  try {
    const qids = [...new Set(candidats.values())];
    const nomParQid = new Map([...candidats].map(([n, q]) => [q, n]));
    const equipes = new Set();
    const appartenances = [];
    for (let i = 0; i < qids.length; i += 50) {
      const lot = qids.slice(i, i + 50);
      const entites = await recuperer(`wd:entites:${cle}:${lot.join(",")}`,
        "https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&props=claims&ids="
          + lot.join("|"),
        // Ne garder en cache que les appartenances P54 datées utiles à la
        // garde prêt (les claims complètes pèsent des centaines de Mo).
        json => Object.fromEntries(Object.entries(json.entities ?? {}).map(
          ([qid, entite]) => [qid, { claims: { P54: (entite.claims?.P54 ?? [])
            .map(claim => ({
              mainsnak: { datavalue: { value: {
                id: claim.mainsnak?.datavalue?.value?.id } } },
              qualifiers: {
                P580: claim.qualifiers?.P580?.[0]
                  ? [{ datavalue: { value: {
                      time: claim.qualifiers.P580[0].datavalue?.value?.time } } }]
                  : undefined,
                P582: claim.qualifiers?.P582?.[0]
                  ? [{ datavalue: { value: {
                      time: claim.qualifiers.P582[0].datavalue?.value?.time } } }]
                  : undefined,
              },
            })) } }])));
      for (const [qid, entite] of Object.entries(entites))
        for (const claim of entite.claims?.P54 ?? []) {
          const team = claim.mainsnak?.datavalue?.value?.id;
          const q = claim.qualifiers ?? {};
          const debut = q.P580?.[0]?.datavalue?.value?.time?.slice(1, 11);
          if (!team || !debut) continue;
          equipes.add(team);
          appartenances.push({ nom: nomParQid.get(qid), team, mstart: debut,
            mend: q.P582?.[0]?.datavalue?.value?.time?.slice(1, 11) ?? null });
        }
    }
    const labelsEquipes = new Map();
    const listeEquipes = [...equipes];
    for (let i = 0; i < listeEquipes.length; i += 50) {
      const lot = listeEquipes.slice(i, i + 50);
      const entites = await recuperer(`wd:equipes:${cle}:${lot.join(",")}`,
        "https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&props=labels&languages=fr|en&ids="
          + lot.join("|"),
        json => json.entities ?? {});
      for (const [qid, entite] of Object.entries(entites))
        labelsEquipes.set(qid, entite.labels?.fr?.value ?? entite.labels?.en?.value ?? qid);
    }
    for (const a of appartenances)
      if (a.nom) prets.push({ pLabel: a.nom, teamLabel: labelsEquipes.get(a.team),
        mstart: a.mstart, mend: a.mend });
  } catch (e) {
    if (!e.rateLimit) throw e;
    console.log(`429 Wikidata pendant les prêts ${cle} : garde prêt partielle, reprise à la prochaine passe`);
  }
  const pretsParJoueur = new Map();
  for (const l of prets) {
    const profil = parNom.get(norm(l.pLabel));
    if (!profil) continue;
    const liste = pretsParJoueur.get(profil.nom) ?? [];
    liste.push(l);
    pretsParJoueur.set(profil.nom, liste);
  }
  for (const l of lignes) {
    const profil = parNom.get(norm(l.pLabel));
    if (!profil) continue;
    const debut = new Date(l.estart);
    const fin = l.eend ? new Date(l.eend)
      : new Date(debut.getTime() + 10 * 30.44 * 24 * 3600e3);
    const mdebut = new Date(l.mstart);
    const mfin = l.mend ? new Date(l.mend) : null;
    const refuser = raison => incertains.push(
      `${cle} : ${profil.nom} / ${l.editionLabel} écarté (${raison})`);
    if (mdebut > fin || (mfin && mfin < debut)) continue; // hors fenêtre
    // Arrivée « année seule » (1er janvier) l'année de la fin de saison :
    // typiquement un transfert l'été APRÈS le titre (Doku, Mbappé LDC).
    if (mdebut.getUTCMonth() === 0 && mdebut.getUTCDate() === 1
      && mdebut.getUTCFullYear() === fin.getUTCFullYear()
      && fin.getUTCMonth() < 7) { refuser("arrivée année seule l'été du titre"); continue; }
    if (l.dob) {
      const ageFin = (fin - new Date(l.dob)) / (365.25 * 24 * 3600e3);
      const ageDebut = (mdebut - new Date(l.dob)) / (365.25 * 24 * 3600e3);
      if (ageFin < 16 || ageDebut < 13) { refuser("trop jeune, académie"); continue; }
    }
    // Le club vainqueur doit figurer dans la carrière connue du pool
    // (écarte les homonymes, ex. Bruno Fernandes de Porto 2004).
    const vainqueur = clubCanon(l.winnerLabel);
    const clubsPool = new Set([...profil.clubs].map(clubCanon));
    if (!clubsPool.has(vainqueur)) { refuser(`club vainqueur ${l.winnerLabel} absent de sa carrière pool`); continue; }
    // Prêté ailleurs pendant (presque) toute la saison : pas dans l'effectif.
    const prete = (pretsParJoueur.get(profil.nom) ?? []).some(p => {
      if (clubCanon(p.teamLabel) === vainqueur) return false;
      const pd = new Date(p.mstart), pf = p.mend ? new Date(p.mend) : null;
      return pd <= new Date(debut.getTime() + 2 * 30.44 * 24 * 3600e3)
        && (!pf || pf >= new Date(fin.getTime() - 2 * 30.44 * 24 * 3600e3))
        && pd < fin && (!pf || pf > debut);
    });
    if (prete) { refuser("prêté ailleurs pendant la saison"); continue; }
    ajouter(cle, profil.nom, "wikidata");
  }
}

// 2. Listes Wikipédia de joueurs vainqueurs.
const CODES_NATIONS = { FRA: "france", ESP: "espagne", BRA: "bresil",
  ARG: "argentine", GER: "allemagne", DEU: "allemagne", ITA: "italie",
  // Codes historiques des listes (Allemagne de l'Ouest 1954-1990, URSS
  // Euro 1960, Tchécoslovaquie Euro 1976) : sans eux Beckenbauer &
  // consorts manquaient au palmarès Coupe du Monde / Euro.
  FRG: "allemagne", URS: "union sovietique", TCH: "tchecoslovaquie",
  ENG: "angleterre", POR: "portugal", PRT: "portugal", NLD: "pays bas",
  DNK: "danemark", GRC: "grece", CZE: "tchequie", URY: "uruguay",
  BEL: "belgique", HRV: "croatie", CHE: "suisse", AUT: "autriche",
  SWE: "suede", POL: "pologne", NOR: "norvege", JPN: "japon",
  MAR: "maroc", SEN: "senegal", CMR: "cameroun", NGA: "nigeria",
  USA: "etats unis", MEX: "mexique", COL: "colombie", CHL: "chili",
  PER: "perou", ECU: "equateur", VEN: "venezuela", PRY: "paraguay",
  BOL: "bolivie", KOR: "coree du sud", AUS: "australie", TUR: "turquie",
  UKR: "ukraine", SRB: "serbie", SVK: "slovaquie", SVN: "slovenie",
  HUN: "hongrie", ROU: "roumanie", BGR: "bulgarie", RUS: "russie",
  SCO: "ecosse", WAL: "pays de galles", IRL: "irlande", ISL: "islande",
  FIN: "finlande", ALB: "albanie", GEO: "georgie", ARM: "armenie",
  AZE: "azerbaidjan", KAZ: "kazakhstan", UZB: "ouzbekistan",
  DZA: "algerie", TUN: "tunisie", EGY: "egypte", GHA: "ghana",
  CIV: "cote d ivoire", MLI: "mali", BFA: "burkina faso",
  COD: "rd congo", ZAF: "afrique du sud", AGO: "angola",
  MOZ: "mozambique", CPV: "cap vert", GNB: "guinee bissau",
  GIN: "guinee", HTI: "haiti", JAM: "jamaique", PAN: "panama",
  CRC: "costa rica", CAN: "canada", NZL: "nouvelle zelande",
  IRN: "iran", IRQ: "irak", SAU: "arabie saoudite", QAT: "qatar",
  ARE: "emirats arabes unis", KWT: "koweit", URY2: "uruguay" };
for (const [cle, titre] of Object.entries(LISTES_WIKIPEDIA)) {
  const texte = await wikitext(titre);
  if (cle === "premier-league") {
    for (const nom of nomsWikitext(texte)) {
      const profil = parNom.get(norm(nom));
      if (profil) ajouter(cle, profil.nom, "wikipedia");
    }
    continue;
  }
  // Nations : ligne par ligne, la nationalité du pool doit correspondre
  // à l'équipe championne de la ligne (homonymes écartés : Jorginho
  // brésilien 1994, Luis Suárez espagnol 1964, Pêpê portugais…).
  for (const ligne of texte.split(/\n\|-/)) {
    const code = ligne.match(/\{\{[Ff]b\|([A-Z]{3})/)?.[1];
    if (!code || !CODES_NATIONS[code]) continue;
    for (const nom of nomsWikitext(ligne)) {
      const profil = parNom.get(norm(nom));
      if (profil && norm(profil.nationalite) === CODES_NATIONS[code])
        ajouter(cle, profil.nom, "wikipedia");
    }
  }
}

// 3. Copa América : effectifs des nations championnes.
for (const [annee, nation] of Object.entries(COPA_VAINQUEURS)) {
  const texte = await wikitext(`${annee} Copa América squads`);
  if (!texte) continue;
  const sections = texte.split(/^==\s*/m);
  const section = sections.find(s =>
    norm(s.split("\n")[0].replace(/=+/g, "")) === norm(nation));
  if (!section) { incertains.push(`copa-america ${annee} : section ${nation} introuvable`); continue; }
  // Uniquement les modèles d'effectif (pas les mentions dans le texte,
  // ex. Neymar forfait en 2019 remplacé par Willian).
  for (const m of section.matchAll(/nat fs (?:g )?player[^}]*?name=\[\[([^\]|]+)(?:\|([^\]]*))?\]\]/g)) {
    for (const nom of [m[1], m[2]].filter(Boolean)) {
      const profil = parNom.get(norm(nom.replace(/\s*\([^)]*\)\s*$/, "")));
      if (profil) ajouter("copa-america", profil.nom, "wikipedia");
    }
  }
}

// 4. Ballon d'Or via Wikidata (P166, y compris FIFA Ballon d'Or 2010-2015).
// Tenté même si la garde prêt a reçu des 429 (une seule requête) ; en cas
// de 429 ici aussi, la graine manuelle reste seule et la passe suivante
// reprendra (le pool élargi contient Zidane, Cruyff, Platini...).
{
  let lignes = [];
  try {
    lignes = await sparql("wd:ballon-or", `
    SELECT DISTINCT ?pLabel WHERE {
      VALUES ?award { wd:Q166177 wd:Q2291862 }
      ?p wdt:P166 ?award.
      SERVICE wikibase:label { bd:serviceParam wikibase:language "fr,en" }
    }`);
  } catch (e) {
    if (!e.rateLimit) throw e;
    console.log("429 Wikidata sur le Ballon d'Or : graine seule, reprise à la prochaine passe");
  }
  for (const l of lignes) {
    const profil = parNom.get(norm(l.pLabel));
    if (profil) ajouter("ballon-or", profil.nom, "wikidata");
  }
}

for (const [cle, noms] of Object.entries(EXCLUSIONS))
  for (const nom of noms) palmares[cle].delete(nom);

// Rapport + génération du fichier de données.
sauverCache(true);
const date = new Date().toISOString().slice(0, 10);
let sortie = `// Palmarès Morpion — GÉNÉRÉ par scripts/audit-palmares.mjs le ${date}.
// Ne pas éditer à la main : relancer le script (voir son en-tête).
// Sources ouvertes : Wikidata (CC0), Wikipédia EN (CC BY-SA, noms de
// joueurs croisés avec le pool), graine manuelle vérifiée. Couverture :
// tous les profils du pool Morpion croisés avec les vainqueurs connus des
// 11 compétitions, toutes éditions connues ; un vainqueur absent des sources peut
// encore manquer (incertains listés par le script, jamais inventés).

export const PALMARES_MORPION: Record<string, { label: string; joueurs: string[] }> = {
`;
console.log(`\nPool Morpion : ${PROFILS_MORPION.length} profils`);
for (const cle of Object.keys(LABELS)) {
  const joueurs = [...palmares[cle].keys()].sort((a, b) => a.localeCompare(b, "fr"));
  const parSource = {};
  for (const sources of palmares[cle].values())
    for (const s of sources) parSource[s] = (parSource[s] ?? 0) + 1;
  const graine = (SEED[cle] ?? []).filter(n => parNom.has(norm(n))).length;
  console.log(`${cle} : ${joueurs.length} profils (graine ${graine}, sources ${JSON.stringify(parSource)})`);
  sortie += `  ${JSON.stringify(cle)}: {\n    label: ${JSON.stringify(LABELS[cle])},\n    joueurs: [\n`;
  for (let i = 0; i < joueurs.length; i += 4)
    sortie += "      " + joueurs.slice(i, i + 4).map(n => JSON.stringify(n)).join(", ") + ",\n";
  sortie += "    ],\n  },\n";
}
sortie += "};\n";
fs.writeFileSync(SORTIE, sortie);
console.log(`\nÉcrit ${path.relative(RACINE, SORTIE)}`);
const uniques = [...new Set(incertains)];
console.log(`\nIncertains écartés (${uniques.length}, jamais ajoutés sans preuve) :`);
for (const i of uniques.slice(0, 80)) console.log(" - " + i);
if (uniques.length > 80) console.log(` … et ${uniques.length - 80} autres`);
