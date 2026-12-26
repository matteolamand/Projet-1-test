import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { emailSession } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import { crediterCoins } from "@/lib/coins-serveur";
import { crediterMiniJeu, estAlbumPoints } from "@/lib/points-serveur";
export async function POST(req: Request) {
  const email = await emailSession();
  if (!email) return NextResponse.json({ erreur: "Connecte-toi pour jouer." }, { status: 401 });
  const { partieId, manche, choix, indices, album } = await req.json().catch(() => ({}));
  const db = await getDb();
  if (!db || !ObjectId.isValid(partieId ?? ""))
    return NextResponse.json({ erreur: "Partie introuvable." }, { status: 404 });
  const partie = await db.collection("parties").findOne({ _id: new ObjectId(partieId), email });
  if (!partie || partie.terminee) return NextResponse.json({ erreur: "Partie terminée." }, { status: 409 });
  const m = partie.manches[manche];
  if (!m || m.repondu) return NextResponse.json({ erreur: "Manche déjà jouée." }, { status: 409 });
  const correct = choix === m.joueur;
  const points = correct ? Math.max(20, 100 - 20 * Math.max(0, (indices ?? 1) - 1)) : 0;
  m.repondu = true; m.points = points;
  const score = partie.manches.reduce((s: number, x: { points: number }) => s + x.points, 0);
  const terminee = partie.manches.every((x: { repondu: boolean }) => x.repondu);
  let packsBonus = 0;
  let coinsGagnes = 0;
  let pointsAlbum = 0;
  const albumPoints = estAlbumPoints(album) ? album : "ligue-des-champions";
  if (terminee) {
    packsBonus = score >= 450 ? 2 : score >= 300 ? 1 : 0;
    if (packsBonus)
      await db.collection("bonus_packs").insertOne({ email, nombre: packsBonus, source: "4-indices", date: new Date() });
    // Mini-jeu gagné (score >= 300) : +5 points dans l'album choisi, 3/jour max.
    if (score >= 300) {
      const r = await crediterMiniJeu(db, email, albumPoints, "4 indices 1 joueur", partie._id.toString());
      if (r.credite) pointsAlbum = 5;
    }
    coinsGagnes = Math.round(score / 5);
    if (coinsGagnes) await crediterCoins(db, email, coinsGagnes, "4-indices", "Mini-jeu 4 indices 1 joueur");
  }
  await db.collection("parties").updateOne({ _id: partie._id }, { $set: { manches: partie.manches, score, terminee, packsBonus } });
  const meilleur = await db.collection("parties").find({ email, jeu: "4-indices", terminee: true })
    .sort({ score: -1 }).limit(1).toArray();
  return NextResponse.json({ correct, reponse: m.joueur, points, score, terminee, packsBonus, coinsGagnes,
    pointsAlbum, albumPoints,
    meilleurScore: Math.max(score, meilleur[0]?.score ?? 0) });
}
