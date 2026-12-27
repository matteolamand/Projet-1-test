// Refonte « Morpion foot » (2026-12-26, Matteo : s'inspirer des sites de
// football tic-tac-toe en ligne, capture Box2Box). Principes repris, sans
// copier code, textes ni assets : les deux joueurs draftent tour à tour les
// 6 critères (3 colonnes + 3 lignes : équipe, nation, coupe, « j'ai joué
// avec », poste), puis chaque case est le croisement d'un critère de ligne
// et d'un critère de colonne. On nomme un vrai joueur qui satisfait les DEUX
// critères pour prendre la case, un joueur ne peut servir qu'une fois par
// partie, trois cases alignées gagnent, timer par tour et erreur = tour
// perdu. Données réelles du pool existant, état côté serveur.
import { ALBUMS } from "./albums";
import {
  POOL_QUI_SUIS_JE,
  nationaliteCanoniqueQuiSuisJe,
  posteExactCanoniqueQuiSuisJe,
  type JoueurMystere,
} from "./qui-suis-je";

export type ModeMorpion = "facile" | "intermediaire" | "difficile";
export type AdversaireMorpion = "ordinateur" | "local";
export type Symbole = "X" | "O";

export interface ConfigModeMorpion {
  id: ModeMorpion;
  label: string;
  description: string;
  secondesParTour: number;
  solutionsMinParCase: number;
  scoreVictoire: number;
  scoreNul: number;
  scoreDefaite: number;
  coinsVictoire: number;
  coinsNul: number;
  coinsDefaite: number;
  packVictoire: number;
  pointsCommuns: number;
  /** Probabilité que l'ordinateur se trompe et laisse passer son tour. */
  erreurOrdinateur: number;
}

export const MODES_MORPION: Record<ModeMorpion, ConfigModeMorpion> = {
  facile: {
    id: "facile", label: "Facile",
    description: "Draft de critères profonds, beaucoup de réponses possibles, 45 s par tour, ordinateur distrait.",
    secondesParTour: 45, solutionsMinParCase: 3,
    scoreVictoire: 200, scoreNul: 100, scoreDefaite: 40,
    coinsVictoire: 30, coinsNul: 15, coinsDefaite: 5,
    packVictoire: 0, pointsCommuns: 0, erreurOrdinateur: 0.35,
  },
  intermediaire: {
    id: "intermediaire", label: "Intermédiaire",
    description: "Draft équipe/nation/coupe/coéquipier mélangés, 30 s par tour, ordinateur qui bloque tes alignements.",
    secondesParTour: 30, solutionsMinParCase: 2,
    scoreVictoire: 300, scoreNul: 150, scoreDefaite: 50,
    coinsVictoire: 60, coinsNul: 30, coinsDefaite: 10,
    packVictoire: 1, pointsCommuns: 5, erreurOrdinateur: 0.1,
  },
  difficile: {
    id: "difficile", label: "Difficile",
    description: "Draft de critères rares, coupes et coéquipiers durs à croiser, 20 s par tour, ordinateur sans pitié.",
    secondesParTour: 20, solutionsMinParCase: 1,
    scoreVictoire: 450, scoreNul: 200, scoreDefaite: 60,
    coinsVictoire: 90, coinsNul: 40, coinsDefaite: 10,
    packVictoire: 1, pointsCommuns: 8, erreurOrdinateur: 0,
  },
};

export const normaliserModeMorpion = (mode: unknown): ModeMorpion =>
  mode === "facile" || mode === "difficile" ? mode : "intermediaire";
export const normaliserAdversaireMorpion = (a: unknown): AdversaireMorpion =>
  a === "local" ? "local" : "ordinateur";
export const configModeMorpion = (mode?: unknown) =>
  MODES_MORPION[normaliserModeMorpion(mode)];

const norm = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
export const normaliserNomMorpion = norm;

// Les fiches mélangent variantes de noms de clubs (« Paris SG », « Inter »,
// « Dortmund »...) : on canonise pour que le croisement soit juste, et on
// affiche un libellé propre et stable.
const ALIAS_CLUBS: Record<string, string> = {
  "paris sg": "paris saint germain", "psg": "paris saint germain",
  "milan": "ac milan", "inter": "inter milan", "dortmund": "borussia dortmund",
  "roma": "as roma", "bayern": "bayern munich", "barca": "fc barcelone",
  "barcelona": "fc barcelone", "atletico": "atletico de madrid",
  "atletico madrid": "atletico de madrid", "man city": "manchester city",
  "man united": "manchester united", "spurs": "tottenham",
  "tottenham hotspur": "tottenham", "wolves": "wolverhampton",
  "newcastle united": "newcastle", "sporting": "sporting cp",
  "benfica lisbon": "benfica", "porto": "fc porto",
  "ajax amsterdam": "ajax", "psv": "psv eindhoven",
  "leverkusen": "bayer leverkusen", "frankfurt": "eintracht frankfurt",
  "eintracht francfort": "eintracht frankfurt", "napoli": "naples",
  "sevilla": "seville", "valencia": "valence",
  "barcelone": "fc barcelone", "club brugge": "club bruges",
};
const LIBELLES_CLUBS: Record<string, string> = {
  "paris saint germain": "Paris Saint-Germain", "ac milan": "AC Milan",
  "inter milan": "Inter Milan", "borussia dortmund": "Borussia Dortmund",
  "as roma": "AS Roma", "bayern munich": "Bayern Munich",
  "fc barcelone": "FC Barcelone", "atletico de madrid": "Atlético de Madrid",
  "manchester city": "Manchester City", "manchester united": "Manchester United",
  "sporting cp": "Sporting CP", "fc porto": "FC Porto",
  "psv eindhoven": "PSV Eindhoven", "bayer leverkusen": "Bayer Leverkusen",
  "eintracht frankfurt": "Eintracht Francfort", "club bruges": "Club Bruges",
};
export const clubCanoniqueMorpion = (club: string) => {
  const n = norm(club).replace(/^(fc|ac|as|sc|rc|cd|ud|sd) /, "").trim();
  return ALIAS_CLUBS[n] ?? ALIAS_CLUBS[norm(club)] ?? n;
};

// Familles de poste : le critère « poste » des sites de tic-tac-toe foot est
// le secteur (gardien / défenseur / milieu / attaquant), pas le poste exact.
export function famillePosteMorpion(poste: string): string {
  const p = posteExactCanoniqueQuiSuisJe(poste);
  if (p.includes("gardien")) return "Gardien";
  if (p.includes("defenseur") || p.includes("lateral") || p.includes("arriere")) return "Défenseur";
  if (p.includes("milieu")) return "Milieu";
  if (p.includes("attaquant") || p.includes("avant centre") || p.includes("ailier")) return "Attaquant";
  return "";
}

export interface ProfilMorpion {
  nom: string;
  clubs: Set<string>;
  nationalite: string;
  poste: string;
  star: boolean;
  /** Clés de palmarès connues (voir PALMARES_MORPION, liste limitée). */
  coupes: Set<string>;
  /** Noms normalisés des coéquipiers connus (voir règles ci-dessous). */
  coequipiers: Set<string>;
  /** Club(s) actuel(s) : effectif d'album, sinon dernière étape sans fin. */
  clubsActuels: Set<string>;
  /** Club actuel selon l'effectif d'album (prioritaire, voir ci-dessous). */
  clubsActuelsAlbum: Set<string>;
}

