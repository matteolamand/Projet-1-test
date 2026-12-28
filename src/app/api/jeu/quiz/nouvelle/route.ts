import { NextResponse } from "next/server";
import { emailSession } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import { MODES_QUIZ, type NiveauQuiz } from "@/lib/questions";
import { tirerQuestionsQuiz } from "@/lib/quiz-serveur";
const melanger = <T,>(a: T[]) => [...a].sort(() => Math.random() - 0.5);
export async function POST(req: Request) {
  const { niveau: demande } = await req.json().catch(() => ({}));
  const niveau: NiveauQuiz = demande in MODES_QUIZ ? demande : "intermediaire";
  const email = await emailSession();
  if (!email) return NextResponse.json({ erreur: "Connecte-toi pour jouer." }, { status: 401 });
  const db = await getDb();
  if (!db) return NextResponse.json({ erreur: "Base de données indisponible." }, { status: 503 });
  // Historique du joueur à ce niveau : les questions déjà vues sont exclues
  // du tirage (stock de 10 000 par niveau, voir src/lib/quiz-serveur.ts).
  // Les anciennes parties ne stockaient que des index de la banque
  // manuelle : on les traduit en identifiants manuel-<index>.
  const anciennes = await db.collection("parties")
    .find({ email, jeu: "quiz-eclair", niveau },
      { projection: { questionIds: 1, questions: 1 } })
    .sort({ date: -1 }).limit(1000).toArray();
  const historique: string[] = [];
  for (const partie of anciennes) {
    if (Array.isArray(partie.questionIds)) historique.push(...partie.questionIds);
    else if (Array.isArray(partie.questions))
      historique.push(...partie.questions.map((i: number) => `manuel-${i}`));
  }
  const questions = tirerQuestionsQuiz(niveau, historique, 10);
  const ordres = questions.map(() => melanger([0, 1, 2, 3]));
  const r = await db.collection("parties").insertOne({
    email, jeu: "quiz-eclair", niveau,
    questionIds: questions.map(q => q.id),
    // Instantané serveur : la partie reste juste même si les données
    // sources sont mises à jour pendant qu'elle se joue.
    questionsSnapshot: questions.map(q => ({
      id: q.id, question: q.question, reponses: q.reponses, bonne: q.bonne,
    })),
    ordres, index: 0, score: 0, serie: 0,
    debutQuestion: Date.now(), terminee: false, date: new Date(),
  });
  const q = questions[0];
  return NextResponse.json({ partieId: r.insertedId.toString(), total: 10, niveau, secondes: MODES_QUIZ[niveau].secondes,
    question: { question: q.question, reponses: ordres[0].map(i => q.reponses[i]) } });
}
