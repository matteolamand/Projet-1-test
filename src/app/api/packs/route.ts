import { NextResponse } from "next/server";
import { emailSession } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import { ALBUMS, palier } from "@/lib/albums";
import { consommerPack, etatPacks } from "@/lib/packs-serveur";
import { tirerBooster } from "@/lib/tirage";
import { NIVEAUX_CARTES, SAISON_ACTUELLE } from "@/lib/config-jeu";

// Ouverture d'un booster (étape 2) : album à boosters propre (Ligue des
// champions ou Ligue 1), 5 cartes de cet album uniquement, tirées selon
// les catégories. Première carte d'un joueur : niveau 1 Bronze, 0 point.
// Les doublons ne montent plus le niveau automatiquement : les points et
// améliorations arrivent à l'étape 3. Collection existante préservée :
// les exemplaires d'avant gardent leur niveau affiché par seuils.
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
  const resultat = [];
  for (const carte of tirees) {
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
    resultat.push({ ...carte, exemplaires: nombre, nouveau, niveauCarte,
      points: 0,
      palier: `Niveau ${niveauCarte} — ${NIVEAUX_CARTES[niveauCarte - 1].nom}`,
      palierMonte: false });
  }
  await db.collection("packs").insertOne({ email, album: album.id, saison: SAISON_ACTUELLE,
    cartes: tirees.map(c => c.id), sourcePaiement, date: new Date() });
  const apres = await etatPacks(db, email, album.id);
  return NextResponse.json({ ok: true, cartes: resultat, packsRestants: apres.total,
    packs: apres, sourcePaiement, saison: SAISON_ACTUELLE });
}
