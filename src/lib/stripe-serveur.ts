import { createHmac, timingSafeEqual } from "crypto";
import type { OffreCoins } from "./offres-coins";

// Intégration Stripe par l'API REST (pas de SDK) : Checkout hébergé + webhook signé.
// Les clés vivent uniquement dans les variables d'environnement (Vercel / .env local).
export type EtatStripe = "absent" | "test" | "live";
export function etatStripe(): EtatStripe {
  const cle = process.env.STRIPE_SECRET_KEY;
  if (!cle) return "absent";
  return cle.startsWith("sk_live_") || cle.startsWith("rk_live_") ? "live" : "test";
}

export async function creerSessionCheckout(offre: OffreCoins, email: string, origine: string) {
  const cle = process.env.STRIPE_SECRET_KEY;
  if (!cle) throw new Error("STRIPE_SECRET_KEY absente");
  const corps = new URLSearchParams({
    mode: "payment",
    customer_email: email,
    client_reference_id: email,
    success_url: `${origine}/boutique?paiement=succes`,
    cancel_url: `${origine}/boutique?paiement=annule`,
    "line_items[0][quantity]": "1",
    "line_items[0][price_data][currency]": "eur",
    "line_items[0][price_data][unit_amount]": String(offre.prixCentimes),
    "line_items[0][price_data][product_data][name]": `${offre.coins.toLocaleString("fr-FR")} Coins Cards Collector`,
    "line_items[0][price_data][product_data][description]": "Monnaie du jeu Cards Collector, utilisable en packs dans la boutique.",
    "metadata[email]": email,
    "metadata[offre]": offre.id,
    "metadata[coins]": String(offre.coins),
  });
  const r = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: { Authorization: `Bearer ${cle}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: corps,
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok || !data.url) throw new Error(data?.error?.message ?? `Stripe a répondu ${r.status}`);
  return data.url as string;
}

// Vérification de signature webhook Stripe : HMAC-SHA256 de "<timestamp>.<payload brut>",
// en-tête "t=...,v1=...", tolérance 5 minutes contre les rejeux anciens.
export function verifierSignatureWebhook(payload: string, entete: string | null, secret: string): boolean {
  if (!entete || !secret) return false;
  let timestamp = "";
  const signatures: string[] = [];
  for (const partie of entete.split(",")) {
    const [cle, valeur] = partie.split("=", 2);
    if (cle === "t") timestamp = valeur;
    if (cle === "v1" && valeur) signatures.push(valeur);
  }
  const t = Number(timestamp);
  if (!timestamp || !Number.isFinite(t) || signatures.length === 0) return false;
  if (Math.abs(Date.now() / 1000 - t) > 300) return false;
  const attendue = createHmac("sha256", secret).update(`${timestamp}.${payload}`).digest("hex");
  return signatures.some(sig =>
    sig.length === attendue.length && timingSafeEqual(Buffer.from(sig), Buffer.from(attendue)));
}
