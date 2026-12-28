import { ObjectId, type Db } from "mongodb";
import { crediterCoins } from "./coins-serveur";
import { crediterMiniJeu } from "./points-serveur";
import { MODES_QUIZ, QUESTIONS, type NiveauQuiz } from "./questions";
import { tirerQuestionsQuiz } from "./quiz-serveur";

// Duels quiz asynchrones refontés (2026-12-28) : mêmes 10 questions pour
// les deux joueurs, tirées dans la banque serveur vérifiée de 30 000
// questions (10 000 par niveau), en excluant l'historique des DEUX
// joueurs (duels + Quiz éclair au même niveau). Le serveur fait foi :
// une seule question à la fois, timer par question vérifié côté serveur,
// bonne réponse jamais envoyée avant la fin du duel, progression
// conditionnelle anti double-réponse, récompenses réclamées une seule
// fois par écriture conditionnelle. Pas de temps réel : chacun joue sa
// manche quand il veut, le badge de navigation signale les duels à jouer
// et les résultats non vus.

export const QUESTIONS_PAR_DUEL = 10;

export const MODES_DUEL: Record<NiveauQuiz, {
  nom: string; secondes: number; base: number; bonusMax: number;
  coinsVictoire: number; coinsNul: number; coinsDefaite: number;
  packsVictoire: number; pointsCommunsVictoire: number;
}> = {
  facile: {
    nom: MODES_QUIZ.facile.nom, secondes: MODES_QUIZ.facile.secondes,
    base: MODES_QUIZ.facile.base, bonusMax: MODES_QUIZ.facile.bonusMax,
    coinsVictoire: 60, coinsNul: 30, coinsDefaite: 20,
    packsVictoire: 0, pointsCommunsVictoire: 0,
  },
  intermediaire: {
    nom: MODES_QUIZ.intermediaire.nom, secondes: MODES_QUIZ.intermediaire.secondes,
    base: MODES_QUIZ.intermediaire.base, bonusMax: MODES_QUIZ.intermediaire.bonusMax,
    coinsVictoire: 80, coinsNul: 40, coinsDefaite: 20,
    packsVictoire: 1, pointsCommunsVictoire: 5,
  },
  difficile: {
    nom: MODES_QUIZ.difficile.nom, secondes: MODES_QUIZ.difficile.secondes,
    base: MODES_QUIZ.difficile.base, bonusMax: MODES_QUIZ.difficile.bonusMax,
    coinsVictoire: 100, coinsNul: 50, coinsDefaite: 25,
    packsVictoire: 1, pointsCommunsVictoire: 8,
  },
};

export class ErreurDuel extends Error {
  statut: number;
  constructor(message: string, statut = 400) {
    super(message);
    this.statut = statut;
  }
}

interface ReponseDuel {
  choix: number; // index affiché, -1 = temps écoulé
  correct: boolean;
  points: number;
  bonusRapidite: number;
  temps: number;
}
interface ProgressionDuel {
  index: number;
  score: number;
  bonnes: number;
  serie: number;
  debutQuestion: number | null;
  reponses: ReponseDuel[];
  termineeLe: Date | null;
}
interface QuestionSnapshot {
  id: string; question: string; reponses: string[]; bonne: number;
}

type Role = "defiateur" | "defie";
const progressionVide = (): ProgressionDuel => ({
  index: 0, score: 0, bonnes: 0, serie: 0,
  debutQuestion: null, reponses: [], termineeLe: null,
});
const melanger = <T,>(a: T[], aleatoire = Math.random) => {
  const copie = [...a];
  for (let i = copie.length - 1; i > 0; i--) {
    const j = Math.floor(aleatoire() * (i + 1));
    [copie[i], copie[j]] = [copie[j], copie[i]];
  }
  return copie;
};
const niveauValide = (n: unknown): NiveauQuiz =>
  typeof n === "string" && n in MODES_DUEL ? n as NiveauQuiz : "intermediaire";

