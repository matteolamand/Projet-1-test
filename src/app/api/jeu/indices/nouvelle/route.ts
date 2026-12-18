import { NextResponse } from "next/server";
import { emailSession } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import { CARRIERES } from "@/lib/carrieres";
import { FAITS_MARQUANTS } from "@/lib/faits-marquants";
const melanger = <T,>(a: T[]) => [...a].sort(() => Math.random() - 0.5);
export async function POST() {
  const email = await emailSession();
  if (!email) return NextResponse.json({ erreur: "Connecte-toi pour jouer." }, { status: 401 });
  const db = await getDb();
  if (!db) return NextResponse.json({ erreur: "Base de données indisponible." }, { status: 503 });
  const joueurs = melanger(CARRIERES.filter(c => FAITS_MARQUANTS[c.joueur])).slice(0, 5);
  const manches = joueurs.map(j => {
    const leurres = melanger(CARRIERES.filter(c => c.joueur !== j.joueur)).slice(0, 3).map(c => c.joueur);
    return { joueur: j.joueur, choix: melanger([j.joueur, ...leurres]), repondu: false, points: 0 };
  });
  const r = await db.collection("parties").insertOne({ email, jeu: "4-indices", manches, score: 0, terminee: false, date: new Date() });
  return NextResponse.json({
    partieId: r.insertedId.toString(),
    manches: joueurs.map((j, i) => ({
      indices: [
        { icone: "🏟️", texte: j.clubs[j.clubs.length - 1] },
        { icone: "🌍", texte: j.nationalite },
        { icone: "⚽", texte: j.poste },
        { icone: "🏆", texte: FAITS_MARQUANTS[j.joueur] },
      ],
      choix: manches[i].choix,
    })),
  });
}
