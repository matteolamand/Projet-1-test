import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { hacherMotDePasse, ouvrirSession } from "@/lib/auth";
export async function POST(req: Request) {
  const { nom, email, motDePasse } = await req.json().catch(() => ({}));
  if (!nom || !email?.includes("@") || !motDePasse || motDePasse.length < 6)
    return NextResponse.json({ erreur: "Nom, e-mail valide et mot de passe de 6 caractères minimum requis." }, { status: 400 });
  const db = await getDb();
  if (!db) return NextResponse.json({ erreur: "Base de données indisponible." }, { status: 503 });
  const emailNorm = email.trim().toLowerCase();
  if (await db.collection("utilisateurs").findOne({ email: emailNorm }))
    return NextResponse.json({ erreur: "Un compte existe déjà avec cet e-mail. Connecte-toi." }, { status: 409 });
  await db.collection("utilisateurs").insertOne({ nom, email: emailNorm, hash: hacherMotDePasse(motDePasse), creeLe: new Date() });
  await ouvrirSession(emailNorm);
  return NextResponse.json({ ok: true, nom, email: emailNorm });
}