// Normalise un document duel, y compris les anciens duels (5 questions
// de la banque manuelle, scores directs) pour qu'ils restent jouables
// et lisibles après la refonte.
function normaliserDuel(d: Record<string, unknown>): DuelNormalise {
  const legacy = d.legacy === true || !Array.isArray(d.questionsSnapshot);
  const snapshot: QuestionSnapshot[] = legacy
    ? ((d.questions as number[] | undefined) ?? []).map(i => ({
        id: `manuel-${i}`, question: QUESTIONS[i]?.question ?? "",
        reponses: QUESTIONS[i]?.reponses ?? [], bonne: QUESTIONS[i]?.bonne ?? 0,
      })).filter(q => q.question)
    : d.questionsSnapshot as QuestionSnapshot[];
  const progression = (role: Role): ProgressionDuel => {
    const brute = d[role === "defiateur" ? "progressionDefiateur" : "progressionDefie"] as
      ProgressionDuel | undefined;
    if (brute) return { ...progressionVide(), ...brute };
    const scoreFinal = d[role === "defiateur" ? "scoreDefiateur" : "scoreDefie"] as
      number | null | undefined;
    if (scoreFinal !== null && scoreFinal !== undefined)
      return { ...progressionVide(), index: snapshot.length, score: scoreFinal,
        bonnes: Math.round(scoreFinal / 20), termineeLe: (d.date as Date) ?? new Date() };
    return progressionVide();
  };
  const niveau = niveauValide(d.niveau);
  return {
    ...d,
    legacy,
    niveau,
    questionIds: (d.questionIds as string[] | undefined) ?? snapshot.map(q => q.id),
    questionsSnapshot: snapshot,
    ordresDefiateur: (d.ordresDefiateur as number[][] | undefined)
      ?? snapshot.map(() => [0, 1, 2, 3]),
    ordresDefie: (d.ordresDefie as number[][] | undefined)
      ?? snapshot.map(() => [0, 1, 2, 3]),
    progressionDefiateur: progression("defiateur"),
    progressionDefie: progression("defie"),
    resultatsVus: (d.resultatsVus as string[] | undefined) ?? [],
  } as DuelNormalise;
}
interface DuelNormalise {
  _id: ObjectId;
  defiateur: string;
  defie: string;
  statut?: string;
  date?: Date;
  termineLe?: Date;
  revancheDe?: string | null;
  recompenses?: Record<string, {
    coins: number; packsBonus: number; pointsCommuns: number;
  }>;
  legacy: boolean;
  niveau: NiveauQuiz;
  questionIds: string[];
  questionsSnapshot: QuestionSnapshot[];
  ordresDefiateur: number[][];
  ordresDefie: number[][];
  progressionDefiateur: ProgressionDuel;
  progressionDefie: ProgressionDuel;
  resultatsVus: string[];
  [cle: string]: unknown;
}

const roleDe = (d: DuelNormalise, email: string): Role =>
  d.defiateur === email ? "defiateur" : "defie";
const progressionDe = (d: DuelNormalise, role: Role) =>
  role === "defiateur" ? d.progressionDefiateur : d.progressionDefie;
const scoreMaxDuel = (d: DuelNormalise) => d.legacy
  ? d.questionsSnapshot.length * 20
  : d.questionsSnapshot.length * (MODES_DUEL[d.niveau].base + MODES_DUEL[d.niveau].bonusMax);
const mancheTerminee = (d: DuelNormalise, role: Role) =>
  progressionDe(d, role).index >= d.questionsSnapshot.length;
const duelTermine = (d: DuelNormalise) =>
  d.statut === "termine" || (mancheTerminee(d, "defiateur") && mancheTerminee(d, "defie"));

