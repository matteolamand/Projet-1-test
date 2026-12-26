import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { emailSession } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import {
  MODES_MORPION, appliquerChoixDraft, choixDraftOrdinateur, emplacementDraft,
  grilleDepuisDraft, normaliserAdversaireMorpion, normaliserModeMorpion,
  propositionsDraftMorpion,
  type Critere, type DraftMorpion,
} from "@/lib/morpion-serveur";

// Un choix du draft des critères. Le client ne peut choisir que parmi les
// propositions stockées côté serveur (toutes garanties complétables en
// grille jouable). Contre l'ordinateur, il choisit ensuite son critère de
// façon stratégique dans la même requête ; en 2 joueurs local, les choix
// alternent sur le même écran. Au 6e critère, la grille finale est créée
// (solutions côté serveur) et la partie de morpion commence, timer lancé.
export async function POST(req: Request) {
  const email = await emailSession();
  if (!email) return NextResponse.json({ erreur: "Connecte-toi pour jouer." }, { status: 401 });
  const corps = await req.json().catch(() => ({}));
  const { partieId, type, cle } = corps ?? {};
  const db = await getDb();
  if (!db || !ObjectId.isValid(partieId ?? ""))
    return NextResponse.json({ erreur: "Partie introuvable." }, { status: 404 });
  const partie = await db.collection("parties")
    .findOne({ _id: new ObjectId(partieId), email, jeu: "morpion" });
  if (!partie || partie.terminee || partie.phase !== "draft" || !partie.draft)
    return NextResponse.json({ erreur: "Draft terminé ou partie introuvable." }, { status: 409 });

  const mode = normaliserModeMorpion(partie.mode);
  const adversaire = normaliserAdversaireMorpion(partie.adversaire);
  const config = MODES_MORPION[mode];
  let draft = partie.draft as DraftMorpion;
  const propositions = (partie.propositions ?? []) as Critere[];
  const choix = propositions.find(c => c.type === type && c.cle === cle);
  if (!choix)
    return NextResponse.json(
      { erreur: "Choisis un critère parmi les propositions." }, { status: 409 });
  const emplacement = emplacementDraft(draft.etape);
  if (adversaire === "ordinateur" && emplacement.symbole !== "X")
    return NextResponse.json({ erreur: "Ce n'est pas ton tour de choisir." }, { status: 409 });

  draft = appliquerChoixDraft(draft, choix);
  let choixOrdi: Critere | null = null;
  if (adversaire === "ordinateur" && draft.etape < 6) {
    const proposition = choixDraftOrdinateur(draft, mode);
    if (!proposition)
      return NextResponse.json({ erreur: "Draft bloqué, relance une partie." }, { status: 503 });
    choixOrdi = proposition.critere;
    draft = appliquerChoixDraft(draft, choixOrdi);
  }

  const draftTermine = draft.etape >= 6;
  const grille = draftTermine ? grilleDepuisDraft(draft) : null;
  const nouvellesPropositions = draftTermine ? []
    : propositionsDraftMorpion(draft, mode).map(p => p.critere);
  if (!draftTermine && !nouvellesPropositions.length)
    return NextResponse.json({ erreur: "Draft bloqué, relance une partie." }, { status: 503 });
  const deadline = draftTermine
    ? Date.now() + config.secondesParTour * 1000 : null;

  // Écriture conditionnelle sur l'étape du draft : un double clic ne peut
  // pas appliquer deux fois le même choix.
  const maj = await db.collection("parties").updateOne(
    { _id: partie._id, phase: "draft", "draft.etape": partie.draft.etape },
    { $set: {
        draft, propositions: nouvellesPropositions,
        phase: draftTermine ? "jeu" : "draft",
        grille, deadline, tour: "X",
      } });
  if (maj.matchedCount === 0)
    return NextResponse.json({ erreur: "Partie déjà mise à jour : recharge." }, { status: 409 });

  return NextResponse.json({
    phase: draftTermine ? "jeu" : "draft",
    draft, propositions: nouvellesPropositions,
    emplacement: draftTermine ? null : emplacementDraft(draft.etape),
    choix, choixOrdi,
    lignes: draft.lignes, colonnes: draft.colonnes,
    cases: grille
      ? grille.cases.map(c => ({ symbole: c.symbole, joueurPlace: c.joueurPlace }))
      : [],
    tour: "X", deadline,
  });
}
