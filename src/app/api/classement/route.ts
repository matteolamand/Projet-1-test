import { NextResponse } from "next/server";
import { emailSession } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import { calculerClassement } from "@/lib/classement-serveur";
export async function GET() {
  const email = await emailSession();
  const db = await getDb();
  if (!db) return NextResponse.json({ erreur: "Base de données indisponible." }, { status: 503 });
  const classement = await calculerClassement(db);
  return NextResponse.json({
    connecte: !!email,
    classement: classement.map(({ email: e, ...reste }) => ({ ...reste, moi: e === email })),
    moi: classement.find(l => l.email === email) ?? null,
  });
}
