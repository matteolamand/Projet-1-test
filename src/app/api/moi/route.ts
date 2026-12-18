import { NextResponse } from "next/server";
import { emailSession } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
export async function GET() {
  const email = await emailSession();
  if (!email) return NextResponse.json({ connecte: false });
  const db = await getDb();
  const u = db ? await db.collection("utilisateurs").findOne({ email }, { projection: { _id: 0, hash: 0 } }) : null;
  return NextResponse.json({ connecte: true, email, nom: u?.nom ?? null });
}
