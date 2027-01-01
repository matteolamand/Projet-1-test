// Mini-jeu « Coup d'envoi » — nouveau concept validé par Matteo
// (2027-01-01, captures-locales/coup-denvoi-nouveau-concept/CONCEPT.md).
// Logique PURE partagée serveur (autoritaire) et client (aperçus +
// démo locale). Équipe 11 titulaires + 8 remplaçants, collectif
// façon FC (losanges par seuils dans tout le onze + traits d'entente
// entre voisins), 8 temps, 3 zones, buts aux temps 4 et 8, main de
// 4 cartes à coût d'énergie, remplaçants qui entrent, questions
// communes aux temps 2/5/7 donnant une carte mystère (renforcer) ou
// une carte de gêne, tactique de mi-temps. Aucun argent réel.
import {
  FORMATIONS, famillePoste,
  type FormationId, type JoueurEquipe, type Ligne, type StatutBallon,
} from "./ballon";
import {
  genererQuestionBallon, TYPES_QUESTION,
  type QuestionBallonGeneree,
} from "./ballon-questions";

export type PosteCode = "G" | "D" | "M" | "A";
export type StatutCoup = StatutBallon;
export type { FormationId };
export { FORMATIONS };

export interface CarteCoup extends JoueurEquipe {
  posteCode: PosteCode;
  championnat: string; // libellé championnat (Ligue 1, Liga…)
  slotIndex?: number; // emplacement de formation (titulaire ou hérité)
}
export interface CoachCoup {
  carteId: string; joueur: string; club: string; pays?: string;
  photo?: string; album: string; championnat: string;
}
export interface EquipeCoup {
  formation: FormationId;
  titulaires: CarteCoup[]; // 11, ordre des postes de la formation
  remplacants: CarteCoup[]; // 8 : G, D, D, M, M, A, A, joker
  leaders: string[]; // 3 carteIds parmi les 19
  coach?: CoachCoup | null;
  coachChoix?: "pays" | "championnat";
}

export const STATUTS_COUP: Record<StatutCoup, {
  cout: number; force: number; libelle: string;
}> = {
  effectif: { cout: 1, force: 3, libelle: "Effectif" },
  confirme: { cout: 2, force: 5, libelle: "Confirmé" },
  star: { cout: 4, force: 8, libelle: "Star" },
  icone: { cout: 5, force: 10, libelle: "Icône" },
  legende: { cout: 6, force: 12, libelle: "Légende" },
};
export const ZONES_COUP = ["Défense", "Milieu", "Attaque"] as const;
export const LIBELLES_POSTE_CODE: Record<PosteCode, string> = {
  G: "Gardien", D: "Défenseur", M: "Milieu", A: "Attaquant",
};
export const COMPOSITION_BANC: (PosteCode | "J")[] =
  ["G", "D", "D", "M", "M", "A", "A", "J"];
export const ENERGIE_TEMPS = [2, 3, 4, 5, 6, 7, 8, 9];
export const TEMPS_QUESTION = [2, 5, 7];
export const TEMPS_ENTREE_BANC = [3, 4, 5, 6, 7];
export const MAX_ENTREES_BANC = 5;
export const MAX_CARTES_ZONE = 4;
export const MAX_ACTIONS_MAIN = 2;
export const SECONDES_QUESTION = 12;

export const coutCoup = (c: CarteCoup) => STATUTS_COUP[c.statut].cout;
export const forceBase = (c: CarteCoup) => STATUTS_COUP[c.statut].force;
export const secteurDe = (p: PosteCode) => ({ G: 0, D: 0, M: 1, A: 2 })[p];
export function posteCodeDe(joueur: JoueurEquipe): PosteCode | null {
  switch (famillePoste(joueur.poste)) {
    case "gardien": return "G";
    case "defense": return "D";
    case "milieu": return "M";
    case "attaque": return "A";
    default: return null;
  }
}
export const nomNormalise = (s: string) => s.normalize("NFKD")
  .replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

// --- Collectif façon FC ----------------------------------------------------
// Losanges ◆ : seuils dans tout le onze (club 2/4/7, pays 2/5/8,
// championnat 3/5/8), poste exact débloque les 3, voisin 1 max,
// opposé 0. Icône/Légende : ◆◆◆ à son poste (la colle des équipes
// hybrides). Coach : +1 au compteur de son pays ou championnat.
// Compteurs simples, comme l'exemple calculé de la maquette validée
// (collectif 31/33, Saliba ◆◆◇).
const SEUILS = {
  club: [2, 4, 7], pays: [2, 5, 8], championnat: [3, 5, 8],
} as const;
const pointsSeuils = (compteur: number, seuils: readonly number[]) =>
  seuils.filter(s => compteur >= s).length;
const estColle = (c: CarteCoup) =>
  c.statut === "icone" || c.statut === "legende";
const ligneSlot = (formation: FormationId, slot: number): Ligne =>
  FORMATIONS[formation][slot]?.ligne ?? "milieu";
const secteurLigne = (l: Ligne) =>
  ({ gardien: 0, defense: 0, milieu: 1, attaque: 2 })[l];
// Distance de poste : 0 exact, 1 voisin, 2+ opposé.
export function distancePoste(carte: CarteCoup, formation: FormationId,
  slot: number): number {
  const famille = famillePoste(carte.poste);
  const ligne = ligneSlot(formation, slot);
  if (famille === ligne) return 0;
  return Math.abs(secteurDe(carte.posteCode) - secteurLigne(ligne))
    + (carte.posteCode === "G" || ligne === "gardien" ? 1 : 0);
}

export interface DetailCollectif {
  losanges: number;
  club: { compteur: number; points: number; libelle: string };
  pays: { compteur: number; points: number; libelle: string };
  championnat: { compteur: number; points: number; libelle: string };
  capPoste: number; // 3 exact, 1 voisin, 0 opposé
  colle: boolean;
  conseil: string;
}
export function collectifCarte(equipe: EquipeCoup, carte: CarteCoup,
  slot: number): DetailCollectif {
  const onze = equipe.titulaires;
  const dansOnze = onze.some(c => c.carteId === carte.carteId);
  const membres = dansOnze ? onze : [...onze, carte];
  let club = 0, pays = 0, championnat = 0;
  for (const autre of membres) {
    if (autre.club === carte.club) club++;
    if (carte.pays && autre.pays === carte.pays) pays++;
    if (autre.championnat === carte.championnat) championnat++;
  }
  if (!dansOnze) { // le remplaçant hérite de l'emplacement : il remplace
    // le titulaire du slot dans les compteurs
    const remplace = onze[slot];
    if (remplace) {
      if (remplace.club === carte.club) club--;
      if (carte.pays && remplace.pays === carte.pays) pays--;
      if (remplace.championnat === carte.championnat) championnat--;
    }
  }
  if (equipe.coach) {
    if (equipe.coachChoix === "pays" && equipe.coach.pays
      && equipe.coach.pays === carte.pays) pays++;
    if (equipe.coachChoix !== "pays"
      && equipe.coach.championnat === carte.championnat) championnat++;
  }
  const dClub = { compteur: club, points: pointsSeuils(club, SEUILS.club),
    libelle: carte.club };
  const dPays = { compteur: pays, points: pointsSeuils(pays, SEUILS.pays),
    libelle: carte.pays ?? "—" };
  const dChamp = { compteur: championnat,
    points: pointsSeuils(championnat, SEUILS.championnat),
    libelle: carte.championnat };
  const distance = distancePoste(carte, equipe.formation, slot);
  const capPoste = distance === 0 ? 3 : distance === 1 ? 1 : 0;
  const colle = estColle(carte);
  const losanges = colle && distance === 0 ? 3
    : Math.min(capPoste, dClub.points + dPays.points + dChamp.points);
  let conseil = "";
  if (losanges < 3) {
    if (capPoste === 0)
      conseil = `${carte.joueur} est hors poste ici : 0 ◆. Mets-le à son poste.`;
    else if (capPoste === 1)
      conseil = `${carte.joueur} est à un poste voisin : 1 ◆ maximum.`;
    else {
      const manques: string[] = [];
      const prochain = (compteur: number, seuils: readonly number[]) =>
        seuils.find(s => compteur < s);
      const mc = prochain(club, SEUILS.club);
      if (mc) manques.push(`${mc - club} joueur${mc - club > 1 ? "s" : ""} de ${carte.club} de plus`);
      const mp = prochain(pays, SEUILS.pays);
      if (mp && carte.pays) manques.push(`monter à ${mp} joueurs du pays ${carte.pays}`);
      const mh = prochain(championnat, SEUILS.championnat);
      if (mh) manques.push(`${mh - championnat} joueur${mh - championnat > 1 ? "s" : ""} de ${carte.championnat} de plus`);
      conseil = manques.length
        ? `Pour un ◆ de plus : ${manques.slice(0, 2).join(", ou ")}.`
        : "";
    }
  }
  return { losanges, club: dClub, pays: dPays, championnat: dChamp,
    capPoste, colle, conseil };
}
export const collectifTotal = (equipe: EquipeCoup) =>
  equipe.titulaires.reduce((s, c, i) =>
    s + collectifCarte(equipe, c, i).losanges, 0);

