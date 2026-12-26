import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { emailSession } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import { crediterCoins } from "@/lib/coins-serveur";
import { crediterMiniJeu } from "@/lib/points-serveur";
import { ESSAIS_MAX, POOL_QUI_SUIS_JE, choixReponses, pointsPotentiels, reponseCorrecte } from "@/lib/qui-suis-je";

// Actions "indice" (révèle le suivant, score potentiel dégressif) et
// "reponse" parmi quatre choix plausibles (−25 et choix désactivé par faux ;
// après 3 faux, le dernier choix peut encore rapporter 25 points).
// Tout est recalculé côté serveur.
export async function POST(req: Request) {
  const email = await emailSession();
  if (!email) return NextResponse.json({ erreur: "Connecte-toi pour jouer." }, { status: 401 });
  const { partieId, manche, action, choix } = await req.json().catch(() => ({}));
  const db = await getDb();
  if (!db || !ObjectId.isValid(partieId ?? ""))
    return NextResponse.json({ erreur: "Partie introuvable." }, { status: 404 });
  const partie = await db.collection("parties").findOne({ _id: new ObjectId(partieId), email });
  if (!partie || partie.terminee) return NextResponse.json({ erreur: "Partie terminée." }, { status: 409 });
  const m = partie.manches[manche];
  if (!m || m.repondu || !Array.isArray(m.indices))
    return NextResponse.json({ erreur: "Manche déjà jouée." }, { status: 409 });

  // Compatibilité avec une partie commencée avant le retour aux quatre choix.
  if (!Array.isArray(m.choix) || m.choix.length !== 4) {
    const joueur = POOL_QUI_SUIS_JE.find(j => j.nom === m.joueur);
    m.choix = joueur ? choixReponses(joueur) : [m.joueur];
  }
  if (!Array.isArray(m.choixRates)) m.choixRates = [];

  if (action === "indice") {
    if (m.indicesReveles < m.indices.length) m.indicesReveles += 1;
    await db.collection("parties").updateOne({ _id: partie._id }, { $set: { manches: partie.manches } });
    return NextResponse.json({
      indices: m.indices.slice(0, m.indicesReveles), totalIndices: m.indices.length,
      essaisRestants: ESSAIS_MAX - m.essaisRates,
      pointsPotentiels: pointsPotentiels(m.indicesReveles, m.essaisRates),
      choix: m.choix, choixRates: m.choixRates,
    });
  }

  const abandon = action === "abandon";
  const choixNom = String(choix ?? "");
  if (!abandon && !m.choix.includes(choixNom))
    return NextResponse.json({ erreur: "Choisis un des quatre joueurs proposés." }, { status: 400 });
  if (!abandon && m.choixRates.includes(choixNom))
    return NextResponse.json({ erreur: "Tu as déjà essayé ce joueur." }, { status: 409 });
  const correct = !abandon && reponseCorrecte(choixNom, m.joueur);
  if (!correct && !abandon) {
    m.essaisRates += 1;
    m.choixRates.push(choixNom);
  }
  const mancheFinie = correct || abandon || m.essaisRates >= ESSAIS_MAX;
  if (!mancheFinie) {
    await db.collection("parties").updateOne({ _id: partie._id }, { $set: { manches: partie.manches } });
    return NextResponse.json({
      correct: false, mancheFinie: false, essaisRestants: ESSAIS_MAX - m.essaisRates,
      pointsPotentiels: pointsPotentiels(m.indicesReveles, m.essaisRates),
      indices: m.indices.slice(0, m.indicesReveles), totalIndices: m.indices.length,
      choix: m.choix, choixRates: m.choixRates,
    });
  }

  m.repondu = true;
  m.points = correct ? pointsPotentiels(m.indicesReveles, m.essaisRates) : 0;
  const score = partie.manches.reduce((s: number, x: { points: number }) => s + x.points, 0);
  const terminee = partie.manches.every((x: { repondu: boolean }) => x.repondu);
  let packsBonus = 0, coinsGagnes = 0, pointsGagnes = 0;
  if (terminee && !partie.recompensesVersees) {
    packsBonus = score >= 450 ? 2 : score >= 300 ? 1 : 0;
    if (packsBonus)
      await db.collection("bonus_packs").insertOne({ email, nombre: packsBonus, source: "qui-suis-je", date: new Date() });
    if (score >= 300) {
      const r = await crediterMiniJeu(db, email, "Qui suis-je ?", partie._id.toString());
      if (r.credite) pointsGagnes = 5;
    }
    coinsGagnes = Math.round(score / 5);
    if (coinsGagnes) await crediterCoins(db, email, coinsGagnes, "qui-suis-je", "Mini-jeu Qui suis-je ?");
  }
  await db.collection("parties").updateOne({ _id: partie._id },
    { $set: { manches: partie.manches, score, terminee, packsBonus, recompensesVersees: terminee || !!partie.recompensesVersees } });
  const meilleur = await db.collection("parties").find({ email, jeu: "qui-suis-je", terminee: true })
    .sort({ score: -1 }).limit(1).toArray();
  return NextResponse.json({
    correct, mancheFinie: true, reponse: m.joueur, points: m.points, score, terminee,
    packsBonus, coinsGagnes, pointsGagnes, choix: m.choix, choixRates: m.choixRates,
    meilleurScore: Math.max(score, meilleur[0]?.score ?? 0),
  });
}
