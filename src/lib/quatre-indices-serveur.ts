// Refonte « 4 indices 1 joueur » (2026-12-28, Matteo : facile /
// intermédiaire / difficile, sans temps de réponse pour l'instant).
// Serveur uniquement : le pool de 9 006 joueurs ne part jamais dans le
// navigateur, et le client ne reçoit que les indices déjà révélés.
//
// Données vérifiées fin 2026, réutilisées telles quelles :
// - profils Morpion (Wikidata CC0 collectés le 2026-12-27 : nationalité
//   sportive, secteur de poste, clubs de carrière, coéquipiers d'ancres par
//   périodes communes datées en club ou en sélection senior) ;
// - palmarès audité des 11 coupes (Wikidata CC0 + Wikipédia CC BY-SA +
//   graine manuelle, Espagne championne du monde 2026 et Cubarsí inclus,
//   incertains écartés) ;
// - albums Ligue des champions / Ligue 1 saison 2025-2026 pour le club de
//   la saison, libellé daté, jamais « actuel » sans date.
// Aucun fait inventé, aucun critère négatif (une base ouverte ne prouve pas
// une absence). Mise à jour : collecte joueurs + audit palmarès, comme le
// Quiz éclair (scripts/audit-quiz-eclair.mjs --refresh).
//
// Anti-ambiguïté, contraintes dures sans relâchement : les 4 réponses ont
// 4 nationalités différentes et 4 secteurs de poste différents, aucun leurre
// n'a porté un club du joueur mystère, et aucun leurre ne satisfait un
// indice coupe / coéquipier / initiales révélé. Un indice ne peut donc
// désigner qu'une seule réponse. Si les leurres stricts sont impossibles,
// la manche est régénérée avec un autre sujet plutôt que proposée ambiguë.
import {
  ANCRES_DRAFT_MORPION, CLUBS_DRAFT_MORPION, PROFILS_MORPION,
  normaliserNomMorpion, type ProfilMorpion,
} from "./morpion-serveur";
import {
  normaliserModeQuatreIndices, type ModeQuatreIndices,
} from "./quatre-indices-config";

export type { ModeQuatreIndices };

export interface IndiceQuatreIndices {
  type: string;
  icone: string;
  titre: string;
  texte: string;
  /** Clé machine du fait révélé, pour les tests d'anti-ambiguïté. */
  cle: string;
}

export interface MancheQuatreIndices {
  joueur: string;
  choix: string[];
  indices: IndiceQuatreIndices[]; // exactement 4, types distincts
}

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
  "slavia prague": "Slavia Prague", "sparta prague": "Sparta Prague",
  celtic: "Celtic", rangers: "Rangers", galatasaray: "Galatasaray",
  "fenerbahce istanbul": "Fenerbahçe", olympiacos: "Olympiakos",
  panathinaikos: "Panathinaïkos", "shakhtar donetsk": "Chakhtar Donetsk",
  "dynamo kyiv": "Dynamo Kiev", "red bull salzburg": "Red Bull Salzbourg",
  "young boys": "Young Boys", "fc copenhagen": "FC Copenhague",
  "bodo glimt": "Bodø/Glimt", qarabag: "Qarabağ", pafos: "Pafos",
  kairat: "Kaïrat", "union saint gilloise": "Union Saint-Gilloise",
  "atalanta bc": "Atalanta", "bologna f c 1909": "Bologne",
  "acf fiorentina": "Fiorentina", "como 1907": "Côme",
  "udinese calcio": "Udinese", getafe: "Getafe", osasuna: "Osasuna",
  "rayo vallecano": "Rayo Vallecano", "celta vigo": "Celta Vigo",
  "real betis balompie": "Real Betis", villarreal: "Villarreal",
  mallorca: "Majorque", strasbourg: "Strasbourg", nice: "Nice",
  rennes: "Rennes", toulouse: "Toulouse", nantes: "Nantes",
  auxerre: "Auxerre", angers: "Angers", brest: "Brest",
  "le havre": "Le Havre", lorient: "Lorient", metz: "Metz",
  "paris fc": "Paris FC",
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

