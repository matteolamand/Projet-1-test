import { NextResponse } from "next/server";
import { emailSession } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import { PRIX_PACK_COINS, assurerPortefeuille, debiterCoins, historiqueCoins } from "@/lib/coins-serveur";
import { etatPacks } from "@/lib/packs-serveur";
import { etatStripe } from "@/lib/stripe-serveur";

export async function GET() {
  const email = await emailSession();
  if (!email) return NextResponse.json({ connecte: false, solde: 0, prixPack: PRIX_PACK_COINS, historique: [], paiement: etatStripe() });
  const db = await getDb();
  if (!db) return NextResponse.json({ erreur: "Base de données indisponible." }, { status: 503 });
  const solde = await assurerPortefeuille(db, email);
  const [historique, packs] = await Promise.all([historiqueCoins(db, email), etatPacks(db, email)]);
  return NextResponse.json({ connecte: true, solde, prixPack: PRIX_PACK_COINS, historique, packs, paiement: etatStripe() });
}

// Achat de pack(s) Ligue des champions contre des Coins.
export async function POST(req: Request) {
  const email = await emailSession();
  if (!email) return NextResponse.json({ erreur: "Connecte-toi pour acheter un pack." }, { status: 401 });
  const { quantite } = await req.json().catch(() => ({}));
  const q = [1, 5, 10].includes(quantite) ? quantite : 1;
  const db = await getDb();
  if (!db) return NextResponse.json({ erreur: "Base de données indisponible." }, { status: 503 });
  const cout = PRIX_PACK_COINS * q;
  const solde = await debiterCoins(db, email, cout, "boutique",
    q > 1 ? `Achat de ${q} packs Ligue des champions` : "Achat d'un pack Ligue des champions");
  if (solde === null)
    return NextResponse.json({ erreur: `Pas assez de Coins : il te faut ${cout} 🪙. Joue aux mini-jeux pour en gagner !` }, { status: 402 });
  await db.collection("bonus_packs").insertOne({
    email, nombre: q, consommes: 0, permanent: true, source: "boutique-coins", date: new Date(),
  });
  return NextResponse.json({ ok: true, solde, packsAchetes: q, packs: await etatPacks(db, email) });
}
