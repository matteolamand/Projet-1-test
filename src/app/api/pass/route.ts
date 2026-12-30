import { NextResponse } from "next/server";
import { emailSession } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import { ErreurPass, acheterPremiumPass, cataloguePass, etatPass,
  recupererPass, toutRecupererPass } from "@/lib/pass-serveur";

// Passe premium : état (GET, catalogue public si non connecté) et
// actions (POST) — acheter-premium (Coins du jeu, idempotent par
// cleAchat, fermé en préparation), recuperer récompense/mission.
export async function GET() {
  const email = await emailSession();
  if (!email) return NextResponse.json(cataloguePass());
  const db = await getDb();
  if (!db) return NextResponse.json({ erreur: "Base de données indisponible." }, { status: 503 });
  return NextResponse.json(await etatPass(db, email));
}

export async function POST(req: Request) {
  const email = await emailSession();
  if (!email)
    return NextResponse.json({ erreur: "Connecte-toi pour utiliser le Passe premium." }, { status: 401 });
  const corps = await req.json().catch(() => ({}));
  const db = await getDb();
  if (!db) return NextResponse.json({ erreur: "Base de données indisponible." }, { status: 503 });
  try {
    let resultat;
    if (corps.action === "acheter-premium")
      resultat = await acheterPremiumPass(db, email, corps.cleAchat);
    else if (corps.action === "recuperer")
      resultat = await recupererPass(db, email, corps.cadeauId);
    else if (corps.action === "tout-recuperer")
      resultat = await toutRecupererPass(db, email);
    else
      return NextResponse.json({ erreur: "Action inconnue." }, { status: 400 });
    return NextResponse.json({ ...resultat, etat: await etatPass(db, email) });
  } catch (e) {
    if (e instanceof ErreurPass)
      return NextResponse.json({ erreur: e.message }, { status: e.statut });
    throw e;
  }
}
