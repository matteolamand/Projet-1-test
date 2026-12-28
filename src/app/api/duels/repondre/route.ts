import { NextResponse } from "next/server";
import type { Db } from "mongodb";
import { emailSession } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import { ErreurDuel, etatDuel, repondreDuel } from "@/lib/duels-serveur";

async function avecDuel(fn: (db: Db, email: string) => Promise<unknown>) {
  const email = await emailSession();
  if (!email) return NextResponse.json({ erreur: "Connecte-toi." }, { status: 401 });
  const db = await getDb();
  if (!db) return NextResponse.json({ erreur: "Base de données indisponible." }, { status: 503 });
  try {
    return NextResponse.json(await fn(db, email));
  } catch (e) {
    if (e instanceof ErreurDuel)
      return NextResponse.json({ erreur: e.message }, { status: e.statut });
    throw e;
  }
}

// État du duel sans lancer le chrono (aperçu / reprise).
export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get("id") ?? "";
  return avecDuel((db, email) => etatDuel(db, email, id));
}

// action "commencer" : lance (ou reprend sans réinitialiser) le chrono
// de la question courante. Sinon, réponse à la question courante.
export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  return avecDuel((db, email) => body.action === "commencer"
    ? etatDuel(db, email, body.duelId ?? "", { commencer: true })
    : repondreDuel(db, email, body.duelId ?? "",
        { choix: body.choix, indexAttendu: body.indexAttendu }));
}
