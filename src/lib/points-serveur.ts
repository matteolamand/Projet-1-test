import type { Db } from "mongodb";
import { ALBUMS_BOOSTERS, CATEGORIES_JOUEURS, COUTS_AMELIORATION, POINTS, SAISON_ACTUELLE } from "./config-jeu";
import { jourParis } from "./packs-serveur";

// Points par album (étape 3, prompt Matteo 2026-12-25 sections 5-7) :
// solde séparé Ligue des champions / Ligue 1, serveur Mongo fait foi.
// Toute opération porte une clé unique : rejouer la même requête ne
// crédite/débite jamais deux fois (idempotence).
// Gains : doublon Icône 100 / Star 30 / Confirmé 10 / Effectif 5,
// mission du jour 10 (ouvrir 1 booster de l'album, une fois par jour
// et par album), mini-jeu gagné 5 (3 fois par jour et par album max,
// album choisi par le joueur), club complété 200 (une fois par saison).
// Dépense : améliorer une carte d'un niveau, coûts 50 à 2000.

export type AlbumPoints = (typeof ALBUMS_BOOSTERS)[number];
export const estAlbumPoints = (a: unknown): a is AlbumPoints =>
  typeof a === "string" && (ALBUMS_BOOSTERS as readonly string[]).includes(a);

export function pointsDoublon(categorieTirage: string | undefined): number {
  return CATEGORIES_JOUEURS.find(c => c.id === categorieTirage)?.pointsDoublon
    ?? CATEGORIES_JOUEURS[CATEGORIES_JOUEURS.length - 1].pointsDoublon;
}
export function coutAmelioration(niveauActuel: number): number | null {
  if (niveauActuel < 1 || niveauActuel >= 8) return null;
  return COUTS_AMELIORATION[niveauActuel] ?? null;
}

const collSoldes = (db: Db) => db.collection("points_albums");
const collTx = (db: Db) => db.collection("transactions_points");

export async function soldePoints(db: Db, email: string, album: AlbumPoints): Promise<number> {
  const doc = await collSoldes(db).findOne({ email, album, saison: SAISON_ACTUELLE });
  return Math.max(0, doc?.solde ?? 0);
}
export async function soldesPoints(db: Db, email: string): Promise<Record<string, number>> {
  const docs = await collSoldes(db).find({ email, saison: SAISON_ACTUELLE }).toArray();
  return Object.fromEntries(ALBUMS_BOOSTERS.map(a =>
    [a, Math.max(0, docs.find(d => d.album === a)?.solde ?? 0)]));
}

// Crédit idempotent : la transaction (clé unique) est insérée d'abord ;
// si la clé existe déjà, rien n'est crédité une seconde fois.
export async function crediterPoints(db: Db, email: string, album: AlbumPoints,
  montant: number, source: string, cle: string, detail = ""): Promise<boolean> {
  if (montant <= 0) return false;
  try {
    await collTx(db).insertOne({ email, album, saison: SAISON_ACTUELLE, montant,
      source, cle, detail, jour: jourParis(), date: new Date() });
  } catch { return false; } // clé déjà utilisée
  await collSoldes(db).updateOne({ email, album, saison: SAISON_ACTUELLE },
    { $inc: { solde: montant }, $set: { email, album, saison: SAISON_ACTUELLE, maj: new Date() } },
    { upsert: true });
  return true;
}

// Mission du jour par album : ouvrir au moins 1 booster de l'album.
export async function crediterMissionJour(db: Db, email: string, album: AlbumPoints): Promise<boolean> {
  return crediterPoints(db, email, album, POINTS.missionJour, "mission-jour",
    `mission:${email}:${album}:${SAISON_ACTUELLE}:${jourParis()}`,
    "Mission du jour : ouvrir un booster");
}
export async function missionJourFaite(db: Db, email: string, album: AlbumPoints): Promise<boolean> {
  const doc = await collTx(db).findOne({
    cle: `mission:${email}:${album}:${SAISON_ACTUELLE}:${jourParis()}` });
  return !!doc;
}

// Mini-jeu gagné : 5 points, 3 fois par jour et par album maximum.
// La clé par partie empêche tout double crédit sur la même partie.
export async function crediterMiniJeu(db: Db, email: string, album: AlbumPoints,
  jeu: string, partieId: string): Promise<{ credite: boolean; restantsAujourdhui: number }> {
  const jour = jourParis();
  const deja = await collTx(db).countDocuments(
    { email, album, saison: SAISON_ACTUELLE, source: "mini-jeu", jour });
  if (deja >= POINTS.miniJeuxMaxParJour)
    return { credite: false, restantsAujourdhui: 0 };
  const credite = await crediterPoints(db, email, album, POINTS.miniJeuGagne, "mini-jeu",
    `minijeu:${partieId}`, `Mini-jeu gagné : ${jeu}`);
  return { credite, restantsAujourdhui: Math.max(0,
    POINTS.miniJeuxMaxParJour - deja - (credite ? 1 : 0)) };
}