const COUPES: Record<string, { nom: string; phrase: string }> = {
  "coupe-du-monde": { nom: "Coupe du Monde", phrase: "J'ai remporté la Coupe du Monde." },
  euro: { nom: "Euro", phrase: "J'ai remporté l'Euro." },
  "copa-america": { nom: "Copa América", phrase: "J'ai remporté la Copa América." },
  "ligue-des-champions": { nom: "Ligue des champions", phrase: "J'ai remporté la Ligue des champions." },
  "ligue-europa": { nom: "Ligue Europa", phrase: "J'ai remporté la Ligue Europa." },
  "ballon-or": { nom: "Ballon d'Or", phrase: "J'ai remporté le Ballon d'Or." },
  "ligue-1": { nom: "Ligue 1", phrase: "J'ai été champion de Ligue 1." },
  "premier-league": { nom: "Premier League", phrase: "J'ai été champion de Premier League." },
  liga: { nom: "Liga", phrase: "J'ai été champion de Liga." },
  "serie-a": { nom: "Serie A", phrase: "J'ai été champion de Serie A." },
  bundesliga: { nom: "Bundesliga", phrase: "J'ai été champion de Bundesliga." },
};

const ANCRE_PAR_CLE = new Map(
  ANCRES_DRAFT_MORPION.map(n => [normaliserNomMorpion(n), n]));

// Sujets écartés (exactitude d'abord, même liste que le Quiz éclair) :
// homonymes fusionnés connus, mononymes ambigus, joueuses et sélectionneurs
// présents dans les sources, clubs d'album multiples, nationalités non
// canonisées, palmarès de sélection incohérent avec la nationalité.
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

interface ProfilIndices {
  p: ProfilMorpion;
  clubsDraft: string[];
  ancres: string[];
  album: boolean;
  clubSaison: string | null;
  notoriete: number;
}

const PROFILS: ProfilIndices[] = PROFILS_MORPION.map(p => {
  const clubsDraft = CLUBS_DRAFT_MORPION.filter(c => p.clubs.has(c));
  const ancres = [...p.coequipiers].filter(c => ANCRE_PAR_CLE.has(c));
  const album = p.clubsActuelsAlbum.size > 0;
  const clubSaison = p.clubsActuelsAlbum.size === 1
    && p.clubsActuels.size === 1
    && [...p.clubsActuelsAlbum][0] === [...p.clubsActuels][0]
    ? [...p.clubsActuelsAlbum][0] : null;
  return {
    p, clubsDraft, ancres, album, clubSaison,
    notoriete: (p.star ? 100 : 0) + p.coupes.size * 12
      + ancres.length * 4 + (album ? 15 : 0) + clubsDraft.length * 3,
  };
});

const sujetFiable = (x: ProfilIndices) =>
  !SUJETS_EXCLUS.has(normaliserNomMorpion(x.p.nom))
  && x.p.nom.trim().includes(" ")
  && x.p.clubsActuelsAlbum.size <= 1
  && x.p.nationalite in LIBELLES_NATIONS
  && (!x.p.coupes.has("coupe-du-monde") || NATIONS_CDM.has(x.p.nationalite))
  && (!x.p.coupes.has("copa-america") || NATIONS_COPA.has(x.p.nationalite));

// Assez de matière pour 4 indices de types distincts.
const matiereSuffisante = (x: ProfilIndices) =>
  (x.clubsDraft.length > 0 || x.clubSaison != null)
  && (x.p.coupes.size > 0 || x.ancres.length > 0 || x.clubsDraft.length >= 2);

const melanger = <T,>(valeurs: T[], aleatoire: () => number): T[] => {
  const copie = [...valeurs];
  for (let i = copie.length - 1; i > 0; i--) {
    const j = Math.floor(aleatoire() * (i + 1));
    [copie[i], copie[j]] = [copie[j], copie[i]];
  }
  return copie;
};
const choisir = <T,>(valeurs: T[], aleatoire: () => number): T =>
  valeurs[Math.min(valeurs.length - 1, Math.floor(aleatoire() * valeurs.length))];

const initiales = (nom: string) =>
  nom.split(/\s+/).map(m => m[0]).join(". ") + ".";

interface CandidatIndice extends IndiceQuatreIndices { revelation: number }

