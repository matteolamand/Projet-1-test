import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { emailSession } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import { crediterCoinsMiniJeu } from "@/lib/coins-serveur";
import { crediterMiniJeu } from "@/lib/points-serveur";
import {
  MODES_MORPION, coupOrdinateur, gagnant, ligneGagnante,
  normaliserAdversaireMorpion, normaliserModeMorpion, normaliserNomMorpion,
  criteresManquesMorpion, satisfait, scoreMorpion, trouverJoueur,
  type GrilleMorpion, type Symbole,
} from "@/lib/morpion-serveur";

// Un tour de Morpion foot : le serveur valide le croisement ligne × colonne,
// la règle « un joueur une seule fois » et le timer. Erreur ou temps écoulé
// = tour perdu. Contre l'ordinateur, il répond dans la même requête ; en
// 2 joueurs local, les tours alternent sur le même écran, sans récompenses.
export async function POST(req: Request) {
  const email = await emailSession();
  if (!email) return NextResponse.json({ erreur: "Connecte-toi pour jouer." }, { status: 401 });
  const corps = await req.json().catch(() => ({}));
  const { partieId, caseIndex, choix, action } = corps ?? {};
  const db = await getDb();
  if (!db || !ObjectId.isValid(partieId ?? ""))
    return NextResponse.json({ erreur: "Partie introuvable." }, { status: 404 });
  const partie = await db.collection("parties")
    .findOne({ _id: new ObjectId(partieId), email, jeu: "morpion" });
  if (!partie || partie.terminee)
    return NextResponse.json({ erreur: "Partie terminée." }, { status: 409 });
  if (partie.phase === "draft")
    return NextResponse.json(
      { erreur: "Termine d'abord le draft des critères." }, { status: 409 });
  if (!partie.grille?.cases?.[0]?.solutions)
    return NextResponse.json({ erreur: "Ancienne partie : relance une nouvelle grille." }, { status: 409 });

  const mode = normaliserModeMorpion(partie.mode);
  const adversaire = normaliserAdversaireMorpion(partie.adversaire);
  const config = MODES_MORPION[mode];
  const grille = partie.grille as GrilleMorpion;
  const tour = (partie.tour ?? "X") as Symbole;
  if (adversaire === "ordinateur" && tour !== "X")
    return NextResponse.json({ erreur: "Ce n'est pas ton tour." }, { status: 409 });
  const cible = grille.cases[caseIndex];
  if (!Number.isInteger(caseIndex) || !cible || cible.symbole)
    return NextResponse.json({ erreur: "Case déjà prise ou invalide." }, { status: 409 });

  const maintenant = Date.now();
  const deadline = partie.deadline ?? maintenant + config.secondesParTour * 1000;
  const tempsEcoule = maintenant > deadline + 3000; // marge réseau de 3 s
  if (action === "timeout" && maintenant < deadline - 1000)
    return NextResponse.json({ erreur: "Le temps n'est pas encore écoulé." }, { status: 409 });

  const erreurs = { X: partie.erreurs?.X ?? 0, O: partie.erreurs?.O ?? 0 };
  const utilises = new Set<string>((partie.utilises ?? []).map(normaliserNomMorpion));
  const ligne = grille.lignes[Math.floor(caseIndex / 3)];
  const colonne = grille.colonnes[caseIndex % 3];

  let correct = false;
  let raison: "ok" | "temps" | "deja-utilise" | "inconnu" | "hors-criteres" = "ok";
  let joueurPlace: string | null = null;
  // Détail du refus : quel(s) critère(s) le joueur ne satisfait pas, pour
  // que le message explique au lieu d'un vague « ne correspond pas »
  // (ex. Upamecano sur « vainqueur Coupe du Monde × défenseur » : il est
  // bien défenseur, mais n'a pas gagné la Coupe du Monde).
  let criteresManques: string[] = [];
  if (action === "timeout" || tempsEcoule) {
    raison = "temps";
  } else {
    const joueur = trouverJoueur(typeof choix === "string" ? choix : "");
    if (!joueur) raison = "inconnu";
    else if (utilises.has(normaliserNomMorpion(joueur.nom))) raison = "deja-utilise";
    else if (!satisfait(joueur, ligne) || !satisfait(joueur, colonne)) {
      raison = "hors-criteres";
      criteresManques = criteresManquesMorpion(joueur.nom, ligne, colonne)
        .map(c => c.valeur);
    }
    else {
      correct = true;
      joueurPlace = joueur.nom;
      cible.symbole = tour;
      cible.joueurPlace = joueur.nom;
      utilises.add(normaliserNomMorpion(joueur.nom));
    }
  }
  if (!correct) erreurs[tour]++;

  let resultat = gagnant(grille.cases);
  let coupOrdi: { caseIndex: number; joueur: string } | null = null;
  let ordinateurPasse = false;
  let prochainTour: Symbole = tour === "X" ? "O" : "X";

  // Plus aucune case libre ne peut être remplie avec un joueur encore
  // disponible : grille bloquée, match nul anticipé.
  const grilleBloquee = () => !resultat && grille.cases.every(c =>
    c.symbole || c.solutions.every(nom => utilises.has(normaliserNomMorpion(nom))));

  if (!resultat && adversaire === "ordinateur") {
    coupOrdi = coupOrdinateur(grille, utilises, mode);
    if (coupOrdi) {
      const c = grille.cases[coupOrdi.caseIndex];
      c.symbole = "O";
      c.joueurPlace = coupOrdi.joueur;
      utilises.add(normaliserNomMorpion(coupOrdi.joueur));
    } else if (grille.cases.some(c => !c.symbole)) {
      ordinateurPasse = true;
      erreurs.O++;
    }
    resultat = gagnant(grille.cases);
    prochainTour = "X";
  }
  if (!resultat && grilleBloquee()) resultat = "nul";

  const terminee = !!resultat;
  const casesX = grille.cases.filter(c => c.symbole === "X").length;
  const score = resultat ? scoreMorpion(mode, resultat, casesX, erreurs.X) : 0;
  const nouvelleDeadline = terminee
    ? null
    : Date.now() + config.secondesParTour * 1000;

  // Écriture conditionnelle : une seule requête peut clore la partie,
  // donc les récompenses ne peuvent pas être versées deux fois.
  const maj = await db.collection("parties").updateOne(
    { _id: partie._id, terminee: false },
    { $set: {
        grille, tour: prochainTour, erreurs, utilises: [...utilises],
        deadline: nouvelleDeadline, score, terminee, resultat,
        ...(terminee ? { recompensesVersees: true } : {}),
      } });
  if (maj.matchedCount === 0)
    return NextResponse.json({ erreur: "Partie déjà mise à jour : recharge." }, { status: 409 });

  let packsBonus = 0, coinsGagnes = 0, pointsGagnes = 0;
  if (terminee && adversaire === "ordinateur" && resultat) {
    packsBonus = resultat === "X" ? config.packVictoire : 0;
    if (packsBonus) {
      const deja = await db.collection("bonus_packs")
        .findOne({ email, source: "morpion", partieId: partie._id.toString() });
      if (!deja) await db.collection("bonus_packs").insertOne({
        email, nombre: packsBonus, source: "morpion",
        partieId: partie._id.toString(), date: new Date(),
      });
      else packsBonus = 0;
    }
    coinsGagnes = resultat === "X" ? config.coinsVictoire
      : resultat === "nul" ? config.coinsNul : config.coinsDefaite;
    if (coinsGagnes)
      coinsGagnes = await crediterCoinsMiniJeu(db, email, coinsGagnes, "morpion", `Morpion foot (${config.label})`);
    if (resultat === "X" && config.pointsCommuns > 0) {
      const r = await crediterMiniJeu(
        db, email, `Morpion foot (${config.label})`,
        partie._id.toString(), config.pointsCommuns);
      if (r.credite) pointsGagnes = config.pointsCommuns;
    }
  }
  const meilleur = await db.collection("parties")
    .find({ email, jeu: "morpion", terminee: true, adversaire: { $ne: "local" } })
    .sort({ score: -1 }).limit(1).toArray();

  return NextResponse.json({
    correct, raison, criteresManques, joueurPlace, coupOrdi, ordinateurPasse,
    resultat, ligneGagnante: ligneGagnante(grille.cases),
    terminee, score, packsBonus, coinsGagnes, pointsGagnes,
    tour: prochainTour, erreurs, utilises: [...utilises],
    deadline: nouvelleDeadline,
    meilleurScore: Math.max(score, meilleur[0]?.score ?? 0),
    cases: grille.cases.map(c => ({ symbole: c.symbole, joueurPlace: c.joueurPlace })),
  });
}
