import { NextResponse } from "next/server";
import { emailSession } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import {
  MODES_MORPION, NOMS_JOUEURS_MORPION, genererGrille,
  normaliserAdversaireMorpion, normaliserModeMorpion,
} from "@/lib/morpion-serveur";

// Nouvelle partie Morpion foot : grille 3×3 de critères (clubs, nations,
// postes), état complet côté serveur (solutions jamais envoyées au client),
// timer par tour vérifié à la réponse.
export async function POST(req: Request) {
  const email = await emailSession();
  if (!email) return NextResponse.json({ erreur: "Connecte-toi pour jouer." }, { status: 401 });
  const corps = await req.json().catch(() => ({}));
  const mode = normaliserModeMorpion(corps?.mode);
  const adversaire = normaliserAdversaireMorpion(corps?.adversaire);
  const db = await getDb();
  if (!db) return NextResponse.json({ erreur: "Base de données indisponible." }, { status: 503 });
  const grille = genererGrille(mode);
  const deadline = Date.now() + MODES_MORPION[mode].secondesParTour * 1000;
  const r = await db.collection("parties").insertOne({
    email, jeu: "morpion", mode, adversaire, grille,
    tour: "X", erreurs: { X: 0, O: 0 }, utilises: [],
    deadline, score: 0, terminee: false, recompensesVersees: false,
    date: new Date(),
  });
  return NextResponse.json({
    partieId: r.insertedId.toString(),
    mode, adversaire,
    config: MODES_MORPION[mode],
    lignes: grille.lignes, colonnes: grille.colonnes,
    cases: grille.cases.map(c => ({ symbole: c.symbole, joueurPlace: c.joueurPlace })),
    tour: "X", erreurs: { X: 0, O: 0 }, utilises: [], deadline,
    // Noms du pool pour l'autocomplétion : ce ne sont pas les réponses,
    // la validation du croisement reste côté serveur.
    nomsJoueurs: NOMS_JOUEURS_MORPION,
  });
}