function resumeDuel(d: DuelNormalise, email: string, noms: Record<string, string>) {
  const role = roleDe(d, email);
  const autre: Role = role === "defiateur" ? "defie" : "defiateur";
  const termine = duelTermine(d);
  const monScore = progressionDe(d, role).score;
  const scoreAdversaire = progressionDe(d, autre).score;
  return {
    id: String(d._id),
    adversaire: noms[autre === "defiateur" ? String(d.defiateur) : String(d.defie)]
      ?? "Collectionneur",
    jeSuisDefiateur: role === "defiateur",
    niveau: d.niveau,
    niveauNom: MODES_DUEL[d.niveau].nom,
    secondes: MODES_DUEL[d.niveau].secondes,
    totalQuestions: d.questionsSnapshot.length,
    scoreMax: scoreMaxDuel(d),
    statut: termine ? "termine" : "en-cours",
    // Le score adverse reste masqué tant que les deux manches ne sont
    // pas terminées : pas d'avantage au second joueur.
    monScore: mancheTerminee(d, role) ? monScore : null,
    scoreAdversaire: termine ? scoreAdversaire : null,
    adversaireAJoue: mancheTerminee(d, autre),
    aMoiDeJouer: !termine && !mancheTerminee(d, role),
    enCoursDeManche: !termine && !mancheTerminee(d, role)
      && progressionDe(d, role).index > 0,
    resultat: termine
      ? (monScore === scoreAdversaire ? "nul"
        : monScore > scoreAdversaire ? "victoire" : "defaite")
      : null,
    recompenses: termine
      ? ((d.recompenses as Record<string, unknown> | undefined)?.[email] ?? null)
      : null,
    revancheDe: (d.revancheDe as string | undefined) ?? null,
    date: d.date,
    termineLe: (d.termineLe as Date | undefined) ?? null,
  };
}

async function chargerDuels(db: Db, email: string): Promise<DuelNormalise[]> {
  const docs = await db.collection("duels")
    .find({ $or: [{ defiateur: email }, { defie: email }] })
    .sort({ date: -1 }).limit(100).toArray();
  return docs.map(d => normaliserDuel(d as Record<string, unknown>));
}

export async function listerDuels(db: Db, email: string,
  options: { marquerResultatsVus?: boolean } = {}) {
  const [utilisateurs, duels] = await Promise.all([
    db.collection("utilisateurs").find({}, { projection: { email: 1, nom: 1 } }).toArray(),
    chargerDuels(db, email),
  ]);
  const noms = Object.fromEntries(utilisateurs.map(u => [u.email, u.nom]));
  if (options.marquerResultatsVus) {
    // Ouvrir la page Duels marque les résultats terminés comme vus :
    // le badge de navigation retombe, sans effacer les duels à jouer.
    for (const d of duels)
      if (duelTermine(d) && !d.resultatsVus.includes(email)) {
        await db.collection("duels").updateOne(
          { _id: d._id as ObjectId }, { $addToSet: { resultatsVus: email } });
        d.resultatsVus.push(email);
      }
  }
  const enCoursAvec = new Set(duels.filter(d => !duelTermine(d))
    .map(d => d.defiateur === email ? String(d.defie) : String(d.defiateur)));
  const termines = duels.filter(d => duelTermine(d));
  const bilan = (autreEmail: string) => {
    const contre = termines.filter(d =>
      d.defiateur === autreEmail || d.defie === autreEmail);
    return {
      victoires: contre.filter(d => resumeDuel(d, email, noms).resultat === "victoire").length,
      defaites: contre.filter(d => resumeDuel(d, email, noms).resultat === "defaite").length,
      nuls: contre.filter(d => resumeDuel(d, email, noms).resultat === "nul").length,
    };
  };
  return {
    connecte: true,
    // Aucun e-mail exposé : l'adversaire est désigné par un identifiant
    // opaque, le nom suffit à l'affichage.
    adversaires: utilisateurs.filter(u => u.email !== email).map(u => ({
      id: String(u._id), nom: u.nom,
      duelEnCours: enCoursAvec.has(u.email), bilan: bilan(u.email),
    })),
    duels: duels.map(d => resumeDuel(d, email, noms)),
    badge: badgeDepuisDuels(duels, email),
  };
}

function badgeDepuisDuels(duels: DuelNormalise[], email: string): number {
  return duels.filter(d => {
    const role = roleDe(d, email);
    if (!duelTermine(d)) return !mancheTerminee(d, role);
    return !d.resultatsVus.includes(email);
  }).length;
}

