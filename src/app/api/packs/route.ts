import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { emailSession } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import { ALBUMS, palier } from "@/lib/albums";
import { consommerPack, etatPacks } from "@/lib/packs-serveur";
import { tirerBooster } from "@/lib/tirage";
import { NIVEAUX_CARTES, POINTS, SAISON_ACTUELLE } from "@/lib/config-jeu";
import { crediterClubComplete, crediterMissionJour, crediterPoints,
  estAlbumPoints, pointsDoublon, soldePoints } from "@/lib/points-serveur";

// Ouverture d'un booster (étapes 2-3) : album à boosters propre (Ligue
// des champions ou Ligue 1), 5 cartes de cet album uniquement, tirées
// selon les catégories. Première carte d'un joueur : niveau 1 Bronze,
// 0 point. Doublon : points automatiques selon la catégorie (Icône 100,
// Star 30, Confirmé 10, Effectif 5) dans l'album. Mission du jour
// (+10, ouvrir un booster) et club complété (+200, une fois) crédités
// ici, clés uniques idempotentes. Collection existante préservée.
export async function POST(req: Request) {
  const email = await emailSession();
  if (!email) return NextResponse.json({ erreur: "Connecte-toi pour ouvrir un booster." }, { status: 401 });
  const { album: albumId } = await req.json().catch(() => ({}));
  const album = ALBUMS.find(a => a.id === albumId && a.actif && a.boosters);
  if (!album) return NextResponse.json({ erreur: "Album sans boosters : choisis Ligue des champions ou Ligue 1." }, { status: 404 });
  const db = await getDb();
  if (!db) return NextResponse.json({ erreur: "Base de données indisponible." }, { status: 503 });
  const sourcePaiement = await consommerPack(db, email, album.id);
  if (!sourcePaiement)
    return NextResponse.json({ erreur: "Plus de boosters pour cet album aujourd'hui : les 2 boosters quotidiens reviennent à minuit, ou gagne des Coins en jouant !" }, { status: 429 });
  const tirees = tirerBooster(album.cartes);
  const packId = new ObjectId();
  const albumPoints = estAlbumPoints(album.id) ? album.id : null;
  let pointsGagnes = 0;
  const resultat = [];
  for (const [index, carte] of tirees.entries()) {
    const avant = await db.collection("exemplaires").findOne({ email, carteId: carte.id });
    const nombre = (avant?.nombre ?? 0) + 1;
    const nouveau = nombre === 1;
    const niveauCarte = nouveau ? 1 : (avant?.niveau ?? palier(nombre).actuel?.niveau ?? 1);
    await db.collection("exemplaires").updateOne(
      { email, carteId: carte.id },
      { $set: { email, carteId: carte.id, album: album.id, saison: SAISON_ACTUELLE,
          club: carte.club, joueur: carte.joueur, nombre, niveau: niveauCarte,
          categorieTirage: carte.categorieTirage ?? "effectif" } },
      { upsert: true });
    if (niveauCarte > 1) {
      // Vitrine permanente : toute carte améliorée y reste pour toujours,
      // même après le renouvellement de saison (améliorations étape 3).
      await db.collection("vitrine").updateOne(
        { email, carteId: carte.id },
        { $set: { email, carteId: carte.id, album: album.id, saison: SAISON_ACTUELLE,
            club: carte.club, joueur: carte.joueur, niveau: niveauCarte, maj: new Date() } },
        { upsert: true });
    }
    // Doublon : points automatiques selon la catégorie, dans l'album.
    let points = 0;
    if (!nouveau && albumPoints) {
      points = pointsDoublon(carte.categorieTirage);
      const credite = await crediterPoints(db, email, albumPoints, points, "doublon",
        `doublon:${packId.toString()}:${index}:${carte.id}`,
        `Doublon ${carte.joueur} (${carte.categorieTirage ?? "effectif"})`);
      if (credite) pointsGagnes += points; else points = 0;
    }
    resultat.push({ ...carte, exemplaires: nombre, nouveau, niveauCarte,
      points,
      palier: `Niveau ${niveauCarte} — ${NIVEAUX_CARTES[niveauCarte - 1].nom}`,
      palierMonte: false });
  }
  // Mission du jour de l'album (+10, une fois par jour) et clubs
  // complétés par ce booster (+200, une fois par saison et par club).
  let missionPoints = 0;
  const clubsCompletes: string[] = [];
  if (albumPoints) {
    if (await crediterMissionJour(db, email, albumPoints)) missionPoints = POINTS.missionJour;
    const clubsTouches = [...new Set(tirees.map(c => c.club))];
    const possedees = new Set((await db.collection("exemplaires")
      .find({ email }).toArray())
      .filter(d => (!d.saison || d.saison === SAISON_ACTUELLE) && (d.nombre ?? 0) > 0)
      .map(d => d.carteId));
    for (const club of clubsTouches) {
      const cartesClub = album.cartes.filter(c => c.club === club);
      if (cartesClub.length && cartesClub.every(c => possedees.has(c.id))
        && await crediterClubComplete(db, email, albumPoints, club))
        clubsCompletes.push(club);
    }
  }
  await db.collection("packs").insertOne({ _id: packId, email, album: album.id,
    saison: SAISON_ACTUELLE, cartes: tirees.map(c => c.id), sourcePaiement,
    pointsGagnes, missionPoints, clubsCompletes, date: new Date() });
  const apres = await etatPacks(db, email, album.id);
  return NextResponse.json({ ok: true, cartes: resultat, packsRestants: apres.total,
    packs: apres, sourcePaiement, saison: SAISON_ACTUELLE,
    pointsGagnes, missionPoints, clubsCompletes,
    soldePoints: albumPoints ? await soldePoints(db, email, albumPoints) : 0 });
}
