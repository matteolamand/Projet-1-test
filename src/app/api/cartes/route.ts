import { NextResponse } from "next/server";
import { CARTES } from "@/lib/cartes";
import { getDb } from "@/lib/mongodb";
export async function GET() {
  try {
    const db = await getDb();
    if (db) {
      const docs = await db.collection("cartes").find({}).toArray();
      if (docs.length) return NextResponse.json({ source: "mongodb", cartes: docs });
    }
  } catch { /* repli catalogue intégré */ }
  return NextResponse.json({ source: "catalogue-integre", cartes: CARTES });
}
