import { NextResponse } from "next/server";
import { emailSession } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import {
  ErreurJourMatch, enregistrerPronostic, etatJourMatch,
  etatJourMatchSansBase,
} from "@/lib/jour-match-serveur";

// Jour de match : match vedette et classement lisibles sans compte ;
// pronostic réservé aux joueurs connectés, gratuit, un par match,
// modifiable jusqu'au coup d'envoi. Aucune action publique ne saisit
// de résultat : le règlement suit la saisie côté serveur uniquement
// (voir src/lib/jour-match-serveur.ts).
export async function GET() {
  const db = await getDb();
  if (!db) return NextResponse.json(await etatJourMatchSansBase());
  const email = await emailSession();
  return NextResponse.json(await etatJourMatch(db, email));
}

export async function POST(req: Request) {
  const email = await emailSession();
  if (!email)
    return NextResponse.json(
      { erreur: "Connecte-toi pour pronostiquer, c'est gratuit." },
      { status: 401 });
  const db = await getDb();
  if (!db)
    return NextResponse.json(
      { erreur: "Base de données indisponible." }, { status: 503 });
  const body = await req.json().catch(() => ({}));
  try {
    if (body.action !== "pronostiquer")
      return NextResponse.json({ erreur: "Action inconnue." }, { status: 400 });
    return NextResponse.json(await enregistrerPronostic(db, email, body));
  } catch (e) {
    if (e instanceof ErreurJourMatch)
      return NextResponse.json({ erreur: e.message }, { status: e.statut });
    throw e;
  }
}
