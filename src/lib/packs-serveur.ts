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

// Compteur stocké -> nombre >= 0 (garde NaN/négatif, sans arrondir :
// la consommation existante n'est pas modifiée).
const compteur = (v: unknown): number =>
  typeof v === "number" && Number.isFinite(v) ? Math.max(0, v) : 0;

async function boostersParAlbum(db: Db, email: string): Promise<Record<string, EtatBoosterAlbum>> {
  const jour = jourParis();
  const docs = await db.collection("boosters_quotidiens")
    .find({ email, saison: SAISON_ACTUELLE, jour }).toArray();
  const prochainReset = prochainMinuitParis().toISOString();
  return Object.fromEntries(ALBUMS_BOOSTERS.map(album => {
    // Somme des docs du jour (doublons possibles sans index unique) :
    // l'état affiché ne doit jamais annoncer plus que le plafond.
    const utilises = Math.min(BOOSTERS.parJourParAlbum,
      docs.filter(d => d.album === album)
        .reduce((s, d) => s + compteur(d.utilises), 0));
    return [album, { album, utilises, parJour: BOOSTERS.parJourParAlbum,
      restants: BOOSTERS.parJourParAlbum - utilises, prochainReset }];
  }));
}

// Ancien stock « pack offert 12 h » : conservé tel quel, sans nouvel accrual.
async function stockOffertAncien(db: Db, email: string): Promise<number> {
  const doc = await db.collection("packs_offerts").findOne({ email });
  return compteur(doc?.stock);
}

export async function etatPacks(db: Db, email: string, album?: string) {
  const debutJour = new Date(); debutJour.setHours(0, 0, 0, 0);
  // Expiration des bonus en parallèle des lectures qu'elle ne touche pas
  // (quotidiens, ancien stock offert) ; les bonus sont ensuite lus en une
  // seule requête puis séparés permanent / non permanent en mémoire
  // (permanent absent = non permanent, comme le filtre $ne: true).
  const [, boosters, offerts] = await Promise.all([
    db.collection("bonus_packs").updateMany(
      { email, permanent: { $ne: true }, date: { $lt: debutJour }, consommes: { $exists: false } },
      [{ $set: { consommes: "$nombre" } }]),
    boostersParAlbum(db, email),
    stockOffertAncien(db, email),
  ]);
  const tousBonus = await db.collection("bonus_packs").find({ email }).toArray();
  const bonusDocs = tousBonus.filter(d => d.permanent !== true);
  const permanents = tousBonus.filter(d => d.permanent === true);
  const bonus = bonusDocs.reduce((s, d) => s + Math.max(0, compteur(d.nombre) - compteur(d.consommes)), 0);
  const achetes = permanents.reduce((s, d) => s + Math.max(0, compteur(d.nombre) - compteur(d.consommes)), 0);
  const quotidiens = Object.values(boosters).reduce((s, b) => s + b.restants, 0);
  const pourAlbum = album && boosters[album] ? boosters[album].restants : quotidiens;
  // État cohérent (ergonomie 2026-12-29) : le total global est la
  // somme exacte du détail — quotidiens de CHAQUE album + ancien stock
  // offert + bonus + achetés. Le stock (offerts/bonus/achetés) est
  // commun aux albums ; seuls les quotidiens sont par album, donc le
  // disponible pour UN album = quotidiens de cet album + stock commun
  // (plus petit que le total global, ce n'est pas une incohérence).
  // Exemple du prompt : 2 quotidiens LDC + 2 Ligue 1 + 2 offerts
  // anciens + 0 bonus + 4 achetés = 10 au total, 8 pour un album.
  // Champs historiques inchangés (total/gratuits = pour l'album
  // demandé, ou global sans album) ; consommation inchangée.
  const stockCommun = offerts + bonus + achetes;
  const totalGlobal = quotidiens + stockCommun;
  const quotidiensParAlbum = Object.fromEntries(
    Object.values(boosters).map(b => [b.album, b.restants]));
  const disponiblesPourAlbum = album && boosters[album]
    ? boosters[album].restants + stockCommun : null;
  return {
    boostersParAlbum: boosters,
    boosterAlbum: album ? boosters[album] ?? null : null,
    quotidiens,
    quotidiensParAlbum,
    offerts,
    offertsAnciens: offerts,
    bonus,
    achetes,
    stockCommun,
    totalGlobal,
    disponiblesPourAlbum,
    detail: {
      quotidiensParAlbum,
      quotidiens,
      offertsAnciens: offerts,
      bonus,
      achetes,
      stockCommun,
      total: totalGlobal,
      album: album && boosters[album] ? album : null,
      quotidiensAlbum: album && boosters[album] ? boosters[album].restants : null,
      disponiblesPourAlbum,
    },
    gratuits: pourAlbum + offerts + bonus,
    total: pourAlbum + offerts + bonus + achetes,
    totalTousAlbums: totalGlobal,
    prochainPackOffert: prochainMinuitParis().toISOString(),
    prochainResetBoosters: prochainMinuitParis().toISOString(),
    stockOffertsMax: BOOSTERS.parJourParAlbum,
    saison: SAISON_ACTUELLE,
  };
}

