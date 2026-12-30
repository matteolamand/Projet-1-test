import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { emailSession } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import { crediterCoinsMiniJeu } from "@/lib/coins-serveur";
import { crediterMiniJeu } from "@/lib/points-serveur";
import {
  ESSAIS_MAX_QUATRE_INDICES, configModeQuatreIndices,
  normaliserModeQuatreIndices, pointsPotentielsQuatreIndices,
} from "@/lib/quatre-indices-config";

// Actions "indice" (révèle le suivant parmi les 4, score potentiel
// dégressif), "reponse" parmi quatre choix plausibles (pénalité et choix
// désactivé par faux, dernier choix encore jouable après 3 faux) et
// "abandon". Sans timer. Tout est recalculé côté serveur ; écriture
// conditionnelle sur la version de la partie (anti double-envoi), et
// récompenses réclamées une seule fois avant tout crédit.
export async function POST(req: Request) {
  const email = await emailSession();
  if (!email) return NextResponse.json({ erreur: "Connecte-toi pour jouer." }, { status: 401 });
  const { partieId, manche, action, choix } = await req.json().catch(() => ({}));
  const db = await getDb();
  if (!db || !ObjectId.isValid(partieId ?? ""))
    return NextResponse.json({ erreur: "Partie introuvable." }, { status: 404 });
  const partie = await db.collection("parties").findOne({ _id: new ObjectId(partieId), email });
  if (!partie || partie.terminee) return NextResponse.json({ erreur: "Partie terminée." }, { status: 409 });
  const mode = normaliserModeQuatreIndices(partie.mode);
  const config = configModeQuatreIndices(mode);
  const m = partie.manches?.[manche];
  if (!m || m.repondu || !Array.isArray(m.indices) || !Array.isArray(m.choix))
    return NextResponse.json({ erreur: "Manche déjà jouée ou partie ancienne : relance une partie." }, { status: 409 });
  if (!Array.isArray(m.choixRates)) m.choixRates = [];
  if (typeof m.indicesReveles !== "number") m.indicesReveles = 1;
  if (typeof m.essaisRates !== "number") m.essaisRates = 0;
  const version = typeof partie.version === "number" ? partie.version : 0;

  const etatManche = () => ({
    indices: m.indices.slice(0, m.indicesReveles), totalIndices: m.indices.length,
    essaisRestants: ESSAIS_MAX_QUATRE_INDICES - m.essaisRates,
    pointsPotentiels: pointsPotentielsQuatreIndices(m.indicesReveles, m.essaisRates, mode),
    choix: m.choix, choixRates: m.choixRates,
  });
  const enregistrer = async (extra: Record<string, unknown> = {}) => {
    const r = await db.collection("parties").updateOne(
      { _id: partie._id, version: partie.version ?? { $exists: false } },
      { $set: { manches: partie.manches, version: version + 1, ...extra } });
    return r.matchedCount > 0;
  };

  if (action === "indice") {
    if (m.indicesReveles < m.indices.length) m.indicesReveles += 1;
    if (!await enregistrer())
      return NextResponse.json({ erreur: "Action déjà enregistrée, recharge la partie." }, { status: 409 });
    return NextResponse.json(etatManche());
  }

  const abandon = action === "abandon";
  const choixNom = String(choix ?? "");
  if (!abandon && !m.choix.includes(choixNom))
    return NextResponse.json({ erreur: "Choisis un des quatre joueurs proposés." }, { status: 400 });
  if (!abandon && m.choixRates.includes(choixNom))
    return NextResponse.json({ erreur: "Tu as déjà essayé ce joueur." }, { status: 409 });
  const correct = !abandon && choixNom === m.joueur;
  if (!correct && !abandon) {
    m.essaisRates += 1;
    m.choixRates.push(choixNom);
  }
  const mancheFinie = correct || abandon || m.essaisRates >= ESSAIS_MAX_QUATRE_INDICES;
  if (!mancheFinie) {
    if (!await enregistrer())
      return NextResponse.json({ erreur: "Action déjà enregistrée, recharge la partie." }, { status: 409 });
    return NextResponse.json({ correct: false, mancheFinie: false, ...etatManche() });
  }

  m.repondu = true;
  m.points = correct
    ? pointsPotentielsQuatreIndices(m.indicesReveles, m.essaisRates, mode) : 0;
  const score = partie.manches.reduce(
    (s: number, x: { points: number }) => s + x.points, 0);
  const terminee = partie.manches.every((x: { repondu: boolean }) => x.repondu);
  const packsBonus = terminee
    ? (score >= config.seuilPack2 ? 2 : score >= config.seuilPack1 ? 1 : 0) : 0;
  // Réclamation atomique des récompenses avant tout crédit.
  const claim = terminee && !partie.recompensesVersees;
  if (!await enregistrer({ score, terminee, packsBonus,
    recompensesVersees: terminee || !!partie.recompensesVersees }))
    return NextResponse.json({ erreur: "Action déjà enregistrée, recharge la partie." }, { status: 409 });

  let coinsGagnes = 0, pointsGagnes = 0;
  if (claim) {
    if (packsBonus)
      await db.collection("bonus_packs").insertOne(
        { email, nombre: packsBonus, source: "4-indices", date: new Date() });
    if (score >= config.seuilPointsCommuns && config.pointsCommuns > 0) {
      const r = await crediterMiniJeu(db, email,
        `4 indices 1 joueur (${config.label})`, partie._id.toString(),
        config.pointsCommuns);
      if (r.credite) pointsGagnes = config.pointsCommuns;
    }
    coinsGagnes = Math.round(score / config.coinsDiviseur);
    coinsGagnes = await crediterCoinsMiniJeu(db, email, coinsGagnes,
      "4-indices", "Mini-jeu 4 indices 1 joueur");
  }
  const meilleur = await db.collection("parties")
    .find({ email, jeu: "4-indices", mode, terminee: true })
    .sort({ score: -1 }).limit(1).toArray();
  return NextResponse.json({
    correct, mancheFinie: true, mode, configMode: config,
    reponse: m.joueur, points: m.points, score, terminee,
    packsBonus, coinsGagnes, pointsGagnes,
    choix: m.choix, choixRates: m.choixRates,
    indices: m.indices, totalIndices: m.indices.length,
    meilleurScore: Math.max(score, meilleur[0]?.score ?? 0),
  });
}
