import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { emailSession } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import { crediterCoins } from "@/lib/coins-serveur";
import { crediterMiniJeu, estAlbumPoints } from "@/lib/points-serveur";
import { QUESTIONS } from "@/lib/questions";
export async function POST(req: Request) {
  const email = await emailSession();
  if (!email) return NextResponse.json({ erreur: "Connecte-toi pour jouer." }, { status: 401 });
  const { partieId, choix, album } = await req.json().catch(() => ({}));
  const db = await getDb();
  if (!db || !ObjectId.isValid(partieId ?? ""))
    return NextResponse.json({ erreur: "Partie introuvable." }, { status: 404 });
  const partie = await db.collection("parties").findOne({ _id: new ObjectId(partieId), email, jeu: "quiz-eclair" });
  if (!partie || partie.terminee) return NextResponse.json({ erreur: "Partie terminée." }, { status: 409 });
  const qi = partie.questions[partie.index];
  const secondes = (Date.now() - partie.debutQuestion) / 1000;
  const ordre = partie.ordres?.[partie.index] ?? [0,1,2,3];
  const correct = ordre[choix] === QUESTIONS[qi].bonne && secondes <= 11;
  const bonusRapidite = correct ? Math.max(0, Math.round(50 * (1 - secondes / 10))) : 0;
  const points = correct ? 50 + bonusRapidite : 0;
  const score = partie.score + points;
  const serie = correct ? partie.serie + 1 : 0;
  const index = partie.index + 1;
  const terminee = index >= partie.questions.length;
  let packsBonus = 0;
  let coinsGagnes = 0;
  let pointsAlbum = 0;
  const albumPoints = estAlbumPoints(album) ? album : "ligue-des-champions";
  if (terminee) {
    packsBonus = score >= 850 ? 2 : score >= 600 ? 1 : 0;
    if (packsBonus)
      await db.collection("bonus_packs").insertOne({ email, nombre: packsBonus, source: "quiz-eclair", date: new Date() });
    if (score >= 600) {
      const r = await crediterMiniJeu(db, email, albumPoints, "Quiz éclair", partie._id.toString());
      if (r.credite) pointsAlbum = 5;
    }
    coinsGagnes = Math.round(score / 10);
    if (coinsGagnes) await crediterCoins(db, email, coinsGagnes, "quiz-eclair", "Quiz éclair");
  }
  await db.collection("parties").updateOne({ _id: partie._id },
    { $set: { index, score, serie, terminee, packsBonus, coinsGagnes, debutQuestion: Date.now() } });
  const meilleur = await db.collection("parties").find({ email, jeu: "quiz-eclair", terminee: true })
    .sort({ score: -1 }).limit(1).toArray();
  const suivante = terminee ? null : QUESTIONS[partie.questions[index]];
  const ordreSuivant = terminee ? null : (partie.ordres?.[index] ?? [0,1,2,3]);
  return NextResponse.json({
    correct, bonneReponse: ordre.indexOf(QUESTIONS[qi].bonne), points, bonusRapidite, score, serie,
    index, terminee, packsBonus, coinsGagnes, pointsAlbum, albumPoints,
    meilleurScore: Math.max(score, meilleur[0]?.score ?? 0),
    question: suivante ? { question: suivante.question, reponses: ordreSuivant!.map((i: number) => suivante.reponses[i]) } : null,
  });
}
