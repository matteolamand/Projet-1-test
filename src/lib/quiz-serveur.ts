// Banque Quiz éclair côté serveur uniquement (jamais importée par le client,
// sinon les 30 000 questions partiraient dans le navigateur).
//
// Demande Matteo (2026-12-28) : élargir très largement, viser 10 000
// questions par niveau pour éviter les répétitions, avec exactitude
// prioritaire et informations mises à jour au fur et à mesure.
//
// Principe : aucune question générée n'invente un fait. Elles sont
// construites uniquement à partir de données déjà auditées dans l'app :
// - les 90 questions manuelles vérifiées fin 2026 (src/lib/questions.ts,
//   FIFA/FFF/UEFA : Mbappé meilleur buteur des Bleus, Espagne CDM 2026...) ;
// - les profils Morpion (9 006 joueurs actifs et anciens, Wikidata CC0,
//   scripts/collecter-joueurs-morpion.mjs) : nationalité sportive, poste,
//   clubs de carrière, coéquipiers d'ancres par périodes communes datées
//   en club ou en sélection senior ;
// - le palmarès audité des 11 coupes (scripts/audit-palmares.mjs,
//   Wikidata CC0 + Wikipédia CC BY-SA + graine manuelle, garde-fous
//   anti-faux-positifs, incertains écartés) ;
// - les albums Ligue des champions / Ligue 1 saison 2025-2026 pour le
//   club de la saison (libellé daté dans la question, jamais « actuel »
//   sans date).
//
// Garde-fous anti-ambiguïté :
// - réponses toutes distinctes, question et identifiant dédupliqués
//   globalement (les trois niveaux confondus) ;
// - pour une question à critères, chaque leurre échoue à au moins un
//   critère « dur » (nationalité ou poste) quand la question en contient,
//   donc un palmarès ou une carrière incomplets ne peuvent pas rendre un
//   leurre correct ; les leurres partagent quand même un critère quand
//   c'est possible, pour rester plausibles ;
// - aucun critère négatif (« n'a jamais... ») : les bases ouvertes ne
//   prouvent pas une absence ;
// - clubs de carrière et coupes limitées aux listes curatées/auditées
//   (21 grands clubs, 11 coupes), équipes réserves et libellés douteux
//   écartés par construction ;
// - l'historique du joueur (parties Mongo) est exclu du tirage, donc une
//   question déjà vue ne revient pas tant que le stock le permet.
//
// Mise à jour : relancer la collecte joueurs puis l'audit palmarès
// régénère les données sources, et ce catalogue se reconstruit tout seul
// au prochain déploiement. Commande complète documentée et automatisable :
//   npx -y jiti scripts/audit-quiz-eclair.mjs --refresh
// (voir l'en-tête du script ; le palmarès est aussi mis à jour chaque
// semaine par .github/workflows/audit-palmares.yml une fois activé).
import {
  ANCRES_DRAFT_MORPION, CLUBS_DRAFT_MORPION, NATIONS_DRAFT_MORPION,
  PROFILS_MORPION, normaliserNomMorpion, type ProfilMorpion,
} from "./morpion-serveur";
import { PALMARES_MORPION } from "./palmares-morpion";
import { QUESTIONS, type NiveauQuiz } from "./questions";

export interface QuestionQuizServeur {
  id: string;
  niveau: NiveauQuiz;
  question: string;
  reponses: string[];
  bonne: number;
  modele: string;
  sujet: string;
  source: string;
}

export const CIBLE_QUESTIONS_PAR_NIVEAU = 10_000;
const SOURCE_GENEREE =
  "Wikidata CC0 (joueurs, 2026-12-27) + palmarès audité Wikidata/Wikipédia "
  + "(2026-12-27) + albums 2025-2026";
const SOURCE_MANUELLE = "Questions manuelles vérifiées au 2026-12-28 (FIFA/FFF/UEFA)";

