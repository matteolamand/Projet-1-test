import type { Db } from "mongodb";
import { ECONOMIE, PRIX_PACKS_COINS } from "./config-jeu";

// Monnaie du jeu : les Coins 🪙, gagnés en jouant, dépensés en packs.
// Prix des sachets dans config-jeu.ts (PRIX_PACKS_COINS : album
// 200/900/1700, premium commun 350/1600/3000 pour x1/x5/x10).
export const COINS_BIENVENUE = 500;
// Compatibilité : prix historique d'un pack album x1.
export const PRIX_PACK_COINS = PRIX_PACKS_COINS.album[1];

export async function assurerPortefeuille(db: Db, email: string) {
  const existant = await db.collection("portefeuilles").findOne({ email });
  if (existant) return existant.solde as number;
  await db.collection("portefeuilles").insertOne({ email, solde: COINS_BIENVENUE, date: new Date() });
  await db.collection("transactions_coins").insertOne({
    email, montant: COINS_BIENVENUE, source: "bienvenue",
    libelle: "Bonus de bienvenue", date: new Date(),
  });
  return COINS_BIENVENUE;
}

export async function crediterCoins(db: Db, email: string, montant: number,
  source: string, libelle: string, cle?: string) {
  if (montant <= 0) return assurerPortefeuille(db, email);
  // Clé d'idempotence optionnelle (récompenses de duel réconciliées) :
  // si la transaction existe déjà, le crédit a déjà eu lieu. Portefeuille
  // assuré et clé vérifiée en parallèle (lectures indépendantes) ; si la
  // clé existe, le solde est relu pour rester postérieur au crédit.
  const [, deja] = await Promise.all([assurerPortefeuille(db, email),
    cle ? db.collection("transactions_coins").findOne({ cle },
      { projection: { cle: 1 } }) : Promise.resolve(null)]);
  if (deja) return assurerPortefeuille(db, email);
  const r = await db.collection("portefeuilles").findOneAndUpdate(
    { email }, { $inc: { solde: montant } }, { returnDocument: "after" });
  await db.collection("transactions_coins").insertOne({
    email, montant, source, libelle, ...(cle ? { cle } : {}), date: new Date(),
  });
  return (r?.solde as number) ?? montant;
}

// Retourne le nouveau solde, ou null si fonds insuffisants. Clé
// d'idempotence optionnelle (ouverture de packs) : si la transaction
// porte déjà cette clé, le débit a déjà eu lieu, on rend le solde sans
// débiter une seconde fois.
export async function debiterCoins(db: Db, email: string, montant: number, source: string, libelle: string, cle?: string) {
  // Portefeuille assuré et clé d'idempotence vérifiée en parallèle ;
  // si la clé existe, le solde est relu pour rester postérieur au débit.
  const [, deja] = await Promise.all([assurerPortefeuille(db, email),
    cle ? db.collection("transactions_coins").findOne({ cle },
      { projection: { cle: 1 } }) : Promise.resolve(null)]);
  if (deja) return assurerPortefeuille(db, email);
  const r = await db.collection("portefeuilles").findOneAndUpdate(
    { email, solde: { $gte: montant } }, { $inc: { solde: -montant } }, { returnDocument: "after" });
  if (!r) return null;
  await db.collection("transactions_coins").insertOne({
    email, montant: -montant, source, libelle, ...(cle ? { cle } : {}), date: new Date() });
  return r.solde as number;
}

export async function historiqueCoins(db: Db, email: string, limite = 20) {
  const docs = await db.collection("transactions_coins").find({ email }).sort({ date: -1 }).limit(limite).toArray();
  return docs.map(d => ({ montant: d.montant, source: d.source, libelle: d.libelle, date: d.date }));
}

// Plafond économie validée : les mini-jeux rapportent au maximum
// 150 Coins par jour et par joueur (heure de Paris). Retourne le
// montant réellement crédité pour l'affichage honnête.
export async function crediterCoinsMiniJeu(db: Db, email: string,
  montant: number, source: string, libelle: string): Promise<number> {
  if (montant <= 0) return 0;
  const jour = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" }).format(new Date());
  const deja = await db.collection("transactions_coins")
    .find({ email, jourMiniJeu: jour, montant: { $gt: 0 } }).toArray();
  const gagne = deja.reduce((somme, t) => somme + (t.montant ?? 0), 0);
  const credite = Math.max(0, Math.min(montant,
    ECONOMIE.plafondCoinsMiniJeuxJour - gagne));
  if (!credite) return 0;
  await assurerPortefeuille(db, email);
  await db.collection("portefeuilles").updateOne({ email }, { $inc: { solde: credite } });
  await db.collection("transactions_coins").insertOne({
    email, montant: credite, source, libelle, jourMiniJeu: jour, date: new Date(),
  });
  return credite;
}
