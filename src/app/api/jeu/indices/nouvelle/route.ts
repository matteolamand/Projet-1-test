import { NextResponse } from "next/server";
import { emailSession } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import {
  ESSAIS_MAX_QUATRE_INDICES, configModeQuatreIndices,
  normaliserModeQuatreIndices, pointsPotentielsQuatreIndices,
} from "@/lib/quatre-indices-config";
import { tirerManchesQuatreIndices } from "@/lib/quatre-indices-serveur";

// État serveur (mode, indices, essais, quatre choix) : le client ne reçoit
// que le premier indice de chaque manche et les noms proposés, jamais la
// bonne réponse ni les indices suivants. Sans temps de réponse (Matteo
// 2026-12-28). Historique anti-répétition : les sujets déjà joués par ce
// joueur sont exclus du tirage tant que le vivier le permet.
export async function POST(req: Request) {
  const email = await emailSession();
  if (!email) return NextResponse.json({ erreur: "Connecte-toi pour jouer." }, { status: 401 });
  const db = await getDb();
  if (!db) return NextResponse.json({ erreur: "Base de données indisponible." }, { status: 503 });
  const corps = await req.json().catch(() => ({}));
  const mode = normaliserModeQuatreIndices(corps?.mode);
  const config = configModeQuatreIndices(mode);
  const anciennes = await db.collection("parties")
    .find({ email, jeu: "4-indices" }, { projection: { "manches.joueur": 1 } })
    .toArray();
  const dejaVus = anciennes.flatMap(p =>
    (p.manches ?? []).map((m: { joueur?: string }) => m.joueur ?? ""));
  const manches = tirerManchesQuatreIndices(mode, dejaVus).map(m => ({
    joueur: m.joueur,
    choix: m.choix,
    indices: m.indices,
    indicesReveles: 1,
    essaisRates: 0,
    choixRates: [] as string[],
    repondu: false,
    points: 0,
  }));
  const r = await db.collection("parties").insertOne({
    email, jeu: "4-indices", mode, manches, score: 0, terminee: false,
    recompensesVersees: false, version: 0, date: new Date(),
  });
  return NextResponse.json({
    partieId: r.insertedId.toString(), mode, configMode: config,
    manches: manches.map(m => ({
      indices: m.indices.slice(0, 1), totalIndices: m.indices.length,
      essaisRestants: ESSAIS_MAX_QUATRE_INDICES,
      pointsPotentiels: pointsPotentielsQuatreIndices(1, 0, mode),
      choix: m.choix, choixRates: m.choixRates,
    })),
  });
}
