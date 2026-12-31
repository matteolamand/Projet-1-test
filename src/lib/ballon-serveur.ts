// Mini-jeu « Le ballon » côté serveur (étape 1 : ordinateur).
// Le serveur fait foi pour tout : composition validée contre la
// collection réelle, notes recalculées, questions tirées dans le
// catalogue quiz-serveur (jamais importé côté client, bonne réponse
// jamais envoyée avant la révélation), chronos vérifiés sur les
// timestamps serveur (choix 8 s, question 15 s, révélation 4 s),
// choix et réponse de l'ordinateur secrets jusqu'à la révélation,
// récompenses idempotentes (3 matchs récompensés par jour maximum).
import { ObjectId, type Db } from "mongodb";
import { ALBUMS } from "./albums";
import {
  FORMATIONS, MATCHS_RECOMPENSES_PAR_JOUR, MODES_BALLON,
  POINTS_CLASSEMENT, QUESTIONS_PAR_MATCH, SECONDES_CHOIX,
  SECONDES_QUESTION, SECONDES_REVELATION,
  choixOrdinateur, choixParDefaut, divisionBallon, estFormation,
  estNiveauBallon, famillePoste, noteJoueur, notesEquipe, resoudreManche,
  type CategorieQuestion, type FormationId, type JoueurEquipe,
  type NiveauBallon, type StatutBallon,
} from "./ballon";
import { categorieTirageCarte, SAISON_ACTUELLE } from "./config-jeu";
import { niveauCarteClassement, estCompteTest } from "./classement-serveur";
import { crediterCoins } from "./coins-serveur";
import { crediterMiniJeu } from "./points-serveur";
import { jourParis } from "./packs-serveur";
import { ballonDorJoueur } from "./rarete-sources";
import { TYPES_QUESTION, genererQuestionBallon, phraseContexte,
  type QuestionBallonGeneree } from "./ballon-questions";
import type { CarteAlbum } from "./cartes-ldc";

export class ErreurBallon extends Error {
  statut: number;
  constructor(message: string, statut = 400) {
    super(message);
    this.statut = statut;
  }
}

// --- Cartes : statut, niveau réel, collection ------------------------------
// Statut = categorieTirage de la carte (mapping albums spéciaux de
// config-jeu : icones→Icône, stars-signees→Star, coachs→Confirmé),
// sauf le rang 1 du Ballon d'Or 2026 (rarete-sources) = Légende.
// Niveau = niveau réel retenu du classement : max(seuil d'exemplaires,
// niveau stocké après améliorations, niveau fixe des albums spéciaux).
const CARTES_PAR_ID = new Map<string, CarteAlbum>();
for (const album of ALBUMS) if (album.actif)
  for (const c of album.cartes) CARTES_PAR_ID.set(c.id, c);

export function statutCarte(carte: CarteAlbum): StatutBallon {
  if (ballonDorJoueur(carte.joueur, carte.info?.nomComplet)?.rang === 1)
    return "legende";
  const cat = categorieTirageCarte(carte.album, carte.categorieTirage);
  return (["effectif", "confirme", "star", "icone"].includes(cat)
    ? cat : "effectif") as StatutBallon;
}

// "1,80 m" → 180. Absente ou illisible = undefined (question off).
function parseTailleCm(taille?: string): number | undefined {
  const m = taille?.match(/(\d)[,.](\d{2})/);
  return m ? Number(m[1]) * 100 + Number(m[2]) : undefined;
}

export function joueurDepuisCarte(carte: CarteAlbum,
  niveauCarte: number): JoueurEquipe {
  return {
    carteId: carte.id, joueur: carte.joueur, club: carte.club,
    pays: carte.info?.nationalite, poste: carte.poste ?? carte.info?.poste,
    statut: statutCarte(carte), niveauCarte,
    photo: carte.photo, numeroMaillot: carte.numeroMaillot,
    album: carte.album,
    dateNaissance: carte.info?.dateNaissance,
    tailleCm: parseTailleCm(carte.info?.taille),
    carriereClubs: carte.info?.carriere?.map(e => e.club),
  };
}