// Palmarès structuré mais VOLONTAIREMENT limité : vainqueurs connus des
// grandes compétitions présents dans le pool, listés à la main. Ce n'est pas
// exhaustif — un joueur absent d'une liste peut avoir gagné la compétition
// sans que nos données le sachent, il sera alors refusé sur ce croisement
// (même limite honnête que les carrières incomplètes). Aucun nom inventé :
// seuls des vainqueurs avérés de la compétition nommée sont listés.
export const PALMARES_MORPION: Record<string, { label: string; joueurs: string[] }> = {
  "coupe-du-monde": {
    label: "Vainqueur Coupe du Monde",
    joueurs: [
      "Lionel Messi", "Ángel Di María", "Lautaro Martínez", "Julián Alvarez",
      "Antoine Griezmann", "Paul Pogba", "N'Golo Kanté", "Kylian Mbappé",
      "Ousmane Dembélé", "Benjamin Pavard", "Olivier Giroud", "Manuel Neuer",
      "Toni Kroos", "Sergio Ramos", "Gerónimo Rulli", "Nicolás Tagliafico",
      "Corentin Tolisso",
      // Audit faux négatifs (2026-12-27) : autres vainqueurs avérés
      // présents dans le pool (France 2018, Argentine 2022, Allemagne 2014).
      // Upamecano n'en fait pas partie (finaliste 2022), refusé à raison.
      "Lucas Hernandez", "Florian Thauvin", "Djibril Sidibé",
      "Cristian Romero", "Nahuel Molina", "Nicolás Otamendi",
      "Enzo Fernández", "Alexis Mac Allister", "Exequiel Palacios",
      "Thiago Almada", "Mario Götze",
      // Espagne championne du monde 2026 (1-0 Argentine, finale du
      // 19 juillet 2026, Cubarsí meilleur jeune) : les 22 des 26
      // champions présents dans le pool (absents du pool : Yeremy Pino,
      // Mikel Oyarzabal, Víctor Muñoz, Borja Iglesias).
      "David Raya", "Marc Pubill", "Álex Grimaldo", "Eric García",
      "Marcos Llorente", "Mikel Merino", "Ferran Torres", "Fabián Ruiz",
      "Gavi", "Dani Olmo", "Pedro Porro", "Joan García",
      "Aymeric Laporte", "Álex Baena", "Rodri", "Nico Williams",
      "Martín Zubimendi", "Lamine Yamal", "Pedri", "Pau Cubarsí",
      "Unai Simón", "Marc Cucurella",
    ],
  },
  euro: {
    label: "Vainqueur de l'Euro",
    joueurs: [
      "Cristiano Ronaldo", "Bernardo Silva", "Lamine Yamal", "Rodri", "Pedri",
      "Gianluigi Donnarumma", "Sergio Ramos",
      // Espagne 2024, Italie 2020, Portugal 2016 (présents dans le pool).
      "Nico Williams", "Dani Olmo", "Fabián Ruiz", "Mikel Merino",
      "Marc Cucurella", "Dani Carvajal", "Aymeric Laporte",
      "Robin Le Normand", "Unai Simón", "David Raya", "Martín Zubimendi",
      "Álex Baena", "Ferran Torres", "Ayoze Pérez",
      "Alessandro Bastoni", "Giovanni Di Lorenzo", "Leonardo Spinazzola",
      "Alex Meret", "Nicolò Barella", "Jorginho", "Manuel Locatelli",
      "Federico Chiesa", "Ciro Immobile", "Giacomo Raspadori",
      "Francesco Acerbi", "Emerson Palmieri",
      "Raphaël Guerreiro", "Anthony Lopes",
    ],
  },
  "ligue-des-champions": {
    label: "Vainqueur Ligue des champions",
    joueurs: [
      "Cristiano Ronaldo", "Lionel Messi", "Neymar", "Luka Modrić", "Toni Kroos",
      "Sergio Ramos", "Karim Benzema", "Gareth Bale", "Vinícius Júnior",
      "Jude Bellingham", "Thibaut Courtois", "Federico Valverde", "Rodri",
      "Erling Haaland", "Kevin De Bruyne", "Bernardo Silva", "Rúben Dias",
      "Phil Foden", "Mohamed Salah", "Virgil van Dijk", "Alisson Becker",
      "Trent Alexander-Arnold", "Robert Lewandowski", "Manuel Neuer",
      "Ousmane Dembélé", "Achraf Hakimi", "Marquinhos", "Vitinha",
      "Khvicha Kvaratskhelia", "Gianluigi Donnarumma", "Ángel Di María",
      "Julián Alvarez", "N'Golo Kanté", "Eden Hazard", "Sadio Mané",
      "Luis Suárez",
      // Effectifs vainqueurs récents présents dans le pool : PSG 2025,
      // Real Madrid 2024, Manchester City 2023. Attention aux arrivées
      // après le titre : Doku et Matheus Nunes (City, été 2023) ne sont
      // pas vainqueurs et ne sont volontairement pas listés.
      "Nuno Mendes", "Fabián Ruiz", "Bradley Barcola", "Désiré Doué",
      "Warren Zaïre-Emery", "Lucas Hernandez", "João Neves",
      "Willian Pacho", "Matvey Safonov", "Gonçalo Ramos", "Lee Kang-in",
      "Senny Mayulu", "Lucas Beraldo", "Arnau Tenas",
      "Dani Carvajal", "Éder Militão", "Antonio Rüdiger", "Ferland Mendy",
      "Eduardo Camavinga", "Aurélien Tchouaméni", "Rodrygo", "Brahim Díaz",
      "Arda Güler", "Andriy Lunin", "Kepa Arrizabalaga", "Lucas Vázquez",
      "Fran García", "Dani Ceballos", "David Alaba",
      "John Stones", "Nathan Aké", "Manuel Akanji", "Rico Lewis",
      "Éderson", "Stefan Ortega", "Kalvin Phillips", "Cole Palmer",
      "Riyad Mahrez", "Aymeric Laporte", "Mateo Kovačić",
      // PSG 2026, deuxième LDC d'affilée (1-1 Arsenal, 4-3 t.a.b.,
      // 30 mai 2026) : nouveaux vainqueurs présents dans le pool.
      "Lucas Chevalier", "Renato Marin", "Illia Zabarnyi",
    ],
  },
  "ballon-or": {
    label: "Ballon d'Or",
    joueurs: [
      "Lionel Messi", "Cristiano Ronaldo", "Luka Modrić", "Karim Benzema",
      "Rodri", "Ousmane Dembélé",
      // Ballon d'Or 2026 : Harry Kane (26 octobre 2026, devant Mbappé).
      "Harry Kane",
    ],
  },
  // Coupes ajoutées à la demande de Matteo (2026-12-26 soir) : vainqueurs
  // avérés présents dans le pool, liste limitée et non exhaustive comme
  // ci-dessus. Un croisement coupe × club reste deux faits séparés.
  "ligue-europa": {
    label: "Vainqueur Ligue Europa",
    joueurs: [
      "Eden Hazard", "N'Golo Kanté", "Olivier Giroud", "Paul Pogba",
      "Ademola Lookman", "Charles De Ketelaere", "Gianluca Scamacca",
      "Son Heung-min", "Cristian Romero", "James Maddison",
      "Dominic Solanke", "Brennan Johnson", "Antoine Griezmann",
      "Jan Oblak", "Koke",
    ],
  },
  "ligue-1": {
    label: "Champion de Ligue 1",
    joueurs: [
      "Kylian Mbappé", "Ousmane Dembélé", "Marquinhos", "Achraf Hakimi",
      "Vitinha", "Khvicha Kvaratskhelia", "Neymar", "Ángel Di María",
      "Olivier Giroud", "Eden Hazard", "Gianluigi Donnarumma",
      "Fabián Ruiz", "Bradley Barcola", "Désiré Doué",
      "Warren Zaïre-Emery", "Lucas Hernandez", "Edinson Cavani",
      "Zlatan Ibrahimović",
      // PSG champion de Ligue 1 2025-2026 (5e titre d'affilée).
      "Nuno Mendes", "João Neves", "Willian Pacho", "Gonçalo Ramos",
      "Lee Kang-in", "Senny Mayulu", "Lucas Beraldo", "Matvey Safonov",
      "Lucas Chevalier", "Renato Marin", "Illia Zabarnyi",
    ],
  },
  "premier-league": {
    label: "Champion de Premier League",
    joueurs: [
      "Mohamed Salah", "Virgil van Dijk", "Alisson Becker",
      "Trent Alexander-Arnold", "Erling Haaland", "Kevin De Bruyne",
      "Bernardo Silva", "Rúben Dias", "Phil Foden", "N'Golo Kanté",
      "Riyad Mahrez", "Eden Hazard", "Olivier Giroud", "Gabriel Jesus",
      "Rodri", "İlkay Gündoğan",
      // Arsenal champion de Premier League 2025-2026, présents du pool.
      "David Raya", "William Saliba", "Gabriel Magalhães",
      "Jurriën Timber", "Ben White", "Declan Rice", "Martin Ødegaard",
      "Bukayo Saka", "Gabriel Martinelli", "Kai Havertz",
      "Leandro Trossard", "Mikel Merino", "Martín Zubimendi",
      "Eberechi Eze", "Viktor Gyökeres", "Noni Madueke",
      "Piero Hincapié", "Cristhian Mosquera", "Myles Lewis-Skelly",
      "Kepa Arrizabalaga", "Riccardo Calafiori", "Gabriel Jesus",
      "Ethan Nwaneri",
    ],
  },
  liga: {
    label: "Champion de Liga",
    joueurs: [
      "Lionel Messi", "Cristiano Ronaldo", "Karim Benzema", "Luka Modrić",
      "Toni Kroos", "Sergio Ramos", "Jude Bellingham", "Vinícius Júnior",
      "Robert Lewandowski", "Lamine Yamal", "Pedri", "Luis Suárez",
      "Jan Oblak", "Koke", "Marcos Llorente", "Thibaut Courtois",
      "Federico Valverde", "Dani Carvajal", "Éder Militão",
      "Antonio Rüdiger", "Frenkie de Jong", "Raphinha", "Jules Koundé",
      // FC Barcelone champion de Liga 2025-2026, présents du pool.
      "Joan García", "Pau Cubarsí", "Eric García", "Alejandro Balde",
      "Dani Olmo", "Ferran Torres", "Fermín López", "Gavi",
      "Marc Casadó", "Ronald Araújo", "Andreas Christensen",
      "Gerard Martín", "Marcus Rashford", "Roony Bardghji",
    ],
  },
  "serie-a": {
    label: "Champion de Serie A",
    joueurs: [
      "Lautaro Martínez", "Alessandro Bastoni", "Federico Dimarco",
      "Henrikh Mkhitaryan", "Paul Pogba", "Cristiano Ronaldo",
      "Romelu Lukaku", "Victor Osimhen", "Khvicha Kvaratskhelia",
      "Scott McTominay", "Hakan Çalhanoğlu", "Marcus Thuram",
      "Denzel Dumfries", "Stefan de Vrij", "Matteo Darmian",
      "Giovanni Di Lorenzo", "Stanislav Lobotka",
      "André-Frank Zambo Anguissa", "Alex Meret", "Leonardo Spinazzola",
      "Rafael Leão", "Olivier Giroud", "Zlatan Ibrahimović", "Sandro Tonali",
      // Inter champion de Serie A 2025-2026, présents du pool.
      "Yann Sommer", "Francesco Acerbi", "Nicolò Barella",
      "Piotr Zieliński", "Davide Frattesi", "Manuel Akanji",
      "Ange-Yoan Bonny", "Petar Sučić", "Luis Henrique", "Andy Diouf",
    ],
  },
  bundesliga: {
    label: "Champion de Bundesliga",
    joueurs: [
      "Harry Kane", "Jamal Musiala", "Manuel Neuer", "Joshua Kimmich",
      "Florian Wirtz", "Jeremie Frimpong", "Jonathan Tah",
      "Edmond Tapsoba", "Patrik Schick", "Lukas Hradecky",
      "Robert Lewandowski", "Leroy Sané", "Serge Gnabry", "Leon Goretzka",
      "Alphonso Davies", "Dayot Upamecano", "Kim Min-jae", "Michael Olise",
      // Bayern champion de Bundesliga 2025-2026, présents du pool.
      "Joshua Kimmich", "Leon Goretzka", "Aleksandar Pavlović",
      "Luis Díaz", "Jonathan Tah", "Konrad Laimer",
      "Raphaël Guerreiro", "Sacha Boey", "Hiroki Ito", "Tom Bischof",
      "Nicolas Jackson", "Jonas Urbig",
    ],
  },
  "copa-america": {
    label: "Vainqueur Copa América",
    joueurs: [
      "Lionel Messi", "Ángel Di María", "Lautaro Martínez",
      "Julián Alvarez", "Alisson Becker", "Marquinhos", "Gabriel Jesus",
      "Richarlison", "Éder Militão", "Cristian Romero",
      "Alexis Mac Allister", "Enzo Fernández",
      "Nahuel Molina", "Nicolás Otamendi", "Nicolás Tagliafico",
    ],
  },
};

