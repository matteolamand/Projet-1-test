import { NextResponse } from "next/server";
import { emailSession } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import {
  ErreurBallon, abandonnerBallon, avancerBallon, choisirJoueurBallon,
  demarrerMatchBallon, enregistrerEquipeBallon, etatBallon,
  repondreBallon,
} from "@/lib/ballon-serveur";

// Mini-jeu « Le ballon » (étape 1, ordinateur) : une seule route,
// actions POST. Le serveur fait foi (voir ballon-serveur.ts) : la
// bonne réponse et les choix de l'ordinateur ne partent jamais vers
// le client avant la révélation.
export async function GET() {
  const email = await emailSession();
  const db = await getDb();
  if (!email || !db)
    return NextResponse.json({ connecte: false });
  try {
    return NextResponse.json(await etatBallon(db, email));
  } catch (e) {
    return erreur(e);
  }
}

export async function POST(req: Request) {
  const email = await emailSession();
  const db = await getDb();
  if (!email || !db)
    return NextResponse.json(
      { erreur: "Connecte-toi pour jouer à « Le ballon »." },
      { status: 401 });
  const corps = await req.json().catch(() => ({})) as {
    action?: string; formation?: unknown; carteIds?: unknown;
    niveau?: unknown; index?: unknown; choix?: unknown;
  };
  try {
    switch (corps.action) {
      case "equipe":
        return NextResponse.json(await enregistrerEquipeBallon(
          db, email, corps.formation, corps.carteIds));
      case "demarrer":
        return NextResponse.json({ match: await demarrerMatchBallon(
          db, email, corps.niveau) });
      case "choisir":
        return NextResponse.json({ match: await choisirJoueurBallon(
          db, email, corps.index) });
      case "repondre":
        return NextResponse.json({ match: await repondreBallon(
          db, email, corps.choix) });
      case "avancer":
        return NextResponse.json({ match: await avancerBallon(db, email) });
      case "abandonner":
        return NextResponse.json(await abandonnerBallon(db, email));
      default:
        return NextResponse.json({ erreur: "Action inconnue." },
          { status: 400 });
    }
  } catch (e) {
    return erreur(e);
  }
}

function erreur(e: unknown) {
  if (e instanceof ErreurBallon)
    return NextResponse.json({ erreur: e.message }, { status: e.statut });
  console.error("ballon", e);
  return NextResponse.json({ erreur: "Erreur serveur." }, { status: 500 });
}