function candidatsIndices(x: ProfilIndices, aleatoire: () => number): CandidatIndice[] {
  const candidats: CandidatIndice[] = [];
  const ajouter = (type: string, icone: string, titre: string,
    texte: string, cle: string, revelation: number) => {
    if (!texte.includes(x.p.nom))
      candidats.push({ type, icone, titre, texte, cle, revelation });
  };
  ajouter("nationalite", "🌍", "Nationalité", choisir([
    `Ma nationalité : ${libelleNation(x.p.nationalite)}.`,
    `Je défends les couleurs de ce pays : ${libelleNation(x.p.nationalite)}.`,
    `Côté sélection, je suis lié à ce pays : ${libelleNation(x.p.nationalite)}.`,
  ], aleatoire), `nationalite:${x.p.nationalite}`, 1.4);
  ajouter("poste", "⚽", "Poste", choisir([
    `Je joue au poste de ${x.p.poste.toLowerCase()}.`,
    `Mon secteur de jeu : ${x.p.poste.toLowerCase()}.`,
    `Sur le terrain, on me place surtout comme ${x.p.poste.toLowerCase()}.`,
  ], aleatoire), `poste:${x.p.poste}`, 1.1);
  if (x.clubSaison) {
    ajouter("club-saison", "🏟️", "Club de la saison",
      `En 2025-2026, je joue à ${libelleClub(x.clubSaison)}.`,
      `club-saison:${x.clubSaison}`, 2.6);
  }
  for (const club of melanger(x.clubsDraft, aleatoire).slice(0, 2)) {
    ajouter("club", "🏟️", "Un de mes clubs", choisir([
      `J'ai joué à ${libelleClub(club)}.`,
      `J'ai porté le maillot de ${libelleClub(club)}.`,
      `Je suis passé par ${libelleClub(club)}.`,
    ], aleatoire), `club:${club}`, 2.1);
  }
  for (const coupe of melanger([...x.p.coupes], aleatoire).slice(0, 2)) {
    if (!COUPES[coupe]) continue;
    ajouter("coupe", "🏆", "Palmarès", COUPES[coupe].phrase,
      `coupe:${coupe}`, 2.8);
  }
  for (const ancre of melanger(x.ancres, aleatoire).slice(0, 2)) {
    ajouter("coequipier", "🤝", "Coéquipier", choisir([
      `J'ai joué avec ${ANCRE_PAR_CLE.get(ancre)}.`,
      `J'ai eu ${ANCRE_PAR_CLE.get(ancre)} comme coéquipier, en club ou en sélection.`,
    ], aleatoire), `coequipier:${ancre}`, 3);
  }
  ajouter("initiales", "🔤", "Initiales",
    `Mes initiales sont ${initiales(x.p.nom)}`,
    `initiales:${initiales(x.p.nom)}`, 3.4);
  return candidats;
}

// Exactement 4 indices, types distincts, ordre progressif selon le niveau :
// facile = directs d'abord, intermédiaire = générique puis ciblé,
// difficile = moins évidents au départ, le plus signant en dernier.
function indicesJoueur(x: ProfilIndices, mode: ModeQuatreIndices,
  aleatoire: () => number): IndiceQuatreIndices[] {
  const candidats = candidatsIndices(x, aleatoire);
  const parType = new Map<string, CandidatIndice[]>();
  for (const c of candidats) {
    const liste = parType.get(c.type) ?? [];
    liste.push(c);
    parType.set(c.type, liste);
  }
  const types = [...parType.keys()];
  // Au moins un indice club et, si possible, un indice palmarès/coéquipier.
  const selection: CandidatIndice[] = [];
  const prendre = (type: string) => {
    const liste = parType.get(type);
    if (!liste?.length || selection.some(c => c.type === type)) return false;
    // Jamais deux fois le même club (carrière + saison) : indice gaspillé.
    const clubsCites = new Set(selection
      .filter(c => c.type === "club" || c.type === "club-saison")
      .map(c => c.cle.split(":").slice(1).join(":")));
    const possibles = liste.filter(c =>
      !clubsCites.has(c.cle.split(":").slice(1).join(":")));
    if (!possibles.length) return false;
    selection.push(choisir(possibles, aleatoire));
    return true;
  };
  if (!prendre(x.clubSaison && aleatoire() < 0.6 ? "club-saison" : "club"))
    prendre("club-saison");
  if (!prendre(aleatoire() < 0.5 ? "coupe" : "coequipier")
    && !prendre("coequipier")) prendre("coupe");
  for (const type of melanger(types, aleatoire)) {
    if (selection.length >= 4) break;
    // Les initiales ne servent qu'en dernier recours / niveau difficile.
    if (type === "initiales" && types.length > 4
      && (mode !== "difficile" || aleatoire() < 0.65)) continue;
    prendre(type);
  }
  for (const type of types) {
    if (selection.length >= 4) break;
    prendre(type);
  }
  const ajustement = (c: CandidatIndice) => {
    let score = c.revelation * 10 + aleatoire() * 9;
    if (mode === "facile"
      && ["club-saison", "club", "coupe", "coequipier"].includes(c.type))
      score -= 22;
    if (mode === "difficile"
      && ["coupe", "coequipier", "initiales"].includes(c.type))
      score += 16;
    return score;
  };
  return selection
    .map(c => ({ c, score: ajustement(c) }))
    .sort((a, b) => a.score - b.score)
    .map(({ c }) => ({ type: c.type, icone: c.icone, titre: c.titre,
      texte: c.texte, cle: c.cle }));
}