// --- Libellés propres -------------------------------------------------------
const LIBELLES_CLUBS: Record<string, string> = {
  "paris saint germain": "Paris Saint-Germain", "real madrid": "Real Madrid",
  "fc barcelone": "FC Barcelone", "bayern munich": "Bayern Munich",
  liverpool: "Liverpool", "manchester city": "Manchester City",
  arsenal: "Arsenal", chelsea: "Chelsea",
  "manchester united": "Manchester United", "inter milan": "Inter Milan",
  "ac milan": "AC Milan", juventus: "Juventus",
  "borussia dortmund": "Borussia Dortmund",
  "atletico de madrid": "Atlético de Madrid", tottenham: "Tottenham",
  "bayer leverkusen": "Bayer Leverkusen", naples: "Naples", ajax: "Ajax",
  benfica: "Benfica", marseille: "Marseille", newcastle: "Newcastle",
  monaco: "Monaco", lyon: "Lyon", lille: "Lille", lens: "Lens",
  "sporting cp": "Sporting CP", "fc porto": "FC Porto",
  "psv eindhoven": "PSV Eindhoven", "club bruges": "Club Bruges",
  "eintracht frankfurt": "Eintracht Francfort", "as roma": "AS Roma",
  seville: "Séville", valence: "Valence", girona: "Gérone",
  "real sociedad": "Real Sociedad", "athletic bilbao": "Athletic Bilbao",
  "aston villa": "Aston Villa", "west ham united": "West Ham",
  "brighton hove albion": "Brighton", "nottingham forest": "Nottingham Forest",
  "rb leipzig": "RB Leipzig", "vfb stuttgart": "VfB Stuttgart",
  "borussia monchengladbach": "Borussia Mönchengladbach",
  "eintracht francfort": "Eintracht Francfort", "slavia prague": "Slavia Prague",
  "sparta prague": "Sparta Prague", "celtic": "Celtic", "rangers": "Rangers",
  "galatasaray": "Galatasaray", "fenerbahce istanbul": "Fenerbahçe",
  "olympiacos": "Olympiakos", "panathinaikos": "Panathinaïkos",
  "shakhtar donetsk": "Chakhtar Donetsk", "dynamo kyiv": "Dynamo Kiev",
  "red bull salzburg": "Red Bull Salzbourg", "young boys": "Young Boys",
  "fc copenhagen": "FC Copenhague", "bodo glimt": "Bodø/Glimt",
  "qarabag": "Qarabağ", "pafos": "Pafos", "kairat": "Kaïrat",
  "union saint gilloise": "Union Saint-Gilloise", "atalanta bc": "Atalanta",
  "bologna f c 1909": "Bologne", "acf fiorentina": "Fiorentina",
  "como 1907": "Côme", "udinese calcio": "Udinese",
  "getafe": "Getafe", "osasuna": "Osasuna", "rayo vallecano": "Rayo Vallecano",
  "celta vigo": "Celta Vigo", "real betis balompie": "Real Betis",
  "villarreal": "Villarreal", "mallorca": "Majorque",
  "strasbourg": "Strasbourg", "nice": "Nice", "rennes": "Rennes",
  "toulouse": "Toulouse", "nantes": "Nantes", "auxerre": "Auxerre",
  "angers": "Angers", "brest": "Brest", "le havre": "Le Havre",
  "lorient": "Lorient", "metz": "Metz", "paris fc": "Paris FC",
};
const libelleClub = (cle: string) => LIBELLES_CLUBS[cle]
  ?? cle.split(" ").map(m => m.length <= 2 ? m.toUpperCase()
    : m[0].toUpperCase() + m.slice(1)).join(" ");

const LIBELLES_NATIONS: Record<string, string> = {
  france: "France", espagne: "Espagne", angleterre: "Angleterre",
  allemagne: "Allemagne", portugal: "Portugal", bresil: "Brésil",
  italie: "Italie", "pays bas": "Pays-Bas", belgique: "Belgique",
  argentine: "Argentine", danemark: "Danemark", maroc: "Maroc",
  suede: "Suède", croatie: "Croatie", uruguay: "Uruguay", japon: "Japon",
  suisse: "Suisse", pologne: "Pologne", senegal: "Sénégal", norvege: "Norvège",
  autriche: "Autriche", colombie: "Colombie", hongrie: "Hongrie",
  egypte: "Égypte", turquie: "Turquie", armenie: "Arménie",
  "cote d ivoire": "Côte d'Ivoire", guinee: "Guinée", slovenie: "Slovénie",
  slovaquie: "Slovaquie", "burkina faso": "Burkina Faso", tchequie: "Tchéquie",
  nigeria: "Nigéria", montenegro: "Monténégro", serbie: "Serbie",
  kosovo: "Kosovo", ghana: "Ghana", "pays de galles": "Pays de Galles",
  mozambique: "Mozambique", grece: "Grèce",
  "bosnie herzegovine": "Bosnie-Herzégovine", gabon: "Gabon",
  algerie: "Algérie", finlande: "Finlande", "etats unis": "États-Unis",
  roumanie: "Roumanie", israel: "Israël", iran: "Iran", perou: "Pérou",
  tunisie: "Tunisie", australie: "Australie", "rd congo": "RD Congo",
  canada: "Canada", bielorussie: "Biélorussie", russie: "Russie",
  kazakhstan: "Kazakhstan", "coree du sud": "Corée du Sud",
  equateur: "Équateur", georgie: "Géorgie", cameroun: "Cameroun",
  mali: "Mali", ukraine: "Ukraine", ecosse: "Écosse",
  "irlande du nord": "Irlande du Nord", irlande: "Irlande",
  "republique d irlande": "Irlande", islande: "Islande",
  "macedoine du nord": "Macédoine du Nord", albanie: "Albanie",
  bulgarie: "Bulgarie", lituanie: "Lituanie", lettonie: "Lettonie",
  estonie: "Estonie", chypre: "Chypre", malte: "Malte",
  luxembourg: "Luxembourg", mexique: "Mexique", chili: "Chili",
  paraguay: "Paraguay", venezuela: "Venezuela", bolivie: "Bolivie",
  "afrique du sud": "Afrique du Sud", angola: "Angola", zambie: "Zambie",
  zimbabwe: "Zimbabwe", kenya: "Kenya", ouganda: "Ouganda",
  tanzanie: "Tanzanie", ethiopie: "Éthiopie", libye: "Libye",
  "nouvelle zelande": "Nouvelle-Zélande", chine: "Chine", inde: "Inde",
  thailande: "Thaïlande", vietnam: "Viêt Nam", indonesie: "Indonésie",
  "coree du nord": "Corée du Nord", ouzbekistan: "Ouzbékistan",
  "arabie saoudite": "Arabie saoudite", qatar: "Qatar",
  "emirats arabes unis": "Émirats arabes unis", koweit: "Koweït",
  irak: "Irak", jordanie: "Jordanie", liban: "Liban", syrie: "Syrie",
  palestine: "Palestine", azerbaidjan: "Azerbaïdjan", moldavie: "Moldavie",
  "trinite et tobago": "Trinité-et-Tobago", jamaique: "Jamaïque",
  haiti: "Haïti", panama: "Panama", "costa rica": "Costa Rica",
  honduras: "Honduras", guatemala: "Guatemala", salvador: "Salvador",
  cuba: "Cuba", "republique dominicaine": "République dominicaine",
  suriname: "Suriname", guyana: "Guyana", curacao: "Curaçao",
};
const libelleNation = (cle: string) => LIBELLES_NATIONS[cle]
  ?? cle.split(" ").map(m => m[0].toUpperCase() + m.slice(1)).join(" ");

