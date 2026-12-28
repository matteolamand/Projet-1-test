import { NextResponse } from "next/server";
import { emailSession } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import { MODES_QUIZ, QUESTIONS, type NiveauQuiz } from "@/lib/questions";
const melanger = <T,>(a: T[]) => [...a].sort(() => Math.random() - 0.5);
export async function POST(req: Request) {
  const { niveau: demande } = await req.json().catch(() => ({}));
  const niveau: NiveauQuiz = demande in MODES_QUIZ ? demande : "intermediaire";
  const email = await emailSession();
  if (!email) return NextResponse.json({ erreur: "Connecte-toi pour jouer." }, { status: 401 });
  const db = await getDb();
  if (!db) return NextResponse.json({ erreur: "Base de données indisponible." }, { status: 503 });
  const questions = melanger(QUESTIONS.map((q, i) => q.niveau === niveau ? i : -1).filter(i => i >= 0)).slice(0, 10);
  const ordres = questions.map(() => melanger([0, 1, 2, 3]));
  const r = await db.collection("parties").insertOne({
    email, jeu: "quiz-eclair", niveau, questions, ordres, index: 0, score: 0, serie: 0,
    debutQuestion: Date.now(), terminee: false, date: new Date(),
  });
  const q = QUESTIONS[questions[0]];
  return NextResponse.json({ partieId: r.insertedId.toString(), total: 10, niveau, secondes: MODES_QUIZ[niveau].secondes,
    question: { question: q.question, reponses: ordres[0].map(i => q.reponses[i]) } });
}