// Traits d'entente entre voisins de formation : même championnat +1,
// même pays +1, même club +1 de plus (0 gris pointillé … 3 vert vif).
export function voisinsFormation(formation: FormationId): [number, number][] {
  const postes = FORMATIONS[formation];
  const paires: [number, number][] = [];
  for (let i = 0; i < postes.length; i++)
    for (let j = i + 1; j < postes.length; j++) {
      const dx = postes[i].x - postes[j].x;
      const dy = (postes[i].y - postes[j].y) * 1.35;
      if (Math.hypot(dx, dy) < 42) paires.push([i, j]);
    }
  return paires;
}
export const ententePaire = (a: CarteCoup, b: CarteCoup): number =>
  (a.championnat === b.championnat || estColle(a) || estColle(b) ? 1 : 0)
  + (a.pays && a.pays === b.pays ? 1 : 0)
  + (a.club === b.club ? 1 : 0);
export interface LienVoisin { a: number; b: number; score: number }
export const liensEquipe = (equipe: EquipeCoup): LienVoisin[] =>
  voisinsFormation(equipe.formation).map(([a, b]) => ({
    a, b, score: ententePaire(equipe.titulaires[a], equipe.titulaires[b]),
  }));

// Le remplaçant hérite d'un emplacement : celui de son poste où
// l'entente avec les voisins est la meilleure (losanges recalculés).
export function slotRemplacant(equipe: EquipeCoup, carte: CarteCoup): number {
  const postes = FORMATIONS[equipe.formation];
  let meilleur = 0, meilleurScore = -Infinity;
  postes.forEach((poste, i) => {
    if (famillePoste(carte.poste) !== poste.ligne
      && carte.posteCode !== "G" && poste.ligne === "gardien") return;
    const entente = voisinsFormation(equipe.formation)
      .filter(([a, b]) => a === i || b === i)
      .reduce((s, [a, b]) => s + ententePaire(carte,
        equipe.titulaires[a === i ? b : a]), 0);
    const score = entente * 10
      + collectifCarte(equipe, carte, i).losanges
      - distancePoste(carte, equipe.formation, i) * 20;
    if (score > meilleurScore) { meilleurScore = score; meilleur = i; }
  });
  return meilleur;
}
export function preparerEquipe(equipe: EquipeCoup): EquipeCoup {
  const titulaires = equipe.titulaires.map((c, i) => ({ ...c, slotIndex: i }));
  const base = { ...equipe, titulaires };
  const remplacants = equipe.remplacants.map(c => ({
    ...c, slotIndex: slotRemplacant(base, c),
  }));
  return { ...base, remplacants };
}
export const valeurEquipe = (equipe: EquipeCoup) =>
  [...equipe.titulaires, ...equipe.remplacants]
    .reduce((s, c) => s + coutCoup(c), 0);
export function divisionValeur(valeur: number): string {
  if (valeur <= 44) return "Découverte";
  if (valeur <= 49) return "Bronze";
  if (valeur <= 54) return "Argent";
  if (valeur <= 59) return "Or";
  return "Diamant";
}

// Suggestion d'équipe : bon poste d'abord, collectif ensuite.
// Glouton emplacement par emplacement, noms distincts.
export function suggererEquipe(collection: CarteCoup[],
  formation: FormationId = "4-3-3"): EquipeCoup | null {
  const parNom = new Map<string, CarteCoup>();
  for (const c of collection) {
    const cle = nomNormalise(c.joueur);
    const actuel = parNom.get(cle);
    if (!actuel || c.niveauCarte > actuel.niveauCarte
      || (c.niveauCarte === actuel.niveauCarte && c.photo && !actuel.photo))
      parNom.set(cle, c);
  }
  const restants = [...parNom.values()];
  const choisir = (ligne: Ligne | null, choisis: CarteCoup[]) => {
    let meilleur: CarteCoup | null = null, meilleurScore = -Infinity;
    for (const c of restants) {
      if (ligne && famillePoste(c.poste) !== ligne) continue;
      const liens = choisis.reduce((s, o) => s
        + (o.club === c.club ? 3 : 0)
        + (o.pays && o.pays === c.pays ? 2 : 0)
        + (o.championnat === c.championnat ? 1 : 0), 0);
      const score = forceBase(c) + liens + c.niveauCarte * 0.4
        + (c.photo ? 0.5 : 0) - coutCoup(c) * 0.6;
      if (score > meilleurScore) { meilleurScore = score; meilleur = c; }
    }
    if (meilleur) restants.splice(restants.indexOf(meilleur), 1);
    return meilleur;
  };
  const titulaires: CarteCoup[] = [];
  for (const poste of FORMATIONS[formation]) {
    const c = choisir(poste.ligne, titulaires)
      ?? choisir(null, titulaires);
    if (!c) return null;
    titulaires.push(c);
  }
  const remplacants: CarteCoup[] = [];
  for (const poste of COMPOSITION_BANC) {
    const ligne = poste === "J" ? null
      : ({ G: "gardien", D: "defense", M: "milieu",
          A: "attaque" } as Record<PosteCode, Ligne>)[poste];
    const c = choisir(ligne, [...titulaires, ...remplacants])
      ?? choisir(null, [...titulaires, ...remplacants]);
    if (!c) return null;
    remplacants.push(c);
  }
  const leaders = [...titulaires, ...remplacants]
    .sort((a, b) => b.niveauCarte - a.niveauCarte
      || forceBase(b) - forceBase(a))
    .slice(0, 3).map(c => c.carteId);
  return preparerEquipe({ formation, titulaires, remplacants, leaders,
    coach: null, coachChoix: "championnat" });
}

