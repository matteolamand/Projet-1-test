import { createHash, timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { etatPacks } from "@/lib/packs-serveur";

// Route temporaire à usage unique : crédite 5 packs cadeau au compte Lamand.
// Protégée par un jeton dont seul le hash est dans le code ; idempotente
// (source "cadeau-design" unique). À retirer après usage.
const HASH_JETON = "3d76b045831edff5a437ced8ecc6f7bfeb5f1f591cfdcdf4e86eb10918b81daa";

export async function POST(req: Request) {
  const jeton = req.headers.get("x-jeton") ?? "";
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
  const deja = await db.collection("bonus_packs").findOne({ email, source: "cadeau-design" });
  if (!deja) {
    await db.collection("bonus_packs").insertOne({
      email, nombre: 5, consommes: 0, permanent: true, source: "cadeau-design", date: new Date(),
    });
  }
  const apres = await etatPacks(db, email);
  return NextResponse.json({ ok: true, dejaCredite: Boolean(deja), avant, apres });
}
