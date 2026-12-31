// « Coup d'envoi » côté serveur — étape 1 : entraînement contre
// l'ordinateur. Le serveur fait foi : deck validé contre la
// collection réelle (1G 3D 4M 3A), main/deck de l'ordinateur et
// conditions non révélées jamais envoyés au client, pose simultanée
// (l'ordinateur joue sans voir les cartes posées ce tour), points
// idempotents. Aucun argent réel ni mise de cartes ; les points de
// partie (2, ou 4 après « Tout donner ») alimentent un total
// d'entraînement, le classement viendra avec l'étape en ligne.
import { ObjectId, type Db } from "mongodb";
import { ALBUMS } from "./albums";
import { collectionBallon, joueurDepuisCarte } from "./ballon-serveur";
import {
  COMPOSITION_DECK, CONDITIONS_COUP, bilanCoup, conditionVisible,
  coutCoup, joueOrdinateurCoup, mainDepart, maxCartesZone, melanger,
  puissanceBase, puissancesCoup, versCarteCoup,
  type CarteCoup, type PosteCode,
} from "./coup-denvoi";

export class ErreurCoup extends Error {
  statut: number;
  constructor(message: string, statut = 400) {
    super(message); this.statut = statut;
  }
}

const collDecks = (db: Db) => db.collection("coup_denvoi_decks");
const collMatchs = (db: Db) => db.collection("coup_denvoi_matchs");
const collPoints = (db: Db) => db.collection("coup_denvoi_points");

export async function collectionCoup(db: Db, email: string) {
  const joueurs = await collectionBallon(db, email);
  return joueurs.map(versCarteCoup).filter(Boolean) as CarteCoup[];
}

function compterPostes(collection: CarteCoup[]) {
  const compte: Record<PosteCode, number> = { G: 0, D: 0, M: 0, A: 0 };
  for (const c of collection) compte[c.posteCode]++;
  return compte;
}

// Suggestion de deck : par poste, les cartes au meilleur rapport
// puissance/coût (jouables tôt), niveau en départage. Modifiable.
export function suggererDeck(collection: CarteCoup[]): string[] {
  const restants = [...collection];
  const ids: string[] = [];
  for (const poste of COMPOSITION_DECK) {
    const candidats = restants.filter(c => c.posteCode === poste)
      .sort((a, b) =>
        (puissanceBase(b) / coutCoup(b) - puissanceBase(a) / coutCoup(a))
        || puissanceBase(b) - puissanceBase(a));
    if (!candidats.length) break;
    ids.push(candidats[0].carteId);
    restants.splice(restants.indexOf(candidats[0]), 1);
  }
  return ids;
}

async function validerDeck(db: Db, email: string, carteIds: unknown) {
  if (!Array.isArray(carteIds) || carteIds.length !== 11
    || carteIds.some(c => typeof c !== "string")
    || new Set(carteIds).size !== 11)
    throw new ErreurCoup("Il faut 11 cartes différentes dans le deck.");
  const collection = await collectionCoup(db, email);
  const parId = new Map(collection.map(c => [c.carteId, c]));
  const deck = carteIds.map(id => parId.get(id as string));
  if (deck.some(c => !c))
    throw new ErreurCoup("Une carte du deck n'est plus dans ta collection.");
  const cartes = deck as CarteCoup[];
  cartes.forEach((c, i) => {
    if (c.posteCode !== COMPOSITION_DECK[i])
      throw new ErreurCoup(
        "Deck : 1 gardien, 3 défenseurs, 4 milieux, 3 attaquants.");
  });
  return cartes;
}

export async function enregistrerDeckCoup(db: Db, email: string,
  carteIds: unknown) {
  const deck = await validerDeck(db, email, carteIds);
  await collDecks(db).updateOne({ email },
    { $set: { email, carteIds: deck.map(c => c.carteId), maj: new Date() } },
    { upsert: true });
  return { carteIds: deck.map(c => c.carteId) };
}