export async function collectionBallon(db: Db,
  email: string): Promise<JoueurEquipe[]> {
  const docs = await db.collection("exemplaires").find({ email }).toArray();
  const joueurs: JoueurEquipe[] = [];
  for (const d of docs) {
    if (d.saison && d.saison !== SAISON_ACTUELLE) continue;
    if (!(d.nombre >= 1)) continue;
    const carte = CARTES_PAR_ID.get(d.carteId);
    if (carte) joueurs.push(joueurDepuisCarte(carte,
      niveauCarteClassement(d)));
  }
  return joueurs;
}

// Suggestion de composition : meilleur 11 glouton poste par poste
// (note sans collectif), pour démarrer vite ; modifiable ensuite.
function suggererEquipe(collection: JoueurEquipe[],
  formation: FormationId): string[] {
  const restants = [...collection];
  const choisis: string[] = [];
  for (const poste of FORMATIONS[formation]) {
    let meilleur: JoueurEquipe | null = null;
    let meilleureNote = -Infinity;
    for (const j of restants) {
      const note = noteJoueur(j, poste.ligne, 0).note;
      if (note > meilleureNote) { meilleureNote = note; meilleur = j; }
    }
    if (!meilleur) break;
    choisis.push(meilleur.carteId);
    restants.splice(restants.indexOf(meilleur), 1);
  }
  return choisis;
}

async function validerEquipe(db: Db, email: string,
  formation: unknown, carteIds: unknown):
  Promise<{ formation: FormationId; equipe: JoueurEquipe[] }> {
  if (!estFormation(formation))
    throw new ErreurBallon("Formation inconnue.");
  if (!Array.isArray(carteIds) || carteIds.length !== 11
    || carteIds.some(c => typeof c !== "string")
    || new Set(carteIds).size !== 11)
    throw new ErreurBallon("Il faut 11 cartes différentes.");
  const collection = await collectionBallon(db, email);
  if (collection.length < 11)
    throw new ErreurBallon(
      `Il te faut au moins 11 cartes dans ta collection pour jouer `
      + `(tu en as ${collection.length}). Ouvre des packs pour compléter ton équipe.`);
  const parId = new Map(collection.map(j => [j.carteId, j]));
  const equipe = carteIds.map(id => parId.get(id as string));
  if (equipe.some(j => !j))
    throw new ErreurBallon(
      "Une carte de l'équipe n'est plus dans ta collection.");
  return { formation, equipe: equipe as JoueurEquipe[] };
}

export async function enregistrerEquipeBallon(db: Db, email: string,
  formation: unknown, carteIds: unknown) {
  const valide = await validerEquipe(db, email, formation, carteIds);
  await db.collection("ballon_equipes").updateOne({ email },
    { $set: { email, formation: valide.formation,
        carteIds: valide.equipe.map(j => j.carteId), maj: new Date() } },
    { upsert: true });
  return { formation: valide.formation,
    carteIds: valide.equipe.map(j => j.carteId) };
}

// Pool de leurres plausibles pour les questions liées aux joueurs :
// toutes les cartes des albums actifs (hors Coachs).
let POOL_QUESTIONS: JoueurEquipe[] | null = null;
function poolQuestions(): JoueurEquipe[] {
  if (!POOL_QUESTIONS) {
    POOL_QUESTIONS = [];
    for (const album of ALBUMS) {
      if (!album.actif || album.id === "coachs") continue;
      for (const carte of album.cartes)
        POOL_QUESTIONS.push(joueurDepuisCarte(carte, 1));
    }
  }
  return POOL_QUESTIONS;
}

