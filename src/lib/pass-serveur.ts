import type { Db } from "mongodb";
import { assurerPortefeuille, crediterCoins } from "./coins-serveur";
import { crediterPoints, soldePoints } from "./points-serveur";
import { jourParis } from "./packs-serveur";

// Passe premium (tranche 2026-12-30, correction Matteo) :
// - Récompense standard : gratuite pour tous, 50 Coins chaque jour.
// - Passe premium : en place dans l'application, mais contenu et prix
//   restent à déterminer avec Matteo. Aucun nouvel achat n'est proposé
//   pour l'instant ; les passes déjà actifs gardent leurs réclamations
//   existantes (pack/Points/missions) jusqu'à leur fin.
// Journée et semaine (lundi → dimanche) en heure de Paris.
// Idempotence : chaque récompense/mission réclamée insère d'abord un
// document dans pass_reclamations, clé unique email + récompense + période
// (index unique créé ici, collection neuve) ; le crédit suit, avec sa
// propre clé dans la collection de la monnaie concernée. Un double clic
// ou un rejeu ne crédite donc jamais deux fois.
// Crédits via les collections existantes : portefeuilles /
// transactions_coins (Coins), bonus_packs (pack bonus, compté dans le
// stock « bonus » commun aux albums à boosters), points_communs /
// transactions_points (Points).

// Valeurs internes provisoires, non affichées et non vendues : elles ne
// servent qu'aux passes déjà actifs. Contenu/prix définitifs à déterminer.
export const PASS_PREMIUM = { prixCoins: 1500, dureeJours: 30 } as const;
export const PASSE_PREMIUM_EN_PREPARATION = true;

export type RythmePass = "quotidien" | "hebdomadaire";
export type PalierPass = "standard" | "premium";
export type TypeRecompensePass = "coins" | "pack" | "points";

export interface DefPass {
  id: string;
  type: "cadeau" | "mission";
  palier: PalierPass;
  rythme: RythmePass;
  titre: string;
  description: string;
  recompense: { type: TypeRecompensePass; montant: number };
  // Missions seulement : objectif hebdomadaire vérifié en base.
  objectif?: number;
  unite?: string;
}

export const DEFS_PASS: readonly DefPass[] = [
  {
    id: "standard-coins-jour", type: "cadeau", palier: "standard",
    rythme: "quotidien", titre: "Coins du jour",
    description: "La récompense quotidienne standard, gratuite pour tous.",
    recompense: { type: "coins", montant: 50 },
  },
  {
    id: "premium-pack-jour", type: "cadeau", palier: "premium",
    rythme: "quotidien", titre: "Pack bonus du jour",
    description: "Un pack bonus supplémentaire chaque jour, en plus des "
      + "2 boosters quotidiens de chaque album.",
    recompense: { type: "pack", montant: 1 },
  },
  {
    id: "premium-points-semaine", type: "cadeau", palier: "premium",
    rythme: "hebdomadaire", titre: "Points de la semaine",
    description: "100 Points chaque semaine pour améliorer tes cartes.",
    recompense: { type: "points", montant: 100 },
  },
  {
    id: "mission-premium-boosters", type: "mission", palier: "premium",
    rythme: "hebdomadaire", titre: "Ouvre 5 boosters",
    description: "Ouvre 5 boosters cette semaine, albums confondus.",
    recompense: { type: "coins", montant: 50 },
    objectif: 5, unite: "boosters ouverts",
  },
  {
    id: "mission-premium-mini-jeux", type: "mission", palier: "premium",
    rythme: "hebdomadaire", titre: "Termine 3 mini-jeux",
    description: "Termine 3 parties de mini-jeux cette semaine.",
    recompense: { type: "coins", montant: 50 },
    objectif: 3, unite: "mini-jeux terminés",
  },
  {
    id: "mission-premium-duel", type: "mission", palier: "premium",
    rythme: "hebdomadaire", titre: "Joue 1 duel",
    description: "Termine 1 duel cette semaine, victoire ou non.",
    recompense: { type: "points", montant: 25 },
    objectif: 1, unite: "duel terminé",
  },
] as const;

export const defPassParId = (id: unknown): DefPass | null =>
  DEFS_PASS.find(d => d.id === id) ?? null;

