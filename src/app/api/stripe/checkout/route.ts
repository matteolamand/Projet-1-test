import { NextResponse } from "next/server";
import { emailSession } from "@/lib/auth";
import { offreParId } from "@/lib/offres-coins";
import { creerSessionCheckout, etatStripe } from "@/lib/stripe-serveur";

// Crée une session Stripe Checkout pour une offre de Coins.
// Le client n'envoie que l'id de l'offre ; prix et Coins viennent du catalogue serveur.
export async function POST(req: Request) {
  const email = await emailSession();
  if (!email) return NextResponse.json({ erreur: "Connecte-toi pour acheter des Coins." }, { status: 401 });
  const { offre: offreId } = await req.json().catch(() => ({}));
  const offre = offreParId(offreId);
  if (!offre) return NextResponse.json({ erreur: "Offre inconnue." }, { status: 400 });
  if (etatStripe() === "absent")
    return NextResponse.json({ erreur: "Paiement bientôt disponible : Stripe n'est pas encore branché." }, { status: 503 });
  const origine = new URL(req.url).origin;
  try {
    const url = await creerSessionCheckout(offre, email, origine);
    return NextResponse.json({ url, mode: etatStripe() });
  } catch (e) {
    console.error("Stripe Checkout:", e instanceof Error ? e.message : e);
    return NextResponse.json({ erreur: "Le paiement n'a pas pu démarrer. Réessaie dans un instant." }, { status: 502 });
  }
}
