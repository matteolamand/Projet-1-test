import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { hacherMotDePasse, ouvrirSession } from "@/lib/auth";
import { estClubCoeur, estNationalite } from "@/lib/onboarding";
import { ALBUMS } from "@/lib/albums";
import { SAISON_ACTUELLE } from "@/lib/config-jeu";
import { assurerPortefeuille } from "@/lib/coins-serveur";

export async function POST(req: Request) {
  const { nom, email, motDePasse, clubCoeur, nationalite } =
    await req.json().catch(() => ({}));
  if (!nom || !email?.includes("@") || !motDePasse || motDePasse.length < 6)
    return NextResponse.json({ erreur: "Nom, e-mail valide et mot de passe de 6 caractères minimum requis." }, { status: 400 });
  if (!estClubCoeur(clubCoeur) || !estNationalite(nationalite))
    return NextResponse.json({ erreur: "Choisis ton club de cœur et ta nationalité pour terminer l’inscription." }, { status: 400 });
  const db = await getDb();
  if (!db) return NextResponse.json({ erreur: "Base de données indisponible." }, { status: 503 });
  const emailNorm = email.trim().toLowerCase();
  if (await db.collection("utilisateurs").findOne({ email: emailNorm }))
    return NextResponse.json({ erreur: "Un compte existe déjà avec cet e-mail. Connecte-toi." }, { status: 409 });
  await db.collection("utilisateurs").insertOne({
    nom, email: emailNorm, hash: hacherMotDePasse(motDePasse),
    clubCoeur, nationalite, creeLe: new Date(),
  });
  // Bonus de bienvenue ébauche validée : 500 Coins, premier pack,
  // une carte du club de cœur garantie (compte neuf, une seule fois).
  await assurerPortefeuille(db, emailNorm);
  await db.collection("bonus_packs").insertOne({
    email: emailNorm, nombre: 1, source: "bienvenue-club-coeur", date: new Date(),
  });
  const cartesClub = ALBUMS.filter(a => a.actif)
    .flatMap(a => a.cartes.filter(c => c.club === clubCoeur)
      .map(c => ({ ...c, albumOrigine: a.id })));
  const carteGarantie = cartesClub.length
    ? cartesClub[Math.floor(Math.random() * cartesClub.length)] : null;
  if (carteGarantie) {
    await db.collection("exemplaires").updateOne(
      { email: emailNorm, carteId: carteGarantie.id },
      { $set: { email: emailNorm, carteId: carteGarantie.id,
          album: carteGarantie.albumOrigine, saison: SAISON_ACTUELLE,
          club: carteGarantie.club, joueur: carteGarantie.joueur,
          nombre: 1, niveau: 1, categorie: "joueur",
          categorieTirage: carteGarantie.categorieTirage ?? "effectif",
          source: "club-coeur" } },
      { upsert: true });
  }
  await ouvrirSession(emailNorm);
  return NextResponse.json({ ok: true, nom, email: emailNorm, clubCoeur,
    nationalite, carteGarantie: carteGarantie
      ? { id: carteGarantie.id, joueur: carteGarantie.joueur, club: carteGarantie.club }
      : null });
}
