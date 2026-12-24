import type { Db } from "mongodb";
import { ALBUMS, palier } from "./albums";
const BONUS_NIVEAU = [0, 20, 50, 100, 250, 500]; // Recrue, Titulaire, Star, Élite, Légende, GOAT
export async function calculerClassement(db: Db) {
  const [utilisateurs, exemplaires, parties] = await Promise.all([
    db.collection("utilisateurs").find({}, { projection: { email: 1, nom: 1 } }).toArray(),
    db.collection("exemplaires").find({}).toArray(),
    db.collection("parties").find({ terminee: true }).toArray(),
  ]);
  const parEmail = new Map<string, { nom: string; cartes: number; pointsCartes: number; albumsCompletes: number; meilleurScore: number; parties: number }>();
  for (const u of utilisateurs)
    parEmail.set(u.email, { nom: u.nom, cartes: 0, pointsCartes: 0, albumsCompletes: 0, meilleurScore: 0, parties: 0 });
  const cartesParAlbum = new Map<string, Map<string, Set<string>>>();
  for (const e of exemplaires) {
    const ligne = parEmail.get(e.email); if (!ligne) continue;
    ligne.cartes += 1;
    const p = palier(e.nombre).actuel;
    ligne.pointsCartes += 10 + (p ? BONUS_NIVEAU[p.niveau - 1] ?? 0 : 0)
      + (e.carteId.startsWith("icone-") ? 250 : e.carteId.startsWith("star-") ? 150 : e.carteId.startsWith("coach-") ? 100 : 0);
    if (!cartesParAlbum.has(e.email)) cartesParAlbum.set(e.email, new Map());
    const parAlbum = cartesParAlbum.get(e.email)!;
    if (!parAlbum.has(e.album)) parAlbum.set(e.album, new Set());
    parAlbum.get(e.album)!.add(e.carteId);
  }
  for (const [email, parAlbum] of cartesParAlbum) {
    const ligne = parEmail.get(email); if (!ligne) continue;
    for (const album of ALBUMS.filter(a => a.actif))
      if ((parAlbum.get(album.id)?.size ?? 0) >= album.cartes.length && album.cartes.length > 0)
        ligne.albumsCompletes += 1;
  }
  const meilleurParJeu = new Map<string, Map<string, number>>();
  for (const p of parties) {
    const ligne = parEmail.get(p.email); if (!ligne) continue;
    ligne.parties += 1;
    if (!meilleurParJeu.has(p.email)) meilleurParJeu.set(p.email, new Map());
    const parJeu = meilleurParJeu.get(p.email)!;
    parJeu.set(p.jeu, Math.max(parJeu.get(p.jeu) ?? 0, p.score ?? 0));
  }
  for (const [email, parJeu] of meilleurParJeu) {
    const ligne = parEmail.get(email); if (!ligne) continue;
    ligne.meilleurScore = [...parJeu.values()].reduce((s, v) => s + v, 0);
  }
  return [...parEmail.entries()]
    .map(([email, l]) => ({
      email, nom: l.nom, cartes: l.cartes, albumsCompletes: l.albumsCompletes,
      meilleurScore: l.meilleurScore, parties: l.parties,
      points: l.pointsCartes + l.albumsCompletes * 500 + l.meilleurScore,
    }))
    .filter(l => l.cartes > 0 || l.parties > 0)
    .sort((a, b) => b.points - a.points)
    .map((l, i) => ({ ...l, rang: i + 1 }));
}