// --- Cartes action (mystère / gêne) -----------------------------------------
export type CibleAction =
  "zone" | "carte-adverse" | "carte-mienne" | "banc" | "aucune";
export interface DefinitionAction {
  id: string; nom: string; cout: number;
  cote: "renforcer" | "gener"; description: string; cible: CibleAction;
  zoneFixe?: number;
}
export const ACTIONS_COUP: DefinitionAction[] = [
  { id: "pressing-haut", nom: "Pressing haut", cout: 1, cote: "renforcer",
    cible: "zone",
    description: "+4 force dans une zone. Si tu y es mené, +1 énergie au temps suivant." },
  { id: "mur", nom: "Mur", cout: 1, cote: "renforcer", cible: "aucune",
    zoneFixe: 0, description: "+4 force en défense." },
  { id: "maestro", nom: "Maestro", cout: 1, cote: "renforcer",
    cible: "aucune", zoneFixe: 1,
    description: "+3 force au milieu et pioche 1 carte joueur." },
  { id: "centre-parfait", nom: "Centre parfait", cout: 1, cote: "renforcer",
    cible: "aucune", zoneFixe: 2,
    description: "+3 force en attaque, +2 de plus si un attaquant lié y est déjà." },
  { id: "collectif", nom: "Collectif", cout: 1, cote: "renforcer",
    cible: "zone",
    description: "+1 force par lien actif dans la zone, maximum +4." },
  { id: "second-souffle", nom: "Second souffle", cout: 0, cote: "renforcer",
    cible: "aucune", description: "+2 énergie ce temps-ci." },
  { id: "remplacement-eclair", nom: "Remplacement éclair", cout: 2,
    cote: "renforcer", cible: "banc",
    description: "Fais entrer le remplaçant de ton choix dans ta main." },
  { id: "changement-aile", nom: "Changement d'aile", cout: 1,
    cote: "renforcer", cible: "carte-mienne",
    description: "Déplace une de tes cartes vers une zone voisine." },
  { id: "lecture-du-jeu", nom: "Lecture du jeu", cout: 1,
    cote: "renforcer", cible: "aucune",
    description: "Révèle la prochaine carte et les cartes action de l'adversaire." },
  { id: "carton-jaune", nom: "Carton jaune", cout: 2, cote: "gener",
    cible: "carte-adverse",
    description: "Une carte adverse perd ses bonus de lien et de leader jusqu'à la fin de la mi-temps." },
  { id: "fatigue", nom: "Fatigue", cout: 1, cote: "gener", cible: "aucune",
    description: "La première carte adverse du temps suivant coûte +1 énergie." },
  { id: "hors-jeu", nom: "Hors-jeu", cout: 2, cote: "gener", cible: "zone",
    description: "Annule les bonus de lien et de leader de la dernière carte adverse d'une zone." },
  { id: "brouillard", nom: "Brouillard", cout: 1, cote: "gener",
    cible: "aucune",
    description: "Les totaux des zones sont cachés pour l'adversaire au temps suivant." },
  { id: "marquage-serre", nom: "Marquage serré", cout: 1, cote: "gener",
    cible: "carte-adverse",
    description: "Une carte adverse ne reçoit aucun bonus ce temps-ci." },
  { id: "var", nom: "VAR", cout: 2, cote: "gener", cible: "aucune",
    description: "Annule la dernière carte action adverse, sans retirer ses joueurs." },
  { id: "temps-mort", nom: "Temps mort adverse", cout: 2, cote: "gener",
    cible: "aucune",
    description: "L'adversaire pioche une carte de moins au temps suivant." },
  { id: "mauvais-rebond", nom: "Mauvais rebond", cout: 1, cote: "gener",
    cible: "zone",
    description: "−3 force à la dernière carte adverse posée dans une zone." },
  { id: "public-hostile", nom: "Public hostile", cout: 1, cote: "gener",
    cible: "zone",
    description: "−2 force à chaque leader adverse présent dans une zone, maximum −4." },
];
export const definitionAction = (id: string) =>
  ACTIONS_COUP.find(a => a.id === id) ?? null;
export interface ActionEnMain {
  uid: string; defId: string; expireApresTemps: number;
}
export const TACTIQUES = [
  { id: "bloc-bas", nom: "Bloc bas",
    description: "+2 force en défense, −1 en attaque, en seconde mi-temps." },
  { id: "pressing", nom: "Pressing",
    description: "+2 force au milieu, mais ta première carte de chaque temps coûte +1 énergie." },
  { id: "couloirs", nom: "Jeu de couloirs",
    description: "Les liens d'entente valent double, maximum +4 par carte." },
  { id: "super-sub", nom: "Super-sub",
    description: "Le premier remplaçant entré en seconde mi-temps coûte 1 énergie de moins." },
] as const;

// --- État de match ------------------------------------------------------------
export type Cote = "moi" | "ia";
export interface EntreeZone {
  carte: CarteCoup; zone: number; temps: number;
  malus: number; // mauvais rebond etc.
  sansBonusJusquaTemps?: number;
}
export interface EffetZone {
  id: string; cote: Cote; zone: number; valeur: number;
  source: string; actionUid?: string; annule?: boolean;
}
export interface JoueurMatch {
  equipe: EquipeCoup;
  main: CarteCoup[]; pioche: CarteCoup[]; banc: CarteCoup[];
  entreesBanc: number; entreCeTemps: boolean;
  actions: ActionEnMain[];
  energie: number; report: number; bonusEnergieProchain: number;
  fatigueProchaineCarte: boolean; piocheMoinsProchain: boolean;
  tactique?: string; superSubUtilise?: boolean;
  derniereAction?: { uid: string; defId: string; nom: string };
  lectureDuJeuTemps?: number; brouillardTemps?: number;
  remplacementsEclair: string[]; // carteIds entrés par action (hors quota)
}
export interface QuestionEnCours {
  generee: QuestionBallonGeneree;
  sujetMoi: CarteCoup; sujetIa: CarteCoup;
  debut: number;
  justeIa: boolean; tempsIaMs: number;
  resultat?: {
    justeMoi: boolean; justeIa: boolean;
    tempsMoiMs: number | null; tempsIaMs: number;
    gagnant: Cote | null; bonneReponse: string; explication: string;
    message: string;
  };
}
export interface ChoixAvantage {
  gagnant: Cote;
  renforcer: string[]; gener: string[]; // defIds proposés
  explication: string;
}
export type PhaseCoup = "question" | "avantage" | "pose" | "tactique" | "termine";
export interface MatchCoupEtat {
  temps: number; phase: PhaseCoup;
  moi: JoueurMatch; ia: JoueurMatch;
  zonesMoi: EntreeZone[][]; zonesIa: EntreeZone[][];
  effets: EffetZone[];
  butsMoi: number; butsIa: number;
  question: QuestionEnCours | null;
  choixAvantage: ChoixAvantage | null;
  message: string | null;
  dernieresPosesIa: { carte: CarteCoup; zone: number }[];
  questionsVues: string[];
  compteursQuestions: { moi: number; adversaire: number };
  fini: boolean;
  resultat: "victoire" | "nul" | "defaite" | null;
  gain: number | null;
}

export function melangerCoup<T>(liste: T[],
  aleatoire: () => number = Math.random): T[] {
  const l = [...liste];
  for (let i = l.length - 1; i > 0; i--) {
    const j = Math.floor(aleatoire() * (i + 1));
    [l[i], l[j]] = [l[j], l[i]];
  }
  return l;
}
let compteurUid = 0;
const uid = (prefixe: string) =>
  `${prefixe}-${Date.now().toString(36)}-${++compteurUid}`;

