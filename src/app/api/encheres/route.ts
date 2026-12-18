import { NextResponse } from "next/server";
import { emailSession } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import { ENCHERES, PAS_MINIMUM } from "@/lib/encheres";
import { etatEncheres } from "@/lib/encheres-serveur";
export async function GET() {
  const email = await emailSession();
  const etats = await etatEncheres(email);
  if (!etats) return NextResponse.json({ erreur: "Base de données indisponible." }, { status: 503 });
  return NextResponse.json({ connecte: !!email, encheres: etats });
}
export async function POST(req: Request) {
  const email = await emailSession();
  if (!email) return NextResponse.json({ erreur: "Connecte-toi pour enchérir." }, { status: 401 });
  const { slug, montant } = await req.json().catch(() => ({}));
  if (!ENCHERES.some(e => e.slug === slug))
    return NextResponse.json({ erreur: "Enchère introuvable." }, { status: 404 });
  const etats = await etatEncheres(email);
  const etat = etats?.find(e => e.slug === slug);
  if (!etat) return NextResponse.json({ erreur: "Base de données indisponible." }, { status: 503 });
  if (etat.terminee) return NextResponse.json({ erreur: "Cette enchère est terminée." }, { status: 409 });
  if (!montant || montant < etat.offreActuelle + PAS_MINIMUM)
    return NextResponse.json({ erreur: `Ton offre doit dépasser l'offre actuelle d'au moins ${PAS_MINIMUM} €.` }, { status: 400 });
  const db = await getDb();
  await db!.collection("offres").insertOne({ slug, montant, email, date: new Date() });
  return NextResponse.json({ ok: true, encheres: await etatEncheres(email) });
}
