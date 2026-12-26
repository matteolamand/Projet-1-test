import { NextResponse } from "next/server";
import { emailSession } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import { ALBUMS } from "@/lib/albums";
import { NIVEAUX_CARTES } from "@/lib/config-jeu";
import { ameliorerCarte, estAlbumPoints } from "@/lib/points-serveur";

// Améliorer une carte d'un niveau (étape 3) : le joueur choisit la carte,
// on monte d'un niveau à la fois, coûts 50/100/200/350/600/1000/2000
// points communs à tous les albums. Serveur fait foi : possession, niveau
// actuel et solde vérifiés, débit atomique, Vitrine permanente.
export async function POST(req: Request) {
  const email = await emailSession();
  if (!email) return NextResponse.json({ erreur: "Connecte-toi pour améliorer une carte." }, { status: 401 });
  const { carteId, album: albumId, niveauAttendu } = await req.json().catch(() => ({}));
  if (!estAlbumPoints(albumId))
    return NextResponse.json({ erreur: "Seules les cartes Ligue des champions et Ligue 1 s'améliorent." }, { status: 400 });
  const album = ALBUMS.find(a => a.id === albumId && a.boosters);
  const carte = album?.cartes.find(c => c.id === carteId);
  if (!album || !carte)
    return NextResponse.json({ erreur: "Carte introuvable dans cet album." }, { status: 404 });
  if (!Number.isInteger(niveauAttendu) || niveauAttendu < 1 || niveauAttendu > 8)
    return NextResponse.json({ erreur: "Niveau actuel manquant : recharge l'album." }, { status: 400 });
  const db = await getDb();
  if (!db) return NextResponse.json({ erreur: "Base de données indisponible." }, { status: 503 });
  const r = await ameliorerCarte(db, email, albumId, carte, niveauAttendu);
  if (!r.ok) return NextResponse.json({ erreur: r.erreur }, { status: r.statut });
  return NextResponse.json({ ok: true, carteId: carte.id, album: albumId,
    niveau: r.niveau, nomNiveau: NIVEAUX_CARTES[r.niveau - 1].nom,
    cout: r.cout, solde: r.solde });
}
