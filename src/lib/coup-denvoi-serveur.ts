// « Coup d'envoi » nouveau concept côté serveur — entraînement
// contre l'ordinateur. Le serveur fait foi : équipe 11+8 validée
// contre la collection réelle, main/pioche/banc/actions de
// l'ordinateur et bonne réponse des questions jamais envoyés avant
// la révélation, poses simultanées (l'ordinateur décide sans voir
// les poses du temps), points d'entraînement idempotents.
import { ObjectId, type Db } from "mongodb";
import { ALBUMS } from "./albums";
import { FORMATIONS, estFormation, famillePoste } from "./ballon";
import { collectionBallon, joueurDepuisCarte } from "./ballon-serveur";
import {
  COMPOSITION_BANC, choisirAvantageCoup, choisirTactiqueCoup,
  coutCoup, creerMatchCoup, divisionValeur, jouerTempsCoup,
  nomNormalise, posteCodeDe, preparerEquipe, repondreQuestionCoup,
  suggererEquipe, valeurEquipe, vueMatchCoup,
  type CarteCoup, type CoachCoup, type EquipeCoup,
  type MatchCoupEtat, type PosteCode,
} from "./coup-denvoi";

export class ErreurCoup extends Error {
  statut: number;
  constructor(message: string, statut = 400) {
    super(message); this.statut = statut;
  }
}

const collEquipes = (db: Db) => db.collection("coup_denvoi_equipes_v2");
const collMatchs = (db: Db) => db.collection("coup_denvoi_matchs_v2");
const collPoints = (db: Db) => db.collection("coup_denvoi_points");

// Championnat d'une carte : album championnat direct, sinon club
// retrouvé dans un album championnat (LDC, Stars, Icônes, Coachs),
// sinon « Autre championnat » propre au club (même club = même
// championnat, jamais inventé).
const CHAMPIONNATS: Record<string, string> = {
  "ligue-1": "Ligue 1", "premier-league": "Premier League",
  "liga": "Liga", "serie-a": "Serie A", "bundesliga": "Bundesliga",
};
const CHAMPIONNAT_PAR_CLUB = new Map<string, string>();
for (const album of ALBUMS) {
  const championnat = CHAMPIONNATS[album.id];
  if (!championnat) continue;
  for (const carte of album.cartes)
    if (!CHAMPIONNAT_PAR_CLUB.has(carte.club))
      CHAMPIONNAT_PAR_CLUB.set(carte.club, championnat);
}
export const championnatDe = (album: string, club: string) =>
  CHAMPIONNATS[album] ?? CHAMPIONNAT_PAR_CLUB.get(club)
  ?? `Championnat de ${club}`;

export async function collectionCoup(db: Db, email: string) {
  const joueurs = await collectionBallon(db, email);
  const cartes: CarteCoup[] = [];
  const coachs: CoachCoup[] = [];
  for (const j of joueurs) {
    if (j.album === "coachs") {
      coachs.push({ carteId: j.carteId, joueur: j.joueur, club: j.club,
        pays: j.pays, photo: j.photo, album: j.album,
        championnat: championnatDe(j.album, j.club) });
      continue;
    }
    const posteCode = posteCodeDe(j);
    if (posteCode) cartes.push({ ...j, posteCode,
      championnat: championnatDe(j.album, j.club) });
  }
  return { cartes, coachs };
}

