import type { Db } from "mongodb";
import { PACKS_PAR_JOUR } from "./albums";

// Packs gratuits du jour (10 + bonus de jeu du jour) + packs achetés en Coins,
// qui eux ne périment pas (bonus_packs avec permanent: true, suivis par consommes).
export async function etatPacks(db: Db, email: string) {
  const debutJour = new Date(); debutJour.setHours(0, 0, 0, 0);
  const [ouvertsGratuits, bonusJourDocs, permanents] = await Promise.all([
    db.collection("packs").countDocuments({ email, date: { $gte: debutJour }, sourcePaiement: { $ne: "coins" } }),
    db.collection("bonus_packs").find({ email, date: { $gte: debutJour }, permanent: { $ne: true } }).toArray(),
    db.collection("bonus_packs").find({ email, permanent: true }).toArray(),
  ]);
  const bonusJour = bonusJourDocs.reduce((s, d) => s + (d.nombre ?? 0), 0);
  const gratuits = Math.max(0, PACKS_PAR_JOUR + bonusJour - ouvertsGratuits);
  const achetes = permanents.reduce((s, d) => s + Math.max(0, (d.nombre ?? 0) - (d.consommes ?? 0)), 0);
  return { gratuits, achetes, total: gratuits + achetes };
}

export async function packsRestants(db: Db, email: string) {
  return (await etatPacks(db, email)).total;
}

// Consomme un pack acheté en Coins (le plus ancien d'abord). false si aucun.
export async function consommerPackAchete(db: Db, email: string) {
  const docs = await db.collection("bonus_packs").find({ email, permanent: true }).sort({ date: 1 }).toArray();
  const doc = docs.find(d => (d.nombre ?? 0) - (d.consommes ?? 0) > 0);
  if (!doc) return false;
  await db.collection("bonus_packs").updateOne({ _id: doc._id }, { $inc: { consommes: 1 } });
  return true;
}