// --- Équipe de l'ordinateur -------------------------------------------------
// 11 cartes plausibles des albums actifs (hors album Coachs : ce sont
// des entraîneurs), même formation que le joueur, notes comparables
// poste par poste : pour chaque poste, la carte dont la note (au même
// niveau de carte que le titulaire adverse) est la plus proche de
// celle du joueur, avec un léger hasard. Aucun joueur en double, et
// aucun nom déjà dans le 11 du joueur.
function equipeOrdinateur(formation: FormationId,
  equipeJoueur: JoueurEquipe[], notesJoueur: number[],
  aleatoire: () => number): JoueurEquipe[] {
  const nomsJoueur = new Set(equipeJoueur.map(j =>
    j.joueur.toLowerCase()));
  const pool: JoueurEquipe[] = [];
  const vus = new Set<string>();
  for (const album of ALBUMS) {
    if (!album.actif || album.id === "coachs") continue;
    for (const carte of album.cartes) {
      const cle = carte.joueur.toLowerCase();
      if (vus.has(cle) || nomsJoueur.has(cle)) continue;
      vus.add(cle);
      pool.push(joueurDepuisCarte(carte, 1));
    }
  }
  const utilises = new Set<string>();
  return FORMATIONS[formation].map((poste, i) => {
    const niveau = equipeJoueur[i].niveauCarte;
    let meilleur: JoueurEquipe | null = null;
    let meilleurScore = Infinity;
    for (const candidat of pool) {
      if (utilises.has(candidat.carteId)) continue;
      if (famillePoste(candidat.poste) !== poste.ligne) continue;
      const note = noteJoueur({ ...candidat, niveauCarte: niveau },
        poste.ligne, 0).note;
      const score = Math.abs(note - notesJoueur[i]) + aleatoire() * 4;
      if (score < meilleurScore) { meilleurScore = score; meilleur = candidat; }
    }
    // Repli (ne devrait pas arriver : les albums actifs sont fournis).
    if (!meilleur) meilleur = pool.find(c => !utilises.has(c.carteId))!;
    utilises.add(meilleur.carteId);
    return { ...meilleur, niveauCarte: niveau };
  });
}

// --- Match ------------------------------------------------------------------
type Phase = "choix" | "question" | "revelation" | "termine";
type QuestionMatch = QuestionBallonGeneree;
interface MancheHistorique {
  manche: number; categorie: CategorieQuestion;
  indexMoi: number; indexIA: number;
  justeMoi: boolean; justeIA: boolean;
  forceMoi: number; forceIA: number;
  bonneReponse: string; question: string; explication?: string;
  cible?: string; contexte?: string;
  gagnant: "moi" | "adversaire" | null;
  but: "moi" | "adversaire" | null; positionApres: number;
  raison: string;
}
interface MatchBallon {
  _id: ObjectId; email: string; niveau: NiveauBallon;
  formation: FormationId; equipe: JoueurEquipe[]; notesMoi: number[];
  equipeIA: JoueurEquipe[]; notesIA: number[];
  questions?: QuestionMatch[]; questionIds: string[];
  typesManches?: CategorieQuestion[];
  questionActuelle?: QuestionMatch | null;
  compteursQuestions?: { moi: number; adversaire: number };
  manche: number; position: number; butsMoi: number; butsIA: number;
  phase: Phase; debutPhase: number;
  utilisesMoi: number[]; utilisesIA: number[];
  choixMoi: number | null; choixIA: number | null;
  reponseMoi: { choix: number; juste: boolean; tempsMs: number | null } | null;
  reponseIA: { juste: boolean; tempsMs: number } | null;
  historique: MancheHistorique[];
  statut: "en-cours" | "termine" | "abandonne";
  resultat?: "victoire" | "nul" | "defaite";
  pointsClassement?: number;
  recompenses?: { recompense: boolean; coins: number;
    packsBonus: number; pointsCommuns: number };
  jourRecompense?: string;
  creeLe: Date; termineLe?: Date;
  [cle: string]: unknown;
}

const collMatchs = (db: Db) => db.collection("ballon_matchs");

async function chargerMatch(db: Db, email: string,
  id?: string): Promise<MatchBallon | null> {
  const filtre = id && ObjectId.isValid(id)
    ? { _id: new ObjectId(id), email }
    : { email, statut: "en-cours" };
  return await collMatchs(db).findOne(filtre) as MatchBallon | null;
}

function commencerManche(m: MatchBallon, maintenant: number,
  aleatoire: () => number) {
  m.phase = "choix";
  m.debutPhase = maintenant;
  m.choixMoi = null;
  m.reponseMoi = null;
  m.reponseIA = null;
  const restantsIA = m.equipeIA.map((_, i) => i)
    .filter(i => !m.utilisesIA.includes(i));
  // Choix secret de l'ordinateur, décidé dès le début de la manche et
  // jamais envoyé au client avant la révélation.
  m.choixIA = choixOrdinateur(m.notesIA, restantsIA, m.position,
    m.manche, aleatoire);
}