interface EquipeEnregistree {
  formation: string; titulaireIds: string[]; remplacantIds: string[];
  leaders: string[]; coachId?: string | null;
  coachChoix?: "pays" | "championnat";
}
function equipeDepuisIds(collection: CarteCoup[], coachs: CoachCoup[],
  brute: EquipeEnregistree): EquipeCoup {
  if (!estFormation(brute.formation))
    throw new ErreurCoup("Formation inconnue.");
  if (!Array.isArray(brute.titulaireIds) || brute.titulaireIds.length !== 11
    || !Array.isArray(brute.remplacantIds)
    || brute.remplacantIds.length !== 8)
    throw new ErreurCoup("Il faut 11 titulaires et 8 remplaçants.");
  const parId = new Map(collection.map(c => [c.carteId, c]));
  const titulaires = brute.titulaireIds.map(id => parId.get(id));
  const remplacants = brute.remplacantIds.map(id => parId.get(id));
  if (titulaires.some(c => !c) || remplacants.some(c => !c))
    throw new ErreurCoup("Une carte de l'équipe n'est plus dans ta collection.");
  const tous = [...titulaires, ...remplacants] as CarteCoup[];
  if (new Set(tous.map(c => c.carteId)).size !== 19
    || new Set(tous.map(c => nomNormalise(c.joueur))).size !== 19)
    throw new ErreurCoup("Un même joueur ne peut apparaître qu'une fois dans les 19.");
  // Banc : 1 gardien, 2 défenseurs, 2 milieux, 2 attaquants, 1 joker.
  (remplacants as CarteCoup[]).forEach((c, i) => {
    const attendu = COMPOSITION_BANC[i];
    if (attendu !== "J" && c.posteCode !== attendu)
      throw new ErreurCoup(
        "Banc : 1 gardien, 2 défenseurs, 2 milieux, 2 attaquants, 1 joker.");
  });
  const leaders = Array.isArray(brute.leaders) ? brute.leaders : [];
  if (leaders.length !== 3
    || leaders.some(id => !tous.some(c => c.carteId === id)))
    throw new ErreurCoup("Choisis 3 leaders parmi tes 19 joueurs.");
  const coach = brute.coachId
    ? coachs.find(c => c.carteId === brute.coachId) ?? null : null;
  if (brute.coachId && !coach)
    throw new ErreurCoup("Ce coach n'est plus dans ta collection.");
  return preparerEquipe({
    formation: brute.formation,
    titulaires: titulaires as CarteCoup[],
    remplacants: remplacants as CarteCoup[],
    leaders, coach,
    coachChoix: brute.coachChoix === "pays" ? "pays" : "championnat",
  });
}
const idsEquipe = (e: EquipeCoup): EquipeEnregistree => ({
  formation: e.formation,
  titulaireIds: e.titulaires.map(c => c.carteId),
  remplacantIds: e.remplacants.map(c => c.carteId),
  leaders: e.leaders, coachId: e.coach?.carteId ?? null,
  coachChoix: e.coachChoix,
});

export async function enregistrerEquipeCoup(db: Db, email: string,
  brute: EquipeEnregistree) {
  const { cartes, coachs } = await collectionCoup(db, email);
  const equipe = equipeDepuisIds(cartes, coachs, brute);
  await collEquipes(db).updateOne({ email },
    { $set: { email, ...idsEquipe(equipe), maj: new Date() } },
    { upsert: true });
  return { equipe, valeur: valeurEquipe(equipe),
    division: divisionValeur(valeurEquipe(equipe)) };
}

// Pool catalogue (questions + équipe ordinateur), noms distincts.
let POOL: CarteCoup[] | null = null;
function poolCatalogue(): CarteCoup[] {
  if (!POOL) {
    POOL = [];
    const vus = new Set<string>();
    for (const album of ALBUMS) {
      if (!album.actif || album.id === "coachs") continue;
      for (const carte of album.cartes) {
        const j = joueurDepuisCarte(carte, 1);
        const posteCode = posteCodeDe(j);
        const cle = nomNormalise(j.joueur);
        if (!posteCode || vus.has(cle)) continue;
        vus.add(cle);
        POOL.push({ ...j, posteCode,
          championnat: championnatDe(j.album, j.club) });
      }
    }
  }
  return POOL;
}