function leurresStricts(cible: ProfilIndices, indices: IndiceQuatreIndices[],
  exclusions: Set<string>, aleatoire: () => number, mode: ModeQuatreIndices): ProfilIndices[] | null {
  const nationalitesPrises = new Set([cible.p.nationalite]);
  const postesPris = new Set([cible.p.poste]);
  const coupesCitees = indices.filter(i => i.type === "coupe")
    .map(i => i.cle.slice("coupe:".length));
  const ancresCitees = indices.filter(i => i.type === "coequipier")
    .map(i => i.cle.slice("coequipier:".length));
  const initialesCitees = indices.some(i => i.type === "initiales");
  const candidats = PROFILS
    .filter(x => sujetFiable(x)
      && x.p.nom !== cible.p.nom
      && !exclusions.has(normaliserNomMorpion(x.p.nom))
      && !ancresCitees.includes(normaliserNomMorpion(x.p.nom)))
    .map(x => ({
      x,
      score: (x.p.star === cible.p.star ? 24 : 0)
        + (x.album === cible.album ? 14 : 0)
        + Math.max(0, 20 - Math.abs(x.p.coupes.size - cible.p.coupes.size) * 6)
        + Math.max(0, 16 - Math.abs(x.clubsDraft.length - cible.clubsDraft.length) * 5)
        + Math.max(0, 14 - Math.abs(x.notoriete - cible.notoriete) / 8)
        + (mode === "facile" ? Math.min(30, x.notoriete / 4)
          : mode === "intermediaire" ? Math.min(16, x.notoriete / 7) : 0)
        + aleatoire() * 18,
    }))
    .sort((a, b) => b.score - a.score)
    .map(({ x }) => x);
  const leurres: ProfilIndices[] = [];
  for (const candidat of candidats) {
    if (leurres.length >= 3) break;
    if (nationalitesPrises.has(candidat.p.nationalite)) continue;
    if (postesPris.has(candidat.p.poste)) continue;
    // Aucun club commun avec la cible : un indice club ne désigne qu'elle.
    if ([...candidat.p.clubs].some(c => cible.p.clubs.has(c))) continue;
    if (coupesCitees.some(c => candidat.p.coupes.has(c))) continue;
    if (ancresCitees.some(a => candidat.p.coequipiers.has(a))) continue;
    if (initialesCitees && initiales(candidat.p.nom) === initiales(cible.p.nom))
      continue;
    leurres.push(candidat);
    nationalitesPrises.add(candidat.p.nationalite);
    postesPris.add(candidat.p.poste);
  }
  return leurres.length === 3 ? leurres : null;
}

export function manchePourProfil(cible: ProfilIndices,
  mode: ModeQuatreIndices, aleatoire: () => number = Math.random,
  exclusions: string[] = []): MancheQuatreIndices | null {
  const indices = indicesJoueur(cible, mode, aleatoire);
  if (indices.length !== 4) return null;
  const leurres = leurresStricts(cible, indices,
    new Set(exclusions.map(normaliserNomMorpion)), aleatoire, mode);
  if (!leurres) return null;
  return {
    joueur: cible.p.nom,
    choix: melanger([cible.p.nom, ...leurres.map(x => x.p.nom)], aleatoire),
    indices,
  };
}

