import type { Db } from "mongodb";
import { ALBUMS_BOOSTERS, BOOSTERS, SAISON_ACTUELLE } from "./config-jeu";

// Boosters quotidiens par album (étape 2, prompt Matteo 2026-12-25) :
// 2 boosters de 5 cartes par jour et par album (Ligue des champions,
// Ligue 1), serveur Mongo fait foi, journée en heure de Paris.
// Défaut signalé : ce système remplace le pack offert toutes les 12 h ;
// le stock déjà accumulé, les bonus de jeux/duels et les packs achetés
// en Coins sont conservés et consommés après les boosters du jour,
// dans n'importe quel album à boosters. Ordre de consommation :
// booster quotidien de l'album → ancien stock offert → bonus → Coins.

export function jourParis(date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" }).format(date);
}
export function prochainMinuitParis(date = new Date()): Date {
  const parties = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Paris", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false,
  }).formatToParts(date);
  const get = (t: string) => Number(parties.find(p => p.type === t)?.value ?? 0);
  const ecoule = ((get("hour") % 24) * 3600 + get("minute") * 60 + get("second")) * 1000;
  return new Date(date.getTime() + (24 * 3600 * 1000 - ecoule));
}

export interface EtatBoosterAlbum { album: string; restants: number; utilises: number; parJour: number; prochainReset: string }

async function boostersParAlbum(db: Db, email: string): Promise<Record<string, EtatBoosterAlbum>> {
  const jour = jourParis();
  const docs = await db.collection("boosters_quotidiens")
    .find({ email, saison: SAISON_ACTUELLE, jour }).toArray();
  const prochainReset = prochainMinuitParis().toISOString();
  return Object.fromEntries(ALBUMS_BOOSTERS.map(album => {
    const utilises = Math.min(BOOSTERS.parJourParAlbum,
      docs.find(d => d.album === album)?.utilises ?? 0);
    return [album, { album, utilises, parJour: BOOSTERS.parJourParAlbum,
      restants: BOOSTERS.parJourParAlbum - utilises, prochainReset }];
  }));
}

// Ancien stock « pack offert 12 h » : conservé tel quel, sans nouvel accrual.
async function stockOffertAncien(db: Db, email: string): Promise<number> {
  const doc = await db.collection("packs_offerts").findOne({ email });
  return Math.max(0, doc?.stock ?? 0);
}

export async function etatPacks(db: Db, email: string, album?: string) {
  const debutJour = new Date(); debutJour.setHours(0, 0, 0, 0);
  await db.collection("bonus_packs").updateMany(
    { email, permanent: { $ne: true }, date: { $lt: debutJour }, consommes: { $exists: false } },
    [{ $set: { consommes: "$nombre" } }]);
  const [boosters, offerts, bonusDocs, permanents] = await Promise.all([
    boostersParAlbum(db, email),
    stockOffertAncien(db, email),
    db.collection("bonus_packs").find({ email, permanent: { $ne: true } }).toArray(),
    db.collection("bonus_packs").find({ email, permanent: true }).toArray(),
  ]);
  const bonus = bonusDocs.reduce((s, d) => s + Math.max(0, (d.nombre ?? 0) - (d.consommes ?? 0)), 0);
  const achetes = permanents.reduce((s, d) => s + Math.max(0, (d.nombre ?? 0) - (d.consommes ?? 0)), 0);
  const quotidiens = Object.values(boosters).reduce((s, b) => s + b.restants, 0);
  const pourAlbum = album && boosters[album] ? boosters[album].restants : quotidiens;
  return {
    boostersParAlbum: boosters,
    boosterAlbum: album ? boosters[album] ?? null : null,
    quotidiens,
    offerts,
    bonus,
    achetes,
    gratuits: pourAlbum + offerts + bonus,
    total: pourAlbum + offerts + bonus + achetes,
    totalTousAlbums: quotidiens + offerts + bonus + achetes,
    prochainPackOffert: prochainMinuitParis().toISOString(),
    prochainResetBoosters: prochainMinuitParis().toISOString(),
    stockOffertsMax: BOOSTERS.parJourParAlbum,
    saison: SAISON_ACTUELLE,
  };
}

export async function packsRestants(db: Db, email: string, album?: string) {
  return (await etatPacks(db, email, album)).total;
}

// Consomme un booster de l'album : quotidien d'abord, puis ancien stock
// offert, bonus de jeux/duels, packs achetés en Coins. Source ou null.
export async function consommerPack(db: Db, email: string, album?: string):
  Promise<"booster-quotidien" | "offert" | "bonus" | "coins" | null> {
  if (album && (ALBUMS_BOOSTERS as readonly string[]).includes(album)) {
    const jour = jourParis();
    const filtre = { email, album, saison: SAISON_ACTUELLE, jour };
    const maj = await db.collection("boosters_quotidiens").updateOne(
      { ...filtre, utilises: { $lt: BOOSTERS.parJourParAlbum } },
      { $inc: { utilises: 1 }, $set: { maj: new Date() } });
    if (maj.matchedCount > 0) return "booster-quotidien";
    try {
      await db.collection("boosters_quotidiens").insertOne({ ...filtre, utilises: 1, maj: new Date() });
      return "booster-quotidien";
    } catch { /* déjà créé par une requête concurrente et épuisé */ }
  }
  const etat = await etatPacks(db, email, album);
  if (etat.offerts > 0) {
    await db.collection("packs_offerts").updateOne({ email },
      { $set: { stock: etat.offerts - 1, prochainPackA: null, maj: new Date() } });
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
