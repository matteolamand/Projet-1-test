import { NextResponse } from "next/server";
import { emailSession } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import {
  ErreurCoup, abandonnerCoup, demarrerMatchCoup, enregistrerDeckCoup,
  etatCoup, repondrePropositionCoup, toutDonnerCoup, validerTourCoup,
} from "@/lib/coup-denvoi-serveur";

// « Coup d'envoi » entraînement ordinateur : le serveur fait foi,
// la main de l'ordinateur et les conditions non révélées ne partent
// jamais vers le client (voir coup-denvoi-serveur.ts).
export async function GET() {
  const email = await emailSession();
  const db = await getDb();
  if (!email || !db) return NextResponse.json({ connecte: false });
  try {
    return NextResponse.json(await etatCoup(db, email));
  } catch (e) { return erreur(e); }
}

export async function POST(req: Request) {
  const email = await emailSession();
  const db = await getDb();
  if (!email || !db)
    return NextResponse.json(
      { erreur: "Connecte-toi pour jouer à « Coup d'envoi »." },
      { status: 401 });
  const corps = await req.json().catch(() => ({})) as {
    action?: string; carteIds?: unknown; poses?: unknown;
    accepter?: unknown;
  };
  try {
    switch (corps.action) {
      case "deck":
        return NextResponse.json(
          await enregistrerDeckCoup(db, email, corps.carteIds));
      case "demarrer":
        return NextResponse.json(
          { match: await demarrerMatchCoup(db, email) });
      case "valider":
        return NextResponse.json(
          { match: await validerTourCoup(db, email, corps.poses) });
      case "tout-donner":
        return NextResponse.json(
          { match: await toutDonnerCoup(db, email) });
      case "proposition":
        return NextResponse.json({ match: await repondrePropositionCoup(
          db, email, corps.accepter) });
      case "abandonner":
        return NextResponse.json(await abandonnerCoup(db, email));
      default:
        return NextResponse.json({ erreur: "Action inconnue." },
          { status: 400 });
    }
  } catch (e) { return erreur(e); }
}

function erreur(e: unknown) {
  if (e instanceof ErreurCoup)
    return NextResponse.json({ erreur: e.message }, { status: e.statut });
  console.error("coup-denvoi", e);
  return NextResponse.json({ erreur: "Erreur serveur." }, { status: 500 });
}
