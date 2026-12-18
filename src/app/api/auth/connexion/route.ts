import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { ouvrirSession, verifierMotDePasse } from "@/lib/auth";
export async function POST(req: Request) {
  const { email, motDePasse } = await req.json().catch(() => ({}));
  const db = await getDb();
  if (!db) return NextResponse.json({ erreur: "Base de données indisponible." }, { status: 503 });
  const u = await db.collection("utilisateurs").findOne({ email: (email ?? "").trim().toLowerCase() });
  if (!u || !verifierMotDePasse(motDePasse ?? "", u.hash))
    return NextResponse.json({ erreur: "E-mail ou mot de passe incorrect." }, { status: 401 });
  await ouvrirSession(u.email);
  return NextResponse.json({ ok: true, nom: u.nom, email: u.email });
}
