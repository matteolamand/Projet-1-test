import { NextResponse } from "next/server";
import { emailSession } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import {
  ErreurCommunaute, listerCommunaute, proposerEchange,
  repondreEchange, suivreJoueur,
} from "@/lib/communaute-serveur";

// Communauté : vitrines publiques lisibles sans compte ; amis et
// échanges réservés aux joueurs connectés. Aucun e-mail exposé.
export async function GET() {
  const db = await getDb();
  if (!db)
    return NextResponse.json(
      { connecte: false, monId: null, monPseudo: null, mesDoublons: [], joueurs: [], echanges: [] });
  const email = await emailSession();
  return NextResponse.json(await listerCommunaute(db, email));
}

export async function POST(req: Request) {
  const email = await emailSession();
  if (!email)
    return NextResponse.json(
      { erreur: "Connecte-toi pour suivre des joueurs et échanger des cartes." },
      { status: 401 });
  const db = await getDb();
  if (!db)
    return NextResponse.json({ erreur: "Base de données indisponible." }, { status: 503 });
  const body = await req.json().catch(() => ({}));
  try {
    switch (body.action) {
      case "suivre":
        return NextResponse.json(await suivreJoueur(db, email, body.joueurId, true));
      case "ne-plus-suivre":
        return NextResponse.json(await suivreJoueur(db, email, body.joueurId, false));
      case "proposer":
        return NextResponse.json(await proposerEchange(db, email, body));
      case "accepter":
      case "refuser":
      case "annuler":
        return NextResponse.json(
          await repondreEchange(db, email, { echangeId: body.echangeId, action: body.action }));
      default:
        return NextResponse.json({ erreur: "Action inconnue." }, { status: 400 });
    }
  } catch (e) {
    if (e instanceof ErreurCommunaute)
      return NextResponse.json({ erreur: e.message }, { status: e.statut });
    throw e;
  }
}