// Pool élargi : carrières connues (330 joueurs) + effectifs réels des
// albums Ligue des champions et Ligue 1 (club actuel, nationalité, poste,
// carrière des fiches quand elle existe). Fusion par nom complet normalisé.
function construireProfils(): ProfilMorpion[] {
  const parNom = new Map<string, ProfilMorpion>();
  const ajouter = (nom: string, clubs: string[], nationalite: string,
    poste: string, star: boolean, clubActuel?: string,
    actuelAlbum = false) => {
    const cle = norm(nom);
    const existant = parNom.get(cle);
    if (existant) {
      clubs.forEach(c => existant.clubs.add(clubCanoniqueMorpion(c)));
      if (clubActuel) (actuelAlbum ? existant.clubsActuelsAlbum
        : existant.clubsActuels).add(clubCanoniqueMorpion(clubActuel));
      if (!existant.poste) existant.poste = famillePosteMorpion(poste);
      existant.star = existant.star || star;
      return;
    }
    parNom.set(cle, {
      nom,
      clubs: new Set(clubs.map(clubCanoniqueMorpion)),
      nationalite: nationaliteCanoniqueQuiSuisJe(nationalite),
      poste: famillePosteMorpion(poste),
      star,
      coupes: new Set(),
      coequipiers: new Set(),
      clubsActuels: new Set(clubActuel && !actuelAlbum
        ? [clubCanoniqueMorpion(clubActuel)] : []),
      clubsActuelsAlbum: new Set(clubActuel && actuelAlbum
        ? [clubCanoniqueMorpion(clubActuel)] : []),
    });
  };
  for (const j of POOL_QUI_SUIS_JE as JoueurMystere[]) {
    // Dernière étape sans années (ou ouverte « 2023– ») = club actuel.
    // C'était le faux négatif Dembélé/Nuno Mendes : leurs étapes PSG
    // actuelles n'ont pas d'années, la règle des périodes datées ne les
    // reliait donc jamais alors qu'ils sont coéquipiers au PSG.
    const derniere = j.etapes[j.etapes.length - 1];
    const actuel = derniere && (!derniere.annees
      || /[–-]\s*$/.test(derniere.annees.trim())) ? derniere.club : undefined;
    ajouter(j.nom, j.clubs, j.nationalite, j.poste, j.star, actuel);
  }
  for (const album of ALBUMS) {
    if (!["ligue-des-champions", "ligue-1"].includes(album.id)) continue;
    for (const carte of album.cartes) {
      const info = carte.info;
      if (!info?.nomComplet || !info.nationalite) continue;
      ajouter(info.nomComplet,
        [carte.club, ...(info.carriere?.map(e => e.club) ?? [])],
        info.nationalite, info.poste ?? carte.poste ?? "",
        carte.categorieTirage === "star" || carte.categorieTirage === "icone",
        carte.club, true);
    }
  }
  const profils = [...parNom.values()]
    .filter(p => p.poste && p.nationalite && !p.nationalite.includes("non precisee"));
  // L'effectif d'album (saison en cours) fait foi pour le club actuel :
  // la dernière étape sans années d'une fiche datée peut être périmée
  // (Bellingham encore à Dortmund, Pavard encore à l'Inter...), ce qui
  // créerait de faux coéquipiers actuels.
  for (const p of profils) {
    if (!p.clubsActuelsAlbum.size) continue;
    // Quelques joueurs ont deux cartes d'album (ancienne carte conservée,
    // homonyme) : si la fiche datée désigne l'un des deux clubs comme
    // actuel, c'est celui-là qui fait foi.
    const commun = [...p.clubsActuelsAlbum]
      .filter(c => p.clubsActuels.has(c));
    p.clubsActuels = new Set(commun.length ? commun : p.clubsActuelsAlbum);
  }
  return profils;
}
export const PROFILS_MORPION: ProfilMorpion[] = construireProfils();

