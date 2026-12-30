import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { emailSession } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import { crediterCoinsMiniJeu } from "@/lib/coins-serveur";
import { crediterMiniJeu } from "@/lib/points-serveur";
import { MODES_QUIZ, QUESTIONS, type NiveauQuiz } from "@/lib/questions";
export async function POST(req: Request) {
  const email = await emailSession();
  if (!email) return NextResponse.json({ erreur: "Connecte-toi pour jouer." }, { status: 401 });
  const { partieId, choix } = await req.json().catch(() => ({}));
  const db = await getDb();
  if (!db || !ObjectId.isValid(partieId ?? ""))
    return NextResponse.json({ erreur: "Partie introuvable." }, { status: 404 });
  const partie = await db.collection("parties").findOne({ _id: new ObjectId(partieId), email, jeu: "quiz-eclair" });
  if (!partie || partie.terminee) return NextResponse.json({ erreur: "Partie terminée." }, { status: 409 });
  const niveau: NiveauQuiz = partie.niveau in MODES_QUIZ ? partie.niveau : "intermediaire";
  const mode = MODES_QUIZ[niveau];
  // Instantané de la partie (banque élargie) ; les anciennes parties ne
  // stockaient que des index de la banque manuelle.
  const questionPartie = (i: number) =>
    partie.questionsSnapshot?.[i] ?? QUESTIONS[partie.questions?.[i]];
  const qi = questionPartie(partie.index);
  if (!qi) return NextResponse.json({ erreur: "Partie introuvable." }, { status: 404 });
  const secondes = (Date.now() - partie.debutQuestion) / 1000;
  const ordre = partie.ordres?.[partie.index] ?? [0,1,2,3];
  const correct = ordre[choix] === qi.bonne && secondes <= mode.secondes + 1;
  const bonusRapidite = correct ? Math.max(0, Math.round(mode.bonusMax * (1 - secondes / mode.secondes))) : 0;
  const points = correct ? mode.base + bonusRapidite : 0;
  const score = partie.score + points;
  const serie = correct ? partie.serie + 1 : 0;
  const index = partie.index + 1;
  const terminee = index >= (partie.questionsSnapshot ?? partie.questions).length;
  const maj = await db.collection("parties").updateOne(
    { _id: partie._id, index: partie.index, terminee: false },
    { $set: { index, score, serie, terminee, debutQuestion: Date.now() } });
  if (!maj.modifiedCount) return NextResponse.json({ erreur: "Réponse déjà enregistrée." }, { status: 409 });
  let packsBonus = 0;
  let coinsGagnes = 0;
  let pointsGagnes = 0;
  if (terminee) {
    packsBonus = score >= mode.seuilDeuxPacks ? 2 : score >= mode.seuilPack ? 1 : 0;
    if (packsBonus)
      await db.collection("bonus_packs").insertOne({ email, nombre: packsBonus, source: "quiz-eclair", date: new Date() });
    if (score >= mode.seuilPack && mode.pointsCommuns > 0) {
      const r = await crediterMiniJeu(db, email, "Quiz éclair", partie._id.toString(), mode.pointsCommuns);
      if (r.credite) pointsGagnes = mode.pointsCommuns;
    }
    coinsGagnes = Math.round(score / mode.diviseurCoins);
    coinsGagnes = await crediterCoinsMiniJeu(db, email, coinsGagnes, "quiz-eclair", "Quiz éclair");
  }
  if (terminee) await db.collection("parties").updateOne({ _id: partie._id },
    { $set: { packsBonus, coinsGagnes, pointsGagnes } });
  const meilleur = await db.collection("parties").find({ email, jeu: "quiz-eclair", niveau, terminee: true })
    .sort({ score: -1 }).limit(1).toArray();
  const suivante = terminee ? null : questionPartie(index);
  const ordreSuivant = terminee ? null : (partie.ordres?.[index] ?? [0,1,2,3]);
  return NextResponse.json({
    correct, bonneReponse: ordre.indexOf(qi.bonne), points, bonusRapidite, score, serie,
    index, terminee, packsBonus, coinsGagnes, pointsGagnes,
    meilleurScore: Math.max(score, meilleur[0]?.score ?? 0),
    question: suivante ? { question: suivante.question, reponses: ordreSuivant!.map((i: number) => suivante.reponses[i]) } : null,
  });
}
