import { NextResponse } from "next/server";
import { emailSession } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
export async function GET() {
  const email = await emailSession();
  if (!email) return NextResponse.json({ connecte: false, cartes: [] });
  const db = await getDb();
  const doc = db ? await db.collection("collections").findOne({ email }) : null;
  return NextResponse.json({ connecte: true, email, cartes: doc?.cartes ?? [] });
}