export function libelleRecompense(r: DefPass["recompense"]): string {
  if (r.type === "coins") return `+${r.montant} Coins`;
  if (r.type === "points") return `+${r.montant} Points`;
  return r.montant > 1 ? `+${r.montant} packs bonus` : "+1 pack bonus";
}

// --- Logique pure dates / clés (testée sans Mongo) ---

// Lundi (heure de Paris) de la semaine contenant la date, "AAAA-MM-JJ".
export function lundiSemaineParis(date = new Date()): string {
  const [a, m, j] = jourParis(date).split("-").map(Number);
  const base = Date.UTC(a, m - 1, j);
  const decalage = (new Date(base).getUTCDay() + 6) % 7; // lundi = 0
  return new Date(base - decalage * 24 * 3600 * 1000).toISOString().slice(0, 10);
}

// Période de réclamation : le jour Paris (quotidien) ou le lundi de la
// semaine Paris (hebdomadaire). Une récompense par période, jamais deux.
export function periodePour(def: DefPass, date = new Date()): string {
  return def.rythme === "quotidien" ? jourParis(date) : lundiSemaineParis(date);
}

export function cleReclamation(email: string, cadeauId: string, periode: string): string {
  return `pass:${email}:${cadeauId}:${periode}`;
}

// Instant UTC du minuit parisien d'un jour "AAAA-MM-JJ" (gère l'heure
// d'été : 23 h UTC la veille en hiver, 22 h en été).
export function instantMinuitParis(jour: string): Date {
  const [a, m, j] = jour.split("-").map(Number);
  const cible = Date.UTC(a, m - 1, j);
  let utc = cible;
  for (let i = 0; i < 2; i++) {
    const parties = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/Paris", hourCycle: "h23",
      year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", second: "2-digit",
    }).formatToParts(new Date(utc));
    const get = (t: string) => Number(parties.find(p => p.type === t)?.value ?? 0);
    const murParis = Date.UTC(get("year"), get("month") - 1, get("day"),
      get("hour") % 24, get("minute"), get("second"));
    utc = cible - (murParis - utc);
  }
  return new Date(utc);
}

// Bornes [début, fin) de la semaine Paris courante, pour vérifier les
// missions dans les collections datées (packs, parties).
export function bornesSemaineParis(date = new Date()): { lundi: string; debut: Date; fin: Date } {
  const lundi = lundiSemaineParis(date);
  const [a, m, j] = lundi.split("-").map(Number);
  const lundiSuivant = new Date(Date.UTC(a, m - 1, j) + 7 * 24 * 3600 * 1000)
    .toISOString().slice(0, 10);
  return { lundi, debut: instantMinuitParis(lundi), fin: instantMinuitParis(lundiSuivant) };
}

export function finPremiumPour(debut: Date): Date {
  return new Date(debut.getTime() + PASS_PREMIUM.dureeJours * 24 * 3600 * 1000);
}

export function premiumActif(fin: Date | string | null | undefined, maintenant = new Date()): boolean {
  if (!fin) return false;
  const t = new Date(fin).getTime();
  return Number.isFinite(t) && t > maintenant.getTime();
}

// --- Serveur Mongo ---

export class ErreurPass extends Error {
  statut: number;
  constructor(message: string, statut: number) { super(message); this.statut = statut; }
}

// Index uniques des collections neuves du pass, créés une fois par
// processus. Si la création échoue (doublons préexistants), on continue
// en mode vérification avant insertion, comme le reste du code.
const indexPrets = new WeakMap<Db, Promise<void>>();
function assurerIndexPass(db: Db): Promise<void> {
  let p = indexPrets.get(db);
  if (!p) {
    p = (async () => {
      await db.collection("pass_reclamations").createIndex({ cle: 1 }, { unique: true });
      await db.collection("pass_achats").createIndex({ cle: 1 }, { unique: true });
      await db.collection("pass_premium").createIndex({ email: 1 }, { unique: true });
    })().catch(() => { indexPrets.delete(db); });
    indexPrets.set(db, p);
  }
  return p;
}

interface EtatPremium { actif: boolean; debut: string | null; fin: string | null }

async function lirePremium(db: Db, email: string, maintenant: Date): Promise<EtatPremium> {
  const doc = await db.collection("pass_premium").findOne({ email });
  const fin = doc?.fin ? new Date(doc.fin) : null;
  return {
    actif: premiumActif(fin, maintenant),
    debut: doc?.debut ? new Date(doc.debut).toISOString() : null,
    fin: fin ? fin.toISOString() : null,
  };
}

