import { NextResponse } from "next/server";
import { emailSession } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import { ALBUMS } from "@/lib/albums";
import { packsRestants } from "@/lib/packs-serveur";
export async function GET() {
  const email = await emailSession();
  const db = await getDb();
  let exemplaires: Record<string, number> = {};
  let packsAujourdhui = 0;
  if (email && db) {
    const docs = await db.collection("exemplaires").find({ email }).toArray();
    exemplaires = Object.fromEntries(docs.map(d => [d.carteId, d.nombre]));
    packsAujourdhui = await packsRestants(db, email);
  }
  return NextResponse.json({
    connecte: !!email, exemplaires,
    packsRestants: packsAujourdhui,
    albums: ALBUMS.map(a => ({ id: a.id, nom: a.nom, icone: a.icone, actif: a.actif, total: a.cartes.length,
      possedees: a.cartes.filter(c => exemplaires[c.id]).length })),
  });
}