// Deck de l'ordinateur : même composition, statut et niveau
// comparables poste par poste, cartes des albums actifs (hors
// Coachs), aucun nom déjà dans le deck du joueur.
function deckOrdinateur(deckJoueur: CarteCoup[],
  aleatoire: () => number): CarteCoup[] {
  const nomsJoueur = new Set(deckJoueur.map(c => c.joueur.toLowerCase()));
  const pool: CarteCoup[] = [];
  const vus = new Set<string>();
  for (const album of ALBUMS) {
    if (!album.actif || album.id === "coachs") continue;
    for (const carte of album.cartes) {
      const cle = carte.joueur.toLowerCase();
      if (vus.has(cle) || nomsJoueur.has(cle)) continue;
      const c = versCarteCoup(joueurDepuisCarte(carte, 1));
      if (!c) continue;
      vus.add(cle); pool.push(c);
    }
  }
  const utilises = new Set<string>();
  return deckJoueur.map(modele => {
    let meilleur: CarteCoup | null = null, meilleurScore = Infinity;
    for (const candidat of pool) {
      if (utilises.has(candidat.carteId)) continue;
      if (candidat.posteCode !== modele.posteCode) continue;
      const score = Math.abs(coutCoup(candidat) - coutCoup(modele)) * 10
        + aleatoire() * 4;
      if (score < meilleurScore) { meilleurScore = score; meilleur = candidat; }
    }
    if (!meilleur) meilleur = pool.find(c => !utilises.has(c.carteId))!;
    utilises.add(meilleur.carteId);
    return { ...meilleur, niveauCarte: modele.niveauCarte };
  });
}

interface JoueurMatch {
  deck: CarteCoup[]; main: CarteCoup[]; zones: CarteCoup[][];
}
interface MatchCoup {
  _id: ObjectId; email: string; tour: number;
  moi: JoueurMatch; ia: JoueurMatch;
  conditions: string[]; mise: number;
  donne: boolean; iaDonne: boolean;
  propositionIA: boolean; fini: boolean;
  resultat: "victoire" | "nul" | "defaite" | "abandon" | "adversaire-abandonne" | null;
  gain: number | null; message: string | null;
  dernieresPoses: string[]; cree: Date; maj: Date;
}

function vueMatch(m: MatchCoup, totalPoints: number) {
  const bilan = bilanCoup(m.moi.zones, m.ia.zones, m.conditions, m.tour);
  const zones = [0, 1, 2].map(i => {
    const condition = conditionVisible(m.conditions, i, m.tour);
    const [a, b] = puissancesCoup(m.moi.zones[i], m.ia.zones[i], i, condition);
    return {
      zone: i,
      condition: condition
        ? { nom: condition.nom, description: condition.description,
            max: condition.max ?? 4 }
        : null,
      max: maxCartesZone(m.conditions, i, m.tour),
      moi: m.moi.zones[i].map((c, j) => ({ carte: c, puissance: a[j] })),
      adversaire: m.ia.zones[i].map((c, j) => ({ carte: c, puissance: b[j] })),
      totalMoi: bilan.totauxZones[i].moi,
      totalAdversaire: bilan.totauxZones[i].adversaire,
    };
  });
  return {
    id: String(m._id), tour: Math.min(m.tour, 6), energie: m.tour,
    mise: m.mise, donne: m.donne, propositionIA: m.propositionIA,
    fini: m.fini, resultat: m.resultat, gain: m.gain, message: m.message,
    main: m.moi.main, deckRestant: m.moi.deck.length,
    mainAdversaire: m.ia.main.length, zones,
    zonesGagneesMoi: bilan.zonesMoi,
    zonesGagneesAdversaire: bilan.zonesAdversaire,
    totalMoi: bilan.totalMoi, totalAdversaire: bilan.totalAdversaire,
    dernieresPoses: m.dernieresPoses, totalPoints,
  };
}

async function totalPoints(db: Db, email: string) {
  const doc = await collPoints(db).findOne({ email });
  return Math.max(0, doc?.points ?? 0);
}

async function terminer(db: Db, m: MatchCoup, gain: number,
  resultat: NonNullable<MatchCoup["resultat"]>, message: string) {
  if (m.fini) return;
  m.fini = true; m.gain = gain; m.resultat = resultat; m.message = message;
  m.propositionIA = false; m.maj = new Date();
  await collMatchs(db).updateOne({ _id: m._id, fini: { $ne: true } },
    { $set: { fini: true, gain, resultat, message, propositionIA: false,
        tour: m.tour, moi: m.moi, ia: m.ia, mise: m.mise,
        donne: m.donne, iaDonne: m.iaDonne,
        dernieresPoses: m.dernieresPoses, maj: m.maj } });
  // Total d'entraînement, jamais négatif, une seule fois par match.
  const deja = await collPoints(db).findOne(
    { email: m.email, matchsComptes: String(m._id) });
  if (!deja) {
    const actuel = await totalPoints(db, m.email);
    await collPoints(db).updateOne({ email: m.email },
      { $set: { email: m.email, points: Math.max(0, actuel + gain) },
        $addToSet: { matchsComptes: String(m._id) } },
      { upsert: true });
  }
}

