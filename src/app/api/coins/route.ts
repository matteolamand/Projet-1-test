import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { emailSession } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import { PRIX_PACK_COINS, assurerPortefeuille, debiterCoins, historiqueCoins } from "@/lib/coins-serveur";
import { etatPacks } from "@/lib/packs-serveur";
import { etatStripe } from "@/lib/stripe-serveur";
import { ALBUMS_BOOSTERS, cataloguePrixPacks, estQuantitePack,
  prixPackCoins } from "@/lib/config-jeu";
import { decisionIdempotence, empreinteOuverture } from "@/lib/tirage";

// Boutique Coins. Prix des sachets dans config-jeu.ts, exposés en
// catalogue pour l'affichage (album 200/900/1700, premium commun
// 350/1600/3000 en x1/x5/x10, 5 cartes par pack).
// Achat de stock : seul le stock album à boosters (LDC/Ligue 1) est
// vendu ici, en stock permanent typé (bonus_packs permanent +
// typePack/album), consommé par l'ouverture x1 sans payerCoins comme
// avant, sans casser etatPacks. Le premium et les albums spéciaux ne
// se stockent pas : ouverture directe en Coins via POST /api/packs
// { type: "premium", quantite, payerCoins: true, cleIdempotence } —
// les vendre en stock créerait un stock que l'ouverture ignorerait
// (double paiement). POST premium/spécial répond donc 400 avec la
// marche à suivre. Idempotence d'achat par cleIdempotence optionnelle
// (collection achats_packs_coins, même logique que les ouvertures).
const OUVERTURE_DIRECTE = {
  premium: "POST /api/packs { type: \"premium\", quantite: 1|5|10, payerCoins: true, cleIdempotence }",
  albumSpecial: "POST /api/packs { type: \"album\", album, quantite: 1|5|10, payerCoins: true, cleIdempotence }",
};

export async function GET() {
  const catalogue = cataloguePrixPacks();
  const email = await emailSession();
  if (!email) return NextResponse.json({ connecte: false, solde: 0, prixPack: PRIX_PACK_COINS, catalogue, ouvertureDirecte: OUVERTURE_DIRECTE, historique: [], paiement: etatStripe() });
  const db = await getDb();
  if (!db) return NextResponse.json({ erreur: "Base de données indisponible." }, { status: 503 });
  const solde = await assurerPortefeuille(db, email);
  const [historique, packs, permanents] = await Promise.all([
    historiqueCoins(db, email), etatPacks(db, email),
    db.collection("bonus_packs").find({ email, permanent: true }).toArray(),
  ]);
  // Stock permanent typé : album par album à boosters, reste = stock
  // commun historique (acheté avant le typage, utilisable partout).
  const stocksTypes = { album: {} as Record<string, number>, commun: 0 };
  for (const d of permanents) {
    const reste = Math.max(0, (d.nombre ?? 0) - (d.consommes ?? 0));
    if (d.typePack === "album" && typeof d.album === "string")
      stocksTypes.album[d.album] = (stocksTypes.album[d.album] ?? 0) + reste;
    else stocksTypes.commun += reste;
  }
  return NextResponse.json({ connecte: true, solde, prixPack: PRIX_PACK_COINS,
    catalogue, ouvertureDirecte: OUVERTURE_DIRECTE, stocksTypes,
    historique, packs, paiement: etatStripe() });
}

