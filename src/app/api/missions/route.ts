import { NextResponse } from "next/server";
import { emailSession } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import { ErreurMissions, catalogueMissions, choisirClubCoeur,
  etatMissions, recupererMission, toutRecupererMissions }
  from "@/lib/missions-serveur";

// Missions quotidiennes/hebdomadaires, série, objectifs et pass de
// saison. GET : état du joueur connecté, catalogue public sinon.
// POST (connecté) : recuperer { id } (mission, objectif, serie-jour-7
// ou pass-niveau-N), tout-recuperer, choisir-club-coeur { album, club }.
// Toute réclamation est revérifiée et idempotente côté serveur.
export async function GET() {
  const email = await emailSession();
  if (!email) return NextResponse.json(catalogueMissions());
  const db = await getDb();
  if (!db) return NextResponse.json({ erreur: "Base de données indisponible." }, { status: 503 });
  return NextResponse.json(await etatMissions(db, email));
}

export async function POST(req: Request) {
  const email = await emailSession();
  if (!email)
    return NextResponse.json({ erreur: "Connecte-toi pour récupérer tes missions." }, { status: 401 });
  const corps = await req.json().catch(() => ({}));
  const db = await getDb();
  if (!db) return NextResponse.json({ erreur: "Base de données indisponible." }, { status: 503 });
  try {
    let resultat;
    if (corps.action === "recuperer")
      resultat = await recupererMission(db, email, corps.id);
    else if (corps.action === "tout-recuperer")
      resultat = await toutRecupererMissions(db, email);
    else if (corps.action === "choisir-club-coeur")
      resultat = await choisirClubCoeur(db, email, corps.album, corps.club);
    else
      return NextResponse.json({ erreur: "Action inconnue." }, { status: 400 });
    return NextResponse.json({ ...resultat, etat: await etatMissions(db, email) });
  } catch (e) {
    if (e instanceof ErreurMissions)
      return NextResponse.json({ erreur: e.message }, { status: e.statut });
    throw e;
  }
}