async function matchEnCours(db: Db, email: string) {
  return await collMatchs(db).findOne(
    { email, fini: { $ne: true } },
    { sort: { cree: -1 } }) as MatchCoup | null;
}
async function dernierMatch(db: Db, email: string) {
  return await collMatchs(db).findOne({ email },
    { sort: { cree: -1 } }) as MatchCoup | null;
}

export async function etatCoup(db: Db, email: string) {
  const [collection, sauvegarde, points, match] = await Promise.all([
    collectionCoup(db, email),
    collDecks(db).findOne({ email }),
    totalPoints(db, email),
    matchEnCours(db, email),
  ]);
  const ids = new Set(collection.map(c => c.carteId));
  const deckEnregistre = Array.isArray(sauvegarde?.carteIds)
    && sauvegarde.carteIds.length === 11
    && sauvegarde.carteIds.every((id: string) => ids.has(id))
    ? sauvegarde.carteIds as string[] : null;
  return {
    connecte: true, collection, comptePostes: compterPostes(collection),
    deckEnregistre, suggestion: suggererDeck(collection),
    totalPoints: points,
    match: match ? vueMatch(match, points) : null,
  };
}

export async function demarrerMatchCoup(db: Db, email: string,
  aleatoire: () => number = Math.random) {
  const sauvegarde = await collDecks(db).findOne({ email });
  const deckJoueur = await validerDeck(db, email, sauvegarde?.carteIds);
  const conditions = melanger(CONDITIONS_COUP, aleatoire)
    .slice(0, 3).map(c => c.id);
  const moi = mainDepart(melanger(deckJoueur, aleatoire));
  const ia = mainDepart(melanger(deckOrdinateur(deckJoueur, aleatoire),
    aleatoire));
  const match: MatchCoup = {
    _id: new ObjectId(), email, tour: 1,
    moi: { deck: moi.deck, main: moi.main, zones: [[], [], []] },
    ia: { deck: ia.deck, main: ia.main, zones: [[], [], []] },
    conditions, mise: 2, donne: false, iaDonne: false,
    propositionIA: false, fini: false, resultat: null, gain: null,
    message: null, dernieresPoses: [], cree: new Date(), maj: new Date(),
  };
  await collMatchs(db).insertOne(match as never);
  return vueMatch(match, await totalPoints(db, email));
}

async function sauvegarder(db: Db, m: MatchCoup) {
  m.maj = new Date();
  await collMatchs(db).updateOne({ _id: m._id },
    { $set: { tour: m.tour, moi: m.moi, ia: m.ia, mise: m.mise,
        donne: m.donne, iaDonne: m.iaDonne,
        propositionIA: m.propositionIA, fini: m.fini,
        resultat: m.resultat, gain: m.gain, message: m.message,
        dernieresPoses: m.dernieresPoses, maj: m.maj } });
}