// Palmarès : rattache chaque vainqueur listé à son profil du pool.
{
  const parNom = new Map(PROFILS_MORPION.map(p => [norm(p.nom), p]));
  for (const [cle, { joueurs }] of Object.entries(PALMARES_MORPION))
    for (const nom of joueurs) parNom.get(norm(nom))?.coupes.add(cle);
}

// « J'ai joué avec » : deux joueurs sont coéquipiers seulement si leurs
// fiches datées montrent une période commune dans le même club, sans autre
// club pendant le cœur de cette période (même règle stricte que les indices
// « coéquipier » de Qui suis-je, qui écarte les prêts). Limite : seuls les
// 330 joueurs aux carrières datées peuvent être reliés ; les effectifs
// d'album sans carrière datée n'ont pas de coéquipiers connus.
{
  type Etape = { joueur: JoueurMystere; index: number; debut: number; fin: number };
  const periode = (annees?: string) => {
    const trouvees = annees?.match(/\d{4}/g)?.map(Number) ?? [];
    if (!trouvees.length) return null;
    return {
      debut: trouvees[0],
      fin: trouvees[1] ?? (/[–-]\s*$/.test((annees ?? "").trim()) ? 2026 : trouvees[0]),
    };
  };
  const periodeEtape = (j: JoueurMystere, index: number) => {
    const p = periode(j.etapes[index]?.annees);
    if (!p) return null;
    const suivante = j.etapes.slice(index + 1)
      .map(e => periode(e.annees)).find((x): x is { debut: number; fin: number } => !!x);
    return suivante && suivante.debut > p.debut
      ? { debut: p.debut, fin: Math.min(p.fin, suivante.debut) } : p;
  };
  const parClub = new Map<string, Etape[]>();
  for (const joueur of POOL_QUI_SUIS_JE as JoueurMystere[])
    joueur.etapes.forEach((etape, index) => {
      const p = periodeEtape(joueur, index);
      if (!p || etape.matchs === 0) return;
      const cle = clubCanoniqueMorpion(etape.club);
      const liste = parClub.get(cle) ?? [];
      liste.push({ joueur, index, ...p });
      parClub.set(cle, liste);
    });
  const ailleurs = (j: JoueurMystere, club: string, debut: number, fin: number) =>
    j.etapes.some((e, index) => {
      if (clubCanoniqueMorpion(e.club) === club) return false;
      const p = periodeEtape(j, index);
      return !!p && p.debut < fin && p.fin > debut;
    });
  const parNom = new Map(PROFILS_MORPION.map(p => [norm(p.nom), p]));
  for (const [club, etapes] of parClub)
    for (let i = 0; i < etapes.length; i++)
      for (let k = i + 1; k < etapes.length; k++) {
        const a = etapes[i], b = etapes[k];
        if (a.joueur.nom === b.joueur.nom) continue;
        const debut = Math.max(a.debut, b.debut);
        const fin = Math.min(a.fin, b.fin);
        if (debut >= fin) continue;
        if (ailleurs(a.joueur, club, debut, fin)
          || ailleurs(b.joueur, club, debut, fin)) continue;
        parNom.get(norm(a.joueur.nom))?.coequipiers.add(norm(b.joueur.nom));
        parNom.get(norm(b.joueur.nom))?.coequipiers.add(norm(a.joueur.nom));
      }
}

// Coéquipiers actuels : deux joueurs du même effectif actuel (album de la
// saison en cours ou dernière étape ouverte) ont joué ensemble. C'est la
// correction du faux négatif signalé par Matteo le 2026-12-27 : Dembélé
// refusé sur « joué avec Nuno Mendes × PSG » alors qu'ils sont coéquipiers
// au PSG. S'ajoute à la règle des périodes datées ci-dessus, sans la
// remplacer (les anciens coéquipiers restent connus).
{
  const parClubActuel = new Map<string, ProfilMorpion[]>();
  for (const p of PROFILS_MORPION)
    for (const club of p.clubsActuels) {
      const liste = parClubActuel.get(club) ?? [];
      liste.push(p);
      parClubActuel.set(club, liste);
    }
  for (const effectif of parClubActuel.values())
    for (const a of effectif)
      for (const b of effectif)
        if (a !== b) a.coequipiers.add(norm(b.nom));
}

export const NOMS_JOUEURS_MORPION = PROFILS_MORPION.map(p => p.nom)
  .sort((a, b) => a.localeCompare(b, "fr"));
const PROFIL_PAR_NOM = new Map(PROFILS_MORPION.map(p => [p.nom, p]));

export type TypeCritereMorpion =
  "club" | "nationalite" | "poste" | "coupe" | "coequipier";
export interface Critere {
  type: TypeCritereMorpion;
  /** Libellé affiché. */
  valeur: string;
  /** Clé canonique de comparaison. */
  cle: string;
}

// Pools curatés du draft (demande Matteo, 2026-12-26 soir) : une vingtaine
// de grands clubs d'Europe, une vingtaine de grandes nations, les coupes
// majeures et des grands noms pour « j'ai joué avec ». Les autres clubs et
// nations du pool restent des réponses possibles, mais ne sont plus proposés
// comme critères du draft.
export const CLUBS_DRAFT_MORPION = [
  "paris saint germain", "real madrid", "fc barcelone", "bayern munich",
  "liverpool", "manchester city", "arsenal", "chelsea", "manchester united",
  "inter milan", "ac milan", "juventus", "borussia dortmund",
  "atletico de madrid", "tottenham", "bayer leverkusen", "naples", "ajax",
  "benfica", "marseille", "newcastle",
];
export const NATIONS_DRAFT_MORPION = [
  "france", "espagne", "angleterre", "allemagne", "portugal", "bresil",
  "italie", "pays bas", "belgique", "argentine", "danemark", "maroc",
  "suede", "croatie", "uruguay", "japon", "suisse", "pologne", "senegal",
  "norvege",
];
// Grands noms uniquement, avec au moins 3 coéquipiers connus par la règle
// stricte des périodes communes datées (vérifié par les tests).
export const ANCRES_DRAFT_MORPION = [
  "Kylian Mbappé", "Gianluigi Donnarumma", "Alisson Becker", "Marquinhos",
  "Ousmane Dembélé", "Thibaut Courtois", "Erling Haaland", "Mohamed Salah",
  "Jude Bellingham", "Robert Lewandowski", "Manuel Neuer", "Jules Koundé",
  "Cody Gakpo", "Ibrahima Konaté", "Ryan Gravenberch", "İlkay Gündoğan",
  "Bruno Guimarães", "Nuno Mendes", "Antonio Rüdiger",
  "Pierre-Emerick Aubameyang",
];

