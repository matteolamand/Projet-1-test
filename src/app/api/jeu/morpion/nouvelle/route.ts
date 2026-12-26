import { NextResponse } from "next/server";
import { emailSession } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import {
  MODES_MORPION, NOMS_JOUEURS_MORPION, draftVideMorpion,
  emplacementDraft, normaliserAdversaireMorpion, normaliserModeMorpion,
  propositionsDraftMorpion,
} from "@/lib/morpion-serveur";

// Nouvelle partie Morpion foot : phase de DRAFT des critères (demande
// Matteo, esprit Box2Box). Les deux joueurs choisissent tour à tour une
// équipe, une nation, une coupe, un « j'ai joué avec » ou un poste parmi
// des propositions serveur, jusqu'aux 3 colonnes + 3 lignes. Chaque
// proposition est garantie complétable en grille jouable. L'état complet
// (draft, propositions, puis solutions) reste côté serveur.
export async function POST(req: Request) {
  const email = await emailSession();
  if (!email) return NextResponse.json({ erreur: "Connecte-toi pour jouer." }, { status: 401 });
  const corps = await req.json().catch(() => ({}));
  const mode = normaliserModeMorpion(corps?.mode);
  const adversaire = normaliserAdversaireMorpion(corps?.adversaire);
  const db = await getDb();
  if (!db) return NextResponse.json({ erreur: "Base de données indisponible." }, { status: 503 });
  const draft = draftVideMorpion();
  const propositions = propositionsDraftMorpion(draft, mode)
    .map(p => p.critere);
  if (!propositions.length)
    return NextResponse.json({ erreur: "Draft impossible, réessaie." }, { status: 503 });
  const r = await db.collection("parties").insertOne({
    email, jeu: "morpion", mode, adversaire,
    phase: "draft", draft, propositions, grille: null,
    tour: "X", erreurs: { X: 0, O: 0 }, utilises: [],
    deadline: null, score: 0, terminee: false, recompensesVersees: false,
    date: new Date(),
  });
  return NextResponse.json({
    partieId: r.insertedId.toString(),
    mode, adversaire, phase: "draft",
    config: MODES_MORPION[mode],
    draft, propositions,
    emplacement: emplacementDraft(0),
    lignes: draft.lignes, colonnes: draft.colonnes, cases: [],
    tour: "X", erreurs: { X: 0, O: 0 }, utilises: [], deadline: null,
    // Noms du pool pour l'autocomplétion : ce ne sont pas les réponses,
    // la validation du croisement reste côté serveur.
    nomsJoueurs: NOMS_JOUEURS_MORPION,
  });
}
