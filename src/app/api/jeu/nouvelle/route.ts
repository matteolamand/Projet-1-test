import { NextResponse } from "next/server";
import { emailSession } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import { CARRIERES } from "@/lib/carrieres";
const melanger = <T,>(a: T[]) => [...a].sort(() => Math.random() - 0.5);
export async function POST() {
  const email = await emailSession();
  if (!email) return NextResponse.json({ erreur: "Connecte-toi pour jouer." }, { status: 401 });
  const db = await getDb();
  if (!db) return NextResponse.json({ erreur: "Base de données indisponible." }, { status: 503 });
  const joueurs = melanger(CARRIERES).slice(0, 5);
  const manches = joueurs.map(j => {
    const leurres = melanger(CARRIERES.filter(c => c.joueur !== j.joueur)).slice(0, 3).map(c => c.joueur);
    return { joueur: j.joueur, choix: melanger([j.joueur, ...leurres]), repondu: false, points: 0 };
  });
  const r = await db.collection("parties").insertOne({ email, jeu: "qui-suis-je", manches, score: 0, terminee: false, date: new Date() });
  return NextResponse.json({
    partieId: r.insertedId.toString(),
    manches: joueurs.map((j, i) => ({ clubs: j.clubs, poste: j.poste, nationalite: j.nationalite, choix: manches[i].choix })),
  });
}
