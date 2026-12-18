import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { emailSession } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import { QUESTIONS } from "@/lib/questions";
import { crediterCoins } from "@/lib/coins-serveur";

export async function GET(req: Request) {
  const email = await emailSession();
  if (!email) return NextResponse.json({ erreur: "Connecte-toi." }, { status: 401 });
  const id = new URL(req.url).searchParams.get("id") ?? "";
  const db = await getDb();
  if (!db || !ObjectId.isValid(id)) return NextResponse.json({ erreur: "Duel introuvable." }, { status: 404 });
  const duel = await db.collection("duels").findOne({ _id: new ObjectId(id),
    $or: [{ defiateur: email }, { defie: email }] });
  if (!duel) return NextResponse.json({ erreur: "Duel introuvable." }, { status: 404 });
  return NextResponse.json({ duelId: id,
    questions: duel.questions.map((i: number) => ({ question: QUESTIONS[i].question, reponses: QUESTIONS[i].reponses })) });
}

export async function POST(req: Request) {
  const email = await emailSession();
  if (!email) return NextResponse.json({ erreur: "Connecte-toi." }, { status: 401 });
  const { duelId, reponses } = await req.json().catch(() => ({}));
  const db = await getDb();
  if (!db || !ObjectId.isValid(duelId ?? ""))
    return NextResponse.json({ erreur: "Duel introuvable." }, { status: 404 });
  const duel = await db.collection("duels").findOne({ _id: new ObjectId(duelId),
    $or: [{ defiateur: email }, { defie: email }] });
  if (!duel || duel.statut === "termine") return NextResponse.json({ erreur: "Duel terminé." }, { status: 409 });
  const jeSuisDefiateur = duel.defiateur === email;
  if ((jeSuisDefiateur && duel.scoreDefiateur !== null) || (!jeSuisDefiateur && duel.scoreDefie !== null))
    return NextResponse.json({ erreur: "Tu as déjà joué ce duel." }, { status: 409 });
  if (!Array.isArray(reponses) || reponses.length !== duel.questions.length)
    return NextResponse.json({ erreur: "Réponses incomplètes." }, { status: 400 });
  const score = duel.questions.reduce((s: number, qi: number, i: number) =>
    s + (reponses[i] === QUESTIONS[qi].bonne ? 20 : 0), 0);
  if (jeSuisDefiateur) duel.scoreDefiateur = score; else duel.scoreDefie = score;
  let statut = "en-cours", gagnant: string | null = null, packsBonus = 0, coinsGagnes = 0;
  if (duel.scoreDefiateur !== null && duel.scoreDefie !== null) {
    statut = "termine";
    gagnant = duel.scoreDefiateur === duel.scoreDefie ? null
      : duel.scoreDefiateur > duel.scoreDefie ? duel.defiateur : duel.defie;
    if (gagnant) {
      await db.collection("bonus_packs").insertOne({ email: gagnant, nombre: 1, source: "duel", date: new Date() });
      if (gagnant === email) packsBonus = 1;
    }
    // Coins : victoire 80, match nul 30 chacun, défaite 20 (on récompense la participation)
    for (const joueur of [duel.defiateur, duel.defie]) {
      const gain = gagnant === null ? 30 : gagnant === joueur ? 80 : 20;
      await crediterCoins(db, joueur, gain, "duel", "Duel quiz");
      if (joueur === email) coinsGagnes = gain;
    }
    // Points de duel pour le classement
    for (const [joueur, pts] of [[duel.defiateur, duel.scoreDefiateur], [duel.defie, duel.scoreDefie]] as const)
      await db.collection("parties").insertOne({ email: joueur, jeu: "duel", score: pts, terminee: true, date: new Date() });
  }
  await db.collection("duels").updateOne({ _id: duel._id },
    { $set: { scoreDefiateur: duel.scoreDefiateur, scoreDefie: duel.scoreDefie, statut, gagnant } });
  return NextResponse.json({
    ok: true, monScore: score,
    scoreAdversaire: jeSuisDefiateur ? duel.scoreDefie : duel.scoreDefiateur,
    termine: statut === "termine",
    resultat: statut === "termine" ? (gagnant === null ? "nul" : gagnant === email ? "victoire" : "defaite") : null,
    packsBonus, coinsGagnes,
    bonnesReponses: duel.questions.map((qi: number) => QUESTIONS[qi].bonne),
  });
}