export const manchePourNomQuatreIndices = (nom: string,
  modeBrut: unknown = "intermediaire", aleatoire: () => number = Math.random) => {
  const cible = PROFILS.find(x =>
    normaliserNomMorpion(x.p.nom) === normaliserNomMorpion(nom));
  return cible
    ? manchePourProfil(cible, normaliserModeQuatreIndices(modeBrut), aleatoire)
    : null;
};

// Viviers par niveau : facile = stars et profils très notoires,
// intermédiaire = joueurs variés avec matière, difficile = moins connus
// mais toujours solubles en 4 indices.
const VIVIERS: Record<ModeQuatreIndices, ProfilIndices[]> = {
  facile: PROFILS.filter(x => sujetFiable(x) && matiereSuffisante(x)
    && (x.p.star || x.notoriete >= 70)),
  intermediaire: PROFILS.filter(x => sujetFiable(x) && matiereSuffisante(x)
    && x.notoriete >= 25),
  difficile: PROFILS.filter(x => sujetFiable(x) && matiereSuffisante(x)
    && !x.p.star && x.notoriete <= 38),
};
export const taillesViviersQuatreIndices = () => ({
  facile: VIVIERS.facile.length,
  intermediaire: VIVIERS.intermediaire.length,
  difficile: VIVIERS.difficile.length,
});

// Stock précis du mini-jeu, pour répondre sans gonfler les chiffres :
// une « combinaison » = un sujet + un ensemble de 4 faits d'indices de
// types distincts, compatible avec les règles du générateur (au moins un
// indice club, au moins un indice coupe/coéquipier quand le sujet en a,
// initiales seulement en difficile ou quand il n'existe que 4 types) et
// pour lequel trois leurres stricts existent. Les formulations, l'ordre de
// révélation et le choix des leurres ne multiplient pas ce stock.
const FIABLES = PROFILS.map(x => sujetFiable(x));
const MEMBRES_CLUBS = new Map<string, number[]>();
PROFILS.forEach((x, i) => {
  for (const club of x.p.clubs) {
    const membres = MEMBRES_CLUBS.get(club) ?? [];
    membres.push(i);
    MEMBRES_CLUBS.set(club, membres);
  }
});
const MARQUES_CLUBS = new Int32Array(PROFILS.length);
let tamponClubs = 0;

