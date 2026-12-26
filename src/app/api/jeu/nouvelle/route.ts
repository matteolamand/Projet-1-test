import { NextResponse } from "next/server";
import { emailSession } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import { ESSAIS_MAX, choixReponses, configModeQuiSuisJe, indicesJoueur, normaliserModeQuiSuisJe, pointsPotentiels, tirerManches } from "@/lib/qui-suis-je";

// État serveur (indices révélés, essais, quatre choix) : le client ne reçoit
// que les indices déjà révélés et les noms proposés, jamais la bonne réponse.
export async function POST(req: Request) {
  const email = await emailSession();
  if (!email) return NextResponse.json({ erreur: "Connecte-toi pour jouer." }, { status: 401 });
  const db = await getDb();
  if (!db) return NextResponse.json({ erreur: "Base de données indisponible." }, { status: 503 });
  const corps = await req.json().catch(() => ({}));
  const mode = normaliserModeQuiSuisJe(corps?.mode);
  const config = configModeQuiSuisJe(mode);
  const joueurs = tirerManches(Math.random, mode);
  const nomsManches = joueurs.map(j => j.nom);
  const manches = joueurs.map(j => {
    const choix = choixReponses(j, Math.random, nomsManches, mode);
    return {
      joueur: j.nom,
      // Les coéquipiers cités ne sont jamais parmi les réponses proposées.
      indices: indicesJoueur(j, Math.random, choix, mode),
      indicesReveles: 1,
      essaisRates: 0,
      choix,
      choixRates: [] as string[],
      repondu: false,
      points: 0,
    };
  });
  const r = await db.collection("parties").insertOne({ email, jeu: "qui-suis-je", mode, manches, score: 0, terminee: false, date: new Date() });
  return NextResponse.json({
    partieId: r.insertedId.toString(), mode, configMode: config,
    manches: manches.map(m => ({
      indices: m.indices.slice(0, 1), totalIndices: m.indices.length,
      essaisRestants: ESSAIS_MAX, pointsPotentiels: pointsPotentiels(1, 0, mode),
      choix: m.choix, choixRates: m.choixRates,
    })),
  });
}
