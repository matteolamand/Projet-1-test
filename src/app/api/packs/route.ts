import { NextResponse } from "next/server";
import { emailSession } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import { ALBUMS, PACK_TAILLE, PACKS_PAR_JOUR, palier } from "@/lib/albums";
export async function POST(req: Request) {
  const email = await emailSession();
  if (!email) return NextResponse.json({ erreur: "Connecte-toi pour ouvrir un pack." }, { status: 401 });
  const { album: albumId } = await req.json().catch(() => ({}));
  const album = ALBUMS.find(a => a.id === albumId && a.actif);
  if (!album) return NextResponse.json({ erreur: "Album indisponible." }, { status: 404 });
  const db = await getDb();
  if (!db) return NextResponse.json({ erreur: "Base de données indisponible." }, { status: 503 });
  const debutJour = new Date(); debutJour.setHours(0,0,0,0);
  const ouverts = await db.collection("packs").countDocuments({ email, date: { $gte: debutJour } });
  if (ouverts >= PACKS_PAR_JOUR)
    return NextResponse.json({ erreur: "Plus de packs gratuits aujourd'hui, reviens demain !" }, { status: 429 });
  const tirees = Array.from({ length: PACK_TAILLE }, () =>
    album.cartes[Math.floor(Math.random() * album.cartes.length)]);
  const resultat = [];
  for (const carte of tirees) {
    const avant = await db.collection("exemplaires").findOne({ email, carteId: carte.id });
    const nombre = (avant?.nombre ?? 0) + 1;
    await db.collection("exemplaires").updateOne(
      { email, carteId: carte.id },
      { $set: { email, carteId: carte.id, album: album.id, club: carte.club, joueur: carte.joueur, nombre } },
      { upsert: true });
    const { actuel } = palier(nombre);
    const palierAvant = palier(nombre - 1).actuel;
    resultat.push({ ...carte, exemplaires: nombre, nouveau: nombre === 1,
      palier: actuel?.nom ?? null, palierMonte: !!actuel && actuel.nom !== palierAvant?.nom });
  }
  await db.collection("packs").insertOne({ email, album: album.id, cartes: tirees.map(c => c.id), date: new Date() });
  return NextResponse.json({ ok: true, cartes: resultat, packsRestants: PACKS_PAR_JOUR - ouverts - 1 });
}