function joueurMatch(equipe: EquipeCoup, aleatoire: () => number): JoueurMatch {
  const pioche = melangerCoup(equipe.titulaires, aleatoire);
  return {
    equipe, main: pioche.slice(0, 4), pioche: pioche.slice(4),
    banc: [...equipe.remplacants], entreesBanc: 0, entreCeTemps: false,
    actions: [], energie: 0, report: 0, bonusEnergieProchain: 0,
    fatigueProchaineCarte: false, piocheMoinsProchain: false,
    remplacementsEclair: [],
  };
}
export function creerMatchCoup(equipeMoi: EquipeCoup, equipeIa: EquipeCoup,
  aleatoire: () => number = Math.random): MatchCoupEtat {
  const etat: MatchCoupEtat = {
    temps: 1, phase: "pose",
    moi: joueurMatch(preparerEquipe(equipeMoi), aleatoire),
    ia: joueurMatch(preparerEquipe(equipeIa), aleatoire),
    zonesMoi: [[], [], []], zonesIa: [[], [], []], effets: [],
    butsMoi: 0, butsIa: 0, question: null, choixAvantage: null,
    message: "Coup d'envoi ! Gagne 2 zones sur 3.",
    dernieresPosesIa: [], questionsVues: [],
    compteursQuestions: { moi: 0, adversaire: 0 },
    fini: false, resultat: null, gain: null,
  };
  demarrerTemps(etat, [], aleatoire, Date.now());
  return etat;
}
function demarrerTemps(etat: MatchCoupEtat, pool: CarteCoup[],
  aleatoire: () => number, maintenant: number) {
  for (const j of [etat.moi, etat.ia]) {
    j.energie = ENERGIE_TEMPS[etat.temps - 1] + j.report
      + j.bonusEnergieProchain;
    j.report = 0; j.bonusEnergieProchain = 0;
    j.entreCeTemps = false;
    j.actions = j.actions.filter(a => a.expireApresTemps >= etat.temps);
  }
  etat.dernieresPosesIa = [];
  if (TEMPS_QUESTION.includes(etat.temps)) {
    const sujetMoi = etat.moi.equipe.titulaires[
      Math.floor(aleatoire() * 11)];
    const sujetIa = etat.ia.equipe.titulaires[
      Math.floor(aleatoire() * 11)];
    const type = TYPES_QUESTION[
      TEMPS_QUESTION.indexOf(etat.temps) % TYPES_QUESTION.length];
    const generee = genererQuestionBallon({
      type, moi: sujetMoi, adversaire: sujetIa,
      pool: pool.length ? pool
        : [...etat.moi.equipe.titulaires, ...etat.ia.equipe.titulaires],
      compteurs: etat.compteursQuestions,
      eviterIds: new Set(etat.questionsVues), aleatoire,
    });
    etat.questionsVues.push(generee.id);
    if (generee.cible === "deux") {
      etat.compteursQuestions.moi++; etat.compteursQuestions.adversaire++;
    } else etat.compteursQuestions[generee.cible]++;
    etat.question = {
      generee, sujetMoi, sujetIa, debut: maintenant,
      justeIa: aleatoire() < 0.65,
      tempsIaMs: Math.round(2500 + aleatoire() * 7500),
    };
    etat.phase = "question";
    etat.message = "Question commune : le plus rapide des deux justes choisit son avantage.";
  } else {
    etat.question = null;
    etat.phase = "pose";
  }
}

// Force d'une carte posée, détail affiché avant de poser.
export interface DetailForce {
  base: number; losanges: number; entente: number; leader: number;
  bonus: number; malusPoste: number; total: number; raisons: string[];
}
export function detailForce(etat: MatchCoupEtat, cote: Cote,
  carte: CarteCoup, zone: number,
  entreesZone?: EntreeZone[]): DetailForce {
  const joueur = etat[cote];
  const slot = carte.slotIndex ?? 0;
  const collectif = collectifCarte(joueur.equipe, carte, slot);
  const zones = cote === "moi" ? etat.zonesMoi : etat.zonesIa;
  const presentes = entreesZone ?? zones[zone];
  const voisins = new Set(voisinsFormation(joueur.equipe.formation)
    .filter(([a, b]) => a === slot || b === slot)
    .map(([a, b]) => a === slot ? b : a));
  let entente = 0;
  for (const e of presentes) {
    if (e.carte.carteId === carte.carteId) continue;
    if (e.carte.slotIndex === undefined || !voisins.has(e.carte.slotIndex))
      continue;
    const score = ententePaire(carte, e.carte);
    if (score >= 3) entente += joueur.tactique === "couloirs" ? 4 : 2;
    else if (score === 2) entente += joueur.tactique === "couloirs" ? 2 : 1;
  }
  entente = Math.min(joueur.tactique === "couloirs" ? 4 : 3, entente);
  const leader = joueur.equipe.leaders.includes(carte.carteId)
    && carte.niveauCarte >= 5 ? 1 : 0;
  const bonus = Math.min(5, collectif.losanges + entente + leader);
  const secteur = secteurDe(carte.posteCode);
  const malusPoste = carte.posteCode === "G" && zone !== 0 ? -5
    : secteur === zone ? 0
    : Math.abs(secteur - zone) === 1 ? -1 : -4;
  const raisons: string[] = [];
  if (collectif.losanges) raisons.push(`collectif ${"◆".repeat(collectif.losanges)} +${collectif.losanges}`);
  if (entente) raisons.push(`entente voisins +${entente}`);
  if (leader) raisons.push("leader +1");
  if (malusPoste) raisons.push(carte.posteCode === "G"
    ? "gardien hors défense −5"
    : Math.abs(secteur - zone) === 1 ? "secteur voisin −1" : "mauvais secteur −4");
  return { base: forceBase(carte), losanges: collectif.losanges,
    entente, leader, bonus, malusPoste,
    total: Math.max(0, forceBase(carte) + bonus + malusPoste), raisons };
}
export function forceEntree(etat: MatchCoupEtat, cote: Cote,
  entree: EntreeZone): number {
  const d = detailForce(etat, cote, entree.carte, entree.zone);
  const sansBonus = (entree.sansBonusJusquaTemps ?? 0) >= etat.temps;
  const total = sansBonus
    ? Math.max(0, d.base + d.malusPoste)
    : d.total;
  return Math.max(0, total + entree.malus);
}
export function totalZone(etat: MatchCoupEtat, cote: Cote, zone: number,
  entreesSupplementaires: EntreeZone[] = []): number {
  const zones = cote === "moi" ? etat.zonesMoi : etat.zonesIa;
  const entrees = [...zones[zone], ...entreesSupplementaires];
  // Recalcule l'entente avec les entrées supplémentaires incluses.
  let total = 0;
  for (const e of entrees) {
    const d = detailForce(etat, cote, e.carte, zone, entrees);
    const sansBonus = (e.sansBonusJusquaTemps ?? 0) >= etat.temps;
    total += Math.max(0, (sansBonus
      ? Math.max(0, d.base + d.malusPoste) : d.total) + e.malus);
  }
  total += etat.effets.filter(e => !e.annule && e.cote === cote
    && e.zone === zone).reduce((s, e) => s + e.valeur, 0);
  const tactique = etat[cote].tactique;
  if (etat.temps >= 5) {
    if (tactique === "bloc-bas") total += zone === 0 ? 2 : zone === 2 ? -1 : 0;
    if (tactique === "pressing" && zone === 1) total += 2;
  }
  return total;
}
export const zonesControlees = (etat: MatchCoupEtat) => [0, 1, 2].map(z => {
  const moi = totalZone(etat, "moi", z);
  const ia = totalZone(etat, "ia", z);
  return { zone: z, moi, ia, controle: moi > ia ? "moi" as const
    : ia > moi ? "ia" as const : null };
});