function combinaisonsSujet(cible: ProfilIndices) {
  tamponClubs += 1;
  for (const club of cible.p.clubs)
    for (const i of MEMBRES_CLUBS.get(club) ?? [])
      MARQUES_CLUBS[i] = tamponClubs;

  // Leurres de base : fiables, autre nationalité, autre secteur de poste,
  // aucun club commun avec le sujet.
  const parPoste = new Map<string, ProfilIndices[]>();
  PROFILS.forEach((x, i) => {
    if (!FIABLES[i] || x === cible || MARQUES_CLUBS[i] === tamponClubs
      || x.p.nationalite === cible.p.nationalite
      || x.p.poste === cible.p.poste) return;
    const liste = parPoste.get(x.p.poste) ?? [];
    liste.push(x);
    parPoste.set(x.p.poste, liste);
  });
  const groupes = [...parPoste.values()]
    .sort((a, b) => a.length - b.length);

  // Trios témoins disjoints : si l'un survit aux restrictions d'une
  // combinaison, elle est faisable sans recherche exhaustive.
  const temoins: ProfilIndices[][] = [];
  const pointeurs = groupes.map(() => 0);
  while (temoins.length < 40 && groupes.length >= 3) {
    const trio: ProfilIndices[] = [];
    const nationalites = new Set<string>();
    for (let g = 0; g < 3; g++) {
      while (pointeurs[g] < groupes[g].length
        && nationalites.has(groupes[g][pointeurs[g]].p.nationalite))
        pointeurs[g] += 1;
      if (pointeurs[g] >= groupes[g].length) break;
      const candidat = groupes[g][pointeurs[g]++];
      trio.push(candidat);
      nationalites.add(candidat.p.nationalite);
    }
    if (trio.length < 3) break;
    temoins.push(trio);
  }

  const initialesCible = initiales(cible.p.nom);
  const cacheFaisabilite = new Map<string, boolean>();
  const faisable = (coupe: string | null, ancre: string | null,
    avecInitiales: boolean): boolean => {
    const cle = `${coupe ?? ""}|${ancre ?? ""}|${avecInitiales ? 1 : 0}`;
    const connu = cacheFaisabilite.get(cle);
    if (connu != null) return connu;
    const accepte = (x: ProfilIndices) =>
      !(coupe && x.p.coupes.has(coupe))
      && !(ancre && (x.p.coequipiers.has(ancre)
        || normaliserNomMorpion(x.p.nom) === ancre))
      && !(avecInitiales && initiales(x.p.nom) === initialesCible);
    let resultat = temoins.some(trio => trio.every(accepte));
    if (!resultat) {
      // Recherche exacte : 3 secteurs distincts, 3 nationalités distinctes.
      const ensembles = groupes.map(groupe =>
        new Set(groupe.filter(accepte).map(x => x.p.nationalite)));
      resultat = false;
      for (let a = 0; a < ensembles.length && !resultat; a++)
        for (let b = a + 1; b < ensembles.length && !resultat; b++)
          for (let c = b + 1; c < ensembles.length && !resultat; c++)
            for (const na of ensembles[a])
              for (const nb of ensembles[b]) {
                if (nb === na) continue;
                for (const nc of ensembles[c])
                  if (nc !== na && nc !== nb) resultat = true;
              }
    }
    cacheFaisabilite.set(cle, resultat);
    return resultat;
  };

  const coupesValides = [...cible.p.coupes].filter(c => COUPES[c]);
  const types: string[] = ["nationalite", "poste"];
  if (cible.clubSaison) types.push("club-saison");
  if (cible.clubsDraft.length) types.push("club");
  if (coupesValides.length) types.push("coupe");
  if (cible.ancres.length) types.push("coequipier");
  types.push("initiales");

  let sansInitiales = 0;
  let avecInitiales = 0;
  const choisis: string[] = [];
  const visiter = (debut: number) => {
    if (choisis.length === 4) {
      const ensemble = new Set(choisis);
      if (!ensemble.has("club") && !ensemble.has("club-saison")) return;
      if ((coupesValides.length || cible.ancres.length)
        && !ensemble.has("coupe") && !ensemble.has("coequipier")) return;
      let multiplicateur = 1;
      if (ensemble.has("club")) {
        multiplicateur = cible.clubsDraft.filter(club =>
          !(ensemble.has("club-saison") && club === cible.clubSaison)).length;
        if (!multiplicateur) return;
      }
      const optionsCoupe: (string | null)[] = ensemble.has("coupe")
        ? coupesValides : [null];
      const optionsAncre: (string | null)[] = ensemble.has("coequipier")
        ? cible.ancres : [null];
      let total = 0;
      for (const coupe of optionsCoupe)
        for (const ancre of optionsAncre)
          if (faisable(coupe, ancre, ensemble.has("initiales")))
            total += multiplicateur;
      if (ensemble.has("initiales")) avecInitiales += total;
      else sansInitiales += total;
      return;
    }
    for (let i = debut; i < types.length; i++) {
      choisis.push(types[i]);
      visiter(i + 1);
      choisis.pop();
    }
  };
  visiter(0);
  return { sansInitiales, avecInitiales, types: types.length };
}

export interface StockModeQuatreIndices {
  sujetsVivier: number;
  sujetsPossibles: number;
  sujetsVivierJouables: number;
  sujetsJouables: number;
  combinaisonsVivier: number;
  combinaisons: number;
  starsAjoutees?: number;
}

