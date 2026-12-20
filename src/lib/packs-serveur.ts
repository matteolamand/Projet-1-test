import type { Db } from "mongodb";
import { PACK_OFFERT_HEURES, PACKS_OFFERTS_MAX } from "./albums";

// Pack offert toutes les 12 h façon Pokémon TCG Pocket : stock max 2 pour ne
// pas perdre celui de la nuit. Le serveur Mongo fait foi (timestamps), aucun
// calcul de confiance côté client. Ordre de consommation : offerts, puis
// bonus de jeux/duels, puis packs achetés en Coins (permanents).
const DOUZE_H = PACK_OFFERT_HEURES * 3600 * 1000;

interface EtatOffert { stock: number; prochainPackA: Date | null }

async function etatOffert(db: Db, email: string): Promise<EtatOffert> {
  const maintenant = new Date();
  const doc = await db.collection("packs_offerts").findOne({ email });
  if (!doc) {
    // Migration / nouveau compte : premier pack offert disponible immédiatement.
    const etat = { stock: 1, prochainPackA: new Date(maintenant.getTime() + DOUZE_H) };
    await db.collection("packs_offerts").insertOne({ email, ...etat, maj: maintenant });
    return etat;
  }
  let stock = Math.min(PACKS_OFFERTS_MAX, doc.stock ?? 0);
  let prochain: Date | null = doc.prochainPackA ? new Date(doc.prochainPackA) : null;
  if (stock < PACKS_OFFERTS_MAX && !prochain) prochain = new Date(maintenant.getTime() + DOUZE_H);
  while (prochain && prochain.getTime() <= maintenant.getTime() && stock < PACKS_OFFERTS_MAX) {
    stock += 1;
    prochain = new Date(prochain.getTime() + DOUZE_H);
  }
  if (stock >= PACKS_OFFERTS_MAX) prochain = null; // stock plein : le minuteur repart à la consommation
  if (stock !== doc.stock || (prochain?.getTime() ?? null) !== (doc.prochainPackA ? new Date(doc.prochainPackA).getTime() : null)) {
    await db.collection("packs_offerts").updateOne({ email },
      { $set: { stock, prochainPackA: prochain, maj: maintenant } });
  }
  return { stock, prochainPackA: prochain };
}

export async function etatPacks(db: Db, email: string) {
  const debutJour = new Date(); debutJour.setHours(0, 0, 0, 0);
  // Migration bonus : les bonus d'avant aujourd'hui expiraient le jour même.
  await db.collection("bonus_packs").updateMany(
    { email, permanent: { $ne: true }, date: { $lt: debutJour }, consommes: { $exists: false } },
    [{ $set: { consommes: "$nombre" } }]);
  const [offert, bonusDocs, permanents] = await Promise.all([
    etatOffert(db, email),
    db.collection("bonus_packs").find({ email, permanent: { $ne: true } }).toArray(),
    db.collection("bonus_packs").find({ email, permanent: true }).toArray(),
  ]);
  const bonus = bonusDocs.reduce((s, d) => s + Math.max(0, (d.nombre ?? 0) - (d.consommes ?? 0)), 0);
  const achetes = permanents.reduce((s, d) => s + Math.max(0, (d.nombre ?? 0) - (d.consommes ?? 0)), 0);
  return {
    offerts: offert.stock,
    bonus,
    achetes,
    gratuits: offert.stock + bonus, // compatibilité affichage
    total: offert.stock + bonus + achetes,
    prochainPackOffert: offert.prochainPackA?.toISOString() ?? null,
    stockOffertsMax: PACKS_OFFERTS_MAX,
  };
}

export async function packsRestants(db: Db, email: string) {
  return (await etatPacks(db, email)).total;
}

// Consomme un pack dans l'ordre offert → bonus → acheté. Renvoie la source ou null.
export async function consommerPack(db: Db, email: string): Promise<"offert" | "bonus" | "coins" | null> {
  const etat = await etatPacks(db, email);
  if (etat.offerts > 0) {
    const maintenant = new Date();
    const stock = etat.offerts - 1;
    const prochain = etat.prochainPackOffert
      ? new Date(etat.prochainPackOffert)
      : new Date(maintenant.getTime() + DOUZE_H);
    await db.collection("packs_offerts").updateOne({ email },
      { $set: { stock, prochainPackA: prochain, maj: maintenant } });
    return "offert";
  }
  for (const permanent of [false, true]) {
    const docs = await db.collection("bonus_packs")
      .find({ email, permanent: permanent ? true : { $ne: true } }).sort({ date: 1 }).toArray();
    const doc = docs.find(d => (d.nombre ?? 0) - (d.consommes ?? 0) > 0);
    if (doc) {
      await db.collection("bonus_packs").updateOne({ _id: doc._id }, { $inc: { consommes: 1 } });
      return permanent ? "coins" : "bonus";
    }
  }
  return null;
}