// Coût effectif d'une pose (fatigue, pressing, super-sub).
export function coutEffectif(etat: MatchCoupEtat, cote: Cote,
  carte: CarteCoup, indexPose: number): number {
  const joueur = etat[cote];
  let cout = coutCoup(carte);
  if (indexPose === 0 && joueur.fatigueProchaineCarte) cout += 1;
  if (indexPose === 0 && joueur.tactique === "pressing"
    && etat.temps >= 5) cout += 1;
  if (joueur.tactique === "super-sub" && !joueur.superSubUtilise
    && etat.temps >= 5
    && joueur.equipe.remplacants.some(c => c.carteId === carte.carteId))
    cout = Math.max(0, cout - 1);
  return cout;
}

// --- Question commune ---------------------------------------------------------
export function repondreQuestionCoup(etat: MatchCoupEtat,
  choix: number | null, maintenant: number,
  aleatoire: () => number = Math.random): void {
  if (etat.phase !== "question" || !etat.question)
    throw new Error("Aucune question en cours.");
  const q = etat.question;
  const tempsMoiMs = Math.max(0, maintenant - q.debut);
  const justeMoi = choix !== null && tempsMoiMs <= SECONDES_QUESTION * 1000
    && choix === q.generee.bonne;
  let gagnant: Cote | null = null;
  if (justeMoi && !q.justeIa) gagnant = "moi";
  else if (q.justeIa && !justeMoi) gagnant = "ia";
  else if (justeMoi && q.justeIa)
    gagnant = tempsMoiMs <= q.tempsIaMs ? "moi" : "ia";
  if (justeMoi && q.justeIa && gagnant) {
    const perdant = gagnant === "moi" ? etat.ia : etat.moi;
    perdant.bonusEnergieProchain += 1;
  }
  const message = !justeMoi && !q.justeIa
    ? "Personne n'a trouvé : aucun avantage."
    : gagnant === "moi"
      ? justeMoi && q.justeIa
        ? "Vous avez juste tous les deux, tu es le plus rapide : à toi de choisir !"
        : "Bonne réponse ! Choisis ton avantage."
      : justeMoi && q.justeIa
        ? "Vous avez juste tous les deux, l'ordinateur est plus rapide. Tu gagnes +1 énergie au temps suivant."
        : "L'ordinateur a trouvé : il choisit son avantage.";
  q.resultat = { justeMoi, justeIa: q.justeIa,
    tempsMoiMs: choix === null ? null : tempsMoiMs,
    tempsIaMs: q.tempsIaMs, gagnant,
    bonneReponse: q.generee.reponses[q.generee.bonne],
    explication: q.generee.explication, message };
  etat.message = message;
  if (!gagnant) { etat.phase = "pose"; return; }
  const renforcer = melangerCoup(
    ACTIONS_COUP.filter(a => a.cote === "renforcer"), aleatoire)
    .slice(0, 3).map(a => a.id);
  const gener = melangerCoup(
    ACTIONS_COUP.filter(a => a.cote === "gener"), aleatoire)
    .slice(0, 2).map(a => a.id);
  etat.choixAvantage = { gagnant, renforcer, gener, explication: message };
  if (gagnant === "ia") {
    // L'ordinateur choisit : gêner si le joueur mène, sinon renforcer.
    const jeMene = etat.butsMoi > etat.butsIa
      || zonesControlees(etat).filter(z => z.controle === "moi").length >= 2;
    const mode = jeMene && aleatoire() < 0.7 ? "gener" : "renforcer";
    const options = mode === "gener" ? gener : renforcer;
    appliquerChoixAvantage(etat, "ia", mode,
      options[Math.floor(aleatoire() * options.length)]);
    etat.phase = "pose";
  } else etat.phase = "avantage";
}
function appliquerChoixAvantage(etat: MatchCoupEtat, cote: Cote,
  mode: "renforcer" | "gener", defId: string): void {
  const joueur = etat[cote];
  const def = definitionAction(defId);
  if (!def || def.cote !== mode) throw new Error("Carte mystère invalide.");
  if (joueur.actions.length >= MAX_ACTIONS_MAIN) {
    joueur.bonusEnergieProchain += 1;
    etat.message = cote === "moi"
      ? "Main d'actions pleine : +1 énergie au temps suivant à la place."
      : "L'ordinateur a déjà 2 actions : +1 énergie pour lui au temps suivant.";
    return;
  }
  joueur.actions.push({ uid: uid("action"), defId,
    expireApresTemps: etat.temps <= 4 ? 4 : 8 });
  etat.message = cote === "moi"
    ? `Carte mystère en main : ${def.nom} (⚡${def.cout}).`
    : `L'ordinateur gagne une carte ${mode === "gener" ? "de gêne" : "mystère"}…`;
}
export function choisirAvantageCoup(etat: MatchCoupEtat,
  mode: "renforcer" | "gener", defId: string): void {
  if (etat.phase !== "avantage" || !etat.choixAvantage
    || etat.choixAvantage.gagnant !== "moi")
    throw new Error("Aucun avantage à choisir.");
  const options = mode === "renforcer"
    ? etat.choixAvantage.renforcer : etat.choixAvantage.gener;
  if (!options.includes(defId)) throw new Error("Carte non proposée.");
  appliquerChoixAvantage(etat, "moi", mode, defId);
  etat.choixAvantage = null;
  etat.phase = "pose";
}