function reveler(m: MatchBallon, maintenant: number) {
  const q = m.questionActuelle ?? m.questions![m.manche];
  const indexMoi = m.choixMoi!;
  const indexIA = m.choixIA!;
  const r = resoudreManche({
    position: m.position,
    noteMoi: m.notesMoi[indexMoi], noteAdversaire: m.notesIA[indexIA],
    justeMoi: !!m.reponseMoi?.juste, justeAdversaire: !!m.reponseIA?.juste,
    tempsMoiMs: m.reponseMoi?.tempsMs ?? null,
    tempsAdversaireMs: m.reponseIA?.tempsMs ?? null,
  });
  if (r.but === "moi") m.butsMoi++;
  if (r.but === "adversaire") m.butsIA++;
  m.position = r.nouvellePosition;
  m.historique.push({
    manche: m.manche, categorie: q.type, indexMoi, indexIA,
    justeMoi: !!m.reponseMoi?.juste, justeIA: !!m.reponseIA?.juste,
    forceMoi: r.forceMoi, forceIA: r.forceAdversaire,
    bonneReponse: q.reponses[q.bonne], question: q.question,
    explication: q.explication, cible: q.cible,
    contexte: phraseContexte(m.position,
      m.equipe[indexMoi].joueur, m.equipeIA[indexIA].joueur),
    gagnant: r.gagnant, but: r.but, positionApres: r.nouvellePosition,
    raison: r.raison,
  });
  m.phase = "revelation";
  m.debutPhase = maintenant;
}

async function terminerMatch(db: Db, m: MatchBallon, maintenant: number) {
  m.phase = "termine";
  m.statut = "termine";
  m.termineLe = new Date(maintenant);
  m.resultat = m.butsMoi > m.butsIA ? "victoire"
    : m.butsMoi === m.butsIA ? "nul" : "defaite";
  m.pointsClassement = POINTS_CLASSEMENT[m.resultat];
  await sauvegarder(db, m);
  await crediterRecompenses(db, m);
}

// Récompenses idempotentes : claim conditionnel sur l'absence du champ
// recompenses, clés uniques pour Coins/pack/Points. Plafond documenté :
// 3 matchs récompensés par jour (heure de Paris) ; au-delà, le match
// compte pour le classement mais ne rapporte ni Coins ni pack.
async function crediterRecompenses(db: Db, m: MatchBallon) {
  if (m.recompenses) return;
  const claim = await collMatchs(db).updateOne(
    { _id: m._id, recompenses: { $exists: false } },
    { $set: { recompensesEnCours: true } });
  if (!claim.modifiedCount) {
    const frais = await collMatchs(db).findOne({ _id: m._id });
    if (frais?.recompenses)
      m.recompenses = frais.recompenses as MatchBallon["recompenses"];
    return;
  }
  const jour = jourParis(new Date(m.termineLe ?? Date.now()));
  const dejaRecompenses = await collMatchs(db).countDocuments(
    { email: m.email, jourRecompense: jour,
      "recompenses.recompense": true });
  const mode = MODES_BALLON[m.niveau];
  const recompense = dejaRecompenses < MATCHS_RECOMPENSES_PAR_JOUR;
  const coins = !recompense ? 0
    : m.resultat === "victoire" ? mode.coinsVictoire
    : m.resultat === "nul" ? mode.coinsNul : mode.coinsDefaite;
  const packsBonus = recompense && m.resultat === "victoire"
    ? mode.packsVictoire : 0;
  if (packsBonus)
    await db.collection("bonus_packs").updateOne(
      { cle: `ballon:${String(m._id)}` },
      { $setOnInsert: { email: m.email, nombre: packsBonus,
          source: "ballon", cle: `ballon:${String(m._id)}`,
          date: new Date() } },
      { upsert: true });
  if (coins)
    await crediterCoins(db, m.email, coins, "ballon",
      `Le ballon ${mode.nom.toLowerCase()} (${m.resultat})`,
      `ballon:${String(m._id)}:coins`);
  let pointsCommuns = 0;
  if (recompense && m.resultat === "victoire"
    && mode.pointsCommunsVictoire > 0) {
    const r = await crediterMiniJeu(db, m.email, "Le ballon",
      `ballon:${String(m._id)}`, mode.pointsCommunsVictoire);
    if (r.credite) pointsCommuns = mode.pointsCommunsVictoire;
  }
  m.recompenses = { recompense, coins, packsBonus, pointsCommuns };
  m.jourRecompense = jour;
  await collMatchs(db).updateOne({ _id: m._id },
    { $set: { recompenses: m.recompenses, jourRecompense: jour,
        recompensesEnCours: false } });
  // Score de classement général : 100 victoire / 50 nul / 0 défaite,
  // même échelle /100 que les duels.
  const deja = await db.collection("parties").findOne(
    { email: m.email, jeu: "ballon", ballonId: String(m._id) });
  if (!deja)
    await db.collection("parties").insertOne({
      email: m.email, jeu: "ballon", ballonId: String(m._id),
      niveau: m.niveau,
      score: m.resultat === "victoire" ? 100 : m.resultat === "nul" ? 50 : 0,
      terminee: true, date: new Date(),
    });
}