// Compétitions du palmarès audité : nom propre + phrase « a remporté... ».
const COUPES: Record<string, { nom: string; phrase: string; type: string }> = {
  "coupe-du-monde": { nom: "Coupe du Monde", phrase: "a remporté la Coupe du Monde", type: "selection" },
  euro: { nom: "Euro", phrase: "a remporté l'Euro", type: "selection" },
  "copa-america": { nom: "Copa América", phrase: "a remporté la Copa América", type: "selection" },
  "ligue-des-champions": { nom: "Ligue des champions", phrase: "a remporté la Ligue des champions", type: "club" },
  "ligue-europa": { nom: "Ligue Europa", phrase: "a remporté la Ligue Europa", type: "club" },
  "ballon-or": { nom: "Ballon d'Or", phrase: "a remporté le Ballon d'Or", type: "individuel" },
  "ligue-1": { nom: "Ligue 1", phrase: "a été champion de Ligue 1", type: "championnat" },
  "premier-league": { nom: "Premier League", phrase: "a été champion de Premier League", type: "championnat" },
  liga: { nom: "Liga", phrase: "a été champion de Liga", type: "championnat" },
  "serie-a": { nom: "Serie A", phrase: "a été champion de Serie A", type: "championnat" },
  bundesliga: { nom: "Bundesliga", phrase: "a été champion de Bundesliga", type: "championnat" },
};
const POSTES = ["Gardien", "Défenseur", "Milieu", "Attaquant"];