// --- Actions ------------------------------------------------------------------
export interface CiblePose {
  zone?: number; carteId?: string; bancId?: string;
}
function appliquerAction(etat: MatchCoupEtat, cote: Cote,
  action: ActionEnMain, cible: CiblePose): string {
  const joueur = etat[cote];
  const adverse = etat[cote === "moi" ? "ia" : "moi"];
  const zonesMiennes = cote === "moi" ? etat.zonesMoi : etat.zonesIa;
  const zonesAdverses = cote === "moi" ? etat.zonesIa : etat.zonesMoi;
  const def = definitionAction(action.defId)!;
  const zone = def.zoneFixe ?? cible.zone;
  const effetZone = (z: number, valeur: number) => {
    etat.effets.push({ id: uid("effet"), cote, zone: z, valeur,
      source: def.nom, actionUid: action.uid });
  };
  const entreeAdverse = () => {
    for (let z = 0; z < 3; z++) {
      const e = zonesAdverses[z].find(x => x.carte.carteId === cible.carteId);
      if (e) return e;
    }
    return null;
  };
  switch (def.id) {
    case "pressing-haut": {
      if (zone === undefined) throw new Error("Choisis une zone.");
      const mene = totalZone(etat, cote, zone)
        < totalZone(etat, cote === "moi" ? "ia" : "moi", zone);
      effetZone(zone, 4);
      if (mene) joueur.bonusEnergieProchain += 1;
      return `Pressing haut : +4 en ${ZONES_COUP[zone].toLowerCase()}${mene ? ", +1 énergie au temps suivant" : ""}.`;
    }
    case "mur": effetZone(0, 4); return "Mur : +4 en défense.";
    case "maestro": {
      effetZone(1, 3);
      if (joueur.pioche.length) joueur.main.push(joueur.pioche.shift()!);
      return "Maestro : +3 au milieu et une carte piochée.";
    }
    case "centre-parfait": {
      const lie = zonesMiennes[2].some(e =>
        e.carte.posteCode === "A"
        && collectifCarte(joueur.equipe, e.carte,
          e.carte.slotIndex ?? 0).losanges >= 2);
      effetZone(2, lie ? 5 : 3);
      return `Centre parfait : +${lie ? 5 : 3} en attaque.`;
    }
    case "collectif": {
      if (zone === undefined) throw new Error("Choisis une zone.");
      const entrees = zonesMiennes[zone];
      let liens = 0;
      for (let i = 0; i < entrees.length; i++)
        for (let j = i + 1; j < entrees.length; j++)
          if (ententePaire(entrees[i].carte, entrees[j].carte) >= 2) liens++;
      const valeur = Math.min(4, liens);
      effetZone(zone, valeur);
      return `Collectif : +${valeur} en ${ZONES_COUP[zone].toLowerCase()}.`;
    }
    case "second-souffle":
      return "Second souffle : +2 énergie ce temps-ci.";
    case "remplacement-eclair": {
      const i = joueur.banc.findIndex(c => c.carteId === cible.bancId);
      if (i < 0) throw new Error("Choisis un remplaçant.");
      const [carte] = joueur.banc.splice(i, 1);
      joueur.main.push(carte);
      joueur.remplacementsEclair.push(carte.carteId);
      return `${carte.joueur} entre dans ta main.`;
    }
    case "changement-aile": {
      let trouvee: EntreeZone | null = null;
      for (let z = 0; z < 3; z++) {
        const e = zonesMiennes[z].find(x => x.carte.carteId === cible.carteId);
        if (e) { trouvee = e; break; }
      }
      if (!trouvee || zone === undefined
        || Math.abs(zone - trouvee.zone) !== 1)
        throw new Error("Choisis une de tes cartes et une zone voisine.");
      if (zonesMiennes[zone].length >= MAX_CARTES_ZONE)
        throw new Error("Zone pleine.");
      zonesMiennes[trouvee.zone] = zonesMiennes[trouvee.zone]
        .filter(e => e !== trouvee);
      trouvee.zone = zone;
      zonesMiennes[zone].push(trouvee);
      return `${trouvee.carte.joueur} change de zone.`;
    }
    case "lecture-du-jeu":
      joueur.lectureDuJeuTemps = etat.temps;
      return "Lecture du jeu : tu vois la prochaine carte adverse.";
    case "carton-jaune": {
      const e = entreeAdverse();
      if (!e) throw new Error("Choisis une carte adverse.");
      e.sansBonusJusquaTemps = etat.temps <= 4 ? 4 : 8;
      return `Carton jaune pour ${e.carte.joueur} : plus de bonus jusqu'à la fin de la mi-temps.`;
    }
    case "fatigue":
      adverse.fatigueProchaineCarte = true;
      return "Fatigue : la première carte adverse du temps suivant coûte +1.";
    case "hors-jeu": {
      if (zone === undefined || !zonesAdverses[zone].length)
        throw new Error("Choisis une zone avec une carte adverse.");
      const e = zonesAdverses[zone][zonesAdverses[zone].length - 1];
      e.sansBonusJusquaTemps = 8;
      return `Hors-jeu : ${e.carte.joueur} perd ses bonus de lien et de leader.`;
    }
    case "brouillard":
      adverse.brouillardTemps = etat.temps + 1;
      return "Brouillard : les totaux seront cachés pour l'adversaire au temps suivant.";
    case "marquage-serre": {
      const e = entreeAdverse();
      if (!e) throw new Error("Choisis une carte adverse.");
      e.sansBonusJusquaTemps = Math.max(
        e.sansBonusJusquaTemps ?? 0, etat.temps);
      return `Marquage serré sur ${e.carte.joueur} : aucun bonus ce temps-ci.`;
    }
    case "var": {
      const derniere = adverse.derniereAction;
      const effets = derniere ? etat.effets.filter(e =>
        e.actionUid === derniere.uid && !e.annule) : [];
      if (!derniere || !effets.length)
        throw new Error("Aucune action adverse à annuler.");
      effets.forEach(e => { e.annule = true; });
      adverse.derniereAction = undefined;
      return `VAR : « ${derniere.nom} » est annulée.`;
    }
    case "temps-mort":
      adverse.piocheMoinsProchain = true;
      return "Temps mort adverse : il piochera une carte de moins.";
    case "mauvais-rebond": {
      if (zone === undefined || !zonesAdverses[zone].length)
        throw new Error("Choisis une zone avec une carte adverse.");
      const e = zonesAdverses[zone][zonesAdverses[zone].length - 1];
      e.malus -= 3;
      return `Mauvais rebond : ${e.carte.joueur} perd 3 de force.`;
    }
    case "public-hostile": {
      if (zone === undefined) throw new Error("Choisis une zone.");
      const leaders = zonesAdverses[zone].filter(e =>
        adverse.equipe.leaders.includes(e.carte.carteId)).length;
      const valeur = -Math.min(4, leaders * 2);
      effetZone(zone, 0); // trace pour la VAR
      etat.effets.push({ id: uid("effet"), cote: cote === "moi" ? "ia" : "moi",
        zone, valeur, source: def.nom, actionUid: action.uid });
      return `Public hostile : ${valeur} en ${ZONES_COUP[zone].toLowerCase()}.`;
    }
    default: throw new Error("Action inconnue.");
  }
}

