import { NextResponse } from "next/server";
import { emailSession } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import { ALBUMS, PACK_TAILLE, PROBA_COACH, PROBA_ICONE, PROBA_STAR, palier } from "@/lib/albums";
import { consommerPack, etatPacks } from "@/lib/packs-serveur";
export async function POST(req: Request) {
  const email = await emailSession();
  if (!email) return NextResponse.json({ erreur: "Connecte-toi pour ouvrir un pack." }, { status: 401 });
  const { album: albumId } = await req.json().catch(() => ({}));
  const album = ALBUMS.find(a => a.id === albumId && a.actif);
  if (!album) return NextResponse.json({ erreur: "Album indisponible." }, { status: 404 });
  const db = await getDb();
  if (!db) return NextResponse.json({ erreur: "Base de données indisponible." }, { status: 503 });
  const sourcePaiement = await consommerPack(db, email);
  if (!sourcePaiement)
    return NextResponse.json({ erreur: "Plus de packs pour le moment : ton prochain pack offert arrive dans moins de 12 h, ou gagne des Coins en jouant !" }, { status: 429 });
  // Tirage serveur : cartes de l'album, avec une carte Icône possible
  // (1 pack sur 25), une Star signée possible (1 pack sur 15) et une
  // carte Coach possible (1 pack sur 10), chacune à une position
  // aléatoire parmi les 5, communes à tous les albums.
  const tirees = Array.from({ length: PACK_TAILLE }, () =>
    album.cartes[Math.floor(Math.random() * album.cartes.length)]);
  const positionsLibres = [0, 1, 2, 3, 4];
  const placerSpeciale = (cartes: typeof tirees) => {
    if (!cartes.length || !positionsLibres.length) return;
    const pos = positionsLibres.splice(Math.floor(Math.random() * positionsLibres.length), 1)[0];
    tirees[pos] = cartes[Math.floor(Math.random() * cartes.length)];
  };
  if (Math.random() < PROBA_ICONE)
    placerSpeciale(ALBUMS.find(a => a.id === "icones")?.cartes ?? []);
  if (Math.random() < PROBA_STAR)
    placerSpeciale(ALBUMS.find(a => a.id === "stars-signees")?.cartes ?? []);
  if (Math.random() < PROBA_COACH)
    placerSpeciale(ALBUMS.find(a => a.id === "coachs")?.cartes ?? []);
  const resultat = [];
  for (const carte of tirees) {
    const avant = await db.collection("exemplaires").findOne({ email, carteId: carte.id });
    const nombre = (avant?.nombre ?? 0) + 1;
    await db.collection("exemplaires").updateOne(
      { email, carteId: carte.id },
      { $set: { email, carteId: carte.id, album: carte.album ?? album.id, club: carte.club, joueur: carte.joueur, nombre } },
      { upsert: true });
    const { actuel } = palier(nombre);
    const palierAvant = palier(nombre - 1).actuel;
    resultat.push({ ...carte, exemplaires: nombre, nouveau: nombre === 1,
      palier: actuel ? `Niveau ${actuel.niveau} — ${actuel.nom}` : null, palierMonte: !!actuel && actuel.nom !== palierAvant?.nom });
  }
  await db.collection("packs").insertOne({ email, album: album.id, cartes: tirees.map(c => c.id), sourcePaiement, date: new Date() });
  const apres = await etatPacks(db, email);
  return NextResponse.json({ ok: true, cartes: resultat, packsRestants: apres.total, packs: apres, sourcePaiement });
}
