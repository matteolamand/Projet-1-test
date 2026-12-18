import type { Db } from "mongodb";
import { PACKS_PAR_JOUR } from "./albums";
export async function packsRestants(db: Db, email: string) {
  const debutJour = new Date(); debutJour.setHours(0,0,0,0);
  const ouverts = await db.collection("packs").countDocuments({ email, date: { $gte: debutJour } });
  const bonusDocs = await db.collection("bonus_packs").find({ email, date: { $gte: debutJour } }).toArray();
  const bonus = bonusDocs.reduce((s, d) => s + (d.nombre ?? 0), 0);
  return Math.max(0, PACKS_PAR_JOUR + bonus - ouverts);
}