// --- Ordinateur -----------------------------------------------------------------
function posesOrdinateur(etat: MatchCoupEtat,
  aleatoire: () => number, budgetMax: number):
  { carte: CarteCoup; zone: number }[] {
  const ia = etat.ia;
  // Entrée de remplaçant : si la main est faible et le banc fort.
  if (TEMPS_ENTREE_BANC.includes(etat.temps) && !ia.entreCeTemps
    && ia.entreesBanc < MAX_ENTREES_BANC && ia.banc.length
    && aleatoire() < 0.75) {
    const meilleur = [...ia.banc].sort((a, b) =>
      forceBase(b) - forceBase(a))[0];
    ia.banc = ia.banc.filter(c => c !== meilleur);
    ia.main.push(meilleur);
    ia.entreesBanc++; ia.entreCeTemps = true;
  }
  let budget = budgetMax;
  const poses: { carte: CarteCoup; zone: number }[] = [];
  const zonesSimulees = etat.zonesIa.map(z => [...z]);
  for (;;) {
    let meilleur: { carte: CarteCoup; zone: number; gain: number;
      cout: number } | null = null;
    for (const carte of ia.main) {
      if (poses.some(p => p.carte.carteId === carte.carteId)) continue;
      const cout = coutEffectif(etat, "ia", carte, poses.length);
      if (cout > budget) continue;
      for (let zone = 0; zone < 3; zone++) {
        if (zonesSimulees[zone].length >= MAX_CARTES_ZONE) continue;
        const entree: EntreeZone = { carte, zone, temps: etat.temps, malus: 0 };
        const avant = totalZone(etat, "ia", zone,
          zonesSimulees[zone].filter(e => !etat.zonesIa[zone].includes(e)));
        const apres = totalZone(etat, "ia", zone,
          [...zonesSimulees[zone].filter(e => !etat.zonesIa[zone].includes(e)),
            entree]);
        const ecartAvant = avant - totalZone(etat, "moi", zone);
        const ecartApres = apres - totalZone(etat, "moi", zone);
        const gain = (Math.tanh(ecartApres / 6) - Math.tanh(ecartAvant / 6)) * 10
          + (apres - avant) * 0.25 - cout * 0.35 + aleatoire() * 0.8;
        if (!meilleur || gain > meilleur.gain)
          meilleur = { carte, zone, gain, cout };
      }
    }
    if (!meilleur || meilleur.gain < 0.4) break;
    poses.push({ carte: meilleur.carte, zone: meilleur.zone });
    zonesSimulees[meilleur.zone].push({ carte: meilleur.carte,
      zone: meilleur.zone, temps: etat.temps, malus: 0 });
    budget -= meilleur.cout;
  }
  return poses;
}
function actionOrdinateur(etat: MatchCoupEtat,
  aleatoire: () => number): { action: ActionEnMain; cible: CiblePose } | null {
  const ia = etat.ia;
  const abordables = ia.actions.filter(a =>
    (definitionAction(a.defId)?.cout ?? 99) <= ia.energie);
  if (!abordables.length || aleatoire() < 0.25) return null;
  const action = abordables[Math.floor(aleatoire() * abordables.length)];
  const def = definitionAction(action.defId)!;
  const cible: CiblePose = {};
  if (def.cible === "zone") {
    const zones = [0, 1, 2].filter(z => def.cote === "gener"
      ? etat.zonesMoi[z].length > 0 : true);
    if (!zones.length) return null;
    cible.zone = zones.sort((a, b) =>
      (totalZone(etat, "moi", b) - totalZone(etat, "ia", b))
      - (totalZone(etat, "moi", a) - totalZone(etat, "ia", a)))[0];
  } else if (def.cible === "carte-adverse") {
    const entrees = etat.zonesMoi.flat();
    if (!entrees.length) return null;
    cible.carteId = entrees.sort((a, b) =>
      forceEntree(etat, "moi", b) - forceEntree(etat, "moi", a))[0]
      .carte.carteId;
  } else if (def.cible === "carte-mienne") {
    const entrees = etat.zonesIa.flat().filter(e => e.zone !== 1);
    if (!entrees.length) return null;
    cible.carteId = entrees[0].carte.carteId;
    cible.zone = 1;
  } else if (def.cible === "banc") {
    if (!ia.banc.length) return null;
    cible.bancId = [...ia.banc].sort((a, b) =>
      forceBase(b) - forceBase(a))[0].carteId;
  }
  return { action, cible };
}

// --- Jouer un temps ---------------------------------------------------------------
export interface PoseCoup { carteId: string; zone: number }
export interface ActionPosee { uid: string; cible: CiblePose }
export function jouerTempsCoup(etat: MatchCoupEtat, entree: {
  poses: PoseCoup[]; action?: ActionPosee | null; entreeBancId?: string | null;
}, pool: CarteCoup[], aleatoire: () => number = Math.random,
  maintenant: number = Date.now()): void {
  if (etat.phase !== "pose") throw new Error("Ce n'est pas le moment de poser.");
  const moi = etat.moi;
  // Entrée de remplaçant (gratuite, 1 par temps, temps 3 à 7, max 5).
  let carteEntree: CarteCoup | null = null;
  if (entree.entreeBancId) {
    if (!TEMPS_ENTREE_BANC.includes(etat.temps))
      throw new Error("Les remplaçants entrent aux temps 3 à 7.");
    if (moi.entreCeTemps || moi.entreesBanc >= MAX_ENTREES_BANC)
      throw new Error("Plus d'entrée de remplaçant possible.");
    carteEntree = moi.banc.find(c => c.carteId === entree.entreeBancId) ?? null;
    if (!carteEntree) throw new Error("Remplaçant introuvable.");
  }
  const mainDisponible = carteEntree
    ? [...moi.main, carteEntree] : moi.main;
  const poses: { carte: CarteCoup; zone: number }[] = [];
  const vus = new Set<string>();
  for (const p of entree.poses) {
    const carte = mainDisponible.find(c => c.carteId === p.carteId);
    if (!carte || vus.has(carte.carteId) || ![0, 1, 2].includes(p.zone))
      throw new Error("Pose invalide.");
    vus.add(carte.carteId);
    poses.push({ carte, zone: p.zone });
  }
  for (let z = 0; z < 3; z++)
    if (etat.zonesMoi[z].length + poses.filter(p => p.zone === z).length
      > MAX_CARTES_ZONE)
      throw new Error("4 cartes maximum par zone.");
  let action: ActionEnMain | null = null;
  let defAction: DefinitionAction | null = null;
  if (entree.action) {
    action = moi.actions.find(a => a.uid === entree.action!.uid) ?? null;
    if (!action) throw new Error("Carte action introuvable.");
    defAction = definitionAction(action.defId);
  }
  const budget = moi.energie + (defAction?.id === "second-souffle" ? 2 : 0);
  const coutPoses = poses.reduce((s, p, i) =>
    s + coutEffectif(etat, "moi", p.carte, i), 0);
  const coutTotal = coutPoses + (defAction?.cout ?? 0);
  if (coutTotal > budget)
    throw new Error(`Énergie insuffisante : ${coutTotal} pour ${budget}.`);

  // L'ordinateur décide sans voir les poses de ce temps, et paie son
  // action dans la même énergie que ses poses.
  const actionIa = actionOrdinateur(etat, aleatoire);
  const posesIa = posesOrdinateur(etat, aleatoire, etat.ia.energie
    - (actionIa ? definitionAction(actionIa.action.defId)!.cout : 0));
  const coutIa = posesIa.reduce((s, p, i) =>
    s + coutEffectif(etat, "ia", p.carte, i), 0)
    + (actionIa ? definitionAction(actionIa.action.defId)!.cout : 0);

  // Application : entrée banc, poses des deux côtés, puis actions.
  if (carteEntree) {
    moi.banc = moi.banc.filter(c => c !== carteEntree);
    moi.main.push(carteEntree);
    moi.entreesBanc++; moi.entreCeTemps = true;
  }
  for (const p of poses) {
    etat.zonesMoi[p.zone].push({ carte: p.carte, zone: p.zone,
      temps: etat.temps, malus: 0 });
    moi.main = moi.main.filter(c => c.carteId !== p.carte.carteId);
    if (moi.tactique === "super-sub" && etat.temps >= 5
      && moi.equipe.remplacants.some(c => c.carteId === p.carte.carteId))
      moi.superSubUtilise = true;
  }
  for (const p of posesIa) {
    etat.zonesIa[p.zone].push({ carte: p.carte, zone: p.zone,
      temps: etat.temps, malus: 0 });
    etat.ia.main = etat.ia.main.filter(c => c.carteId !== p.carte.carteId);
  }
  etat.dernieresPosesIa = posesIa;
  const messages: string[] = [];
  if (action && defAction) {
    messages.push(appliquerAction(etat, "moi", action,
      entree.action!.cible ?? {}));
    moi.actions = moi.actions.filter(a => a.uid !== action!.uid);
    moi.derniereAction = { uid: action.uid, defId: defAction.id,
      nom: defAction.nom };
  }
  if (actionIa) {
    try {
      const defIa = definitionAction(actionIa.action.defId)!;
      const msg = appliquerAction(etat, "ia", actionIa.action,
        actionIa.cible);
      etat.ia.actions = etat.ia.actions
        .filter(a => a.uid !== actionIa.action.uid);
      etat.ia.derniereAction = { uid: actionIa.action.uid,
        defId: defIa.id, nom: defIa.nom };
      messages.push(`L'ordinateur joue ${defIa.nom} : ${msg}`);
    } catch { /* action IA devenue impossible : elle la garde */ }
  }
  // Report d'énergie : 1 maximum.
  moi.report = Math.min(1, Math.max(0, moi.energie - coutTotal));
  etat.ia.report = Math.min(1, Math.max(0, etat.ia.energie - coutIa));
  // Fatigue : celle de ce temps est consommée ; une nouvelle carte
  // Fatigue jouée ce temps s'appliquera au temps suivant.
  if (defAction?.id !== "fatigue") etat.ia.fatigueProchaineCarte = false;
  if (!actionIa
    || definitionAction(actionIa.action.defId)?.id !== "fatigue")
    moi.fatigueProchaineCarte = false;
  // Pioche : main ramenée à 4 (3 si temps mort adverse).
  for (const j of [moi, etat.ia]) {
    const cibleMain = j.piocheMoinsProchain ? 3 : 4;
    j.piocheMoinsProchain = false;
    while (j.main.length < cibleMain && j.pioche.length)
      j.main.push(j.pioche.shift()!);
  }
  // Buts aux temps 4 et 8.
  if (etat.temps === 4 || etat.temps === 8) {
    const controle = zonesControlees(etat);
    const butsMoi = controle.filter(z => z.controle === "moi").length;
    const butsIa = controle.filter(z => z.controle === "ia").length;
    etat.butsMoi += butsMoi; etat.butsIa += butsIa;
    messages.push(etat.temps === 4
      ? `Mi-temps : ${butsMoi} but${butsMoi > 1 ? "s" : ""} pour toi, ${butsIa} pour l'ordinateur.`
      : `Fin du match : ${butsMoi} but${butsMoi > 1 ? "s" : ""} pour toi, ${butsIa} pour l'ordinateur.`);
  }
  etat.message = messages.join(" ") || null;
  if (etat.temps === 8) {
    etat.fini = true; etat.phase = "termine";
    const totalMoi = [0, 1, 2].reduce((s, z) => s + totalZone(etat, "moi", z), 0);
    const totalIa = [0, 1, 2].reduce((s, z) => s + totalZone(etat, "ia", z), 0);
    const verdict = etat.butsMoi !== etat.butsIa
      ? Math.sign(etat.butsMoi - etat.butsIa)
      : Math.sign(totalMoi - totalIa);
    etat.resultat = verdict > 0 ? "victoire" : verdict < 0 ? "defaite" : "nul";
    etat.gain = verdict > 0 ? 2 : verdict === 0 ? 1 : 0;
    return;
  }
  if (etat.temps === 4) {
    etat.phase = "tactique";
    etat.message = `${etat.message ?? ""} Choisis ta tactique de seconde mi-temps.`.trim();
    return;
  }
  etat.temps++;
  demarrerTemps(etat, pool, aleatoire, maintenant);
}
export function choisirTactiqueCoup(etat: MatchCoupEtat, tactique: string,
  pool: CarteCoup[], aleatoire: () => number = Math.random,
  maintenant: number = Date.now()): void {
  if (etat.phase !== "tactique") throw new Error("Pas de tactique à choisir.");
  if (!TACTIQUES.some(t => t.id === tactique))
    throw new Error("Tactique inconnue.");
  etat.moi.tactique = tactique;
  etat.ia.tactique = TACTIQUES[
    Math.floor(aleatoire() * TACTIQUES.length)].id;
  etat.temps = 5;
  demarrerTemps(etat, pool, aleatoire, maintenant);
  const nomIa = TACTIQUES.find(t => t.id === etat.ia.tactique)?.nom;
  etat.message = `Tactiques révélées : l'ordinateur joue « ${nomIa} ». `
    + (etat.message ?? "");
}