// Pools de critères assez profonds pour des grilles jouables.
function poolsCriteres() {
  const clubs = new Map<string, { joueurs: number; variantes: Map<string, number> }>();
  for (const j of PROFILS_MORPION)
    for (const cle of j.clubs) {
      const e = clubs.get(cle) ?? { joueurs: 0, variantes: new Map() };
      e.joueurs++;
      clubs.set(cle, e);
    }
  for (const album of ALBUMS)
    for (const carte of album.cartes) {
      const e = clubs.get(clubCanoniqueMorpion(carte.club));
      if (e) e.variantes.set(carte.club, (e.variantes.get(carte.club) ?? 0) + 1);
    }
  for (const j of POOL_QUI_SUIS_JE)
    for (const club of j.clubs) {
      const e = clubs.get(clubCanoniqueMorpion(club));
      if (e) e.variantes.set(club, (e.variantes.get(club) ?? 0) + 1);
    }
  const nationalites = new Map<string, { joueurs: number; libelle: string }>();
  for (const p of PROFILS_MORPION) {
    const e = nationalites.get(p.nationalite) ?? { joueurs: 0, libelle: "" };
    e.joueurs++;
    nationalites.set(p.nationalite, e);
  }
  for (const j of POOL_QUI_SUIS_JE) {
    const e = nationalites.get(nationaliteCanoniqueQuiSuisJe(j.nationalite));
    if (e && !e.libelle) e.libelle = j.nationalite;
  }
  for (const album of ALBUMS)
    for (const carte of album.cartes) {
      if (!carte.info?.nationalite) continue;
      const e = nationalites.get(nationaliteCanoniqueQuiSuisJe(carte.info.nationalite));
      if (e && !e.libelle) e.libelle = carte.info.nationalite;
    }
  return {
    clubs: [...clubs.entries()].filter(([cle, e]) => CLUBS_DRAFT_MORPION.includes(cle) && e.joueurs >= 8)
      .map(([cle, e]) => ({
        type: "club" as const, cle, joueurs: e.joueurs,
        valeur: LIBELLES_CLUBS[cle]
          ?? [...e.variantes.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? cle,
      })),
    nationalites: [...nationalites.entries()].filter(([cle, e]) => NATIONS_DRAFT_MORPION.includes(cle) && e.joueurs >= 6)
      .map(([cle, e]) => ({ type: "nationalite" as const, cle,
        valeur: LIBELLES_NATIONALITES[cle] ?? e.libelle ?? cle, joueurs: e.joueurs })),
    postes: ["Gardien", "Défenseur", "Milieu", "Attaquant"]
      .map(v => ({ type: "poste" as const, cle: norm(v), valeur: v, joueurs: PROFILS_MORPION.filter(p => p.poste === v).length })),
    coupes: Object.entries(PALMARES_MORPION)
      .map(([cle, { label }]) => ({
        type: "coupe" as const, cle, valeur: label,
        joueurs: PROFILS_MORPION.filter(p => p.coupes.has(cle)).length,
      }))
      .filter(c => c.joueurs >= 4),
    // Ancres « j'ai joué avec X » : joueurs aux coéquipiers connus assez
    // nombreux pour croiser d'autres critères.
    coequipiers: PROFILS_MORPION
      .filter(p => ANCRES_DRAFT_MORPION.includes(p.nom) && p.coequipiers.size >= 3)
      .map(p => ({
        type: "coequipier" as const, cle: norm(p.nom),
        valeur: `Joué avec ${p.nom}`, joueurs: p.coequipiers.size,
      })),
  };
}
const LIBELLES_NATIONALITES: Record<string, string> = {
  "etats unis": "États-Unis", "pays bas": "Pays-Bas", "bresil": "Brésil",
  "senegal": "Sénégal", "tchequie": "Tchéquie", "norvege": "Norvège",
  "cote d ivoire": "Côte d'Ivoire", "algerie": "Algérie", "grece": "Grèce",
  "coree du sud": "Corée du Sud", "pays de galles": "Pays de Galles",
};
const POOLS = poolsCriteres();

export function satisfait(profil: ProfilMorpion, critere: Critere): boolean {
  if (critere.type === "club") return profil.clubs.has(critere.cle);
  if (critere.type === "nationalite") return profil.nationalite === critere.cle;
  if (critere.type === "coupe") return profil.coupes.has(critere.cle);
  if (critere.type === "coequipier") return profil.coequipiers.has(critere.cle);
  return norm(profil.poste) === critere.cle;
}

const INDEX_CRITERES = new Map<string, ProfilMorpion[]>();
for (const p of PROFILS_MORPION) {
  const cles = [
    ...[...p.clubs].map(c => `club:${c}`),
    `nationalite:${p.nationalite}`,
    `poste:${norm(p.poste)}`,
    ...[...p.coupes].map(c => `coupe:${c}`),
    ...[...p.coequipiers].map(c => `coequipier:${c}`),
  ];
  for (const cle of cles) {
    const liste = INDEX_CRITERES.get(cle) ?? [];
    liste.push(p);
    INDEX_CRITERES.set(cle, liste);
  }
}

const CACHE_SOLUTIONS = new Map<string, ProfilMorpion[]>();
export function solutionsCase(
  ligne: Critere, colonne: Critere, utilises: Set<string> = new Set(),
): ProfilMorpion[] {
  const cleCache = [`${ligne.type}:${ligne.cle}`, `${colonne.type}:${colonne.cle}`]
    .sort().join("|");
  let toutes = CACHE_SOLUTIONS.get(cleCache);
  if (!toutes) {
    const a = INDEX_CRITERES.get(`${ligne.type}:${ligne.cle}`) ?? [];
    const b = INDEX_CRITERES.get(`${colonne.type}:${colonne.cle}`) ?? [];
    const [petite, autre] = a.length <= b.length ? [a, colonne] : [b, ligne];
    toutes = petite.filter(p => satisfait(p, autre));
    CACHE_SOLUTIONS.set(cleCache, toutes);
  }
  return utilises.size
    ? toutes.filter(p => !utilises.has(norm(p.nom))) : toutes;
}

/** Retrouve un joueur par nom complet ou nom de famille unique, accents ignorés. */
export function trouverJoueur(saisie: string): ProfilMorpion | null {
  const n = norm(saisie ?? "");
  if (!n) return null;
  const exact = PROFILS_MORPION.find(p => norm(p.nom) === n);
  if (exact) return exact;
  const parNomFamille = PROFILS_MORPION.filter(p => {
    const mots = norm(p.nom).split(" ");
    return mots[mots.length - 1] === n || norm(p.nom).endsWith(` ${n}`);
  });
  return parNomFamille.length === 1 ? parNomFamille[0] : null;
}

/** Critères du croisement que le joueur ne satisfait pas (message d'erreur). */
export function criteresManquesMorpion(
  joueur: string, a: Critere, b: Critere,
): Critere[] {
  const p = trouverJoueur(joueur);
  if (!p) return [a, b];
  return [a, b].filter(c => !satisfait(p, c));
}

export function correspond(joueur: string, a: Critere, b: Critere): boolean {
  const p = trouverJoueur(joueur);
  return !!p && satisfait(p, a) && satisfait(p, b);
}

function melanger<T>(valeurs: T[], aleatoire: () => number): T[] {
  const copie = [...valeurs];
  for (let i = copie.length - 1; i > 0; i--) {
    const j = Math.floor(aleatoire() * (i + 1));
    [copie[i], copie[j]] = [copie[j], copie[i]];
  }
  return copie;
}

// Une grille n'est retenue que si les 9 cases peuvent être remplies par
// 9 joueurs DIFFÉRENTS (règle « un joueur une seule fois ») : appariement
// parfait par backtracking, cases les plus contraintes d'abord.
function appariementPossible(solutions: ProfilMorpion[][]): boolean {
  const caseDuJoueur = new Map<string, number>();
  const essayer = (caseIndex: number, vus: Set<string>): boolean => {
    for (const p of solutions[caseIndex]) {
      const cle = norm(p.nom);
      if (vus.has(cle)) continue;
      vus.add(cle);
      const occupeePar = caseDuJoueur.get(cle);
      if (occupeePar === undefined || essayer(occupeePar, vus)) {
        caseDuJoueur.set(cle, caseIndex);
        return true;
      }
    }
    return false;
  };
  const ordre = solutions.map((s, i) => i)
    .sort((a, b) => solutions[a].length - solutions[b].length);
  return ordre.every(i => essayer(i, new Set()));
}

export interface CaseMorpion {
  symbole: Symbole | null;
  joueurPlace: string | null;
  /** Solutions connues côté serveur uniquement, jamais envoyées au client. */
  solutions: string[];
}
export interface GrilleMorpion {
  lignes: Critere[];
  colonnes: Critere[];
  cases: CaseMorpion[];
}

type PoolCritere = { type: Critere["type"]; cle: string; valeur: string; joueurs: number }[];

function motifs(mode: ModeMorpion): [PoolCritere, PoolCritere][] {
  if (mode === "facile") return [
    [POOLS.clubs, POOLS.nationalites],
    [POOLS.clubs, POOLS.coupes],
  ];
  if (mode === "intermediaire") return [
    [POOLS.clubs, POOLS.nationalites],
    [POOLS.clubs, POOLS.postes],
    [POOLS.nationalites, POOLS.postes],
    [POOLS.clubs, POOLS.coupes],
    [POOLS.nationalites, POOLS.coupes],
    [POOLS.clubs, POOLS.coequipiers],
  ];
  return [
    [POOLS.clubs, POOLS.clubs],
    [POOLS.clubs, POOLS.nationalites],
    [POOLS.nationalites, POOLS.postes],
    [POOLS.clubs, POOLS.postes],
    [POOLS.clubs, POOLS.coupes],
    [POOLS.nationalites, POOLS.coupes],
    [POOLS.clubs, POOLS.coequipiers],
    [POOLS.nationalites, POOLS.coequipiers],
    [POOLS.coequipiers, POOLS.coupes],
  ];
}

const CACHE_LIGNES_VIABLES = new Map<string, PoolCritere>();

export function genererGrille(
  modeBrut: ModeMorpion = "intermediaire",
  aleatoire: () => number = Math.random,
): GrilleMorpion {
  const mode = normaliserModeMorpion(modeBrut);
  const config = MODES_MORPION[mode];
  const motifsMode = motifs(mode);
  // Lignes viables par motif : celles qui croisent au moins 3 colonnes avec
  // assez de solutions. Évite de tirer au hasard des clubs incompatibles.
  const lignesViables = (poolLignes: PoolCritere, poolColonnes: PoolCritere) => {
    const cleCache = `${mode}:${poolLignes[0]?.type}:${poolColonnes[0]?.type}`;
    const enCache = CACHE_LIGNES_VIABLES.get(cleCache);
    if (enCache) return enCache;
    const viables = poolLignes.filter(ligne => poolColonnes.filter(colonne =>
      !(ligne.type === colonne.type && ligne.cle === colonne.cle)
      && solutionsCase(
        { type: ligne.type, cle: ligne.cle, valeur: ligne.valeur },
        { type: colonne.type, cle: colonne.cle, valeur: colonne.valeur },
      ).length >= config.solutionsMinParCase).length >= 3);
    CACHE_LIGNES_VIABLES.set(cleCache, viables);
    return viables;
  };
  // Génération constructive : on tire les lignes, puis on ne garde que les
  // colonnes dont les 3 croisements ont assez de solutions. Beaucoup plus
  // efficace qu'un tirage aveugle des 6 critères, surtout en facile.
  for (let essai = 0; essai < 6000; essai++) {
    const [poolLignes, poolColonnes] = motifsMode[Math.floor(aleatoire() * motifsMode.length)];
    const trier = (pool: PoolCritere) => mode === "difficile"
      ? melanger(pool, aleatoire)
      : melanger(
          [...pool].sort((a, b) => b.joueurs - a.joueurs)
            .slice(0, Math.max(10, pool.length - 6)),
          aleatoire);
    const lignes = trier(lignesViables(poolLignes, poolColonnes)).slice(0, 3)
      .map(({ type, cle, valeur }) => ({ type, cle, valeur }));
    if (lignes.length < 3) continue;
    const clesLignes = new Set(lignes.map(c => `${c.type}:${c.cle}`));
    const colonnesCandidates = trier(poolColonnes)
      .filter(c => !clesLignes.has(`${c.type}:${c.cle}`))
      .map(({ type, cle, valeur }) => ({ type, cle, valeur }))
      .filter(colonne => lignes.every(ligne =>
        solutionsCase(ligne, colonne).length >= config.solutionsMinParCase));
    if (colonnesCandidates.length < 3) continue;
    const colonnes = colonnesCandidates.slice(0, 3);
    const solutions = lignes.flatMap(l => colonnes.map(c => solutionsCase(l, c)));
    if (!appariementPossible(solutions)) continue;
    return {
      lignes, colonnes,
      cases: solutions.map(s => ({
        symbole: null, joueurPlace: null,
        solutions: s.map(p => p.nom),
      })),
    };
  }
  throw new Error("Grille impossible à générer, réessaie.");
}

// --- Draft des critères (demande Matteo, capture Box2Box) -----------------
// Les deux joueurs choisissent tour à tour un critère parmi des propositions
// (équipe, nation, coupe, « j'ai joué avec », poste) jusqu'à remplir les
// 3 colonnes et les 3 lignes. Ordre des emplacements : colonne 1 (X),
// ligne 1 (O), colonne 2 (X), ligne 2 (O), colonne 3 (X), ligne 3 (O) —
// chacun choisit donc 3 critères. Une proposition n'est offerte que si une
// complétion jouable existe encore (chaque case ≥ solutionsMinParCase et
// grille remplissable par 9 joueurs différents) : le draft ne peut pas
// aboutir à une grille impossible.
export interface DraftMorpion {
  lignes: (Critere | null)[];
  colonnes: (Critere | null)[];
  /** Nombre de critères déjà choisis (0 à 6). */
  etape: number;
}
export const draftVideMorpion = (): DraftMorpion => ({
  lignes: [null, null, null], colonnes: [null, null, null], etape: 0,
});
/** Emplacement rempli à l'étape donnée, et joueur qui choisit. */
export const emplacementDraft = (etape: number) => ({
  axe: (etape % 2 === 0 ? "colonnes" : "lignes") as "colonnes" | "lignes",
  index: Math.floor(etape / 2),
  symbole: (etape % 2 === 0 ? "X" : "O") as Symbole,
});
export function appliquerChoixDraft(
  draft: DraftMorpion, critere: Critere,
): DraftMorpion {
  const { axe, index } = emplacementDraft(draft.etape);
  const suivant: DraftMorpion = {
    lignes: [...draft.lignes], colonnes: [...draft.colonnes],
    etape: draft.etape + 1,
  };
  suivant[axe][index] = critere;
  return suivant;
}

type CriterePool = PoolCritere[number];
const TOUS_CRITERES: CriterePool[] = [
  ...POOLS.clubs, ...POOLS.nationalites, ...POOLS.postes,
  ...POOLS.coupes, ...POOLS.coequipiers,
];
export const CRITERES_DRAFT_MORPION = TOUS_CRITERES;
const cleCritere = (c: Critere) => `${c.type}:${c.cle}`;
// Équilibre des catégories : pas plus de 3 clubs ni 2 critères d'une autre
// catégorie, pour que la grille mélange vraiment les types de questions.
const MAX_PAR_TYPE: Record<TypeCritereMorpion, number> = {
  club: 3, nationalite: 2, poste: 1, coupe: 2, coequipier: 2,
};

const CRITERES_PAR_TYPE = new Map<TypeCritereMorpion, CriterePool[]>();
for (const c of TOUS_CRITERES) {
  const liste = CRITERES_PAR_TYPE.get(c.type) ?? [];
  liste.push(c);
  CRITERES_PAR_TYPE.set(c.type, liste);
}
// Échantillon de candidats par catégorie : tester tout le pool à chaque
// emplacement serait trop lent côté serveur.
function echantillonCriteres(aleatoire: () => number): CriterePool[] {
  const quotas: Record<TypeCritereMorpion, number> = {
    club: 21, nationalite: 20, poste: 4, coupe: 11, coequipier: 20,
  };
  const sortie: CriterePool[] = [];
  for (const [type, pool] of CRITERES_PAR_TYPE) {
    const copie = [...pool];
    const n = Math.min(quotas[type], copie.length);
    for (let i = 0; i < n; i++) {
      const j = i + Math.floor(aleatoire() * (copie.length - i));
      [copie[i], copie[j]] = [copie[j], copie[i]];
      sortie.push(copie[i]);
    }
  }
  return sortie;
}

function grilleDepuisAxes(lignes: Critere[], colonnes: Critere[]): GrilleMorpion {
  const solutions = lignes.flatMap(l => colonnes.map(c => solutionsCase(l, c)));
  return {
    lignes, colonnes,
    cases: solutions.map(s => ({
      symbole: null, joueurPlace: null, solutions: s.map(p => p.nom),
    })),
  };
}

/**
 * Cherche une complétion jouable du draft partiel par tirages guidés :
 * chaque emplacement libre reçoit un critère compatible (assez de solutions
 * face aux critères déjà posés sur l'autre axe), puis la grille complète
 * doit être remplissable par 9 joueurs différents. Retourne null si aucun
 * essai n'aboutit — la proposition testée n'est alors pas offerte.
 */
export function completerDraftMorpion(
  draft: DraftMorpion,
  modeBrut: ModeMorpion = "intermediaire",
  aleatoire: () => number = Math.random,
  essais = 110,
): GrilleMorpion | null {
  const config = configModeMorpion(modeBrut);
  const min = config.solutionsMinParCase;
  // Facile : critères profonds d'abord ; difficile : tirage libre, réponses
  // rares bienvenues.
  const poids = (c: CriterePool) => Math.pow(c.joueurs,
    config.id === "facile" ? 1 : config.id === "intermediaire" ? 0.45 : 0)
    * (0.25 + aleatoire());
  for (let essai = 0; essai < essais; essai++) {
    const lignes = [...draft.lignes];
    const colonnes = [...draft.colonnes];
    const utilises = new Set([...lignes, ...colonnes]
      .filter((c): c is Critere => !!c).map(cleCritere));
    const parType = new Map<string, number>();
    for (const c of [...lignes, ...colonnes])
      if (c) parType.set(c.type, (parType.get(c.type) ?? 0) + 1);
    let ok = true;
    for (let etape = draft.etape; etape < 6 && ok; etape++) {
      const { axe, index } = emplacementDraft(etape);
      const oppose = axe === "colonnes" ? lignes : colonnes;
      const candidats = echantillonCriteres(aleatoire)
        .filter(c => !utilises.has(cleCritere(c))
          && (parType.get(c.type) ?? 0) < MAX_PAR_TYPE[c.type]
          && oppose.every(o => !o || solutionsCase(c, o).length >= min))
        .map(c => ({ c, score: poids(c) }))
        .sort((a, b) => b.score - a.score)
        .map(x => x.c);
      // Un peu de hasard parmi les meilleurs pour varier les complétions.
      const choix = candidats[Math.floor(Math.pow(aleatoire(), 2)
        * Math.min(candidats.length, 12))];
      if (!choix) { ok = false; break; }
      const critere = { type: choix.type, cle: choix.cle, valeur: choix.valeur };
      if (axe === "colonnes") colonnes[index] = critere;
      else lignes[index] = critere;
      utilises.add(cleCritere(critere));
      parType.set(critere.type, (parType.get(critere.type) ?? 0) + 1);
    }
    if (!ok) continue;
    const grille = grilleDepuisAxes(
      lignes as Critere[], colonnes as Critere[]);
    if (grille.cases.some(c => c.solutions.length < min)) continue;
    const profils = grille.cases.map(c =>
      c.solutions.map(nom => PROFIL_PAR_NOM.get(nom)!).filter(Boolean));
    if (appariementPossible(profils)) return grille;
  }
  return null;
}

export interface PropositionDraft {
  critere: Critere;
  /** Une complétion jouable prouvant que ce choix ne bloque pas le draft. */
  completion: GrilleMorpion;
}

/**
 * Propositions pour le prochain choix du draft : échantillon par catégorie,
 * ne garde que les critères dont une complétion jouable existe, au plus
 * 2 par catégorie dans la sélection finale (8 propositions maximum).
 */
export function propositionsDraftMorpion(
  draft: DraftMorpion,
  modeBrut: ModeMorpion = "intermediaire",
  aleatoire: () => number = Math.random,
  maximum = 8,
): PropositionDraft[] {
  const config = configModeMorpion(modeBrut);
  const deja = new Set([...draft.lignes, ...draft.colonnes]
    .filter((c): c is Critere => !!c).map(cleCritere));
  const parType = new Map<string, number>();
  for (const c of [...draft.lignes, ...draft.colonnes])
    if (c) parType.set(c.type, (parType.get(c.type) ?? 0) + 1);
  const quotas: Record<TypeCritereMorpion, number> = config.id === "facile"
    ? { club: 4, nationalite: 4, poste: 2, coupe: 4, coequipier: 4 }
    : { club: 4, nationalite: 4, poste: 2, coupe: 4, coequipier: 5 };
  const echantillon: CriterePool[] = [];
  for (const type of Object.keys(quotas) as TypeCritereMorpion[]) {
    if ((parType.get(type) ?? 0) >= MAX_PAR_TYPE[type]) continue;
    const pool = TOUS_CRITERES.filter(c => c.type === type && !deja.has(cleCritere(c)));
    // Pool curaté tiré en entier : les 21 clubs, 20 nations, 11 coupes et
    // 20 grands noms doivent tous pouvoir sortir, pas seulement les plus
    // profonds. La complétion jouable reste le filtre.
    const tries = melanger(pool, aleatoire);
    echantillon.push(...tries.slice(0, quotas[type]));
  }
  const retenues: PropositionDraft[] = [];
  const compteType = new Map<string, number>();
  for (const candidat of melanger(echantillon, aleatoire)) {
    if (retenues.length >= maximum) break;
    if ((compteType.get(candidat.type) ?? 0) >= (candidat.type === "poste" ? 1 : 2)) continue;
    const critere = { type: candidat.type, cle: candidat.cle, valeur: candidat.valeur };
    const completion = completerDraftMorpion(
      appliquerChoixDraft(draft, critere), config.id, aleatoire, 45);
    if (!completion) continue;
    retenues.push({ critere, completion });
    compteType.set(candidat.type, (compteType.get(candidat.type) ?? 0) + 1);
  }
  // Filet de sécurité : si l'échantillon n'a presque rien donné, balayer
  // tout le pool jusqu'à trouver de quoi choisir.
  if (retenues.length < 3) {
    for (const candidat of melanger(TOUS_CRITERES, aleatoire)) {
      if (retenues.length >= 6) break;
      if (deja.has(cleCritere(candidat))
        || (parType.get(candidat.type) ?? 0) >= MAX_PAR_TYPE[candidat.type]
        || retenues.some(r => cleCritere(r.critere) === cleCritere(candidat))) continue;
      const critere = { type: candidat.type, cle: candidat.cle, valeur: candidat.valeur };
      const completion = completerDraftMorpion(
        appliquerChoixDraft(draft, critere), config.id, aleatoire, 18);
      if (completion) retenues.push({ critere, completion });
    }
  }
  return retenues;
}

/**
 * Choix de l'ordinateur pendant le draft : stratégique selon le niveau.
 * Facile : critères profonds (beaucoup de réponses, grille douce).
 * Intermédiaire : équilibre profondeur / variété de catégorie.
 * Difficile : critères rares (peu de solutions par case) et catégories
 * coupe / coéquipier, plus dures à croiser pour l'adversaire.
 */
export function choixDraftOrdinateur(
  draft: DraftMorpion,
  modeBrut: ModeMorpion = "intermediaire",
  aleatoire: () => number = Math.random,
): PropositionDraft | null {
  const config = configModeMorpion(modeBrut);
  const propositions = propositionsDraftMorpion(draft, config.id, aleatoire, 8);
  if (!propositions.length) return null;
  const score = (p: PropositionDraft) => {
    const comptes = p.completion.cases.map(c => c.solutions.length);
    const moyenne = comptes.reduce((a, b) => a + b, 0) / comptes.length;
    const minimum = Math.min(...comptes);
    const bonusCategorie = p.critere.type === "coupe"
      || p.critere.type === "coequipier" ? 1 : 0;
    if (config.id === "facile") return moyenne + aleatoire() * 4;
    if (config.id === "difficile")
      return -moyenne - minimum * 2 + bonusCategorie * 6 + aleatoire() * 3;
    return minimum * 3 + Math.min(moyenne, 12) + bonusCategorie * 4
      + aleatoire() * 3;
  };
  return [...propositions].sort((a, b) => score(b) - score(a))[0];
}

/** Grille finale une fois les 6 critères draftés. */
export function grilleDepuisDraft(draft: DraftMorpion): GrilleMorpion {
  if (draft.etape < 6 || draft.lignes.some(c => !c) || draft.colonnes.some(c => !c))
    throw new Error("Draft incomplet.");
  return grilleDepuisAxes(draft.lignes as Critere[], draft.colonnes as Critere[]);
}

export const ALIGNEMENTS = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];