// Progression des missions premium : comptages datés dans les
// collections existantes (packs ouverts, parties terminées).
async function progressionMission(db: Db, email: string, def: DefPass,
  bornes: { debut: Date; fin: Date }): Promise<number> {
  const plage = { $gte: bornes.debut, $lt: bornes.fin };
  if (def.id === "mission-premium-boosters")
    return db.collection("packs").countDocuments({ email, date: plage });
  if (def.id === "mission-premium-mini-jeux")
    return db.collection("parties").countDocuments(
      { email, terminee: true, jeu: { $ne: "duel" }, date: plage });
  if (def.id === "mission-premium-duel")
    return db.collection("parties").countDocuments(
      { email, terminee: true, jeu: "duel", date: plage });
  return 0;
}

export type EtatDefPass = "a-recuperer" | "recupere" | "verrouille-premium"
  | "en-cours" | "connexion-requise";

export async function etatPass(db: Db, email: string, maintenant = new Date()) {
  await assurerIndexPass(db);
  const bornes = bornesSemaineParis(maintenant);
  const [premium, soldeCoins, soldePts] = await Promise.all([
    lirePremium(db, email, maintenant),
    assurerPortefeuille(db, email),
    soldePoints(db, email),
  ]);
  const cles = DEFS_PASS.map(d =>
    cleReclamation(email, d.id, periodePour(d, maintenant)));
  const reclamations = await db.collection("pass_reclamations")
    .find({ cle: { $in: cles } }).toArray();
  const recuperees = new Set(reclamations.map(r => r.cle as string));
  const defs = await Promise.all(DEFS_PASS.map(async (def, i) => {
    const progression = def.type === "mission"
      ? await progressionMission(db, email, def, bornes) : null;
    let etat: EtatDefPass;
    if (recuperees.has(cles[i])) etat = "recupere";
    else if (def.palier === "premium" && !premium.actif) etat = "verrouille-premium";
    else if (def.type === "mission" && (progression ?? 0) < (def.objectif ?? 0)) etat = "en-cours";
    else etat = "a-recuperer";
    return {
      id: def.id, type: def.type, palier: def.palier, rythme: def.rythme,
      titre: def.titre, description: def.description,
      recompense: { ...def.recompense, libelle: libelleRecompense(def.recompense) },
      periode: periodePour(def, maintenant),
      objectif: def.objectif ?? null, unite: def.unite ?? null,
      progression: progression === null ? null
        : Math.min(progression, def.objectif ?? progression),
      etat,
    };
  }));
  return {
    connecte: true,
    jour: jourParis(maintenant),
    semaineDu: bornes.lundi,
    premium: { ...premium, enPreparation: PASSE_PREMIUM_EN_PREPARATION },
    soldeCoins, soldePoints: soldePts,
    cadeaux: defs.filter(d => d.type === "cadeau"),
    missions: defs.filter(d => d.type === "mission"),
    aRecuperer: defs.filter(d => d.etat === "a-recuperer").length,
  };
}

// Catalogue public (visiteur non connecté) : mêmes définitions, aucun état.
export function cataloguePass(maintenant = new Date()) {
  const defs = DEFS_PASS.map(def => ({
    id: def.id, type: def.type, palier: def.palier, rythme: def.rythme,
    titre: def.titre, description: def.description,
    recompense: { ...def.recompense, libelle: libelleRecompense(def.recompense) },
    periode: periodePour(def, maintenant),
    objectif: def.objectif ?? null, unite: def.unite ?? null,
    progression: null, etat: "connexion-requise" as EtatDefPass,
  }));
  return {
    connecte: false,
    jour: jourParis(maintenant),
    semaineDu: lundiSemaineParis(maintenant),
    premium: { actif: false, debut: null, fin: null,
      enPreparation: PASSE_PREMIUM_EN_PREPARATION },
    soldeCoins: 0, soldePoints: 0,
    cadeaux: defs.filter(d => d.type === "cadeau"),
    missions: defs.filter(d => d.type === "mission"),
    aRecuperer: 0,
  };
}