// Équipe de l'ordinateur : même formation et banc, valeur proche,
// statut comparable poste par poste, aucun nom de l'équipe du joueur.
function equipeOrdinateur(equipeJoueur: EquipeCoup,
  aleatoire: () => number): EquipeCoup {
  const noms = new Set([...equipeJoueur.titulaires,
    ...equipeJoueur.remplacants].map(c => nomNormalise(c.joueur)));
  const pool = poolCatalogue().filter(c => !noms.has(nomNormalise(c.joueur)));
  const utilises = new Set<string>();
  const choisir = (modele: CarteCoup, poste: PosteCode | "J") => {
    let meilleur: CarteCoup | null = null, meilleurScore = Infinity;
    for (const candidat of pool) {
      if (utilises.has(candidat.carteId)) continue;
      if (poste !== "J" && candidat.posteCode !== poste) continue;
      const score = Math.abs(coutCoup(candidat) - coutCoup(modele)) * 10
        + aleatoire() * 5;
      if (score < meilleurScore) { meilleurScore = score; meilleur = candidat; }
    }
    if (!meilleur) meilleur = pool.find(c => !utilises.has(c.carteId))!;
    utilises.add(meilleur.carteId);
    return { ...meilleur, niveauCarte: modele.niveauCarte };
  };
  const titulaires = equipeJoueur.titulaires.map((modele, i) => {
    const ligne = FORMATIONS[equipeJoueur.formation][i].ligne;
    const poste = ({ gardien: "G", defense: "D", milieu: "M",
      attaque: "A" } as const)[ligne];
    return choisir(modele, poste);
  });
  const remplacants = equipeJoueur.remplacants.map((modele, i) =>
    choisir(modele, COMPOSITION_BANC[i]));
  const leaders = [...titulaires, ...remplacants]
    .sort((a, b) => b.niveauCarte - a.niveauCarte)
    .slice(0, 3).map(c => c.carteId);
  return preparerEquipe({ formation: equipeJoueur.formation,
    titulaires, remplacants, leaders, coach: null,
    coachChoix: "championnat" });
}

interface MatchDoc extends MatchCoupEtat {
  _id: ObjectId; email: string; cree: Date; maj: Date;
  pointsComptes?: boolean;
}
async function totalPoints(db: Db, email: string) {
  const doc = await collPoints(db).findOne({ email });
  return Math.max(0, doc?.points ?? 0);
}
async function matchEnCours(db: Db, email: string) {
  return await collMatchs(db).findOne({ email, fini: { $ne: true } },
    { sort: { cree: -1 } }) as MatchDoc | null;
}
async function sauvegarder(db: Db, m: MatchDoc) {
  m.maj = new Date();
  const { _id, ...reste } = m;
  await collMatchs(db).updateOne({ _id }, { $set: reste });
  if (m.fini && !m.pointsComptes) {
    const deja = await collPoints(db).findOne(
      { email: m.email, matchsComptes: String(m._id) });
    if (!deja) {
      const actuel = await totalPoints(db, m.email);
      await collPoints(db).updateOne({ email: m.email },
        { $set: { email: m.email,
            points: Math.max(0, actuel + (m.gain ?? 0)) },
          $addToSet: { matchsComptes: String(m._id) } },
        { upsert: true });
    }
    m.pointsComptes = true;
    await collMatchs(db).updateOne({ _id },
      { $set: { pointsComptes: true } });
  }
}
async function vue(db: Db, email: string, m: MatchDoc) {
  return { ...vueMatchCoup(m, await totalPoints(db, email)),
    id: String(m._id) };
}

export async function etatCoup(db: Db, email: string) {
  const [{ cartes, coachs }, sauvegarde, points, match] = await Promise.all([
    collectionCoup(db, email),
    collEquipes(db).findOne({ email }),
    totalPoints(db, email),
    matchEnCours(db, email),
  ]);
  let equipe: EquipeCoup | null = null;
  if (sauvegarde) {
    try {
      equipe = equipeDepuisIds(cartes, coachs,
        sauvegarde as unknown as EquipeEnregistree);
    } catch { equipe = null; }
  }
  const suggestion = suggererEquipe(cartes, equipe?.formation ?? "4-3-3");
  return {
    connecte: true, demo: false, collection: cartes, coachs,
    equipe: equipe ?? suggestion,
    equipeEnregistree: !!equipe,
    suggestion: suggestion ? idsEquipe(suggestion) : null,
    totalPoints: points,
    match: match ? await vue(db, email, match) : null,
  };
}

