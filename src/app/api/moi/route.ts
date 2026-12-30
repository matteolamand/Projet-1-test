import { NextResponse } from "next/server";
import { emailSession } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import { estClubCoeur, estNationalite } from "@/lib/onboarding";

export async function GET() {
  const email = await emailSession();
  if (!email) return NextResponse.json({ connecte: false });
  const db = await getDb();
  const u = db ? await db.collection("utilisateurs").findOne({ email }, { projection: { _id: 0, hash: 0 } }) : null;
  return NextResponse.json({ connecte: true, email, nom: u?.nom ?? null,
    clubCoeur: u?.clubCoeur ?? null, nationalite: u?.nationalite ?? null });
}

export async function POST(req: Request) {
  const email = await emailSession();
  if (!email) return NextResponse.json({ erreur: "Connecte-toi." }, { status: 401 });
  const { clubCoeur, nationalite } = await req.json().catch(() => ({}));
  if (!estClubCoeur(clubCoeur) || !estNationalite(nationalite))
    return NextResponse.json({ erreur: "Club de cœur ou nationalité inconnu." }, { status: 400 });
  const db = await getDb();
  if (!db) return NextResponse.json({ erreur: "Base de données indisponible." }, { status: 503 });
  await db.collection("utilisateurs").updateOne({ email },
    { $set: { clubCoeur, nationalite, majIdentite: new Date() } });
  return NextResponse.json({ ok: true, clubCoeur, nationalite });
}
