import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { emailSession } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import { crediterCoins } from "@/lib/coins-serveur";
import { crediterMiniJeu, estAlbumPoints } from "@/lib/points-serveur";
import { correspond, coupOrdinateur, gagnant } from "@/lib/morpion-serveur";
export async function POST(req: Request) {
  const email = await emailSession();
  if (!email) return NextResponse.json({ erreur: "Connecte-toi pour jouer." }, { status: 401 });
  const { partieId, caseIndex, choix, album } = await req.json().catch(() => ({}));
  const db = await getDb();
  if (!db || !ObjectId.isValid(partieId ?? ""))
    return NextResponse.json({ erreur: "Partie introuvable." }, { status: 404 });
  const partie = await db.collection("parties").findOne({ _id: new ObjectId(partieId), email, jeu: "morpion" });
  if (!partie || partie.terminee) return NextResponse.json({ erreur: "Partie terminée." }, { status: 409 });
  const grille = partie.grille;
  const cible = grille.cases[caseIndex];
  if (!cible || cible.symbole) return NextResponse.json({ erreur: "Case déjà prise." }, { status: 409 });
  const ligne = grille.lignes[Math.floor(caseIndex / 3)];
  const colonne = grille.colonnes[caseIndex % 3];
  const correct = correspond(choix, ligne, colonne);
  let coupOrdi: number | null = null;
  if (correct) { cible.symbole = "X"; cible.joueurPlace = choix; }
  let resultat = gagnant(grille.cases);
  if (!resultat) {
    coupOrdi = coupOrdinateur(grille.cases);
    if (coupOrdi !== null) {
      const c = grille.cases[coupOrdi];
      c.symbole = "O";
      c.joueurPlace = c.reponses[Math.floor(Math.random() * c.reponses.length)];
    }
    resultat = gagnant(grille.cases);
  }
  const terminee = !!resultat;
  const score = resultat === "X" ? 300 : resultat === "nul" ? 150 : resultat === "O" ? 50 : 0;
  const packsBonus = resultat === "X" ? 1 : 0;
  if (terminee && packsBonus)
    await db.collection("bonus_packs").insertOne({ email, nombre: packsBonus, source: "morpion", date: new Date() });
  const albumPoints = estAlbumPoints(album) ? album : "ligue-des-champions";
  let pointsAlbum = 0;
  if (resultat === "X") {
    const r = await crediterMiniJeu(db, email, albumPoints, "Morpion foot", partie._id.toString());
    if (r.credite) pointsAlbum = 5;
  }
  const coinsGagnes = terminee ? (resultat === "X" ? 60 : resultat === "nul" ? 30 : 10) : 0;
  if (coinsGagnes) await crediterCoins(db, email, coinsGagnes, "morpion", "Morpion foot");
  await db.collection("parties").updateOne({ _id: partie._id },
    { $set: { grille, score, terminee, packsBonus, resultat } });
  const meilleur = await db.collection("parties").find({ email, jeu: "morpion", terminee: true })
    .sort({ score: -1 }).limit(1).toArray();
  return NextResponse.json({
    correct, coupOrdi, resultat, score, terminee, packsBonus, coinsGagnes, pointsAlbum, albumPoints,
    meilleurScore: Math.max(score, meilleur[0]?.score ?? 0),
    cases: grille.cases.map((c: { choix: string[]; symbole: string | null; joueurPlace: string | null }) =>
      ({ choix: c.choix, symbole: c.symbole, joueurPlace: c.joueurPlace })),
  });
}