export async function badgeDuels(db: Db, email: string): Promise<number> {
  return badgeDepuisDuels(await chargerDuels(db, email), email);
}

// Historique des deux joueurs au niveau : questions de duels déjà
// jouées + questions du Quiz éclair déjà vues, du plus récent au plus
// ancien, pour ne répéter aucune question tant que le stock le permet.
async function historiqueQuestions(db: Db, emails: string[],
  niveau: NiveauQuiz): Promise<string[]> {
  const historique: string[] = [];
  for (const email of emails) {
    const duels = await db.collection("duels")
      .find({ $or: [{ defiateur: email }, { defie: email }] },
        { projection: { questionIds: 1, questions: 1, date: 1 } })
      .sort({ date: -1 }).limit(200).toArray();
    for (const d of duels) {
      if (Array.isArray(d.questionIds)) historique.push(...d.questionIds);
      else if (Array.isArray(d.questions))
        historique.push(...d.questions.map((i: number) => `manuel-${i}`));
    }
    const parties = await db.collection("parties")
      .find({ email, jeu: "quiz-eclair", niveau },
        { projection: { questionIds: 1, questions: 1 } })
      .sort({ date: -1 }).limit(1000).toArray();
    for (const p of parties) {
      if (Array.isArray(p.questionIds)) historique.push(...p.questionIds);
      else if (Array.isArray(p.questions))
        historique.push(...p.questions.map((i: number) => `manuel-${i}`));
    }
  }
  return historique;
}

export async function creerDuel(db: Db, email: string, demande: {
  adversaireId?: string; niveau?: unknown; revancheDe?: string;
}) {
  let adversaireEmail: string | undefined;
  let niveau = niveauValide(demande.niveau);
  if (demande.revancheDe) {
    if (!ObjectId.isValid(demande.revancheDe))
      throw new ErreurDuel("Duel de revanche introuvable.", 404);
    const sourceBrut = await db.collection("duels").findOne({
      _id: new ObjectId(demande.revancheDe),
      $or: [{ defiateur: email }, { defie: email }],
    });
    if (!sourceBrut) throw new ErreurDuel("Duel de revanche introuvable.", 404);
    const source = normaliserDuel(sourceBrut as Record<string, unknown>);
    if (!duelTermine(source))
      throw new ErreurDuel("La revanche attend la fin du duel.", 409);
    adversaireEmail = source.defiateur === email
      ? String(source.defie) : String(source.defiateur);
    if (demande.niveau === undefined) niveau = source.niveau;
  } else {
    if (!demande.adversaireId || !ObjectId.isValid(demande.adversaireId))
      throw new ErreurDuel("Choisis un autre collectionneur.", 400);
    const adversaire = await db.collection("utilisateurs")
      .findOne({ _id: new ObjectId(demande.adversaireId) });
    if (!adversaire) throw new ErreurDuel("Collectionneur introuvable.", 404);
    adversaireEmail = adversaire.email as string;
  }
  if (!adversaireEmail || adversaireEmail === email)
    throw new ErreurDuel("Choisis un autre collectionneur.", 400);
  const existant = await db.collection("duels").findOne({
    statut: { $ne: "termine" },
    $or: [{ defiateur: email, defie: adversaireEmail },
          { defiateur: adversaireEmail, defie: email }],
  });
  // Un ancien duel peut être terminé par les scores sans statut à jour.
  if (existant && !duelTermine(normaliserDuel(existant as Record<string, unknown>)))
    throw new ErreurDuel("Un duel est déjà en cours avec ce collectionneur.", 409);

  const historique = await historiqueQuestions(db, [email, adversaireEmail], niveau);
  const questions = tirerQuestionsQuiz(niveau, historique, QUESTIONS_PAR_DUEL);
  if (questions.length < QUESTIONS_PAR_DUEL)
    throw new ErreurDuel("Stock de questions indisponible pour ce niveau.", 503);
  const doc = {
    defiateur: email, defie: adversaireEmail, niveau,
    questionIds: questions.map(q => q.id),
    questionsSnapshot: questions.map(q => ({
      id: q.id, question: q.question, reponses: q.reponses, bonne: q.bonne,
    })),
    // Mêmes questions pour les deux, ordre des réponses mélangé
    // séparément pour chacun.
    ordresDefiateur: questions.map(() => melanger([0, 1, 2, 3])),
    ordresDefie: questions.map(() => melanger([0, 1, 2, 3])),
    progressionDefiateur: progressionVide(),
    progressionDefie: progressionVide(),
    scoreDefiateur: null, scoreDefie: null,
    statut: "en-cours", gagnant: null, resultatsVus: [],
    revancheDe: demande.revancheDe ?? null,
    date: new Date(),
  };
  const r = await db.collection("duels").insertOne(doc);
  const noms = await nomsUtilisateurs(db);
  return resumeDuel(normaliserDuel({ ...doc, _id: r.insertedId }), email, noms);
}