// --- Aléatoire déterministe (catalogue stable entre redéploiements) --------
const hash = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};
const rng = (graine: string) => {
  let a = hash(graine) || 1;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
const melangerDeterministe = <T,>(valeurs: T[], graine: string): T[] => {
  const r = rng(graine);
  const copie = [...valeurs];
  for (let i = copie.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [copie[i], copie[j]] = [copie[j], copie[i]];
  }
  return copie;
};
const choisirDeterministe = <T,>(valeurs: T[], graine: string, n: number): T[] =>
  melangerDeterministe(valeurs, graine).slice(0, n);

// --- Profils enrichis et index ----------------------------------------------
interface ProfilQuiz {
  p: ProfilMorpion;
  criteres: Set<string>;
  clubsDraft: string[];
  ancres: string[]; // noms normalisés des ancres dont il a été coéquipier
  album: boolean;
  clubSaison: string | null;
  notoriete: number;
  tie: number;
}
const ANCRE_PAR_CLE = new Map(
  ANCRES_DRAFT_MORPION.map(n => [normaliserNomMorpion(n), n]));
const PROFILS: ProfilQuiz[] = PROFILS_MORPION.map(p => {
  const clubsDraft = CLUBS_DRAFT_MORPION.filter(c => p.clubs.has(c));
  const ancres = [...p.coequipiers].filter(c => ANCRE_PAR_CLE.has(c));
  const criteres = new Set<string>([
    `nationalite:${p.nationalite}`,
    `poste:${p.poste}`,
    ...clubsDraft.map(c => `club:${c}`),
    ...[...p.coupes].map(c => `coupe:${c}`),
    ...ancres.map(c => `coequipier:${c}`),
  ]);
  const album = p.clubsActuelsAlbum.size > 0;
  // Club de la saison 2025-2026 : seulement si l'album et le club actuel
  // concordent sans ambiguïté (ancienne carte conservée = écarté).
  const clubSaison = p.clubsActuelsAlbum.size === 1
    && p.clubsActuels.size === 1
    && [...p.clubsActuelsAlbum][0] === [...p.clubsActuels][0]
    ? [...p.clubsActuelsAlbum][0] : null;
  return {
    p, criteres, clubsDraft, ancres, album, clubSaison,
    notoriete: (p.star ? 100 : 0) + p.coupes.size * 12
      + ancres.length * 4 + (album ? 15 : 0),
    tie: hash(p.nom),
  };
});
const INDEX_CRITERE = new Map<string, ProfilQuiz[]>();
for (const profil of PROFILS)
  for (const cle of profil.criteres) {
    const liste = INDEX_CRITERE.get(cle) ?? [];
    liste.push(profil);
    INDEX_CRITERE.set(cle, liste);
  }
for (const liste of INDEX_CRITERE.values())
  liste.sort((a, b) => b.notoriete - a.notoriete || a.tie - b.tie);
const PAR_NOM = new Map(PROFILS.map(x => [normaliserNomMorpion(x.p.nom), x]));

// Sujets écartés de la génération (exactitude d'abord) : homonymes fusionnés
// connus, mononymes ambigus, joueuses et sélectionneurs présents dans les
// sources, clubs d'album multiples, nationalités historiques ou libellés
// non canonisés. Ils restent jouables au Morpion, pas en question quiz.
const SUJETS_EXCLUS = new Set([
  "Nico González", "Jorginho", "Bernardo Silva", "Vinícius Júnior",
  "Eduardo", "Gabriel", "Anderson", "Abby Wambach", "Cristiane",
  "Ada Hegerberg", "Lionel Scaloni", "Fernando Santos", "Vittorio Pozzo",
  "Alf Ramsey", "Carlos Bilardo", "Luiz Felipe Scolari", "Joachim Löw",
  "Marcello Lippi", "Adel Taarabt", "Abedi Pelé",
].map(normaliserNomMorpion));
const NATIONS_CDM = new Set(["bresil", "allemagne", "italie", "argentine",
  "france", "uruguay", "angleterre", "espagne"]);
const NATIONS_COPA = new Set(["argentine", "bresil", "uruguay", "chili",
  "paraguay", "perou", "colombie", "bolivie", "equateur", "venezuela",
  "mexique", "etats unis"]);
const sujetFiable = (x: ProfilQuiz) =>
  !SUJETS_EXCLUS.has(normaliserNomMorpion(x.p.nom))
  && x.p.nom.trim().includes(" ")
  && x.p.clubsActuelsAlbum.size <= 1
  && x.p.nationalite in LIBELLES_NATIONS
  // Cohérence palmarès de sélection / nationalité : écarte les citoyennetés
  // prises pour la nationalité sportive (ex. Claudio Bravo, Chilien
  // vainqueur de la Copa América, listé « Espagne » dans la source).
  && (!x.p.coupes.has("coupe-du-monde") || NATIONS_CDM.has(x.p.nationalite))
  && (!x.p.coupes.has("copa-america") || NATIONS_COPA.has(x.p.nationalite));
// --- Critères ---------------------------------------------------------------
interface CritereQuiz { cle: string; phrase: string; dur: boolean }
const critNation = (x: ProfilQuiz): CritereQuiz => ({
  cle: `nationalite:${x.p.nationalite}`,
  phrase: `nationalité : ${libelleNation(x.p.nationalite)}`, dur: true,
});
const critPoste = (x: ProfilQuiz): CritereQuiz => ({
  cle: `poste:${x.p.poste}`, phrase: `poste : ${x.p.poste}`, dur: true,
});
const critClub = (club: string): CritereQuiz => ({
  cle: `club:${club}`, phrase: `a joué à ${libelleClub(club)}`, dur: false,
});
const critCoupe = (coupe: string): CritereQuiz => ({
  cle: `coupe:${coupe}`, phrase: COUPES[coupe].phrase, dur: false,
});
const critCoequipier = (ancreCle: string): CritereQuiz => ({
  cle: `coequipier:${ancreCle}`,
  phrase: `a joué avec ${ANCRE_PAR_CLE.get(ancreCle)}`, dur: false,
});

const FORMULATIONS = [
  "Lequel de ces joueurs réunit ces critères : %s ?",
  "Qui correspond à ce profil : %s ?",
  "Lequel de ces joueurs correspond à ces critères : %s ?",
  "Trouve le joueur qui réunit ces critères : %s ?",
];

// Leurres d'une question à critères : plausibles (partagent un critère si
// possible) mais échouent toujours à la conjonction, et à un critère dur
// (nationalité/poste) dès que la question en contient un.
function leurresCriteres(
  reponse: ProfilQuiz, criteres: CritereQuiz[], graine: string,
): ProfilQuiz[] | null {
  const cles = criteres.map(c => c.cle);
  const durs = criteres.filter(c => c.dur).map(c => c.cle);
  const candidats = new Map<string, ProfilQuiz>();
  // Vivier borné (index triés par notoriété) : génération rapide même pour
  // 30 000 questions, leurres reconnaissables plutôt qu'obscurs.
  for (const cle of cles)
    for (const x of (INDEX_CRITERE.get(cle) ?? []).slice(0, 60))
      if (x !== reponse) candidats.set(x.p.nom, x);
  if (candidats.size < 24) {
    for (const cle of [`poste:${reponse.p.poste}`,
      `nationalite:${reponse.p.nationalite}`])
      for (const x of (INDEX_CRITERE.get(cle) ?? []).slice(0, 60))
        if (x !== reponse) candidats.set(x.p.nom, x);
  }
  const valides = [...candidats.values()].filter(x => {
    if (!sujetFiable(x)) return false;
    if (cles.every(c => x.criteres.has(c))) return false;
    if (durs.length && durs.every(c => x.criteres.has(c))) return false;
    return true;
  });
  if (valides.length < 3) return null;
  const score = (x: ProfilQuiz) =>
    cles.filter(c => x.criteres.has(c)).length * 10
    + Math.min(9, Math.floor(x.notoriete / 25));
  const graineHash = hash(graine);
  valides.sort((a, b) => score(b) - score(a)
    || ((a.tie ^ graineHash) >>> 0) - ((b.tie ^ graineHash) >>> 0));
  // Rotation déterministe dans le haut du classement pour varier les leurres.
  const haut = valides.slice(0, Math.min(valides.length, 24));
  return choisirDeterministe(haut, graine, 3);
}

function questionCriteres(
  niveau: NiveauQuiz, modele: string, reponse: ProfilQuiz,
  criteres: CritereQuiz[],
): QuestionQuizServeur | null {
  if (criteres.length < 2) return null;
  const graine = `${niveau}|${modele}|${reponse.p.nom}|${criteres.map(c => c.cle).join("|")}`;
  const leurres = leurresCriteres(reponse, criteres, graine);
  if (!leurres) return null;
  const formulation = FORMULATIONS[hash(graine) % FORMULATIONS.length];
  const question = formulation.replace("%s",
    criteres.map(c => c.phrase).join(", "));
  const noms = melangerDeterministe(
    [reponse.p.nom, ...leurres.map(x => x.p.nom)], graine);
  return {
    id: `gen-${hash(graine).toString(36)}`,
    niveau, question, reponses: noms,
    bonne: noms.indexOf(reponse.p.nom),
    modele, sujet: reponse.p.nom, source: SOURCE_GENEREE,
  };
}

function questionAttribut(
  niveau: NiveauQuiz, modele: string, sujet: ProfilQuiz,
  question: string, bonneReponse: string, leurres: string[],
): QuestionQuizServeur | null {
  const uniques = [...new Set(leurres.filter(r => r !== bonneReponse))];
  if (uniques.length < 3) return null;
  const graine = `${niveau}|${modele}|${sujet.p.nom}|${question}`;
  const reponses = melangerDeterministe(
    [bonneReponse, ...choisirDeterministe(uniques, graine, 3)], graine);
  return {
    id: `gen-${hash(graine).toString(36)}`,
    niveau, question, reponses,
    bonne: reponses.indexOf(bonneReponse),
    modele, sujet: sujet.p.nom, source: SOURCE_GENEREE,
  };
}

// --- Vivier par niveau --------------------------------------------------------
// Facile : joueurs des albums de la saison + légendes au palmarès fourni,
// questions directes. Intermédiaire : palmarès/coéquipiers hors album et
// critères croisés. Difficile : tout le pool, sujets moins notoires d'abord
// et trois critères croisés.
const album = PROFILS.filter(x => x.album && sujetFiable(x));
const legendes = PROFILS.filter(x => !x.album && sujetFiable(x)
  && (x.p.coupes.size >= 3 || x.p.coupes.has("ballon-or")));
const sujetsFaciles = [...album, ...legendes];
const sujetsInter = PROFILS.filter(x => !x.album && sujetFiable(x)
  && (x.p.coupes.size > 0 || x.ancres.length > 0));
const sujetsDifficiles = PROFILS.filter(x => !x.p.star && sujetFiable(x));

const trierParNotoriete = (sujets: ProfilQuiz[], niveau: NiveauQuiz) => {
  const sens = niveau === "difficile" ? 1 : -1;
  return [...sujets].sort((a, b) =>
    sens * (a.notoriete - b.notoriete)
    || hash(`${niveau}|${a.p.nom}`) - hash(`${niveau}|${b.p.nom}`));
};

const PAYS_CLUBS_DRAFT: Record<string, string> = {
  "paris saint germain": "france", marseille: "france",
  "real madrid": "espagne", "fc barcelone": "espagne",
  "atletico de madrid": "espagne", "bayern munich": "allemagne",
  "borussia dortmund": "allemagne", "bayer leverkusen": "allemagne",
  liverpool: "angleterre", "manchester city": "angleterre",
  arsenal: "angleterre", chelsea: "angleterre",
  "manchester united": "angleterre", tottenham: "angleterre",
  newcastle: "angleterre", "inter milan": "italie", "ac milan": "italie",
  juventus: "italie", naples: "italie", ajax: "pays bas", benfica: "portugal",
};

// Un flux = un modèle de question appliqué à une liste de sujets, généré
// paresseusement : le round-robin ne tire que les questions nécessaires
// pour atteindre la cible, pas les centaines de milliers de combinaisons
// possibles (performance du premier appel serveur).
type Flux = Generator<QuestionQuizServeur | null>;

function* fluxAttributs(niveau: NiveauQuiz, sujets: ProfilQuiz[]): Generator<Flux> {
  // Coéquipier : seulement en facile sur les effectifs d'album, là où la
  // relation est la plus sûre. Hors album, le chevauchement à l'année près
  // peut relier un partant et un arrivant de la même année (Hazard /
  // Bellingham au Real en 2023) : exactitude d'abord, on s'abstient.
  const nationsPlausibles = NATIONS_DRAFT_MORPION.map(libelleNation);
  yield (function* () {
    for (const x of sujets) yield questionAttribut(niveau, "nationalite", x,
      `De quelle nationalité est ${x.p.nom} ?`,
      libelleNation(x.p.nationalite), nationsPlausibles);
  })();
  yield (function* () {
    for (const x of sujets) yield questionAttribut(niveau, "poste", x,
      `Quel est le poste principal de ${x.p.nom} ?`, x.p.poste, POSTES);
  })();
  yield (function* () {
    for (const x of sujets) {
      if (!x.clubSaison) continue;
      yield questionAttribut(niveau, "club-saison", x,
        `Dans quel club ${x.p.nom} évoluait-il lors de la saison 2025-2026 ?`,
        libelleClub(x.clubSaison), CLUBS_DRAFT_MORPION.map(libelleClub));
    }
  })();
  yield (function* () {
    for (const x of sujets) {
      if (!x.clubsDraft.length) continue;
      const club = choisirDeterministe(x.clubsDraft,
        `${niveau}|carriere|${x.p.nom}`, 1)[0];
      yield questionAttribut(niveau, "club-carriere", x,
        `Dans lequel de ces clubs ${x.p.nom} a-t-il joué au cours de sa carrière ?`,
        libelleClub(club),
        CLUBS_DRAFT_MORPION.filter(c => !x.p.clubs.has(c)
          && !x.clubsDraft.some(d =>
            PAYS_CLUBS_DRAFT[d] === PAYS_CLUBS_DRAFT[c])).map(libelleClub));
    }
  })();
  yield (function* () {
    for (const x of sujets) {
      if (!x.p.coupes.size) continue;
      const coupe = choisirDeterministe([...x.p.coupes],
        `${niveau}|coupe|${x.p.nom}`, 1)[0];
      yield questionAttribut(niveau, "coupe-palmares", x,
        `Laquelle de ces compétitions figure au palmarès de ${x.p.nom} ?`,
        COUPES[coupe].nom,
        // Leurres d'un autre type de compétition : une coupe du même type
        // absente du palmarès audité pourrait avoir été gagnée sans être
        // listée, ce qui créerait une deuxième bonne réponse.
        Object.entries(COUPES)
          .filter(([cle, c]) => !x.p.coupes.has(cle)
            && c.type !== COUPES[coupe].type)
          .map(([, c]) => c.nom));
    }
  })();
  yield (function* () {
    for (const x of sujets) {
      if (niveau !== "facile" || !x.album || !x.ancres.length) continue;
      const ancre = choisirDeterministe(x.ancres,
        `${niveau}|coequipier|${x.p.nom}`, 1)[0];
      yield questionAttribut(niveau, "coequipier", x,
        `Avec lequel de ces joueurs ${x.p.nom} a-t-il joué, en club ou en sélection ?`,
        ANCRE_PAR_CLE.get(ancre)!,
        ANCRES_DRAFT_MORPION.filter(n => {
          const cle = normaliserNomMorpion(n);
          const ancreProfil = PAR_NOM.get(cle);
          return cle !== normaliserNomMorpion(x.p.nom)
            && !x.ancres.includes(cle)
            && ancreProfil
            && ancreProfil.p.nationalite !== x.p.nationalite
            && !ancreProfil.clubsDraft.some(c => x.p.clubs.has(c));
        }));
    }
  })();
}

function* fluxCriteres(
  niveau: NiveauQuiz, sujets: ProfilQuiz[],
  combinaisons: ((x: ProfilQuiz) => CritereQuiz[][])[],
): Generator<Flux> {
  for (let i = 0; i < combinaisons.length; i++) {
    const combinaison = combinaisons[i];
    yield (function* () {
      for (const x of sujets) {
        // Deux combinaisons par sujet et par modèle au maximum, choisies
        // de façon déterministe : assez pour la cible sans exploser.
        const combos = choisirDeterministe(combinaison(x),
          `${niveau}|criteres-${i + 1}|${x.p.nom}`, 2);
        for (const criteres of combos)
          yield questionCriteres(niveau, `criteres-${i + 1}`, x, criteres);
      }
    })();
  }
}

const combosFaciles: ((x: ProfilQuiz) => CritereQuiz[][])[] = [
  x => [[critNation(x), critPoste(x),
    ...(x.clubSaison && CLUBS_DRAFT_MORPION.includes(x.clubSaison)
      ? [critClub(x.clubSaison)] : [])]].filter(c => c.length === 3),
  x => [...x.p.coupes].flatMap(coupe =>
    x.clubsDraft.map(club => [critCoupe(coupe), critClub(club), critPoste(x)])),
  x => [...x.p.coupes].map(coupe => [critCoupe(coupe), critNation(x)]),
  x => x.clubsDraft.map(club => [critClub(club), critNation(x)]),
  x => x.album ? x.ancres.map(ancre => [critCoequipier(ancre), critNation(x)]) : [],
  x => [...x.p.coupes].map(coupe =>
    [critNation(x), critPoste(x), critCoupe(coupe)]),
  x => x.clubsDraft.map(club => [critNation(x), critPoste(x), critClub(club)]),
  x => [...x.p.coupes].flatMap(coupe =>
    x.clubsDraft.map(club => [critCoupe(coupe), critClub(club), critNation(x)])),
];
const combosInter: ((x: ProfilQuiz) => CritereQuiz[][])[] = [
  x => [...x.p.coupes].flatMap(coupe =>
    x.clubsDraft.map(club => [critCoupe(coupe), critClub(club), critPoste(x)])),
  x => [...x.p.coupes].map(coupe => [critCoupe(coupe), critNation(x), critPoste(x)]),
  x => x.clubsDraft.flatMap((club, i) =>
    x.clubsDraft.slice(i + 1).map(autre =>
      [critClub(club), critClub(autre), critPoste(x)])),
  x => x.clubsDraft.map(club => [critClub(club), critNation(x), critPoste(x)]),
  x => [...x.p.coupes].flatMap(coupe =>
    x.clubsDraft.map(club => [critNation(x), critCoupe(coupe), critClub(club)])),
  x => [...x.p.coupes].flatMap(coupe =>
    x.clubsDraft.map(club => [critCoupe(coupe), critClub(club), critNation(x)])),
];
const combosDifficiles: ((x: ProfilQuiz) => CritereQuiz[][])[] = [
  x => x.clubsDraft.map(club => [critNation(x), critPoste(x), critClub(club)]),
  x => [...x.p.coupes].flatMap(coupe =>
    x.clubsDraft.map(club => [critCoupe(coupe), critClub(club), critNation(x)])),
  x => [...x.p.coupes].flatMap(coupe =>
    x.clubsDraft.map(club => [critCoupe(coupe), critClub(club), critPoste(x)])),
  x => [...x.p.coupes].map(coupe => [critCoupe(coupe), critNation(x), critPoste(x)]),
  x => x.clubsDraft.flatMap((club, i) =>
    x.clubsDraft.slice(i + 1).map(autre =>
      [critClub(club), critClub(autre), critPoste(x)])),
  // Deux clubs de carrière + un critère dur : très discriminant.
  x => x.clubsDraft.flatMap((club, i) =>
    x.clubsDraft.slice(i + 1).map(autre =>
      [critClub(club), critClub(autre), critNation(x)])),
];

// --- Construction du catalogue ----------------------------------------------
// Round-robin entre modèles pour que le stock plafonné à 10 000 par niveau
// reste varié, déduplication globale par identifiant et par texte de
// question (une même formulation ne revient pas dans un autre niveau).
const catalogueCache: Partial<Record<NiveauQuiz, QuestionQuizServeur[]>> = {};
// Textes et identifiants déjà utilisés, tous niveaux confondus, pour qu'une
// même formulation ne revienne pas en changeant de niveau.
const textesVus = new Set<string>();
const idsVus = new Set<string>();

export function catalogueQuiz(
  niveauDemande?: NiveauQuiz,
): Record<NiveauQuiz, QuestionQuizServeur[]> {
  const construire = (
    niveau: NiveauQuiz, sujets: ProfilQuiz[],
    combos: ((x: ProfilQuiz) => CritereQuiz[][])[],
  ): QuestionQuizServeur[] => {
    const triees = trierParNotoriete(sujets, niveau);
    const flux = [
      ...fluxAttributs(niveau, triees),
      ...fluxCriteres(niveau, triees, combos),
    ];
    const catalogue: QuestionQuizServeur[] = [];
    const ajouter = (q: QuestionQuizServeur | null) => {
      if (!q || catalogue.length >= CIBLE_QUESTIONS_PAR_NIVEAU) return;
      const texte = normaliserNomMorpion(q.question);
      if (textesVus.has(texte) || idsVus.has(q.id)) return;
      if (new Set(q.reponses).size !== 4) return;
      textesVus.add(texte);
      idsVus.add(q.id);
      catalogue.push(q);
    };
    // Les questions manuelles vérifiées d'abord : ce sont les plus sûres.
    QUESTIONS.forEach((q, i) => {
      if (q.niveau !== niveau) return;
      ajouter({
        id: `manuel-${i}`, niveau, question: q.question,
        reponses: q.reponses, bonne: q.bonne,
        modele: "manuel", sujet: q.question, source: SOURCE_MANUELLE,
      });
    });
    let progression = true;
    while (catalogue.length < CIBLE_QUESTIONS_PAR_NIVEAU && progression) {
      progression = false;
      for (const generateur of flux) {
        // Avancer dans le flux jusqu'à une question nouvelle et valide.
        for (;;) {
          const suivant = generateur.next();
          if (suivant.done) break;
          const avant = catalogue.length;
          ajouter(suivant.value);
          if (catalogue.length > avant) { progression = true; break; }
        }
        if (catalogue.length >= CIBLE_QUESTIONS_PAR_NIVEAU) break;
      }
    }
    return catalogue;
  };
  // Construction paresseuse par niveau : le premier appel d'un niveau ne
  // paie que son catalogue, pas les 30 000 questions.
  const niveaux: [NiveauQuiz, ProfilQuiz[],
    ((x: ProfilQuiz) => CritereQuiz[][])[]][] = [
    ["facile", sujetsFaciles, combosFaciles],
    ["intermediaire", sujetsInter, combosInter],
    ["difficile", sujetsDifficiles, combosDifficiles],
  ];
  for (const [niveau, sujets, combos] of niveaux)
    if ((!niveauDemande || niveauDemande === niveau) && !catalogueCache[niveau])
      catalogueCache[niveau] = construire(niveau, sujets, combos);
  return catalogueCache as Record<NiveauQuiz, QuestionQuizServeur[]>;
}

export function statistiquesQuiz() {
  const catalogue = catalogueQuiz();
  return (Object.keys(catalogue) as NiveauQuiz[]).map(niveau => {
    const modeles: Record<string, number> = {};
    for (const q of catalogue[niveau])
      modeles[q.modele] = (modeles[q.modele] ?? 0) + 1;
    return { niveau, total: catalogue[niveau].length, modeles };
  });
}

// Tirage d'une partie : exclut l'historique du joueur (du plus récent au
// plus ancien ; on relâche les plus anciennes seulement si le stock
// restant ne suffit plus), sujets distincts et au plus deux questions du
// même modèle par partie quand c'est possible.
export function tirerQuestionsQuiz(
  niveau: NiveauQuiz,
  historiqueRecentDabord: string[] = [],
  nombre = 10,
  aleatoire: () => number = Math.random,
): QuestionQuizServeur[] {
  const catalogue = catalogueQuiz(niveau)[niveau];
  let exclues = new Set(historiqueRecentDabord);
  if (catalogue.length - exclues.size < nombre)
    exclues = new Set(historiqueRecentDabord.slice(
      0, Math.max(0, catalogue.length - nombre)));
  const disponibles = catalogue.filter(q => !exclues.has(q.id));
  const melangees = [...disponibles];
  for (let i = melangees.length - 1; i > 0; i--) {
    const j = Math.floor(aleatoire() * (i + 1));
    [melangees[i], melangees[j]] = [melangees[j], melangees[i]];
  }
  const choisies: QuestionQuizServeur[] = [];
  const sujets = new Set<string>();
  const parModele = new Map<string, number>();
  for (const q of melangees) {
    if (choisies.length >= nombre) break;
    if (sujets.has(q.sujet)) continue;
    if ((parModele.get(q.modele) ?? 0) >= 2) continue;
    choisies.push(q);
    sujets.add(q.sujet);
    parModele.set(q.modele, (parModele.get(q.modele) ?? 0) + 1);
  }
  for (const q of melangees) {
    if (choisies.length >= nombre) break;
    if (!choisies.includes(q)) choisies.push(q);
  }
  return choisies;
}

// Référence pour les tests : le profil d'un joueur nommé doit exister.
export const profilQuizParNom = (nom: string) =>
  PAR_NOM.get(normaliserNomMorpion(nom))?.p;
export { PALMARES_MORPION };