export async function demarrerMatchCoup(db: Db, email: string,
  aleatoire: () => number = Math.random) {
  const sauvegarde = await collEquipes(db).findOne({ email });
  if (!sauvegarde)
    throw new ErreurCoup("Compose d'abord ton équipe de 19 joueurs.");
  const { cartes, coachs } = await collectionCoup(db, email);
  const equipe = equipeDepuisIds(cartes, coachs,
    sauvegarde as unknown as EquipeEnregistree);
  const etat = creerMatchCoup(equipe,
    equipeOrdinateur(equipe, aleatoire), aleatoire);
  const match: MatchDoc = { ...etat, _id: new ObjectId(), email,
    cree: new Date(), maj: new Date() };
  await collMatchs(db).insertOne(match as never);
  return vue(db, email, match);
}

async function agir(db: Db, email: string,
  action: (m: MatchDoc) => void) {
  const m = await matchEnCours(db, email);
  if (!m) throw new ErreurCoup("Aucune partie en cours.");
  try { action(m); } catch (e) {
    throw new ErreurCoup(e instanceof Error ? e.message : "Action impossible.");
  }
  await sauvegarder(db, m);
  return vue(db, email, m);
}
export const repondreCoup = (db: Db, email: string, choix: unknown,
  aleatoire: () => number = Math.random) =>
  agir(db, email, m => repondreQuestionCoup(m,
    typeof choix === "number" ? choix : null, Date.now(), aleatoire));
export const avantageCoup = (db: Db, email: string, mode: unknown,
  defId: unknown) => agir(db, email, m => {
    if (mode !== "renforcer" && mode !== "gener")
      throw new ErreurCoup("Choisis renforcer ou gêner.");
    choisirAvantageCoup(m, mode, String(defId ?? ""));
  });
export const validerTempsCoup = (db: Db, email: string, corps: {
  poses?: unknown; action?: unknown; entreeBancId?: unknown;
}, aleatoire: () => number = Math.random) => agir(db, email, m => {
  if (!Array.isArray(corps.poses)) throw new ErreurCoup("Poses invalides.");
  jouerTempsCoup(m, {
    poses: corps.poses as { carteId: string; zone: number }[],
    action: (corps.action ?? null) as
      { uid: string; cible: object } | null,
    entreeBancId: typeof corps.entreeBancId === "string"
      ? corps.entreeBancId : null,
  }, poolCatalogue(), aleatoire);
});
export const tactiqueCoup = (db: Db, email: string, tactique: unknown,
  aleatoire: () => number = Math.random) =>
  agir(db, email, m => choisirTactiqueCoup(m, String(tactique ?? ""),
    poolCatalogue(), aleatoire));
export async function abandonnerCoup(db: Db, email: string) {
  const m = await matchEnCours(db, email);
  if (m) {
    m.fini = true; m.phase = "termine"; m.resultat = "defaite";
    m.gain = 0; m.message = "Partie abandonnée.";
    await sauvegarder(db, m);
  }
  return { ok: true };
}