// Club complété dans un album : 200 points, une fois par saison et par club.
export async function crediterClubComplete(db: Db, email: string, album: AlbumPoints,
  club: string): Promise<boolean> {
  return crediterPoints(db, email, album, POINTS.clubComplete, "club-complete",
    `club:${email}:${album}:${SAISON_ACTUELLE}:${club}`, `Club complété : ${club}`);
}

// Améliorer une carte d'un niveau : débit atomique conditionnel au solde
// et au niveau attendu (anti double-clic / double requête), remboursement
// si la montée de niveau échoue, Vitrine permanente mise à jour.
export async function ameliorerCarte(db: Db, email: string, album: AlbumPoints,
  carte: { id: string; club: string; joueur: string }, niveauAttendu: number):
  Promise<{ ok: true; niveau: number; cout: number; solde: number } |
          { ok: false; erreur: string; statut: number }> {
  const cout = coutAmelioration(niveauAttendu);
  if (cout === null) return { ok: false, statut: 400,
    erreur: "Cette carte est déjà au niveau maximum (Holographique)." };
  const ex = await db.collection("exemplaires").findOne({ email, carteId: carte.id });
  if (!ex || (ex.nombre ?? 0) < 1)
    return { ok: false, statut: 404, erreur: "Tu ne possèdes pas encore cette carte." };
  // Migration douce : niveau déjà atteint par les anciens seuils conservé.
  const niveauActuel = ex.niveau ?? niveauAttendu;
  if (niveauActuel !== niveauAttendu)
    return { ok: false, statut: 409,
      erreur: `La carte est déjà au niveau ${niveauActuel} : recharge l'album.` };
  // Débit atomique : ne passe que si le solde suffit.
  const debit = await collSoldes(db).updateOne(
    { email, album, saison: SAISON_ACTUELLE, solde: { $gte: cout } },
    { $inc: { solde: -cout }, $set: { maj: new Date() } });
  if (debit.matchedCount === 0) {
    const solde = await soldePoints(db, email, album);
    return { ok: false, statut: 402,
      erreur: `Points insuffisants : il faut ${cout} points, tu en as ${solde} dans cet album.` };
  }
  // Montée de niveau conditionnelle au niveau attendu.
  const montee = await db.collection("exemplaires").updateOne(
    { email, carteId: carte.id, niveau: niveauAttendu },
    { $set: { niveau: niveauAttendu + 1, album, saison: SAISON_ACTUELLE, maj: new Date() } });
  let monteeOk = montee.matchedCount > 0;
  if (!monteeOk && ex.niveau === undefined) {
    // Ancien exemplaire sans niveau stocké : on pose le niveau suivant.
    const pose = await db.collection("exemplaires").updateOne(
      { email, carteId: carte.id, niveau: { $exists: false } },
      { $set: { niveau: niveauAttendu + 1, album, saison: SAISON_ACTUELLE, maj: new Date() } });
    monteeOk = pose.matchedCount > 0;
  }
  if (!monteeOk) {
    await collSoldes(db).updateOne({ email, album, saison: SAISON_ACTUELLE },
      { $inc: { solde: cout }, $set: { maj: new Date() } });
    return { ok: false, statut: 409, erreur: "Amélioration déjà effectuée : recharge l'album." };
  }
  await collTx(db).insertOne({ email, album, saison: SAISON_ACTUELLE, montant: -cout,
    source: "amelioration", cle: `amelioration:${email}:${carte.id}:${niveauAttendu}:${Date.now()}`,
    detail: `${carte.joueur} niveau ${niveauAttendu} → ${niveauAttendu + 1}`,
    jour: jourParis(), date: new Date() }).catch(() => {});
  // Vitrine permanente : la carte améliorée y reste pour toujours.
  await db.collection("vitrine").updateOne(
    { email, carteId: carte.id },
    { $set: { email, carteId: carte.id, album, saison: SAISON_ACTUELLE,
        club: carte.club, joueur: carte.joueur, niveau: niveauAttendu + 1, maj: new Date() } },
    { upsert: true });
  return { ok: true, niveau: niveauAttendu + 1, cout,
    solde: await soldePoints(db, email, album) };
}
