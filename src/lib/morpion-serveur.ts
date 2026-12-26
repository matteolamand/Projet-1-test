// Refonte « Morpion foot » (2026-12-26, Matteo : s'inspirer des sites de
// football tic-tac-toe en ligne). Principes repris, sans copier code, textes
// ni assets : grille 3×3 où chaque case est le croisement d'un critère de
// ligne et d'un critère de colonne (clubs, nationalités, postes), on nomme
// un vrai joueur qui satisfait les DEUX critères pour prendre la case, un
// joueur ne peut servir qu'une fois par partie, trois cases alignées gagnent,
// timer par tour et erreur = tour perdu. Données réelles du pool existant
// (330 joueurs : carrieres.ts + fiches infos-joueurs), état côté serveur.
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
    description: "Grands clubs × grandes nations, beaucoup de réponses possibles, 45 s par tour, ordinateur distrait.",
    secondesParTour: 45, solutionsMinParCase: 3,
    scoreVictoire: 200, scoreNul: 100, scoreDefaite: 40,
    coinsVictoire: 30, coinsNul: 15, coinsDefaite: 5,
    packVictoire: 0, pointsCommuns: 0, erreurOrdinateur: 0.35,
  },
  intermediaire: {
    id: "intermediaire", label: "Intermédiaire",
    description: "Clubs, nations et postes mélangés, 30 s par tour, ordinateur qui bloque tes alignements.",
    secondesParTour: 30, solutionsMinParCase: 2,
    scoreVictoire: 300, scoreNul: 150, scoreDefaite: 50,
    coinsVictoire: 60, coinsNul: 30, coinsDefaite: 10,
    packVictoire: 1, pointsCommuns: 5, erreurOrdinateur: 0.1,
  },
  difficile: {
    id: "difficile", label: "Difficile",
    description: "Croisements club × club possibles, réponses rares, 20 s par tour, ordinateur sans pitié.",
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
}

// Pool élargi : carrières connues (330 joueurs) + effectifs réels des
// albums Ligue des champions et Ligue 1 (club actuel, nationalité, poste,
// carrière des fiches quand elle existe). Fusion par nom complet normalisé.
function construireProfils(): ProfilMorpion[] {
  const parNom = new Map<string, ProfilMorpion>();
  const ajouter = (nom: string, clubs: string[], nationalite: string,
    poste: string, star: boolean) => {
    const cle = norm(nom);
    const existant = parNom.get(cle);
    if (existant) {
      clubs.forEach(c => existant.clubs.add(clubCanoniqueMorpion(c)));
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
    });
  };
  for (const j of POOL_QUI_SUIS_JE as JoueurMystere[])
    ajouter(j.nom, j.clubs, j.nationalite, j.poste, j.star);
  for (const album of ALBUMS) {
    if (!["ligue-des-champions", "ligue-1"].includes(album.id)) continue;
    for (const carte of album.cartes) {
      const info = carte.info;
      if (!info?.nomComplet || !info.nationalite) continue;
      ajouter(info.nomComplet,
        [carte.club, ...(info.carriere?.map(e => e.club) ?? [])],
        info.nationalite, info.poste ?? carte.poste ?? "",
        carte.categorieTirage === "star" || carte.categorieTirage === "icone");
    }
  }
  return [...parNom.values()]
    .filter(p => p.poste && p.nationalite && !p.nationalite.includes("non precisee"));
}
export const PROFILS_MORPION: ProfilMorpion[] = construireProfils();

export const NOMS_JOUEURS_MORPION = PROFILS_MORPION.map(p => p.nom)
  .sort((a, b) => a.localeCompare(b, "fr"));

export interface Critere {
  type: "club" | "nationalite" | "poste";
  /** Libellé affiché. */
  valeur: string;
  /** Clé canonique de comparaison. */
  cle: string;
}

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
    clubs: [...clubs.entries()].filter(([cle, e]) => e.joueurs >= 8 && !/^(jong|u\d+|reserve)/.test(cle))
      .map(([cle, e]) => ({
        type: "club" as const, cle, joueurs: e.joueurs,
        valeur: LIBELLES_CLUBS[cle]
          ?? [...e.variantes.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? cle,
      })),
    nationalites: [...nationalites.entries()].filter(([, e]) => e.joueurs >= 6)
      .map(([cle, e]) => ({ type: "nationalite" as const, cle,
        valeur: LIBELLES_NATIONALITES[cle] ?? e.libelle ?? cle, joueurs: e.joueurs })),
    postes: ["Gardien", "Défenseur", "Milieu", "Attaquant"]
      .map(v => ({ type: "poste" as const, cle: norm(v), valeur: v, joueurs: PROFILS_MORPION.filter(p => p.poste === v).length })),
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
  return norm(profil.poste) === critere.cle;
}

const INDEX_CRITERES = new Map<string, ProfilMorpion[]>();
for (const p of PROFILS_MORPION) {
  const cles = [
    ...[...p.clubs].map(c => `club:${c}`),
    `nationalite:${p.nationalite}`,
    `poste:${norm(p.poste)}`,
  ];
  for (const cle of cles) {
    const liste = INDEX_CRITERES.get(cle) ?? [];
    liste.push(p);
    INDEX_CRITERES.set(cle, liste);
  }
}

export function solutionsCase(
  ligne: Critere, colonne: Critere, utilises: Set<string> = new Set(),
): ProfilMorpion[] {
  const a = INDEX_CRITERES.get(`${ligne.type}:${ligne.cle}`) ?? [];
  const b = INDEX_CRITERES.get(`${colonne.type}:${colonne.cle}`) ?? [];
  const [petite, autre] = a.length <= b.length ? [a, colonne] : [b, ligne];
  return petite.filter(p => !utilises.has(norm(p.nom)) && satisfait(p, autre));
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
  if (mode === "facile") return [[POOLS.clubs, POOLS.nationalites]];
  if (mode === "intermediaire") return [
    [POOLS.clubs, POOLS.nationalites],
    [POOLS.clubs, POOLS.postes],
    [POOLS.nationalites, POOLS.postes],
  ];
  return [
    [POOLS.clubs, POOLS.clubs],
    [POOLS.clubs, POOLS.nationalites],
    [POOLS.nationalites, POOLS.postes],
    [POOLS.clubs, POOLS.postes],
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