async function nomsUtilisateurs(db: Db): Promise<Record<string, string>> {
  const utilisateurs = await db.collection("utilisateurs")
    .find({}, { projection: { email: 1, nom: 1 } }).toArray();
  return Object.fromEntries(utilisateurs.map(u => [u.email, u.nom]));
}

async function chargerDuel(db: Db, email: string, id: string): Promise<DuelNormalise> {
  if (!ObjectId.isValid(id)) throw new ErreurDuel("Duel introuvable.", 404);
  const doc = await db.collection("duels").findOne({
    _id: new ObjectId(id), $or: [{ defiateur: email }, { defie: email }],
  });
  if (!doc) throw new ErreurDuel("Duel introuvable.", 404);
  return normaliserDuel(doc as Record<string, unknown>);
}

function etatPublic(d: DuelNormalise, email: string, noms: Record<string, string>,
  maintenant: number) {
  const role = roleDe(d, email);
  const progression = progressionDe(d, role);
  const mode = MODES_DUEL[d.niveau];
  const termine = duelTermine(d);
  const maMancheTerminee = mancheTerminee(d, role);
  const question = !termine && !maMancheTerminee && progression.debutQuestion !== null
    ? d.questionsSnapshot[progression.index] : null;
  const ordre = role === "defiateur" ? d.ordresDefiateur : d.ordresDefie;
  const tempsRestant = question && progression.debutQuestion !== null
    ? Math.min(mode.secondes,
        Math.max(0, mode.secondes - (maintenant - progression.debutQuestion) / 1000))
    : mode.secondes;
  return {
    ...resumeDuel(d, email, noms),
    index: progression.index,
    score: progression.score,
    bonnes: progression.bonnes,
    serie: progression.serie,
    mancheCommencee: progression.debutQuestion !== null || progression.index > 0,
    mancheTerminee: maMancheTerminee,
    tempsRestant: Math.round(tempsRestant * 10) / 10,
    question: question ? {
      question: question.question,
      reponses: ordre[progression.index].map(i => question.reponses[i]),
    } : null,
    // Correction détaillée seulement quand le duel est terminé pour les
    // deux : avant, révéler les bonnes réponses fausserait la manche
    // de l'adversaire.
    correction: termine ? d.questionsSnapshot.map((q, i) => ({
      question: q.question,
      bonneReponse: q.reponses[q.bonne],
      maReponse: progression.reponses[i]
        ? (progression.reponses[i].choix >= 0
          ? q.reponses[ordre[i][progression.reponses[i].choix]] : null)
        : null,
      correct: progression.reponses[i]?.correct ?? false,
      points: progression.reponses[i]?.points ?? 0,
    })) : null,
  };
}

