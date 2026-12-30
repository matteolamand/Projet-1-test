import { NextResponse } from "next/server";
import { emailSession } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import {
  ErreurCommunaute, LIMITES_COMMUNAUTE, ajouterWishlist,
  listerCommunaute, proposerEchange, rechercherCatalogue,
  repondreEchange, retirerWishlist, suivreJoueur,
} from "@/lib/communaute-serveur";

// Communauté : vitrines publiques lisibles sans compte ; amis,
// wishlist et échanges encadrés (amis seulement, doublon contre
// doublon de même catégorie, aucune revente/euro) réservés aux
// joueurs connectés. Aucun e-mail exposé.
export async function GET(req: Request) {
  const db = await getDb();
  const recherche = new URL(req.url).searchParams.get("recherche");
  if (!db)
    return NextResponse.json(recherche !== null
      ? { resultats: [] }
      : {
          connecte: false, monId: null, monPseudo: null, mesDoublons: [],
          maWishlist: [], wishlistMax: LIMITES_COMMUNAUTE.wishlistMax,
          limitesEchange: LIMITES_COMMUNAUTE, joueurs: [], echanges: [],
        });
  const email = await emailSession();
  if (recherche !== null) {
    // Recherche catalogue : pour la wishlist, connecté seulement.
    if (!email)
      return NextResponse.json(
        { erreur: "Connecte-toi pour chercher des cartes à ajouter à ta wishlist." },
        { status: 401 });
    return NextResponse.json(await rechercherCatalogue(db, email, recherche));
  }
  return NextResponse.json(await listerCommunaute(db, email));
}

export async function POST(req: Request) {
  const email = await emailSession();
  if (!email)
    return NextResponse.json(
      { erreur: "Connecte-toi pour suivre des joueurs, gérer ta wishlist et échanger des cartes." },
      { status: 401 });
  const db = await getDb();
  if (!db)
    return NextResponse.json({ erreur: "Base de données indisponible." }, { status: 503 });
  const body = await req.json().catch(() => ({}));
  try {
    switch (body.action) {
      case "suivre":
        return NextResponse.json(await suivreJoueur(db, email, body.joueurId, true));
      case "ne-plus-suivre":
        return NextResponse.json(await suivreJoueur(db, email, body.joueurId, false));
      case "wishlist-ajouter":
        return NextResponse.json(await ajouterWishlist(db, email, body.carteId));
      case "wishlist-retirer":
        return NextResponse.json(await retirerWishlist(db, email, body.carteId));
      case "proposer":
        return NextResponse.json(await proposerEchange(db, email, body));
      case "accepter":
      case "refuser":
      case "annuler":
        return NextResponse.json(
          await repondreEchange(db, email, { echangeId: body.echangeId, action: body.action }));
      default:
        return NextResponse.json({ erreur: "Action inconnue." }, { status: 400 });
    }
  } catch (e) {
    if (e instanceof ErreurCommunaute)
      return NextResponse.json({ erreur: e.message }, { status: e.statut });
    throw e;
  }
}