async function sauvegarder(db: Db, m: MatchBallon) {
  const { _id, ...reste } = m;
  await collMatchs(db).updateOne({ _id }, { $set: reste });
}

// Avance le match si un chrono serveur est écoulé (appelé à chaque
// lecture/action : le client ne peut ni sauter ni prolonger une phase).
async function avancerSiExpire(db: Db, m: MatchBallon,
  maintenant: number, aleatoire: () => number) {
  let garde = 0;
  while (m.statut === "en-cours" && garde++ < 40) {
    if (m.phase === "choix"
      && maintenant >= m.debutPhase + SECONDES_CHOIX * 1000) {
      const restants = m.equipe.map((_, i) => i)
        .filter(i => !m.utilisesMoi.includes(i));
      m.choixMoi = choixParDefaut(m.notesMoi, restants);
      passerQuestion(m, maintenant, aleatoire);
      continue;
    }
    if (m.phase === "question"
      && maintenant >= m.debutPhase + SECONDES_QUESTION * 1000) {
      if (!m.reponseMoi)
        m.reponseMoi = { choix: -1, juste: false, tempsMs: null };
      reveler(m, maintenant);
      continue;
    }
    if (m.phase === "revelation"
      && maintenant >= m.debutPhase + SECONDES_REVELATION * 1000) {
      m.manche++;
      if (m.manche >= QUESTIONS_PAR_MATCH) {
        await terminerMatch(db, m, maintenant);
        return;
      }
      commencerManche(m, maintenant, aleatoire);
      continue;
    }
    break;
  }
  await sauvegarder(db, m);
}

function passerQuestion(m: MatchBallon, maintenant: number,
  aleatoire: () => number) {
  m.utilisesMoi.push(m.choixMoi!);
  m.utilisesIA.push(m.choixIA!);
  // Question générée maintenant, sur les deux joueurs révélés :
  // type annoncé au début de la manche, cible équilibrée sur le
  // match (autant mes joueurs que ceux de l'adversaire, les
  // questions sur les deux comptent pour les deux côtés).
  m.compteursQuestions ??= { moi: 0, adversaire: 0 };
  const type = m.typesManches?.[m.manche]
    ?? TYPES_QUESTION[m.manche % TYPES_QUESTION.length];
  m.questionActuelle = genererQuestionBallon({
    type, moi: m.equipe[m.choixMoi!],
    adversaire: m.equipeIA[m.choixIA!], pool: poolQuestions(),
    compteurs: m.compteursQuestions,
    eviterIds: new Set(m.questionIds), aleatoire,
  });
  m.questionIds.push(m.questionActuelle.id);
  if (m.questionActuelle.cible !== "adversaire")
    m.compteursQuestions.moi++;
  if (m.questionActuelle.cible !== "moi")
    m.compteursQuestions.adversaire++;
  m.phase = "question";
  m.debutPhase = maintenant;
  // Réponse de l'ordinateur : juste avec la probabilité du niveau
  // (45/65/80 %), temps simulé entre 2 et 12 s. Secret jusqu'à la
  // révélation ; le temps ne sert qu'à départager une égalité de force.
  m.reponseIA = {
    juste: aleatoire() < MODES_BALLON[m.niveau].probaJusteIA,
    tempsMs: Math.round(2000 + aleatoire() * 10000),
  };
}

