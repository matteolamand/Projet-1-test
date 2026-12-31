import type { Db } from "mongodb";
import { ALBUMS_BOOSTERS, CATEGORIES_JOUEURS, COUTS_AMELIORATION, POINTS, SAISON_ACTUELLE } from "./config-jeu";
import { jourParis } from "./packs-serveur";

// Points COMMUNS à tous les albums (correction Matteo 2026-12-26) :
// un seul solde, utilisable pour améliorer une carte de n'importe quel
// album. Serveur Mongo fait foi, toute opération porte une clé unique
// (idempotence). Migration : à la première lecture, les anciens soldes
// par album (points_albums) sont additionnés dans points_communs.
// Gains : doublon Icône 100 / Star 30 / Confirmé 10 / Effectif 5,
// mission du jour 10 (ouvrir 1 booster, une fois par jour au total),
// mini-jeu gagné 5 (3 fois par jour au total), club complété 200
// (une fois par saison et par club). Dépense : coûts 50 à 2000.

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

const collSoldes = (db: Db) => db.collection("points_communs");
const collAnciensSoldes = (db: Db) => db.collection("points_albums");
const collTx = (db: Db) => db.collection("transactions_points");

// Migration paresseuse et idempotente : le document commun est créé une
// seule fois ($setOnInsert) avec la somme des anciens soldes par album.
export async function assurerSoldeCommun(db: Db, email: string): Promise<number> {
  const existant = await collSoldes(db).findOne({ email, saison: SAISON_ACTUELLE });
  if (existant) return Math.max(0, existant.solde ?? 0);
  const anciens = await collAnciensSoldes(db)
    .find({ email, saison: SAISON_ACTUELLE }).toArray();
  const somme = anciens.reduce((t, d) => t + Math.max(0, d.solde ?? 0), 0);
  await collSoldes(db).updateOne({ email, saison: SAISON_ACTUELLE },
    { $setOnInsert: { email, saison: SAISON_ACTUELLE, solde: somme,
        migreDepuisAlbums: true, maj: new Date() } }, { upsert: true });
  const doc = await collSoldes(db).findOne({ email, saison: SAISON_ACTUELLE });
  return Math.max(0, doc?.solde ?? somme);
}
export async function soldePoints(db: Db, email: string): Promise<number> {
  return assurerSoldeCommun(db, email);
}

// Crédit idempotent : la transaction (clé unique) est insérée d'abord ;
// si la clé existe déjà, rien n'est crédité une seconde fois.
export async function crediterPoints(db: Db, email: string,
  montant: number, source: string, cle: string, detail = "",
  albumOrigine?: string): Promise<boolean> {
  if (montant <= 0) return false;
  await assurerSoldeCommun(db, email);
  try {
    await collTx(db).insertOne({ email, album: albumOrigine ?? null,
      saison: SAISON_ACTUELLE, montant,
      source, cle, detail, jour: jourParis(), date: new Date() });
  } catch { return false; } // clé déjà utilisée
  await collSoldes(db).updateOne({ email, saison: SAISON_ACTUELLE },
    { $inc: { solde: montant }, $set: { maj: new Date() } });
  return true;
}

// Crédits en lot (ouverture de packs : doublons + mission + clubs) :
// mêmes règles que crediterPoints répété, en 3 allers-retours au lieu
// de 3 par crédit (solde assuré et clés existantes lues en $in en
// parallèle, transactions insérées en insertMany, solde incrémenté une fois du
// total réellement inséré). Idempotence : une clé déjà en base (ou en
// double dans le lot, première occurrence gagnante) n'est pas recréditée
// et rend false, comme l'insertion en échec de crediterPoints. Si
// insertMany signale des erreurs d'écriture, seules les transactions
// effectivement insérées sont comptées dans le solde ; une erreur autre
// qu'un doublon de clé est ensuite relancée (les crédits insérés restent
// acquis, comme dans la boucle séquentielle d'origine). Retourne un
// booléen par crédit, dans l'ordre d'entrée.
export interface CreditPointsLot {
  montant: number; source: string; cle: string; detail?: string;
  albumOrigine?: string;
}
export async function crediterPointsLot(db: Db, email: string,
  credits: CreditPointsLot[]): Promise<boolean[]> {
  const credites = credits.map(() => false);
  const aTraiter: number[] = [];
  const clesVues = new Set<string>();
  credits.forEach((c, i) => {
    if (c.montant <= 0 || clesVues.has(c.cle)) return;
    clesVues.add(c.cle);
    aTraiter.push(i);
  });
  if (!aTraiter.length) return credites;
  const [, docsExistants] = await Promise.all([
    assurerSoldeCommun(db, email),
    collTx(db).find({ cle: { $in: aTraiter.map(i => credits[i].cle) } },
      { projection: { cle: 1 } }).toArray(),
  ]);
  const existantes = new Set(docsExistants.map(d => d.cle as string));
  const nouveaux = aTraiter.filter(i => !existantes.has(credits[i].cle));
  if (!nouveaux.length) return credites;
  const jour = jourParis();
  const date = new Date();
  let inseres = nouveaux;
  let erreurAutre: unknown = null;
  try {
    await collTx(db).insertMany(nouveaux.map(i => {
      const c = credits[i];
      return { email, album: c.albumOrigine ?? null, saison: SAISON_ACTUELLE,
        montant: c.montant, source: c.source, cle: c.cle,
        detail: c.detail ?? "", jour, date };
    }), { ordered: false });
  } catch (e) {
    // BulkWriteError : writeErrors[].index désigne les documents refusés
    // (doublon de clé = déjà crédité par une requête concurrente).
    const writeErrors = (e as { writeErrors?: { index: number; code?: number }[] })
      ?.writeErrors;
    if (!Array.isArray(writeErrors)) throw e; // état inconnu : ne rien incrémenter
    const refuses = new Set(writeErrors.map(w => w.index));
    inseres = nouveaux.filter((_, j) => !refuses.has(j));
    if (writeErrors.some(w => w.code !== 11000)) erreurAutre = e;
  }
  if (inseres.length) {
    const total = inseres.reduce((t, i) => t + credits[i].montant, 0);
    await collSoldes(db).updateOne({ email, saison: SAISON_ACTUELLE },
      { $inc: { solde: total }, $set: { maj: new Date() } });
    for (const i of inseres) credites[i] = true;
  }
  if (erreurAutre) throw erreurAutre;
  return credites;
}