// État du duel ; avec commencer=true, lance le chrono de la question
// courante si ce n'est pas déjà fait (le reprendre ne le réinitialise
// jamais : fermer la page ne donne pas de temps en plus).
export async function etatDuel(db: Db, email: string, id: string,
  options: { commencer?: boolean; maintenant?: number } = {}) {
  const maintenant = options.maintenant ?? Date.now();
  let d = await chargerDuel(db, email, id);
  const role = roleDe(d, email);
  const progression = progressionDe(d, role);
  if (options.commencer && !duelTermine(d) && !mancheTerminee(d, role)
      && progression.debutQuestion === null) {
    const champ = role === "defiateur" ? "progressionDefiateur" : "progressionDefie";
    const progressionDemarree = { ...progression, debutQuestion: maintenant };
    const maj = await db.collection("duels").updateOne(
      d.legacy
        ? { _id: d._id as ObjectId, questionsSnapshot: { $exists: false } }
        : { _id: d._id as ObjectId, [`${champ}.debutQuestion`]: null,
            [`${champ}.index`]: progression.index },
      { $set: d.legacy ? {
          // Migration douce des anciens duels au premier accès.
          legacy: true, niveau: d.niveau, questionIds: d.questionIds,
          questionsSnapshot: d.questionsSnapshot,
          ordresDefiateur: d.ordresDefiateur, ordresDefie: d.ordresDefie,
          progressionDefiateur: role === "defiateur"
            ? progressionDemarree : d.progressionDefiateur,
          progressionDefie: role === "defie"
            ? progressionDemarree : d.progressionDefie,
        } : { [`${champ}.debutQuestion`]: maintenant } });
    if (maj.modifiedCount) d = await chargerDuel(db, email, id);
  }
  return etatPublic(d, email, await nomsUtilisateurs(db), maintenant);
}

async function reclamerRecompenses(db: Db, d: DuelNormalise) {
  const mode = MODES_DUEL[d.niveau];
  const scores: Record<string, number> = {
    [String(d.defiateur)]: d.progressionDefiateur.score,
    [String(d.defie)]: d.progressionDefie.score,
  };
  const gagnant = scores[String(d.defiateur)] === scores[String(d.defie)] ? null
    : scores[String(d.defiateur)] > scores[String(d.defie)]
      ? String(d.defiateur) : String(d.defie);
  // Réclamation atomique : une seule requête termine le duel et paie.
  const claim = await db.collection("duels").updateOne(
    { _id: d._id as ObjectId, statut: { $ne: "termine" },
      recompensesEnCours: { $ne: true } },
    { $set: { statut: "termine", gagnant, termineLe: new Date(),
        recompensesEnCours: true,
        scoreDefiateur: scores[String(d.defiateur)],
        scoreDefie: scores[String(d.defie)] } });
  if (!claim.modifiedCount) return;
  const recompenses: Record<string, {
    coins: number; packsBonus: number; pointsCommuns: number;
  }> = {};
  for (const joueur of [String(d.defiateur), String(d.defie)]) {
    const coins = d.legacy
      ? (gagnant === null ? 30 : gagnant === joueur ? 80 : 20)
      : (gagnant === null ? mode.coinsNul
        : gagnant === joueur ? mode.coinsVictoire : mode.coinsDefaite);
    const packsBonus = gagnant === joueur
      ? (d.legacy ? 1 : mode.packsVictoire) : 0;
    let pointsCommuns = 0;
    if (packsBonus)
      await db.collection("bonus_packs").insertOne({
        email: joueur, nombre: packsBonus, source: "duel",
        cle: `duel:${String(d._id)}:${joueur}`, date: new Date(),
      });
    await crediterCoins(db, joueur, coins, "duel",
      `Duel quiz ${mode.nom.toLowerCase()}`);
    if (!d.legacy && gagnant === joueur && mode.pointsCommunsVictoire > 0) {
      const r = await crediterMiniJeu(db, joueur, "Duel quiz",
        `${String(d._id)}:${joueur}`, mode.pointsCommunsVictoire);
      if (r.credite) pointsCommuns = mode.pointsCommunsVictoire;
    }
    recompenses[joueur] = { coins, packsBonus, pointsCommuns };
    // Score de classement normalisé sur 100, comme les anciens duels,
    // pour ne pas gonfler le classement avec les barèmes par niveau.
    const scoreClassement = Math.round(scores[joueur] / scoreMaxDuel(d) * 100);
    const deja = await db.collection("parties").findOne({
      email: joueur, jeu: "duel", duelId: String(d._id),
    });
    if (!deja)
      await db.collection("parties").insertOne({
        email: joueur, jeu: "duel", duelId: String(d._id),
        niveau: d.niveau, score: scoreClassement,
        scoreBrut: scores[joueur], terminee: true, date: new Date(),
      });
  }
  await db.collection("duels").updateOne(
    { _id: d._id as ObjectId },
    { $set: { recompenses, recompensesEnCours: false } });
}