// Vue client : jamais la bonne réponse, jamais le choix/réponse de
// l'ordinateur avant la révélation.
function vueMatch(m: MatchBallon) {
  const q = m.questionActuelle ?? m.questions?.[m.manche];
  const dureePhase = m.phase === "choix" ? SECONDES_CHOIX
    : m.phase === "question" ? SECONDES_QUESTION
    : m.phase === "revelation" ? SECONDES_REVELATION : 0;
  return {
    id: String(m._id), niveau: m.niveau, formation: m.formation,
    equipe: m.equipe, notesMoi: m.notesMoi,
    equipeIA: m.equipeIA, notesIA: m.notesIA,
    manche: Math.min(m.manche, QUESTIONS_PAR_MATCH - 1),
    totalManches: QUESTIONS_PAR_MATCH,
    position: m.position, butsMoi: m.butsMoi, butsIA: m.butsIA,
    phase: m.phase, debutPhase: m.debutPhase, dureePhase,
    categorie: (m.phase === "choix"
      ? m.typesManches?.[m.manche] : q?.type)
      ?? TYPES_QUESTION[m.manche % TYPES_QUESTION.length],
    contexte: m.phase === "question" && m.choixMoi !== null
      && m.choixIA !== null
      ? phraseContexte(m.position, m.equipe[m.choixMoi].joueur,
          m.equipeIA[m.choixIA].joueur) : null,
    // Pendant la question : nom et photo seulement, drapeau, club,
    // numéro et poste cachés (sinon la réponse est sur la carte).
    duelJoueurs: m.phase === "question" && m.choixMoi !== null
      && m.choixIA !== null ? [
        { joueur: m.equipe[m.choixMoi].joueur,
          photo: m.equipe[m.choixMoi].photo ?? null,
          note: m.notesMoi[m.choixMoi] },
        { joueur: m.equipeIA[m.choixIA].joueur,
          photo: m.equipeIA[m.choixIA].photo ?? null,
          note: m.notesIA[m.choixIA] },
      ] : null,
    utilisesMoi: m.utilisesMoi, utilisesIA: m.utilisesIA,
    choixMoi: m.phase === "choix" ? null : m.choixMoi,
    question: m.phase === "question" && q
      ? { question: q.question, reponses: q.reponses } : null,
    derniereManche: m.phase === "revelation" || m.phase === "termine"
      ? m.historique[m.historique.length - 1] ?? null : null,
    historique: m.historique,
    statut: m.statut, resultat: m.resultat ?? null,
    pointsClassement: m.pointsClassement ?? null,
    recompenses: m.recompenses ?? null,
  };
}

