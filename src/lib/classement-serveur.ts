import type { Db } from "mongodb";
import { ALBUMS, palier } from "./albums";
import { BONUS_CLASSEMENT_NIVEAU, NIVEAU_FIXE_CATEGORIE } from "./config-jeu";

// Classement (Score, ergonomie 2026-12-29) : un seul système de niveaux,
// Bronze → Holographique (config-jeu.ts). Score d'une carte possédée =
// 10 + bonus du niveau (0/20/50/100/250/500/750/1000) + prime spéciale
// conservée telle quelle (Icône +250, Star signée +150, Coach +100).
// Niveau retenu = max(seuil d'exemplaires, niveau stocké e.niveau,
// niveau fixe de la catégorie spéciale). Les bonus 1 à 6 sont les
// anciens bonus Recrue…GOAT et la prime spéciale est inchangée : le
// nouveau Score est donc toujours >= l'ancien, personne ne perd de
// points. (Sans la prime, une Star/Coach à beaucoup d'exemplaires
// perdrait du Score, son niveau fixe plafonnant le bonus.)

// Comptes de test exclus du classement (motifs précis, prudents) :
// domaine @cardcollector.local, ou partie locale test-athena /
// test-rival (suffixe séparé toléré, ex. test-rival-2@…), ou nom
// exactement « test athena » / « test rival ». Un vrai joueur du type
// testeur@… ou prenom.test@… n'est jamais exclu.
export function estCompteTest(email: unknown, nom?: unknown): boolean {
  const e = typeof email === "string" ? email.trim().toLowerCase() : "";
  const arobase = e.lastIndexOf("@");
  if (arobase > 0) {
    const local = e.slice(0, arobase);
    const domaine = e.slice(arobase + 1);
    if (domaine === "cardcollector.local" || domaine.endsWith(".cardcollector.local"))
      return true;
    if (/^test-(athena|rival)([-+._].*)?$/.test(local)) return true;
  }
  if (typeof nom === "string") {
    const n = nom.normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
      .toLowerCase().trim().replace(/[-_]+/g, " ").replace(/\s+/g, " ");
    if (n === "test athena" || n === "test rival") return true;
  }
  return false;
}

// Catégorie spéciale d'un exemplaire : le schéma réel ne stocke que
// carteId/album (categorieTirage icone/star des albums LDC/Ligue 1
// n'est PAS un niveau fixe). Préfixes des albums spéciaux, repli album.
function categorieSpeciale(e: { carteId?: unknown; album?: unknown }):
  keyof typeof NIVEAU_FIXE_CATEGORIE | null {
  const id = typeof e.carteId === "string" ? e.carteId : "";
  if (id.startsWith("icone-")) return "icone";
  if (id.startsWith("star-")) return "star";
  if (id.startsWith("coach-")) return "coach";
  if (e.album === "icones") return "icone";
  if (e.album === "stars-signees") return "star";
  if (e.album === "coachs") return "coach";
  return null;
}

const PRIME_SPECIALE = { icone: 250, star: 150, coach: 100 } as const;

export interface ExemplaireClassement {
  nombre?: unknown; niveau?: unknown; carteId?: unknown; album?: unknown;
  [cle: string]: unknown;
}

// Niveau 1..8 retenu pour le bonus de classement d'un exemplaire.
export function niveauCarteClassement(e: ExemplaireClassement): number {
  const nombre = typeof e.nombre === "number" && Number.isFinite(e.nombre)
    ? e.nombre : 0;
  const seuil = palier(nombre).actuel?.niveau ?? 1;
  const stocke = typeof e.niveau === "number" && Number.isFinite(e.niveau)
    ? Math.min(8, Math.max(1, Math.floor(e.niveau))) : 1;
  const speciale = categorieSpeciale(e);
  const fixe = speciale ? NIVEAU_FIXE_CATEGORIE[speciale] : 1;
  return Math.max(seuil, stocke, fixe);
}

// Score de classement d'une carte possédée (base 10 incluse).
export function pointsCarteClassement(e: ExemplaireClassement): number {
  const speciale = categorieSpeciale(e);
  return 10 + BONUS_CLASSEMENT_NIVEAU[niveauCarteClassement(e) - 1]
    + (speciale ? PRIME_SPECIALE[speciale] : 0);
}

export async function calculerClassement(db: Db) {
  const [utilisateurs, exemplaires, parties] = await Promise.all([
    db.collection("utilisateurs").find({}, { projection: { email: 1, nom: 1 } }).toArray(),
    db.collection("exemplaires").find({}).toArray(),
    db.collection("parties").find({ terminee: true }).toArray(),
  ]);
  const parEmail = new Map<string, { nom: string; cartes: number; pointsCartes: number; albumsCompletes: number; meilleurScore: number; parties: number }>();
  for (const u of utilisateurs) {
    // Comptes de test hors classement : ni ligne, ni rang, et leurs
    // exemplaires/parties sont ignorés (absents de parEmail).
    if (estCompteTest(u.email, u.nom)) continue;
    parEmail.set(u.email, { nom: u.nom, cartes: 0, pointsCartes: 0, albumsCompletes: 0, meilleurScore: 0, parties: 0 });
  }
  const cartesParAlbum = new Map<string, Map<string, Set<string>>>();
  for (const e of exemplaires) {
    const ligne = parEmail.get(e.email); if (!ligne) continue;
    ligne.cartes += 1;
    ligne.pointsCartes += pointsCarteClassement(e);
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
      // Détail du Score, pour l'afficher sans le confondre avec les
      // Coins ni les Points d'amélioration : cartes + albums + jeux.
      pointsCartes: l.pointsCartes,
      pointsAlbumsCompletes: l.albumsCompletes * 500,
      points: l.pointsCartes + l.albumsCompletes * 500 + l.meilleurScore,
    }))
    .filter(l => l.cartes > 0 || l.parties > 0)
    .sort((a, b) => b.points - a.points)
    .map((l, i) => ({ ...l, rang: i + 1 }));
}