// --- Démo locale : vraies cartes du catalogue, équipe de la maquette
// validée par Matteo (15 photos détourées sur 19, silhouettes sinon).
const DEMO_MOI = [
  "sa-ac-milan-mike-maignan", "ldc-fc-barcelone-kounde",
  "pl-arsenal-william-saliba", "liga-fc-barcelone-pau-cubarsi",
  "l1-paris-saint-germain-nuno-mendes",
  "ldc-real-madrid-bellingham",
  "liga-real-madrid-aurelien-tchouameni",
  "l1-paris-saint-germain-vitinha",
  "liga-fc-barcelone-lamine-yamal", "liga-real-madrid-kylian-mbappe",
  "l1-paris-saint-germain-dembele",
];
const DEMO_BANC = [
  "l1-paris-saint-germain-lucas-chevalier",
  "bundes-bayern-munich-dayot-upamecano", "ldc-arsenal-gabriel",
  "liga-fc-barcelone-pedri", "pl-arsenal-declan-rice",
  "pl-manchester-city-erling-haaland", "ldc-real-madrid-vinicius-junior",
  "bundes-bayern-munich-jamal-musiala",
];
// Adversaire démo de même statut poste par poste que l'équipe démo
// (simulation d'équilibre : sinon l'ordinateur écrase le joueur).
const DEMO_ADVERSE = [
  "pl-manchester-city-gianluigi-donnarumma",
  "pl-manchester-city-ruben-dias", "liga-real-madrid-dani-carvajal",
  "ldc-paris-saint-germain-marquinhos", "ldc-liverpool-van-dijk",
  "ldc-manchester-city-rodri", "ldc-bayern-munich-kimmich",
  "pl-liverpool-florian-wirtz", "pl-liverpool-mohamed-salah",
  "sa-inter-milan-lautaro-martinez", "pl-arsenal-bukayo-saka",
];
const DEMO_BANC_ADVERSE = [
  "liga-real-madrid-thibaut-courtois", "l1-paris-saint-germain-hakimi",
  "ldc-real-madrid-rudiger", "sa-naples-kevin-de-bruyne",
  "liga-real-madrid-federico-valverde", "liga-fc-barcelone-raphinha",
  "bundes-bayern-munich-harry-kane", "pl-arsenal-martin-odegaard",
];
const NIVEAUX_DEMO = [6, 5, 6, 5, 4, 6, 5, 7, 7, 8, 7,
  5, 5, 5, 6, 6, 7, 6, 6];
function carteCatalogue(id: string, niveau: number): CarteCoup {
  for (const album of ALBUMS) {
    const carte = album.cartes.find(c => c.id === id);
    if (carte) {
      const j = joueurDepuisCarte(carte, niveau);
      return { ...j, posteCode: posteCodeDe(j) ?? "M",
        championnat: championnatDe(j.album, j.club) };
    }
  }
  throw new Error(`Carte démo introuvable : ${id}`);
}
export function etatDemoCoup() {
  const titulaires = DEMO_MOI.map((id, i) =>
    carteCatalogue(id, NIVEAUX_DEMO[i]));
  const remplacants = DEMO_BANC.map((id, i) =>
    carteCatalogue(id, NIVEAUX_DEMO[11 + i]));
  const adversaire = preparerEquipe({
    formation: "4-3-3",
    titulaires: DEMO_ADVERSE.map((id, i) =>
      carteCatalogue(id, NIVEAUX_DEMO[i])),
    remplacants: DEMO_BANC_ADVERSE.map((id, i) =>
      carteCatalogue(id, NIVEAUX_DEMO[11 + i])),
    leaders: [DEMO_ADVERSE[9], DEMO_ADVERSE[8], DEMO_ADVERSE[3]],
    coach: null, coachChoix: "championnat",
  });
  const coachCarte = ALBUMS.find(a => a.id === "coachs")?.cartes
    .find(c => c.id === "coach-paris-saint-germain");
  const coach: CoachCoup | null = coachCarte ? {
    carteId: coachCarte.id, joueur: coachCarte.joueur,
    club: coachCarte.club, pays: coachCarte.info?.nationalite,
    photo: coachCarte.photo, album: "coachs",
    championnat: championnatDe("coachs", coachCarte.club),
  } : null;
  const equipe = preparerEquipe({
    formation: "4-3-3", titulaires, remplacants,
    leaders: [DEMO_MOI[9], DEMO_MOI[8], DEMO_MOI[5]],
    coach, coachChoix: "championnat",
  });
  const collection = [...titulaires, ...remplacants,
    ...adversaire.titulaires, ...adversaire.remplacants];
  return {
    connecte: true, demo: true, collection,
    coachs: coach ? [coach] : [],
    equipe, equipeEnregistree: true,
    adversaire, suggestion: idsEquipe(equipe),
    totalPoints: 0, match: null,
  };
}
export { famillePoste };
