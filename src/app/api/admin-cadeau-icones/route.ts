import { createHash, timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { etatPacks } from "@/lib/packs-serveur";

// Route temporaire à usage unique : crédite 5 packs test au compte Lamand
// pour tester confettis/Icônes. Protégée par jeton (hash SHA-256 ci-dessous),
// idempotente (source "cadeau-icones" unique). À retirer après usage.
const HASH_JETON = "09c217e2d4f14b2c3a330107614f69f71a50a5ee7f1bf003573406abce9d9338";

export async function POST(req: Request) {
  const jeton = req.headers.get("x-cadeau-jeton") ?? "";
  const hash = createHash("sha256").update(jeton).digest();
  const attendu = Buffer.from(HASH_JETON, "hex");
  if (hash.length !== attendu.length || !timingSafeEqual(hash, attendu))
    return NextResponse.json({ erreur: "Non autorisé." }, { status: 401 });
  const db = await getDb();
  if (!db) return NextResponse.json({ erreur: "Base indisponible." }, { status: 503 });
  const users = await db.collection("utilisateurs").find({ nom: "Lamand" }).toArray();
  if (users.length !== 1)
    return NextResponse.json({ erreur: `Comptes trouvés : ${users.length}` }, { status: 409 });
  const email = users[0].email as string;
  const avant = await etatPacks(db, email);
  const deja = await db.collection("bonus_packs").findOne({ email, source: "cadeau-icones" });
  if (!deja) {
    await db.collection("bonus_packs").insertOne({
      email, nombre: 5, consommes: 0, permanent: true, source: "cadeau-icones", date: new Date(),
    });
  }
  const apres = await etatPacks(db, email);
  return NextResponse.json({ ok: true, dejaCredite: Boolean(deja), avant, apres });
}
