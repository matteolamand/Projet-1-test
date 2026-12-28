import { NextResponse } from "next/server";
import { emailSession } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import { badgeDuels } from "@/lib/duels-serveur";

// Compteur du badge de navigation : duels à jouer + résultats non vus.
export async function GET() {
  const email = await emailSession();
  if (!email) return NextResponse.json({ badge: 0 });
  const db = await getDb();
  if (!db) return NextResponse.json({ badge: 0 });
  return NextResponse.json({ badge: await badgeDuels(db, email) });
}