async function crediterRecompense(db: Db, email: string, def: DefPass,
  cle: string, maintenant: Date): Promise<void> {
  const libelle = `Pass ${def.palier} : ${def.titre.toLowerCase()}`;
  if (def.recompense.type === "coins") {
    await crediterCoins(db, email, def.recompense.montant, "pass", libelle, cle);
  } else if (def.recompense.type === "points") {
    // false = transaction déjà présente (crédit déjà fait) : pas une erreur.
    await crediterPoints(db, email, def.recompense.montant, "pass", cle, libelle);
  } else {
    // Pack bonus : stock « bonus » commun aux albums à boosters, comme
    // les bonus de mini-jeux. consommes: 0 posé dès l'insertion : le pack
    // se garde jusqu'à ouverture (sans ce champ, etatPacks périme les
    // bonus non permanents au changement de jour serveur).
    if (!await db.collection("bonus_packs").findOne({ cle }))
      await db.collection("bonus_packs").insertOne({
        email, nombre: def.recompense.montant, consommes: 0,
        source: "pass-premium", cle, date: maintenant,
      });
  }
}

// Récupère une récompense ou une mission terminée. Idempotent : la clé
// email + récompense + période ne peut être réclamée qu'une fois.
export async function recupererPass(db: Db, email: string, cadeauId: unknown,
  maintenant = new Date()) {
  const def = defPassParId(cadeauId);
  if (!def) throw new ErreurPass("Récompense inconnue.", 404);
  await assurerIndexPass(db);
  if (def.palier === "premium") {
    const premium = await lirePremium(db, email, maintenant);
    if (!premium.actif)
      throw new ErreurPass("Cette récompense est réservée au Passe premium.", 403);
  }
  if (def.type === "mission") {
    const progression = await progressionMission(
      db, email, def, bornesSemaineParis(maintenant));
    if (progression < (def.objectif ?? 0))
      throw new ErreurPass(
        `Mission pas encore terminée : ${Math.min(progression, def.objectif ?? 0)}/${def.objectif} ${def.unite}.`, 409);
  }
  const periode = periodePour(def, maintenant);
  const cle = cleReclamation(email, def.id, periode);
  try {
    await db.collection("pass_reclamations").insertOne({
      cle, email, cadeau: def.id, periode, etat: "en-cours", date: maintenant,
    });
  } catch {
    // Clé déjà réclamée. Si le crédit n'avait pas abouti (état resté
    // « en-cours » depuis plus d'une minute), on le termine : chaque
    // crédit porte la même clé dans sa collection, donc sans doublon.
    const existante = await db.collection("pass_reclamations").findOne({ cle });
    const age = existante?.date
      ? maintenant.getTime() - new Date(existante.date).getTime() : 0;
    if (existante && existante.etat !== "credite" && age > 60 * 1000) {
      await crediterRecompense(db, email, def, cle, maintenant);
      await db.collection("pass_reclamations").updateOne({ cle },
        { $set: { etat: "credite", maj: maintenant } });
      return { ok: true, deja: false, repris: true, cadeau: def.id,
        recompense: { ...def.recompense, libelle: libelleRecompense(def.recompense) } };
    }
    return { ok: true, deja: true, cadeau: def.id,
      recompense: { ...def.recompense, libelle: libelleRecompense(def.recompense) } };
  }
  try {
    await crediterRecompense(db, email, def, cle, maintenant);
  } catch (e) {
    // Crédit échoué : on libère la réclamation pour permettre de réessayer.
    await db.collection("pass_reclamations").deleteOne({ cle }).catch(() => {});
    throw e;
  }
  await db.collection("pass_reclamations").updateOne({ cle },
    { $set: { etat: "credite", maj: new Date() } });
  return { ok: true, deja: false, cadeau: def.id,
    recompense: { ...def.recompense, libelle: libelleRecompense(def.recompense) } };
}

// Tout récupérer : récompenses disponibles et missions terminées.
export async function toutRecupererPass(db: Db, email: string, maintenant = new Date()) {
  const etat = await etatPass(db, email, maintenant);
  const disponibles = [...etat.cadeaux, ...etat.missions]
    .filter(d => d.etat === "a-recuperer");
  const recuperes = [];
  for (const d of disponibles) {
    const r = await recupererPass(db, email, d.id, maintenant);
    if (!r.deja) recuperes.push({ cadeau: r.cadeau, recompense: r.recompense });
  }
  return { ok: true, recuperes };
}

