import { NextResponse } from "next/server";
import { CARTES } from "@/lib/cartes";
import { getDb } from "@/lib/mongodb";
export async function GET() {
  try {
    const db = await getDb();
    if (db) {
      const col = db.collection("cartes");
      if ((await col.countDocuments()) === 0) {
        // Premier démarrage avec MongoDB : on amorce le catalogue.
        await col.insertMany(CARTES.map(c => ({ ...c })));
      }
      const docs = await col.find({}, { projection: { _id: 0 } }).toArray();
      return NextResponse.json({ source: "mongodb", cartes: docs });
    }
  } catch { /* repli catalogue intégré */ }
  return NextResponse.json({ source: "catalogue-integre", cartes: CARTES });
}