// Achat de pack(s) album à boosters contre des Coins, en stock
// permanent typé. Corps : { quantite: 1|5|10, type?: "album",
// album?: "ligue-des-champions"|"ligue-1", cleIdempotence? }.
// Historique { quantite } inchangé, au prix config x1/x5/x10.
export async function POST(req: Request) {
  const email = await emailSession();
  if (!email) return NextResponse.json({ erreur: "Connecte-toi pour acheter un pack." }, { status: 401 });
  const corps = await req.json().catch(() => ({}));
  const type = corps.type ?? "album";
  if (type === "premium")
    return NextResponse.json({ erreur: "Le pack premium commun ne se stocke pas : ouvre-le directement en Coins.",
      code: "ouverture-directe", ouvertureDirecte: OUVERTURE_DIRECTE.premium,
      catalogue: cataloguePrixPacks() }, { status: 400 });
  if (type !== "album")
    return NextResponse.json({ erreur: "Type de pack inconnu : album ou premium." }, { status: 400 });
  const album = corps.album ?? null;
  if (album !== null && !(ALBUMS_BOOSTERS as readonly string[]).includes(album))
    return NextResponse.json({ erreur: "Seuls les albums à boosters (Ligue des champions, Ligue 1) se stockent : cet album s'ouvre directement en Coins.",
      code: "ouverture-directe", ouvertureDirecte: OUVERTURE_DIRECTE.albumSpecial,
      catalogue: cataloguePrixPacks() }, { status: 400 });
  const q = estQuantitePack(corps.quantite) ? corps.quantite : 1;
  let cle = typeof corps.cleIdempotence === "string" ? corps.cleIdempotence.trim() : "";
  if (corps.cleIdempotence !== undefined && (!cle || cle.length > 128))
    return NextResponse.json({ erreur: "cleIdempotence invalide (chaîne de 128 caractères maximum)." }, { status: 400 });
  if (!cle) cle = randomUUID();
  const db = await getDb();
  if (!db) return NextResponse.json({ erreur: "Base de données indisponible." }, { status: 503 });

  const empreinte = empreinteOuverture({ type: "album", album, quantite: q, payerCoins: true });
  const claimId = `${email}:${cle}`;
  const claims = db.collection("achats_packs_coins");
  try {
    await claims.insertOne({ _id: claimId as never, email, cle, empreinte,
      statut: "en-cours", date: new Date() });
  } catch {
    const existant = await claims.findOne({ _id: claimId as never });
    const decision = decisionIdempotence(existant ?? undefined, empreinte);
    if (decision === "rejeu" && existant?.resultat)
      return NextResponse.json({ ...existant.resultat, rejeu: true });
    if (decision === "conflit")
      return NextResponse.json({ erreur: "Cette clé d'idempotence a déjà servi pour un autre achat.",
        code: "cle-idempotence-conflit" }, { status: 409 });
    return NextResponse.json({ erreur: "Achat déjà en cours avec cette clé : réessaie dans un instant.",
      code: "achat-en-cours" }, { status: 409 });
  }
  const libererClaim = () => claims.deleteOne({ _id: claimId as never, statut: "en-cours" }).catch(() => {});

  const cout = prixPackCoins("album", q);
  const solde = await debiterCoins(db, email, cout, "boutique",
    q > 1 ? `Achat de ${q} packs album` : "Achat d'un pack album",
    `achat-pack:${email}:${cle}`);
  if (solde === null) {
    await libererClaim();
    return NextResponse.json({ erreur: `Pas assez de Coins : il te faut ${cout} 🪙. Joue aux mini-jeux pour en gagner !`,
      code: "fonds-insuffisants", type: "album", album, quantite: q,
      prixCoins: cout, catalogue: cataloguePrixPacks() }, { status: 402 });
  }
  await db.collection("bonus_packs").insertOne({
    email, nombre: q, consommes: 0, permanent: true, source: "boutique-coins",
    typePack: "album", album, cleIdempotence: cle, date: new Date(),
  });
  const corpsResultat = { ok: true, rejeu: false, cleIdempotence: cle,
    type: "album", album, quantite: q, prixCoins: cout, solde,
    packsAchetes: q, catalogue: cataloguePrixPacks(),
    packs: await etatPacks(db, email) };
  await claims.updateOne({ _id: claimId as never, statut: "en-cours" },
    { $set: { statut: "termine", resultat: corpsResultat, maj: new Date() } })
    .catch(() => {});
  return NextResponse.json(corpsResultat);
}
