import { NextResponse } from "next/server";
import { emailSession } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import { ALBUMS, PACKS_PAR_JOUR } from "@/lib/albums";
export async function GET() {
  const email = await emailSession();
  const db = await getDb();
  let exemplaires: Record<string, number> = {};
  let packsAujourdhui = 0;
  if (email && db) {
    const docs = await db.collection("exemplaires").find({ email }).toArray();
    exemplaires = Object.fromEntries(docs.map(d => [d.carteId, d.nombre]));
    const debutJour = new Date(); debutJour.setHours(0,0,0,0);
    packsAujourdhui = await db.collection("packs").countDocuments({ email, date: { $gte: debutJour } });
  }
  return NextResponse.json({
    connecte: !!email, exemplaires,
    packsRestants: Math.max(0, PACKS_PAR_JOUR - packsAujourdhui),
    albums: ALBUMS.map(a => ({ id: a.id, nom: a.nom, icone: a.icone, actif: a.actif, total: a.cartes.length,
      possedees: a.cartes.filter(c => exemplaires[c.id]).length })),
  });
}