export async function validerTourCoup(db: Db, email: string,
  posesBrutes: unknown, aleatoire: () => number = Math.random) {
  const m = await matchEnCours(db, email);
  if (!m) throw new ErreurCoup("Aucune partie en cours.");
  if (m.propositionIA)
    throw new ErreurCoup("Réponds d'abord au « Tout donner » adverse.");
  if (!Array.isArray(posesBrutes))
    throw new ErreurCoup("Poses invalides.");
  const poses: { carte: CarteCoup; zone: number }[] = [];
  const vus = new Set<string>();
  let energie = 0;
  for (const p of posesBrutes as { carteId?: unknown; zone?: unknown }[]) {
    const carte = m.moi.main.find(c => c.carteId === p?.carteId);
    const zone = p?.zone;
    if (!carte || vus.has(carte.carteId)
      || typeof zone !== "number" || ![0, 1, 2].includes(zone))
      throw new ErreurCoup("Pose invalide.");
    vus.add(carte.carteId); energie += coutCoup(carte);
    poses.push({ carte, zone });
  }
  if (energie > m.tour)
    throw new ErreurCoup(`Énergie insuffisante : ${energie} pour ${m.tour}.`);
  for (let i = 0; i < 3; i++) {
    const ajoute = poses.filter(p => p.zone === i).length;
    if (m.moi.zones[i].length + ajoute
      > maxCartesZone(m.conditions, i, m.tour))
      throw new ErreurCoup("Zone pleine (4 cartes maximum, 3 si Terrain lourd).");
  }
  // L'ordinateur joue avant que les cartes du joueur soient posées :
  // il ne voit pas la pose de ce tour (prototype valide()).
  const posesIA = joueOrdinateurCoup({ tour: m.tour, mainIA: m.ia.main,
    zonesIA: m.ia.zones, zonesMoi: m.moi.zones,
    conditions: m.conditions, aleatoire });
  for (const { carte, zone } of poses) {
    m.moi.zones[zone].push(carte);
    m.moi.main.splice(m.moi.main.indexOf(carte), 1);
  }
  m.dernieresPoses = [...poses, ...posesIA].map(p => p.carte.carteId);
  if (m.tour === 6) {
    const b = bilanCoup(m.moi.zones, m.ia.zones, m.conditions, 7);
    await terminer(db, m, b.resultat * m.mise,
      b.resultat > 0 ? "victoire" : b.resultat < 0 ? "defaite" : "nul",
      `Zones : ${b.zonesMoi} - ${b.zonesAdversaire} · puissance `
      + `${b.totalMoi} - ${b.totalAdversaire}`);
    return vueMatch(m, await totalPoints(db, email));
  }
  m.tour++;
  for (const p of [m.moi, m.ia])
    if (p.deck.length && p.main.length < 7) p.main.push(p.deck.shift()!);
  const b = bilanCoup(m.moi.zones, m.ia.zones, m.conditions, m.tour);
  if (!m.iaDonne && !m.donne && m.tour >= 4 && b.resultat < 0
    && b.zonesAdversaire >= 2 && aleatoire() < 0.6) {
    m.iaDonne = true; m.propositionIA = true;
  }
  await sauvegarder(db, m);
  return vueMatch(m, await totalPoints(db, email));
}

// « Tout donner » du joueur (tour 3+, une fois) : l'ordinateur suit
// ou abandonne selon le bilan courant, probabilités du prototype.
export async function toutDonnerCoup(db: Db, email: string,
  aleatoire: () => number = Math.random) {
  const m = await matchEnCours(db, email);
  if (!m) throw new ErreurCoup("Aucune partie en cours.");
  if (m.donne || m.tour < 3 || m.propositionIA)
    throw new ErreurCoup("« Tout donner » n'est pas disponible.");
  m.donne = true;
  const b = bilanCoup(m.moi.zones, m.ia.zones, m.conditions, m.tour);
  if ((b.resultat > 0 && aleatoire() < 0.65)
    || (b.resultat === 0 && aleatoire() < 0.25)) {
    await terminer(db, m, m.mise, "adversaire-abandonne",
      "Ton adversaire ne suit pas.");
  } else {
    m.mise = 4;
    m.message = "Il suit ! La partie vaut maintenant 4 points.";
    await sauvegarder(db, m);
  }
  return vueMatch(m, await totalPoints(db, email));
}

// Réponse au « Tout donner » de l'ordinateur : accepter (mise 4) ou
// abandonner (-2 points), prototype valide().
export async function repondrePropositionCoup(db: Db, email: string,
  accepter: unknown) {
  const m = await matchEnCours(db, email);
  if (!m || !m.propositionIA)
    throw new ErreurCoup("Aucune proposition en attente.");
  m.propositionIA = false;
  if (accepter === true) {
    m.mise = 4; m.message = "Tu suis : la partie vaut 4 points.";
    await sauvegarder(db, m);
  } else {
    await terminer(db, m, -2, "abandon", "Tu limites la casse.");
  }
  return vueMatch(m, await totalPoints(db, email));
}

export async function abandonnerCoup(db: Db, email: string) {
  const m = await matchEnCours(db, email);
  if (m) await terminer(db, m, -m.mise, "abandon", "Partie abandonnée.");
  return { ok: true };
}

export async function dernierMatchCoup(db: Db, email: string) {
  const m = await dernierMatch(db, email);
  return m ? vueMatch(m, await totalPoints(db, email)) : null;
}
