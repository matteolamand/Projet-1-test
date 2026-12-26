import { NextResponse } from "next/server";
import { emailSession } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import { ESSAIS_MAX, POOL_QUI_SUIS_JE, indicesJoueur, pointsPotentiels, tirerManches } from "@/lib/qui-suis-je";

// Refonte 2026-12-26 : état serveur (indices révélés, essais), le client ne
// reçoit que les indices déjà révélés — jamais la réponse ni les suivants.
export async function POST() {
  const email = await emailSession();
  if (!email) return NextResponse.json({ erreur: "Connecte-toi pour jouer." }, { status: 401 });
  const db = await getDb();
  if (!db) return NextResponse.json({ erreur: "Base de données indisponible." }, { status: 503 });
  const joueurs = tirerManches();
  const manches = joueurs.map(j => ({
    joueur: j.nom, indices: indicesJoueur(j), indicesReveles: 1,
    essaisRates: 0, repondu: false, points: 0,
  }));
  const r = await db.collection("parties").insertOne({ email, jeu: "qui-suis-je", manches, score: 0, terminee: false, date: new Date() });
  return NextResponse.json({
    partieId: r.insertedId.toString(),
    // Noms du pool pour l'autocomplétion (aucune indication sur les réponses).
    suggestions: POOL_QUI_SUIS_JE.map(j => j.nom).sort((a, b) => a.localeCompare(b, "fr")),
    manches: manches.map(m => ({
      indices: m.indices.slice(0, 1), totalIndices: m.indices.length,
      essaisRestants: ESSAIS_MAX, pointsPotentiels: pointsPotentiels(1, 0),
    })),
  });
}