export async function demarrerMatchBallon(db: Db, email: string,
  niveau: unknown, maintenant = Date.now(),
  aleatoire: () => number = Math.random) {
  const existant = await chargerMatch(db, email);
  if (existant) {
    await avancerSiExpire(db, existant, maintenant, aleatoire);
    if (existant.statut === "en-cours") return vueMatch(existant);
  }
  if (!estNiveauBallon(niveau))
    throw new ErreurBallon("Niveau inconnu.");
  const sauvegarde = await db.collection("ballon_equipes")
    .findOne({ email });
  if (!sauvegarde)
    throw new ErreurBallon("Compose et enregistre ton équipe d'abord.");
  const { formation, equipe } = await validerEquipe(db, email,
    sauvegarde.formation, sauvegarde.carteIds);
  const notesMoi = notesEquipe(formation, equipe).map(n => n.note);
  const equipeIA = equipeOrdinateur(formation, equipe, notesMoi, aleatoire);
  const notesIA = notesEquipe(formation, equipeIA).map(n => n.note);
  // Anti-répétition : aucune question des 10 derniers matchs du
  // joueur (identifiants des questions générées), ni dans le match.
  const recents = await collMatchs(db).find({ email })
    .sort({ creeLe: -1 }).limit(10).toArray();
  const historiqueIds = recents.flatMap(d =>
    (d.questionIds as string[] | undefined) ?? []);
  // Types annoncés en rotation mélangée : chaque type revient
  // 2 à 3 fois sur les 11 manches.
  const typesManches: CategorieQuestion[] = [];
  while (typesManches.length < QUESTIONS_PAR_MATCH) {
    const cycle = [...TYPES_QUESTION];
    for (let i = cycle.length - 1; i > 0; i--) {
      const j = Math.floor(aleatoire() * (i + 1));
      [cycle[i], cycle[j]] = [cycle[j], cycle[i]];
    }
    typesManches.push(...cycle);
  }
  const m = {
    email, niveau, formation, equipe, notesMoi, equipeIA, notesIA,
    typesManches: typesManches.slice(0, QUESTIONS_PAR_MATCH),
    questionActuelle: null,
    compteursQuestions: { moi: 0, adversaire: 0 },
    questionIds: [...historiqueIds],
    manche: 0, position: 0, butsMoi: 0, butsIA: 0,
    phase: "choix", debutPhase: maintenant,
    utilisesMoi: [], utilisesIA: [],
    choixMoi: null, choixIA: null, reponseMoi: null, reponseIA: null,
    historique: [], statut: "en-cours", creeLe: new Date(maintenant),
  } as unknown as MatchBallon;
  commencerManche(m, maintenant, aleatoire);
  const insertion = await collMatchs(db).insertOne(m as never);
  m._id = insertion.insertedId as ObjectId;
  return vueMatch(m);
}

export async function choisirJoueurBallon(db: Db, email: string,
  index: unknown, maintenant = Date.now(),
  aleatoire: () => number = Math.random) {
  const m = await chargerMatch(db, email);
  if (!m) throw new ErreurBallon("Aucun match en cours.", 404);
  await avancerSiExpire(db, m, maintenant, aleatoire);
  if (m.phase !== "choix")
    throw new ErreurBallon("Le choix est déjà fermé pour cette manche.", 409);
  if (typeof index !== "number" || !Number.isInteger(index)
    || index < 0 || index > 10 || m.utilisesMoi.includes(index))
    throw new ErreurBallon("Joueur déjà utilisé ou inconnu.");
  m.choixMoi = index;
  passerQuestion(m, maintenant, aleatoire);
  await sauvegarder(db, m);
  return vueMatch(m);
}

export async function repondreBallon(db: Db, email: string,
  choix: unknown, maintenant = Date.now(),
  aleatoire: () => number = Math.random) {
  const m = await chargerMatch(db, email);
  if (!m) throw new ErreurBallon("Aucun match en cours.", 404);
  await avancerSiExpire(db, m, maintenant, aleatoire);
  if (m.phase !== "question")
    throw new ErreurBallon("Ce n'est pas le moment de répondre.", 409);
  const q = m.questionActuelle ?? m.questions![m.manche];
  const index = typeof choix === "number" ? choix : -1;
  m.reponseMoi = {
    choix: index,
    juste: index === q.bonne,
    tempsMs: Math.max(0, maintenant - m.debutPhase),
  };
  reveler(m, maintenant);
  await sauvegarder(db, m);
  return vueMatch(m);
}

export async function avancerBallon(db: Db, email: string,
  maintenant = Date.now(), aleatoire: () => number = Math.random) {
  const m = await chargerMatch(db, email);
  if (!m) {
    // Dernier match terminé : l'écran de fin doit survivre à un
    // rechargement de la page.
    const dernier = await collMatchs(db).find({ email })
      .sort({ creeLe: -1 }).limit(1).toArray();
    return dernier[0]?.statut === "termine"
      ? vueMatch(dernier[0] as MatchBallon) : null;
  }
  await avancerSiExpire(db, m, maintenant, aleatoire);
  return vueMatch(m);
}

export async function abandonnerBallon(db: Db, email: string) {
  const m = await chargerMatch(db, email);
  if (m)
    await collMatchs(db).updateOne({ _id: m._id },
      { $set: { statut: "abandonne", termineLe: new Date() } });
  return { abandonne: true };
}

