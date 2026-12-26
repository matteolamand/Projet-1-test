import { NextResponse } from "next/server";
import { emailSession } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import { ALBUMS, palier } from "@/lib/albums";
import { etatPacks } from "@/lib/packs-serveur";
import { POINTS, SAISON_ACTUELLE } from "@/lib/config-jeu";
import { estAlbumPoints, missionJourFaite, soldesPoints } from "@/lib/points-serveur";

// Collection de la saison en cours. Migration douce : les exemplaires
// d'avant l'étape 2 (sans saison) comptent pour la saison actuelle ;
// quand SAISON_ACTUELLE changera, seuls les exemplaires de la nouvelle
// saison compteront dans les albums, la Vitrine restera permanente.
export async function GET() {
  const email = await emailSession();
  const db = await getDb();
  let exemplaires: Record<string, number> = {};
  let niveaux: Record<string, number> = {};
  let vitrine: { carteId: string; album: string; niveau: number; saison?: string }[] = [];
  let packs = null as null | Awaited<ReturnType<typeof etatPacks>>;
  let pointsParAlbum: Record<string, number> = {};
  let missions: Record<string, { faite: boolean; points: number }> = {};
  if (email && db) {
    const docs = await db.collection("exemplaires").find({ email }).toArray();
    const saisonDocs = docs.filter(d => !d.saison || d.saison === SAISON_ACTUELLE);
    exemplaires = Object.fromEntries(saisonDocs.map(d => [d.carteId, d.nombre]));
    niveaux = Object.fromEntries(saisonDocs.map(d =>
      [d.carteId, d.niveau ?? palier(d.nombre).actuel?.niveau ?? 1]));
    const vitrineDocs = await db.collection("vitrine").find({ email }).toArray();
    const enVitrine = new Map(vitrineDocs.map(d => [d.carteId,
      { carteId: d.carteId, album: d.album, niveau: d.niveau, saison: d.saison }]));
    // Cartes déjà améliorées par les anciens seuils : entrée Vitrine virtuelle.
    for (const d of saisonDocs) {
      const niveau = niveaux[d.carteId];
      if (niveau > 1 && !enVitrine.has(d.carteId))
        enVitrine.set(d.carteId, { carteId: d.carteId, album: d.album, niveau, saison: d.saison ?? SAISON_ACTUELLE });
    }
    vitrine = [...enVitrine.values()].sort((a, b) => b.niveau - a.niveau);
    packs = await etatPacks(db, email);
    pointsParAlbum = await soldesPoints(db, email);
    missions = Object.fromEntries(await Promise.all(Object.keys(pointsParAlbum).map(async a =>
      [a, { faite: estAlbumPoints(a) ? await missionJourFaite(db, email, a) : false,
        points: POINTS.missionJour }])));
  }
  return NextResponse.json({
    connecte: !!email, exemplaires, niveaux, vitrine, saison: SAISON_ACTUELLE,
    pointsParAlbum, missions,
    packsRestants: packs?.totalTousAlbums ?? 0, packs,
    albums: ALBUMS.map(a => ({ id: a.id, nom: a.nom, icone: a.icone, actif: a.actif,
      total: a.cartes.length, saison: a.saison ?? null, boosters: !!a.boosters,
      booster: packs?.boostersParAlbum[a.id] ?? null,
      points: pointsParAlbum[a.id] ?? null,
      mission: missions[a.id] ?? null,
      possedees: a.cartes.filter(c => exemplaires[c.id]).length })),
  });
}
