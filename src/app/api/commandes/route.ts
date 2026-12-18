import { NextResponse } from "next/server";
import { emailSession } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import { CARTES } from "@/lib/cartes";
export async function POST(req: Request) {
  const email = await emailSession();
  if (!email) return NextResponse.json({ erreur: "Connecte-toi pour acheter." }, { status: 401 });
  const { slug } = await req.json().catch(() => ({}));
  const carte = CARTES.find(c => c.slug === slug);
  if (!carte) return NextResponse.json({ erreur: "Carte introuvable." }, { status: 404 });
  const db = await getDb();
  if (!db) return NextResponse.json({ erreur: "Base de données indisponible." }, { status: 503 });
  const assurance = Math.round(carte.prix * 0.02), frais = Math.round(carte.prix * 0.015);
  const commande = { email, slug, joueur: carte.joueur, prix: carte.prix, assurance, frais, total: carte.prix + assurance + frais, statut: "confirmee", date: new Date() };
  const r = await db.collection("commandes").insertOne(commande);
  await db.collection("collections").updateOne({ email }, { $addToSet: { cartes: slug } }, { upsert: true });
  return NextResponse.json({ ok: true, commandeId: r.insertedId.toString(), total: commande.total });
}