async function pointsClassementJoueur(db: Db, email: string) {
  const docs = await collMatchs(db)
    .find({ email, statut: "termine" }).toArray();
  return docs.reduce((s, d) => s + (d.pointsClassement ?? 0), 0);
}

export async function classementBallon(db: Db, email: string) {
  const [matchs, utilisateurs] = await Promise.all([
    collMatchs(db).find({ statut: "termine" }).toArray(),
    db.collection("utilisateurs").find({},
      { projection: { email: 1, nom: 1 } }).toArray(),
  ]);
  const noms = new Map(utilisateurs.map(u => [u.email, u.nom]));
  const parEmail = new Map<string, { points: number; matchs: number;
    victoires: number; nuls: number; defaites: number }>();
  for (const d of matchs) {
    if (estCompteTest(d.email, noms.get(d.email))) continue;
    const ligne = parEmail.get(d.email)
      ?? { points: 0, matchs: 0, victoires: 0, nuls: 0, defaites: 0 };
    ligne.points += d.pointsClassement ?? 0;
    ligne.matchs++;
    if (d.resultat === "victoire") ligne.victoires++;
    else if (d.resultat === "nul") ligne.nuls++;
    else ligne.defaites++;
    parEmail.set(d.email, ligne);
  }
  const lignes = [...parEmail.entries()]
    .map(([e, l]) => ({ nom: noms.get(e) ?? "Collectionneur",
      ...l, division: divisionBallon(l.points).nom, moi: e === email }))
    .sort((a, b) => b.points - a.points || b.victoires - a.victoires);
  return lignes.slice(0, 20);
}

export async function etatBallon(db: Db, email: string,
  maintenant = Date.now()) {
  const [collection, sauvegarde, points, classement] = await Promise.all([
    collectionBallon(db, email),
    db.collection("ballon_equipes").findOne({ email }),
    pointsClassementJoueur(db, email),
    classementBallon(db, email),
  ]);
  const formation: FormationId = estFormation(sauvegarde?.formation)
    ? sauvegarde.formation : "4-3-3";
  const idsCollection = new Set(collection.map(j => j.carteId));
  const equipeEnregistree = Array.isArray(sauvegarde?.carteIds)
    && sauvegarde.carteIds.length === 11
    && sauvegarde.carteIds.every((id: string) => idsCollection.has(id))
    ? sauvegarde.carteIds as string[] : null;
  const jour = jourParis(new Date(maintenant));
  const recompensesAujourdhui = await collMatchs(db).countDocuments(
    { email, jourRecompense: jour, "recompenses.recompense": true });
  const match = await avancerBallon(db, email, maintenant);
  return {
    connecte: true,
    collection,
    formation,
    equipeEnregistree,
    suggestion: collection.length >= 11
      ? suggererEquipe(collection, formation) : [],
    division: { points, ...divisionBallon(points) },
    classement,
    recompensesRestantesAujourdhui: Math.max(0,
      MATCHS_RECOMPENSES_PAR_JOUR - recompensesAujourdhui),
    match,
  };
}

// Audit de couverture des données joueurs (rapport + tests) :
// pour chaque donnée, combien de cartes des albums actifs la
// portent. Lieu de naissance et pied fort : absents des sources,
// questions désactivées (voir ballon-questions.ts).
export function statistiquesCategoriesBallon() {
  const cartes = ALBUMS.filter(a => a.actif).flatMap(a => a.cartes);
  const compte = (fn: (c: CarteAlbum) => boolean) =>
    cartes.filter(fn).length;
  return {
    total: cartes.length,
    dateNaissance: compte(c => !!c.info?.dateNaissance),
    lieuNaissance: 0,
    taille: compte(c => !!parseTailleCm(c.info?.taille)),
    piedFort: 0,
    carriere: compte(c => (c.info?.carriere?.length ?? 0) > 0),
    carriereDeuxClubs: compte(c => (c.info?.carriere?.length ?? 0) >= 2),
    nationalite: compte(c => !!c.info?.nationalite),
    poste: compte(c => !!(c.poste ?? c.info?.poste)),
    numero: compte(c => !!c.numeroMaillot),
    club: compte(c => !!c.club),
  };
}