// Achat du Passe premium : fermé tant que contenu et prix ne sont pas
// déterminés (rejeu d'un achat passé et passe déjà actif restent gérés).
// Ancien mécanisme idempotent par
// cleAchat (générée par la page à l'ouverture de la confirmation et
// réutilisée en cas de rejeu) ; débit conditionnel au solde, remboursement
// si la place premium est déjà prise par une requête concurrente.
export async function acheterPremiumPass(db: Db, email: string, cleAchat: unknown,
  maintenant = new Date()) {
  if (typeof cleAchat !== "string" || !/^[A-Za-z0-9-]{8,80}$/.test(cleAchat))
    throw new ErreurPass("Clé d'achat invalide : recharge la page.", 400);
  await assurerIndexPass(db);
  const achatExistant = await db.collection("pass_achats").findOne({ cle: cleAchat });
  if (achatExistant) {
    if (achatExistant.email !== email)
      throw new ErreurPass("Clé d'achat déjà utilisée.", 409);
    return { ok: true, deja: true,
      premium: await lirePremium(db, email, maintenant),
      soldeCoins: await assurerPortefeuille(db, email) };
  }
  const premium = await lirePremium(db, email, maintenant);
  if (premium.actif)
    throw new ErreurPass(
      `Ton Passe premium est déjà actif jusqu'au ${new Date(premium.fin!).toLocaleDateString("fr-FR")}.`, 409);
  if (PASSE_PREMIUM_EN_PREPARATION)
    throw new ErreurPass(
      "Le Passe premium est en préparation : son contenu et son prix seront déterminés plus tard.", 409);
  await assurerPortefeuille(db, email);
  // Débit atomique conditionnel : ne passe que si le solde suffit.
  const debit = await db.collection("portefeuilles").findOneAndUpdate(
    { email, solde: { $gte: PASS_PREMIUM.prixCoins } },
    { $inc: { solde: -PASS_PREMIUM.prixCoins } },
    { returnDocument: "after" });
  if (!debit) {
    const solde = await assurerPortefeuille(db, email);
    throw new ErreurPass(
      `Pas assez de Coins : le Passe premium coûte ${PASS_PREMIUM.prixCoins} Coins, tu en as ${solde}.`, 402);
  }
  const rembourser = () => db.collection("portefeuilles").updateOne(
    { email }, { $inc: { solde: PASS_PREMIUM.prixCoins } });
  const debut = maintenant;
  const fin = finPremiumPour(debut);
  // Place premium unique par joueur : on ne la prend que si l'ancien
  // pass est expiré (ou absent), sinon remboursement intégral.
  const maj = await db.collection("pass_premium").updateOne(
    { email, fin: { $lte: maintenant } },
    { $set: { debut, fin, cleAchat, maj: maintenant } });
  if (maj.matchedCount === 0) {
    try {
      await db.collection("pass_premium").insertOne(
        { email, debut, fin, cleAchat, maj: maintenant });
    } catch {
      await rembourser();
      const actuel = await lirePremium(db, email, maintenant);
      const doc = await db.collection("pass_premium").findOne({ email });
      if (doc?.cleAchat === cleAchat)
        return { ok: true, deja: true, premium: actuel,
          soldeCoins: await assurerPortefeuille(db, email) };
      throw new ErreurPass("Ton Passe premium vient d'être activé : aucun Coins débité en double.", 409);
    }
  }
  try {
    await db.collection("pass_achats").insertOne({
      cle: cleAchat, email, prixCoins: PASS_PREMIUM.prixCoins,
      debut, fin, date: maintenant,
    });
  } catch {
    // Achat déjà enregistré (rejeu concurrent) : on rembourse ce débit-ci.
    await rembourser();
    return { ok: true, deja: true,
      premium: await lirePremium(db, email, maintenant),
      soldeCoins: await assurerPortefeuille(db, email) };
  }
  await db.collection("transactions_coins").insertOne({
    email, montant: -PASS_PREMIUM.prixCoins, source: "pass-premium",
    libelle: `Passe premium ${PASS_PREMIUM.dureeJours} jours`,
    cle: `pass-achat:${cleAchat}`, date: maintenant,
  }).catch(() => {});
  return { ok: true, deja: false,
    premium: { actif: true, debut: debut.toISOString(), fin: fin.toISOString() },
    soldeCoins: debit.solde as number };
}
