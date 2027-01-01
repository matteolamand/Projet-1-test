import { NextResponse } from "next/server";
import { emailSession } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import {
  ErreurCoup, abandonnerCoup, avantageCoup, demarrerMatchCoup,
  enregistrerEquipeCoup, etatCoup, etatDemoCoup, repondreCoup,
  tactiqueCoup, validerTempsCoup,
} from "@/lib/coup-denvoi-serveur";

// « Coup d'envoi » nouveau concept, entraînement ordinateur : le
// serveur fait foi, main/pioche/actions de l'ordinateur et bonne
// réponse des questions ne partent jamais vers le client avant la
// révélation (voir coup-denvoi-serveur.ts). ?demo=1 : vraies cartes
// du catalogue, partie locale fictive sans compte.
export async function GET(req: Request) {
  if (new URL(req.url).searchParams.get("demo") === "1")
    return NextResponse.json(etatDemoCoup());
  const email = await emailSession();
  const db = await getDb();
  if (!email || !db) return NextResponse.json({ connecte: false });
  try {
    return NextResponse.json(await etatCoup(db, email));
  } catch (e) { return erreur(e); }
}

export async function POST(req: Request) {
  const email = await emailSession();
  const db = await getDb();
  if (!email || !db)
    return NextResponse.json(
      { erreur: "Connecte-toi pour jouer à « Coup d'envoi »." },
      { status: 401 });
  const corps = await req.json().catch(() => ({})) as {
    action?: string; equipe?: never; choix?: unknown; mode?: unknown;
    defId?: unknown; poses?: unknown; actionPosee?: unknown;
    entreeBancId?: unknown; tactique?: unknown;
  };
  try {
    switch (corps.action) {
      case "equipe":
        return NextResponse.json(await enregistrerEquipeCoup(
          db, email, corps.equipe as never));
      case "demarrer":
        return NextResponse.json(
          { match: await demarrerMatchCoup(db, email) });
      case "repondre":
        return NextResponse.json(
          { match: await repondreCoup(db, email, corps.choix) });
      case "avantage":
        return NextResponse.json({ match: await avantageCoup(
          db, email, corps.mode, corps.defId) });
      case "valider":
        return NextResponse.json({ match: await validerTempsCoup(
          db, email, { poses: corps.poses, action: corps.actionPosee,
            entreeBancId: corps.entreeBancId }) });
      case "tactique":
        return NextResponse.json({ match: await tactiqueCoup(
          db, email, corps.tactique) });
      case "abandonner":
        return NextResponse.json(await abandonnerCoup(db, email));
      default:
        return NextResponse.json({ erreur: "Action inconnue." },
          { status: 400 });
    }
  } catch (e) { return erreur(e); }
}

function erreur(e: unknown) {
  if (e instanceof ErreurCoup)
    return NextResponse.json({ erreur: e.message }, { status: e.statut });
  console.error("coup-denvoi", e);
  return NextResponse.json({ erreur: "Erreur serveur." }, { status: 500 });
}
