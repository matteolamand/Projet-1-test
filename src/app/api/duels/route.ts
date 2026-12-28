import { NextResponse } from "next/server";
import { emailSession } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import { creerDuel, ErreurDuel, listerDuels } from "@/lib/duels-serveur";

export async function GET(req: Request) {
  const email = await emailSession();
  if (!email)
    return NextResponse.json({ connecte: false, adversaires: [], duels: [], badge: 0 });
  const db = await getDb();
  if (!db) return NextResponse.json({ erreur: "Base de données indisponible." }, { status: 503 });
  const marquerResultatsVus =
    new URL(req.url).searchParams.get("marquerResultatsVus") === "1";
  return NextResponse.json(await listerDuels(db, email, { marquerResultatsVus }));
}

export async function POST(req: Request) {
  const email = await emailSession();
  if (!email) return NextResponse.json({ erreur: "Connecte-toi pour défier." }, { status: 401 });
  const db = await getDb();
  if (!db) return NextResponse.json({ erreur: "Base de données indisponible." }, { status: 503 });
  const body = await req.json().catch(() => ({}));
  try {
    const duel = await creerDuel(db, email, {
      adversaireId: body.adversaireId,
      niveau: body.niveau,
      revancheDe: body.revancheDe,
    });
    return NextResponse.json({ ok: true, duelId: duel.id, duel });
  } catch (e) {
    if (e instanceof ErreurDuel)
      return NextResponse.json({ erreur: e.message }, { status: e.statut });
    throw e;
  }
}