// Mission du jour globale : ouvrir au moins 1 booster, quel que soit
// l'album, une fois par jour au total (anciennes clés par album du jour
// comptées pour ne pas créditer deux fois le jour de la migration).
export async function missionJourFaite(db: Db, email: string): Promise<boolean> {
  const jour = jourParis();
  const cles = [`mission:${email}:${SAISON_ACTUELLE}:${jour}`,
    ...ALBUMS_BOOSTERS.map(a => `mission:${email}:${a}:${SAISON_ACTUELLE}:${jour}`)];
  // Un seul aller-retour ($in) au lieu d'un findOne par clé.
  return !!(await collTx(db).findOne({ cle: { $in: cles } },
    { projection: { cle: 1 } }));
}
// Même crédit que crediterMissionJour, sous forme d'élément de lot
// (l'appelant a déjà vérifié missionJourFaite ; la clé reste le garde
// d'idempotence si une ouverture concurrente crédite entre-temps).
export function creditMissionJourLot(email: string,
  albumOrigine?: string): CreditPointsLot {
  return { montant: POINTS.missionJour, source: "mission-jour",
    cle: `mission:${email}:${SAISON_ACTUELLE}:${jourParis()}`,
    detail: "Mission du jour : ouvrir un booster", albumOrigine };
}
export async function crediterMissionJour(db: Db, email: string,
  albumOrigine?: string): Promise<boolean> {
  if (await missionJourFaite(db, email)) return false;
  const c = creditMissionJourLot(email, albumOrigine);
  return crediterPoints(db, email, c.montant, c.source, c.cle, c.detail,
    c.albumOrigine);
}

// Mini-jeu gagné : 5 points, 3 fois par jour au total (tous albums).
// La clé par partie empêche tout double crédit sur la même partie.
export async function crediterMiniJeu(db: Db, email: string,
  jeu: string, partieId: string, montant: number = POINTS.miniJeuGagne): Promise<{ credite: boolean; restantsAujourdhui: number }> {
  const jour = jourParis();
  const deja = await collTx(db).countDocuments(
    { email, saison: SAISON_ACTUELLE, source: "mini-jeu", jour });
  if (deja >= POINTS.miniJeuxMaxParJour)
    return { credite: false, restantsAujourdhui: 0 };
  const credite = await crediterPoints(db, email, montant, "mini-jeu",
    `minijeu:${partieId}`, `Mini-jeu gagné : ${jeu}`);
  return { credite, restantsAujourdhui: Math.max(0,
    POINTS.miniJeuxMaxParJour - deja - (credite ? 1 : 0)) };
}

// Club complété dans un album : 200 points, une fois par saison et par club.
export function creditClubCompleteLot(email: string, album: AlbumPoints,
  club: string): CreditPointsLot {
  return { montant: POINTS.clubComplete, source: "club-complete",
    cle: `club:${email}:${album}:${SAISON_ACTUELLE}:${club}`,
    detail: `Club complété : ${club}`, albumOrigine: album };
}
export async function crediterClubComplete(db: Db, email: string, album: AlbumPoints,
  club: string): Promise<boolean> {
  const c = creditClubCompleteLot(email, album, club);
  return crediterPoints(db, email, c.montant, c.source, c.cle, c.detail,
    c.albumOrigine);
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
  await assurerSoldeCommun(db, email);
  // Débit atomique sur le solde commun : ne passe que s'il suffit.
  const debit = await collSoldes(db).updateOne(
    { email, saison: SAISON_ACTUELLE, solde: { $gte: cout } },
    { $inc: { solde: -cout }, $set: { maj: new Date() } });
  if (debit.matchedCount === 0) {
    const solde = await soldePoints(db, email);
    return { ok: false, statut: 402,
      erreur: `Points insuffisants : il faut ${cout} points, tu en as ${solde}.` };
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
    await collSoldes(db).updateOne({ email, saison: SAISON_ACTUELLE },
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
    solde: await soldePoints(db, email) };
}
