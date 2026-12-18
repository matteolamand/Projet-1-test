import { NextResponse } from "next/server";
import { emailSession } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import { QUESTIONS } from "@/lib/questions";
const melanger = <T,>(a: T[]) => [...a].sort(() => Math.random() - 0.5);

export async function GET() {
  const email = await emailSession();
  if (!email) return NextResponse.json({ connecte: false, adversaires: [], duels: [] });
  const db = await getDb();
  if (!db) return NextResponse.json({ erreur: "Base de données indisponible." }, { status: 503 });
  const [utilisateurs, duels] = await Promise.all([
    db.collection("utilisateurs").find({}, { projection: { email: 1, nom: 1 } }).toArray(),
    db.collection("duels").find({ $or: [{ defiateur: email }, { defie: email }] }).sort({ date: -1 }).toArray(),
  ]);
  const noms = Object.fromEntries(utilisateurs.map(u => [u.email, u.nom]));
  const enCoursAvec = new Set(duels.filter(d => d.statut !== "termine")
    .map(d => d.defiateur === email ? d.defie : d.defiateur));
  return NextResponse.json({
    connecte: true,
    adversaires: utilisateurs.filter(u => u.email !== email)
      .map(u => ({ email: u.email, nom: u.nom, duelEnCours: enCoursAvec.has(u.email) })),
    duels: duels.map(d => ({
      id: d._id.toString(),
      adversaire: noms[d.defiateur === email ? d.defie : d.defiateur] ?? "Collectionneur",
      jeSuisDefiateur: d.defiateur === email,
      statut: d.statut,
      monScore: d.defiateur === email ? d.scoreDefiateur : d.scoreDefie,
      scoreAdversaire: d.defiateur === email ? d.scoreDefie : d.scoreDefiateur,
      aMoiDeJouer: (d.defiateur === email && d.scoreDefiateur === null) ||
                    (d.defie === email && d.scoreDefie === null),
      resultat: d.statut === "termine"
        ? (d.gagnant === null ? "nul" : d.gagnant === email ? "victoire" : "defaite") : null,
      date: d.date,
    })),
  });
}

export async function POST(req: Request) {
  const email = await emailSession();
  if (!email) return NextResponse.json({ erreur: "Connecte-toi pour défier." }, { status: 401 });
  const { adversaire } = await req.json().catch(() => ({}));
  if (!adversaire || adversaire === email)
    return NextResponse.json({ erreur: "Choisis un autre collectionneur." }, { status: 400 });
  const db = await getDb();
  if (!db) return NextResponse.json({ erreur: "Base de données indisponible." }, { status: 503 });
  if (!await db.collection("utilisateurs").findOne({ email: adversaire }))
    return NextResponse.json({ erreur: "Collectionneur introuvable." }, { status: 404 });
  const existant = await db.collection("duels").findOne({
    statut: { $ne: "termine" },
    $or: [{ defiateur: email, defie: adversaire }, { defiateur: adversaire, defie: email }],
  });
  if (existant) return NextResponse.json({ erreur: "Un duel est déjà en cours avec ce collectionneur." }, { status: 409 });
  const questions = melanger(QUESTIONS.map((_, i) => i)).slice(0, 5);
  const r = await db.collection("duels").insertOne({
    defiateur: email, defie: adversaire, questions,
    scoreDefiateur: null, scoreDefie: null, statut: "en-cours", gagnant: null, date: new Date(),
  });
  return NextResponse.json({
    ok: true, duelId: r.insertedId.toString(),
    questions: questions.map(i => ({ question: QUESTIONS[i].question, reponses: QUESTIONS[i].reponses })),
  });
}
