import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { offreParId } from "@/lib/offres-coins";
import { crediterCoins } from "@/lib/coins-serveur";
import { verifierSignatureWebhook } from "@/lib/stripe-serveur";

// Webhook Stripe : seul endroit où des Coins achetés sont crédités,
// après vérification de la signature et contrôle du montant payé.
export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) return NextResponse.json({ erreur: "Webhook non configuré." }, { status: 503 });
  const payload = await req.text();
  if (!verifierSignatureWebhook(payload, req.headers.get("stripe-signature"), secret))
    return NextResponse.json({ erreur: "Signature invalide." }, { status: 400 });

  let evenement;
  try { evenement = JSON.parse(payload); }
  catch { return NextResponse.json({ erreur: "Payload illisible." }, { status: 400 }); }

  if (evenement.type !== "checkout.session.completed")
    return NextResponse.json({ ok: true, ignore: evenement.type });

  const session = evenement.data?.object ?? {};
  if (session.payment_status !== "paid")
    return NextResponse.json({ ok: true, ignore: "non payé" });

  const offre = offreParId(session.metadata?.offre);
  const email = session.metadata?.email;
  const coins = Number(session.metadata?.coins);
  if (!offre || !email || coins !== offre.coins ||
      session.amount_total !== offre.prixCentimes || session.currency !== "eur")
    return NextResponse.json({ erreur: "Session incohérente avec le catalogue." }, { status: 400 });

  const db = await getDb();
  if (!db) return NextResponse.json({ erreur: "Base de données indisponible." }, { status: 503 });

  // Idempotence : un même paiement Stripe ne crédite qu'une fois, même si le webhook est rejoué.
  try {
    await db.collection("paiements").insertOne({
      _id: session.id, email, offre: offre.id, coins,
      montantCentimes: session.amount_total, devise: session.currency,
      mode: evenement.livemode ? "live" : "test", date: new Date(),
    });
  } catch (e: unknown) {
    if ((e as { code?: number })?.code === 11000)
      return NextResponse.json({ ok: true, dejaTraite: true });
    throw e;
  }

  const source = evenement.livemode ? "achat-stripe-live" : "achat-stripe-test";
  const solde = await crediterCoins(db, email, coins, source,
    `Achat de ${coins.toLocaleString("fr-FR")} Coins${evenement.livemode ? "" : " (mode test)"}`);
  return NextResponse.json({ ok: true, solde });
}