export async function packsRestants(db: Db, email: string, album?: string) {
  return (await etatPacks(db, email, album)).total;
}

export type SourcePack = "booster-quotidien" | "offert" | "bonus" | "coins";
// Détail d'une consommation, pour pouvoir la restaurer exactement si
// l'ouverture échoue avant toute carte appliquée (booster jamais perdu) :
// jour du quotidien consommé, ou _id du doc bonus/acheté décrémenté.
export interface ConsommationPack {
  source: SourcePack; jour?: string; bonusId?: unknown;
}

// Consomme un booster de l'album : quotidien d'abord, puis ancien stock
// offert, bonus de jeux/duels, packs achetés en Coins. Source ou null.
export async function consommerPack(db: Db, email: string, album?: string):
  Promise<SourcePack | null> {
  return (await consommerPackDetail(db, email, album))?.source ?? null;
}

export async function consommerPackDetail(db: Db, email: string, album?: string):
  Promise<ConsommationPack | null> {
  if (album && (ALBUMS_BOOSTERS as readonly string[]).includes(album)) {
    const jour = jourParis();
    const filtre = { email, album, saison: SAISON_ACTUELLE, jour };
    // Plafond quotidien vérifié sur la somme des docs du jour avant
    // d'insérer : sans index unique en base, l'ancien code insérait un
    // nouveau doc « utilises: 1 » à chaque ouverture une fois le
    // plafond atteint (boosters quotidiens sans fin, état affiché à 0).
    // Ordre de consommation inchangé ; un index unique
    // { email, album, saison, jour } reste recommandé contre les
    // ouvertures strictement simultanées.
    const docsJour = await db.collection("boosters_quotidiens")
      .find(filtre).toArray();
    const utilisesJour = docsJour.reduce((s, d) => s + compteur(d.utilises), 0);
    if (utilisesJour < BOOSTERS.parJourParAlbum) {
      const maj = await db.collection("boosters_quotidiens").updateOne(
        { ...filtre, utilises: { $lt: BOOSTERS.parJourParAlbum } },
        { $inc: { utilises: 1 }, $set: { maj: new Date() } });
      if (maj.matchedCount > 0) return { source: "booster-quotidien", jour };
      if (docsJour.length === 0) {
        try {
          await db.collection("boosters_quotidiens").insertOne({ ...filtre, utilises: 1, maj: new Date() });
          return { source: "booster-quotidien", jour };
        } catch { /* déjà créé par une requête concurrente et épuisé */ }
      }
    }
  }
  const etat = await etatPacks(db, email, album);
  if (etat.offerts > 0) {
    await db.collection("packs_offerts").updateOne({ email },
      { $set: { stock: etat.offerts - 1, prochainPackA: null, maj: new Date() } });
    return { source: "offert" };
  }
  for (const permanent of [false, true]) {
    const docs = await db.collection("bonus_packs")
      .find({ email, permanent: permanent ? true : { $ne: true } }).sort({ date: 1 }).toArray();
    const doc = docs.find(d => (d.nombre ?? 0) - (d.consommes ?? 0) > 0);
    if (doc) {
      await db.collection("bonus_packs").updateOne({ _id: doc._id }, { $inc: { consommes: 1 } });
      return { source: permanent ? "coins" : "bonus", bonusId: doc._id };
    }
  }
  return null;
}

// Restaure exactement une consommation (ouverture interrompue avant
// toute carte appliquée) : quotidien du jour consommé décrémenté,
// ancien stock offert réincrémenté, doc bonus/acheté précis
// décrémenté de ses consommes. Idempotente : le marqueur
// restaurations_packs (_id = clé de l'ouverture) est réclamé d'abord,
// comme les clés de transactions ; un second appel avec la même clé ne
// restaure rien et rend false. Sans clé, la restauration a lieu une
// fois par appel (l'appelant ne doit appeler qu'une fois).
export async function restaurerPack(db: Db, email: string,
  album: string | undefined, consommation: ConsommationPack,
  cleRestauration?: string): Promise<boolean> {
  if (cleRestauration) {
    try {
      await db.collection("restaurations_packs").insertOne({
        _id: cleRestauration as never, email, album: album ?? null,
        source: consommation.source, date: new Date() });
    } catch { return false; } // déjà restaurée pour cette ouverture
  }
  switch (consommation.source) {
    case "booster-quotidien":
      await db.collection("boosters_quotidiens").updateOne(
        { email, album, saison: SAISON_ACTUELLE,
          jour: consommation.jour ?? jourParis(), utilises: { $gt: 0 } },
        { $inc: { utilises: -1 }, $set: { maj: new Date() } });
      break;
    case "offert":
      await db.collection("packs_offerts").updateOne({ email },
        { $inc: { stock: 1 },
          $setOnInsert: { email, prochainPackA: null },
          $set: { maj: new Date() } },
        { upsert: true });
      break;
    case "bonus":
    case "coins":
      if (consommation.bonusId !== undefined)
        await db.collection("bonus_packs").updateOne(
          { _id: consommation.bonusId as never, consommes: { $gt: 0 } },
          { $inc: { consommes: -1 } });
      break;
  }
  return true;
}
