import { NextResponse } from "next/server";
import { emailSession } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import { genererGrille } from "@/lib/morpion-serveur";
export async function POST() {
  const email = await emailSession();
  if (!email) return NextResponse.json({ erreur: "Connecte-toi pour jouer." }, { status: 401 });
  const db = await getDb();
  if (!db) return NextResponse.json({ erreur: "Base de données indisponible." }, { status: 503 });
  const grille = genererGrille();
  const r = await db.collection("parties").insertOne({
    email, jeu: "morpion", grille, score: 0, terminee: false, date: new Date(),
  });
  return NextResponse.json({
    partieId: r.insertedId.toString(), lignes: grille.lignes, colonnes: grille.colonnes,
    cases: grille.cases.map(c => ({ choix: c.choix, symbole: c.symbole, joueurPlace: c.joueurPlace })),
  });
}