// --- Vue client (secrets retirés) ----------------------------------------------
export function vueMatchCoup(etat: MatchCoupEtat, totalPoints: number) {
  const brouillard = etat.moi.brouillardTemps === etat.temps;
  const zones = [0, 1, 2].map(z => ({
    zone: z,
    moi: etat.zonesMoi[z].map(e => ({ carte: e.carte,
      force: forceEntree(etat, "moi", e), temps: e.temps })),
    adversaire: etat.zonesIa[z].map(e => ({ carte: e.carte,
      force: forceEntree(etat, "ia", e), temps: e.temps })),
    totalMoi: brouillard ? null : totalZone(etat, "moi", z),
    totalAdversaire: brouillard ? null : totalZone(etat, "ia", z),
    max: MAX_CARTES_ZONE,
  }));
  const lecture = etat.moi.lectureDuJeuTemps === etat.temps;
  return {
    temps: etat.temps, phase: etat.phase,
    energie: etat.moi.energie,
    energieProchainTemps: etat.temps < 8
      ? ENERGIE_TEMPS[etat.temps] : null,
    butsMoi: etat.butsMoi, butsIa: etat.butsIa,
    zones, brouillard,
    main: etat.moi.main,
    prochaine: etat.moi.pioche[0] ?? null,
    piocheRestante: etat.moi.pioche.length,
    banc: etat.moi.banc,
    entreesBanc: etat.moi.entreesBanc,
    peutEntrerBanc: TEMPS_ENTREE_BANC.includes(etat.temps)
      && !etat.moi.entreCeTemps
      && etat.moi.entreesBanc < MAX_ENTREES_BANC,
    actions: etat.moi.actions.map(a => ({
      ...a, definition: definitionAction(a.defId),
    })),
    equipe: etat.moi.equipe,
    collectif: collectifTotal(etat.moi.equipe),
    valeur: valeurEquipe(etat.moi.equipe),
    division: divisionValeur(valeurEquipe(etat.moi.equipe)),
    tactique: etat.moi.tactique ?? null,
    tactiqueIa: etat.temps >= 5 ? etat.ia.tactique ?? null : null,
    fatigue: etat.moi.fatigueProchaineCarte,
    mainAdversaire: etat.ia.main.length,
    actionsAdversaire: lecture ? etat.ia.actions.length : null,
    prochaineAdversaire: lecture ? etat.ia.pioche[0] ?? null : null,
    dernieresPosesIa: etat.dernieresPosesIa,
    question: etat.question ? {
      type: etat.question.generee.type,
      question: etat.question.generee.question,
      reponses: etat.question.generee.reponses,
      sujetMoi: etat.question.sujetMoi,
      sujetIa: etat.question.sujetIa,
      debut: etat.question.debut,
      secondes: SECONDES_QUESTION,
      resultat: etat.question.resultat ?? null,
    } : null,
    choixAvantage: etat.choixAvantage && etat.phase === "avantage" ? {
      explication: etat.choixAvantage.explication,
      renforcer: etat.choixAvantage.renforcer
        .map(id => definitionAction(id)),
      gener: etat.choixAvantage.gener.map(id => definitionAction(id)),
    } : null,
    message: etat.message,
    fini: etat.fini, resultat: etat.resultat, gain: etat.gain,
    totalPoints,
  };
}
export type VueMatchCoup = ReturnType<typeof vueMatchCoup>;