export function stockQuatreIndices(): Record<ModeQuatreIndices, StockModeQuatreIndices> {
  const cache = new Map<ProfilIndices, ReturnType<typeof combinaisonsSujet>>();
  const combinaisonsMode = (x: ProfilIndices, mode: ModeQuatreIndices) => {
    let compte = cache.get(x);
    if (!compte) {
      compte = combinaisonsSujet(x);
      cache.set(x, compte);
    }
    return compte.sansInitiales
      + (mode === "difficile" || compte.types <= 4 ? compte.avecInitiales : 0);
  };
  const agreger = (mode: ModeQuatreIndices, vivier: ProfilIndices[],
    possibles: ProfilIndices[]): StockModeQuatreIndices => ({
    sujetsVivier: vivier.length,
    sujetsPossibles: possibles.length,
    sujetsVivierJouables: vivier
      .filter(x => combinaisonsMode(x, mode) > 0).length,
    sujetsJouables: possibles
      .filter(x => combinaisonsMode(x, mode) > 0).length,
    combinaisonsVivier: vivier
      .reduce((total, x) => total + combinaisonsMode(x, mode), 0),
    combinaisons: possibles
      .reduce((total, x) => total + combinaisonsMode(x, mode), 0),
  });
  // En difficile, une star du vivier facile complète les 4 sujets moins
  // connus : elle fait partie des sujets possibles de ce niveau.
  const starsFacile = VIVIERS.facile.filter(x => x.p.star);
  return {
    facile: agreger("facile", VIVIERS.facile, VIVIERS.facile),
    intermediaire: agreger("intermediaire",
      VIVIERS.intermediaire, VIVIERS.intermediaire),
    difficile: {
      ...agreger("difficile", VIVIERS.difficile,
        [...VIVIERS.difficile, ...starsFacile]),
      starsAjoutees: starsFacile.length,
    },
  };
}

// 5 manches, sujets distincts, historique du joueur exclu tant que le
// vivier le permet (anti-répétition), composition selon le niveau :
// facile 5 reconnaissables, intermédiaire 1-2 stars + variés,
// difficile 1 star + 4 moins connus (adouci, pas que des inconnus).
export function tirerManchesQuatreIndices(modeBrut: unknown,
  exclusions: string[] = [], aleatoire: () => number = Math.random,
): MancheQuatreIndices[] {
  const mode = normaliserModeQuatreIndices(modeBrut);
  const dejaVus = new Set(exclusions.map(normaliserNomMorpion));
  const stars = melanger(VIVIERS.facile.filter(x => x.p.star), aleatoire);
  const vivier = melanger(VIVIERS[mode], aleatoire);
  const file: ProfilIndices[] = [];
  const ajouterFile = (liste: ProfilIndices[], n: number) => {
    for (const x of liste) {
      if (file.filter(y => !dejaVus.has(normaliserNomMorpion(y.p.nom))).length >= n
        && file.length >= n) break;
      if (!file.includes(x)) file.push(x);
    }
  };
  if (mode === "facile") ajouterFile(vivier, 40);
  else if (mode === "difficile") {
    ajouterFile(stars, 8);
    ajouterFile(vivier, 48);
  } else {
    ajouterFile(stars, 12);
    ajouterFile(vivier, 48);
  }
  // Sujets jamais vus d'abord ; les déjà vus ne reviennent qu'en secours.
  const ordonnes = [
    ...file.filter(x => !dejaVus.has(normaliserNomMorpion(x.p.nom))),
    ...file.filter(x => dejaVus.has(normaliserNomMorpion(x.p.nom))),
  ];
  const manches: MancheQuatreIndices[] = [];
  const nomsManches: string[] = [];
  const quotaStars = mode === "facile" ? 5 : mode === "difficile" ? 1 : 2;
  let starsPrises = 0;
  for (const cible of ordonnes) {
    if (manches.length >= 5) break;
    if (nomsManches.includes(cible.p.nom)) continue;
    if (mode !== "facile" && cible.p.star && starsPrises >= quotaStars) continue;
    const manche = manchePourProfil(cible, mode, aleatoire, nomsManches);
    if (!manche) continue;
    manches.push(manche);
    nomsManches.push(cible.p.nom);
    if (cible.p.star) starsPrises += 1;
  }
  if (manches.length < 5) {
    // Secours : tout le vivier intermédiaire, sans exclusion d'historique.
    for (const cible of melanger(VIVIERS.intermediaire, aleatoire)) {
      if (manches.length >= 5) break;
      if (nomsManches.includes(cible.p.nom)) continue;
      const manche = manchePourProfil(cible, mode, aleatoire, nomsManches);
      if (!manche) continue;
      manches.push(manche);
      nomsManches.push(cible.p.nom);
    }
  }
  if (manches.length < 5)
    throw new Error("Impossible de générer 5 manches 4 indices strictes.");
  return melanger(manches, aleatoire);
}