export function ligneGagnante(cases: { symbole: string | null }[]): number[] | null {
  for (const al of ALIGNEMENTS)
    if (cases[al[0]].symbole && al.every(i => cases[i].symbole === cases[al[0]].symbole))
      return al;
  return null;
}
export function gagnant(cases: { symbole: string | null }[]): Symbole | "nul" | null {
  const al = ligneGagnante(cases);
  if (al) return cases[al[0]].symbole as Symbole;
  return cases.every(c => c.symbole) ? "nul" : null;
}

/**
 * Coup de l'ordinateur (O) : gagner, bloquer, centre, puis case la plus
 * prometteuse. Le joueur placé est une vraie solution encore libre ; en
 * difficile, il choisit celui qui retire le plus d'options à l'adversaire.
 * Retourne null si l'ordinateur se trompe (facile/intermédiaire) ou si
 * aucune case n'a de solution libre.
 */
export function coupOrdinateur(
  grille: GrilleMorpion,
  utilises: Set<string>,
  modeBrut: ModeMorpion = "intermediaire",
  aleatoire: () => number = Math.random,
): { caseIndex: number; joueur: string } | null {
  const config = configModeMorpion(modeBrut);
  const libres = grille.cases.map((c, i) => ({ c, i }))
    .filter(({ c }) => !c.symbole)
    .map(({ c, i }) => ({
      i,
      solutions: c.solutions.filter(nom => !utilises.has(norm(nom))),
    }))
    .filter(x => x.solutions.length > 0);
  if (!libres.length) return null;
  if (aleatoire() < config.erreurOrdinateur) return null; // il se trompe, tour passé

  const cherche = (symbole: Symbole) => {
    for (const al of ALIGNEMENTS) {
      const valeurs = al.map(i => grille.cases[i].symbole);
      if (valeurs.filter(v => v === symbole).length === 2 && valeurs.includes(null)) {
        const cible = al[valeurs.indexOf(null)];
        if (libres.some(x => x.i === cible)) return cible;
      }
    }
    return null;
  };
  let caseIndex: number;
  if (config.id === "facile") {
    // Distrait : bloque seulement une fois sur deux, sinon joue au hasard.
    caseIndex = (aleatoire() < 0.5 ? cherche("X") : null)
      ?? libres[Math.floor(aleatoire() * libres.length)].i;
  } else {
    caseIndex = cherche("O") ?? cherche("X")
      ?? (libres.some(x => x.i === 4) ? 4 : null)
      ?? [...libres].sort((a, b) => b.solutions.length - a.solutions.length)[0].i;
  }
  const solutions = libres.find(x => x.i === caseIndex)!.solutions;
  let joueur: string;
  if (config.id === "difficile") {
    // Le joueur qui apparaît dans le plus d'autres cases libres prive
    // l'adversaire du plus d'options (règle un joueur une seule fois).
    const compte = (nom: string) =>
      libres.filter(x => x.i !== caseIndex && x.solutions.includes(nom)).length;
    joueur = [...solutions].sort((a, b) => compte(b) - compte(a))[0];
  } else if (config.id === "facile") {
    const stars = solutions.filter(nom =>
      PROFILS_MORPION.find(p => p.nom === nom)?.star);
    const pool = stars.length ? stars : solutions;
    joueur = pool[Math.floor(aleatoire() * pool.length)];
  } else {
    joueur = solutions[Math.floor(aleatoire() * solutions.length)];
  }
  return { caseIndex, joueur };
}

export function scoreMorpion(
  mode: ModeMorpion,
  resultat: Symbole | "nul",
  casesJoueur: number,
  erreursJoueur: number,
): number {
  const config = MODES_MORPION[mode];
  const base = resultat === "X" ? config.scoreVictoire
    : resultat === "nul" ? config.scoreNul : config.scoreDefaite;
  return Math.max(0, base + casesJoueur * 10 - erreursJoueur * 15);
}