export async function repondreDuel(db: Db, email: string, id: string,
  demande: { choix?: unknown; indexAttendu?: unknown; maintenant?: number }) {
  const maintenant = demande.maintenant ?? Date.now();
  const d = await chargerDuel(db, email, id);
  if (duelTermine(d)) throw new ErreurDuel("Duel terminé.", 409);
  const role = roleDe(d, email);
  const progression = progressionDe(d, role);
  if (mancheTerminee(d, role))
    throw new ErreurDuel("Tu as déjà joué ce duel.", 409);
  if (progression.debutQuestion === null)
    throw new ErreurDuel("Commence ta manche avant de répondre.", 409);
  if (demande.indexAttendu !== progression.index)
    throw new ErreurDuel("Réponse déjà enregistrée.", 409);
  const choix = typeof demande.choix === "number" ? demande.choix : -1;
  const question = d.questionsSnapshot[progression.index];
  const ordre = (role === "defiateur" ? d.ordresDefiateur : d.ordresDefie)[progression.index];
  const mode = MODES_DUEL[d.niveau];
  const temps = Math.max(0, (maintenant - progression.debutQuestion) / 1000);
  // Marge réseau d'une seconde, comme le Quiz éclair.
  const correct = choix >= 0 && choix < 4
    && ordre[choix] === question.bonne && temps <= mode.secondes + 1;
  const bonusRapidite = !d.legacy && correct
    ? Math.max(0, Math.round(mode.bonusMax * (1 - temps / mode.secondes))) : 0;
  const points = correct ? (d.legacy ? 20 : mode.base + bonusRapidite) : 0;
  const nouvelle: ProgressionDuel = {
    index: progression.index + 1,
    score: progression.score + points,
    bonnes: progression.bonnes + (correct ? 1 : 0),
    serie: correct ? progression.serie + 1 : 0,
    // 1,2 s de retour visuel avant que le chrono de la question
    // suivante ne démarre vraiment, pour les deux joueurs.
    debutQuestion: progression.index + 1 >= d.questionsSnapshot.length
      ? null : maintenant + 1200,
    reponses: [...progression.reponses,
      { choix, correct, points, bonusRapidite, temps: Math.round(temps * 10) / 10 }],
    termineeLe: progression.index + 1 >= d.questionsSnapshot.length
      ? new Date(maintenant) : null,
  };
  const champ = role === "defiateur" ? "progressionDefiateur" : "progressionDefie";
  const maj = await db.collection("duels").updateOne(
    { _id: d._id as ObjectId, [`${champ}.index`]: progression.index,
      [`${champ}.debutQuestion`]: progression.debutQuestion,
      statut: { $ne: "termine" } },
    { $set: { [champ]: nouvelle,
        ...(nouvelle.index >= d.questionsSnapshot.length
          ? { [role === "defiateur" ? "scoreDefiateur" : "scoreDefie"]: nouvelle.score }
          : {}) } });
  if (!maj.modifiedCount)
    throw new ErreurDuel("Réponse déjà enregistrée.", 409);

  let apres = await chargerDuel(db, email, id);
  if (duelTermine(apres)) {
    await reclamerRecompenses(db, apres);
    apres = await chargerDuel(db, email, id);
  }
  return {
    correct, points, bonusRapidite,
    tempsEcoule: temps > mode.secondes + 1,
    ...etatPublic(apres, email, await nomsUtilisateurs(db), maintenant),
  };
}
