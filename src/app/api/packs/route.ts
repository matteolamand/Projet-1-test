import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { randomUUID } from "node:crypto";
import { emailSession } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import { ALBUMS, palier } from "@/lib/albums";
import { consommerPackDetail, etatPacks, restaurerPack,
  type ConsommationPack } from "@/lib/packs-serveur";
import { decisionIdempotence, empreinteOuverture, estRare,
  preparerCartesAlbum, preparerPoolPremium, tirerPacks, contientRareGarantie,
  type ParametresOuverture } from "@/lib/tirage";
import { BOOSTERS, NIVEAUX_CARTES, POINTS, SAISON_ACTUELLE,
  cataloguePrixPacks, estQuantitePack, niveauFixeAlbum, prixPackCoins, ECONOMIE,
  type TypePack } from "@/lib/config-jeu";
import { crediterCoins, debiterCoins } from "@/lib/coins-serveur";
import { creditClubCompleteLot, creditMissionJourLot, crediterPointsLot,
  estAlbumPoints, missionJourFaite, pointsDoublon, soldePoints,
  type CreditPointsLot } from "@/lib/points-serveur";
import { badgesRarete } from "@/lib/rarete-sources";

// Ouverture de sachets (Matteo 2026-12-30). Corps accepté :
//   { album }                                            (historique)
//   { type: "album"|"premium", album?, quantite: 1|5|10,
//     payerCoins?, cleIdempotence? }
// - Sachet album : seulement les cartes de cet album, tout album actif
//   (Ligue des champions, Ligue 1, Icônes, Stars signées, Coachs).
// - Pack premium commun : toutes les cartes de tous les albums actifs,
//   catégories icone/star/confirme/effectif aux chances existantes
//   (icones=icone, stars=star, coachs=confirme, LDC/Ligue 1 classées).
// - Paiement : x1 d'un album à boosters (LDC/Ligue 1) sans payerCoins
//   consomme le stock quotidien/bonus/acheté existant ; album spécial,
//   premium, x5, x10 ou payerCoins débitent le prix Coins de
//   config-jeu.ts (album 400/1800/3400, spéciaux 600 à 2000, premium 600/2700/5100 rare garantie).
// - Idempotence forte : cleIdempotence client réclamée dans
//   ouvertures_packs avant tout débit/tirage ; même clé + mêmes
//   paramètres = rejeu du même résultat (rejeu: true), sans double
//   débit ni tirage ; mêmes clé + autres paramètres = 409 ; fonds ou
//   stock insuffisants = claim libéré, clé réutilisable. Sans clé, le
//   serveur en génère une et la renvoie (rejeu possible avec elle).
// - Chaque carte du résultat porte album (d'origine), categorieTirage,
//   rare (Icône/Star/Coach ou niveau >= 4 : animation spéciale elle
//   seule), niveauCarte (fixe Icône 7 / Star 6 / Coach 4, sinon
//   existant ou Bronze), points de doublon selon catégorie (Coach
//   confirmé = 10). Vitrine si niveau > 1. Mission du jour et club
//   complété seulement pour un sachet d'album à boosters.
// - Performance (2026-12-31) : mêmes sémantique et réponse, mais les
//   allers-retours Mongo sont batchés/parallélisés (lecture $in des
//   exemplaires, simulation en mémoire dans l'ordre du tirage,
//   bulkWrite exemplaires/Vitrine, crédits de points en lot idempotent,
//   lectures finales en parallèle) au lieu d'environ 6 allers-retours
//   séquentiels par carte. Server-Timing détaille les phases.
// - Erreur serveur avant toute carte appliquée : Coins remboursés ou
//   booster restauré exactement selon sa source (quotidien, offert,
//   bonus, acheté), claim libéré, même clé réutilisable. Erreur après
//   application : claim « erreur », pas de rejeu d'un tirage partiel.
export async function POST(req: Request) {
  const debutTotal = performance.now();
  const phases: Record<string, number> = {};
  const marquer = (nom: string, debut: number) => {
    phases[nom] = (phases[nom] ?? 0) + performance.now() - debut;
  };
  const repondre = (corps: unknown, statut = 200) => NextResponse.json(corps, {
    status: statut,
    headers: { "Server-Timing": [
      ...Object.entries(phases).map(([n, d]) => `${n};dur=${d.toFixed(1)}`),
      `total;dur=${(performance.now() - debutTotal).toFixed(1)}`,
    ].join(", ") },
  });
  const email = await emailSession();
  if (!email) return repondre({ erreur: "Connecte-toi pour ouvrir un booster." }, 401);
  const corps = await req.json().catch(() => ({}));
  const type: TypePack = corps.type ?? "album";
  if (type !== "album" && type !== "premium")
    return repondre({ erreur: "Type de pack inconnu : album ou premium." }, 400);
  const quantite = corps.quantite ?? 1;
  if (!estQuantitePack(quantite))
    return repondre({ erreur: "Quantité inconnue : ouvre x1, x5 ou x10 packs." }, 400);
  const payerCoinsDemande = corps.payerCoins === true;
  let cle = typeof corps.cleIdempotence === "string" ? corps.cleIdempotence.trim() : "";
  if (corps.cleIdempotence !== undefined && (!cle || cle.length > 128))
    return repondre({ erreur: "cleIdempotence invalide (chaîne de 128 caractères maximum)." }, 400);
  if (!cle) cle = randomUUID();

  const album = type === "album"
    ? ALBUMS.find(a => a.id === corps.album && a.actif && a.cartes.length > 0)
    : undefined;
  if (type === "album" && !album)
    return repondre({ erreur: "Album inconnu ou sans cartes : choisis un album actif." }, 404);
  const albumBoosters = !!album?.boosters;
  const paiementCoins = type === "premium" || quantite > 1
    || payerCoinsDemande || !albumBoosters;
  const prixCoins = paiementCoins ? prixPackCoins(type, quantite, album?.id) : 0;
  const parametres: ParametresOuverture = {
    type, album: album?.id ?? null, quantite, payerCoins: paiementCoins,
  };
  const empreinte = empreinteOuverture(parametres);

  const db = await getDb();
  if (!db) return repondre({ erreur: "Base de données indisponible." }, 503);

  // Claim d'idempotence : _id déterministe email:clé, unique par Mongo.
  const debutClaim = performance.now();
  const claimId = `${email}:${cle}`;
  const claims = db.collection("ouvertures_packs");
  try {
    await claims.insertOne({ _id: claimId as never, email, cle, empreinte,
      parametres, statut: "en-cours", date: new Date() });
  } catch {
    const existant = await claims.findOne({ _id: claimId as never });
    marquer("claim", debutClaim);
    const decision = decisionIdempotence(existant ?? undefined, empreinte);
    if (decision === "rejeu" && existant?.resultat)
      return repondre({ ...existant.resultat, rejeu: true });
    if (decision === "conflit")
      return repondre({ erreur: "Cette clé d'idempotence a déjà servi pour une autre ouverture.",
        code: "cle-idempotence-conflit" }, 409);
    return repondre({ erreur: "Ouverture déjà en cours avec cette clé : réessaie dans un instant pour récupérer son résultat.",
      code: "ouverture-en-cours" }, 409);
  }
  marquer("claim", debutClaim);
  const libererClaim = () => claims.deleteOne({ _id: claimId as never, statut: "en-cours" }).catch(() => {});

  let debitFait = false;
  let consommation: ConsommationPack | null = null;
  let cartesAppliquees = 0;
  try {
    // Paiement et lecture du compteur de garantie en parallèle (lecture
    // seule, jetée si le paiement est refusé). allSettled : si la lecture
    // échoue après un débit/une consommation réussi, on le sait et le
    // catch compense — rien ne continue en arrière-plan.
    const debutPaiement = performance.now();
    const cleGarantie = type === "premium" ? "premium" : album!.id;
    let sourcePaiement = "";
    let soldeCoins: number | null = null;
    const payer = async (): Promise<"ok" | "fonds-insuffisants" | "stock-insuffisant"> => {
      if (paiementCoins) {
        const libelle = `Ouverture x${quantite} pack ${type === "premium" ? "premium commun" : album!.nom}`;
        soldeCoins = await debiterCoins(db, email, prixCoins, "packs", libelle,
          `ouverture-pack:${email}:${cle}`);
        if (soldeCoins === null) return "fonds-insuffisants";
        debitFait = true;
        sourcePaiement = "coins";
      } else {
        consommation = await consommerPackDetail(db, email, album!.id);
        if (!consommation) return "stock-insuffisant";
        sourcePaiement = consommation.source;
      }
      return "ok";
    };
    const [resPaiement, resGarantie] = await Promise.allSettled([
      payer(),
      db.collection("garantie_rare")
        .findOne({ email, cle: cleGarantie, saison: SAISON_ACTUELLE }),
    ]);
    marquer("paiement", debutPaiement);
    if (resPaiement.status === "rejected") throw resPaiement.reason;
    if (resPaiement.value === "fonds-insuffisants") {
      await libererClaim();
      return repondre({ erreur: `Pas assez de Coins : il te faut ${prixCoins} 🪙 pour x${quantite} pack${quantite > 1 ? "s" : ""}. Joue aux mini-jeux pour en gagner !`,
        code: "fonds-insuffisants", type, album: album?.id ?? null,
        quantite, prixCoins, catalogue: cataloguePrixPacks() }, 402);
    }
    if (resPaiement.value === "stock-insuffisant") {
      await libererClaim();
      return repondre({ erreur: "Plus de boosters pour cet album aujourd'hui : les 2 boosters quotidiens reviennent à minuit, ou ouvre un pack en Coins !",
        code: "stock-insuffisant", type, album: album!.id, quantite,
        prixCoins: prixPackCoins("album", 1, album!.id), catalogue: cataloguePrixPacks() }, 429);
    }
    if (resGarantie.status === "rejected") throw resGarantie.reason;
    const docGarantie = resGarantie.value;

    // Tirage : pool album seul, ou pool commun de tous les albums actifs.
    const pool = type === "premium"
      ? preparerPoolPremium(ALBUMS.filter(a => a.actif && a.cartes.length > 0))
      : preparerCartesAlbum(album!.id, album!.cartes);
    // Anti-doublons + garantie : compteur par album/type, Star ou
    // mieux garantie au 10e pack sans rare ; Premium = rare garantie
    // à chaque pack. Le compteur n'avance qu'avec le claim idempotent.
    let compteurGarantie = typeof docGarantie?.packsSansRare === "number"
      ? docGarantie.packsSansRare : 0;
    const garanties: boolean[] = [];
    for (let i = 0; i < quantite; i++) {
      const garantie = type === "premium"
        || compteurGarantie + 1 >= ECONOMIE.garantieRareAuPack;
      garanties.push(garantie);
      compteurGarantie = garantie ? 0 : compteurGarantie + 1;
    }
    const packsTires = tirerPacks(pool, quantite, Math.random, garanties);
    // Recalcule le compteur réel (une rare naturelle le remet à zéro).
    compteurGarantie = typeof docGarantie?.packsSansRare === "number"
      ? docGarantie.packsSansRare : 0;
    for (const pack of packsTires)
      compteurGarantie = contientRareGarantie(pack) ? 0 : compteurGarantie + 1;
    const packId = new ObjectId();
    const tireesToutes = packsTires.flat();

    // Mission du jour et clubs complétés : seulement sachet d'un album
    // à boosters (jamais premium ni album spécial).
    const missionEligible = type === "album" && albumBoosters && !!album
      && estAlbumPoints(album.id);
    const clubsTouches = missionEligible
      ? [...new Set(tireesToutes.map(c => c.club))] : [];

    // Lecture unique : exemplaires des cartes tirées (+ cartes des clubs
    // touchés pour les clubs complétés, au lieu de relire toute la
    // collection) et mission du jour, en parallèle.
    const debutLecture = performance.now();
    const idsLecture = [...new Set([
      ...tireesToutes.map(c => c.id),
      ...(missionEligible
        ? album!.cartes.filter(c => clubsTouches.includes(c.club)).map(c => c.id)
        : []),
    ])];
    const [docsAvant, missionFaite] = await Promise.all([
      db.collection("exemplaires")
        .find({ email, carteId: { $in: idsLecture } },
          { projection: { carteId: 1, nombre: 1, niveau: 1, saison: 1 } })
        .toArray(),
      missionEligible ? missionJourFaite(db, email) : Promise.resolve(true),
    ]);
    marquer("lecture", debutLecture);
    // Premier doc par carte, comme le findOne d'origine.
    const avantParCarte = new Map<string, (typeof docsAvant)[number]>();
    for (const d of docsAvant)
      if (!avantParCarte.has(d.carteId)) avantParCarte.set(d.carteId, d);
    const possedeesAvant = new Set(docsAvant
      .filter(d => (!d.saison || d.saison === SAISON_ACTUELLE) && (d.nombre ?? 0) > 0)
      .map(d => d.carteId));

    // Simulation en mémoire, dans l'ordre exact du tirage : doublons
    // dans la même ouverture, nouveau, niveau et points par occurrence
    // sont identiques à la boucle séquentielle ; seule l'écriture
    // finale par carte distincte part en bulkWrite.
    type CarteTiree = (typeof tireesToutes)[number];
    const resultat: (CarteTiree & { exemplaires: number; nouveau: boolean;
      niveauCarte: number; points: number; rare: boolean; packIndex: number;
      badgesRarete: ReturnType<typeof badgesRarete>; palier: string;
      palierMonte: boolean })[] = [];
    const sim = new Map<string, { nombre: number; niveau?: number }>();
    const ecrituresExemplaires = new Map<string, { carte: CarteTiree;
      nombre: number; niveauCarte: number; categorie: string }>();
    const ecrituresVitrine = new Map<string, { carte: CarteTiree; niveauCarte: number }>();
    const credits: CreditPointsLot[] = [];
    const creditsDoublons: { indexResultat: number; indexCredit: number }[] = [];
    let index = 0;
    for (const [packIndex, tirees] of packsTires.entries()) {
      for (const carte of tirees) {
        const avant = sim.get(carte.id) ?? (avantParCarte.has(carte.id)
          ? { nombre: avantParCarte.get(carte.id)!.nombre ?? 0,
              niveau: avantParCarte.get(carte.id)!.niveau }
          : undefined);
        const nombre = (avant?.nombre ?? 0) + 1;
        const nouveau = nombre === 1;
        const fixe = niveauFixeAlbum(carte.album);
        const niveauCarte = fixe !== null
          ? Math.max(fixe, avant?.niveau ?? 0)
          : nouveau ? 1 : (avant?.niveau ?? palier(nombre).actuel?.niveau ?? 1);
        const categorie = carte.album === "coachs" ? "coach"
          : carte.album === "icones" ? "icone"
          : carte.album === "stars-signees" ? "star"
          : carte.categorie ?? "joueur";
        sim.set(carte.id, { nombre, niveau: niveauCarte });
        ecrituresExemplaires.set(carte.id, { carte, nombre, niveauCarte, categorie });
        if (niveauCarte > 1)
          ecrituresVitrine.set(carte.id, { carte, niveauCarte });
        if (!nouveau) {
          creditsDoublons.push({ indexResultat: index, indexCredit: credits.length });
          credits.push({ montant: pointsDoublon(carte.categorieTirage),
            source: "doublon",
            cle: `doublon:${packId.toString()}:${index}:${carte.id}`,
            detail: `Doublon ${carte.joueur} (${carte.categorieTirage})`,
            albumOrigine: estAlbumPoints(carte.album) ? carte.album : undefined });
        }
        resultat.push({ ...carte, exemplaires: nombre, nouveau, niveauCarte,
          points: 0, rare: estRare(carte, niveauCarte), packIndex,
          badgesRarete: badgesRarete(carte.joueur, carte.info?.nomComplet),
          palier: `Niveau ${niveauCarte} — ${NIVEAUX_CARTES[niveauCarte - 1].nom}`,
          palierMonte: false });
        index++;
      }
    }
    // Mission et clubs complétés rejoignent le même lot de crédits :
    // possédées après ouverture = avant (clubs touchés) + cartes tirées.
    let indexCreditMission = -1;
    const creditsClubs: { club: string; indexCredit: number }[] = [];
    if (missionEligible && album && estAlbumPoints(album.id)) {
      if (!missionFaite) {
        indexCreditMission = credits.length;
        credits.push(creditMissionJourLot(email, album.id));
      }
      const possedeesApres = new Set([...possedeesAvant,
        ...tireesToutes.map(c => c.id)]);
      for (const club of clubsTouches) {
        const cartesClub = album.cartes.filter(c => c.club === club);
        if (cartesClub.length && cartesClub.every(c => possedeesApres.has(c.id))) {
          creditsClubs.push({ club, indexCredit: credits.length });
          credits.push(creditClubCompleteLot(email, album.id, club));
        }
      }
    }

    // Application : exemplaires en bulkWrite d'abord (si l'écriture
    // échoue, on sait combien de cartes sont appliquées pour décider
    // remboursement/restauration ou claim « erreur »), puis Vitrine,
    // compteur de garantie et crédits de points en parallèle.
    const debutApplication = performance.now();
    try {
      await db.collection("exemplaires").bulkWrite(
        [...ecrituresExemplaires.values()].map(({ carte, nombre, niveauCarte, categorie }) => ({
          updateOne: {
            filter: { email, carteId: carte.id },
            update: { $set: { email, carteId: carte.id, album: carte.album,
              saison: SAISON_ACTUELLE, club: carte.club, joueur: carte.joueur,
              nombre, niveau: niveauCarte, categorie,
              categorieTirage: carte.categorieTirage } },
            upsert: true,
          },
        })), { ordered: false });
    } catch (e) {
      const r = (e as { result?: { matchedCount?: number; upsertedCount?: number } })?.result;
      cartesAppliquees = (r?.matchedCount ?? 0) + (r?.upsertedCount ?? 0);
      throw e;
    }
    cartesAppliquees = resultat.length;
    const maj = new Date();
    const [resVitrine, resGarantieMaj, resCredits] = await Promise.allSettled([
      ecrituresVitrine.size
        ? db.collection("vitrine").bulkWrite(
            [...ecrituresVitrine.values()].map(({ carte, niveauCarte }) => ({
              updateOne: {
                filter: { email, carteId: carte.id },
                update: { $set: { email, carteId: carte.id, album: carte.album,
                  saison: SAISON_ACTUELLE, club: carte.club, joueur: carte.joueur,
                  niveau: niveauCarte, maj } },
                upsert: true,
              },
            })), { ordered: false })
        : Promise.resolve(null),
      db.collection("garantie_rare").updateOne(
        { email, cle: cleGarantie, saison: SAISON_ACTUELLE },
        { $set: { email, cle: cleGarantie, saison: SAISON_ACTUELLE,
            packsSansRare: compteurGarantie, maj } },
        { upsert: true }),
      credits.length ? crediterPointsLot(db, email, credits)
        : Promise.resolve([] as boolean[]),
    ]);
    marquer("application", debutApplication);
    for (const r of [resVitrine, resGarantieMaj, resCredits])
      if (r.status === "rejected") throw r.reason;
    const credites = resCredits.status === "fulfilled" ? resCredits.value : [];
    let pointsGagnes = 0;
    for (const { indexResultat, indexCredit } of creditsDoublons)
      if (credites[indexCredit]) {
        resultat[indexResultat].points = credits[indexCredit].montant;
        pointsGagnes += credits[indexCredit].montant;
      }
    const missionPoints = indexCreditMission >= 0 && credites[indexCreditMission]
      ? POINTS.missionJour : 0;
    const clubsCompletes = creditsClubs
      .filter(({ indexCredit }) => credites[indexCredit]).map(({ club }) => club);

    // Finalisation : historique, état des packs et solde de points en
    // parallèle, puis claim terminé avec le résultat exact renvoyé.
    const debutFinalisation = performance.now();
    const [resHistorique, resEtat, resSolde] = await Promise.allSettled([
      db.collection("packs").insertOne({ _id: packId, email, type,
        album: album?.id ?? null, quantite,
        cartesParPack: BOOSTERS.cartesParBooster,
        saison: SAISON_ACTUELLE,
        cartes: tireesToutes.map(c => c.id),
        packsOuverts: packsTires.map((t, i) => ({ index: i, cartes: t.map(c => c.id) })),
        sourcePaiement, prixCoins, cleIdempotence: cle,
        pointsGagnes, missionPoints, clubsCompletes, date: new Date() }),
      etatPacks(db, email, albumBoosters ? album!.id : undefined),
      soldePoints(db, email),
    ]);
    for (const r of [resHistorique, resEtat, resSolde])
      if (r.status === "rejected") throw r.reason;
    const apres = resEtat.status === "fulfilled" ? resEtat.value : null;
    const corpsResultat = { ok: true, rejeu: false, cleIdempotence: cle,
      type, album: album?.id ?? null, quantite,
      cartesParPack: BOOSTERS.cartesParBooster,
      totalCartes: resultat.length,
      packsOuverts: packsTires.map((t, i) => ({ index: i, cartes: t.map(c => c.id) })),
      cartes: resultat, packsRestants: apres!.total, packs: apres,
      paiement: paiementCoins ? "coins" : "stock",
      sourcePaiement, prixCoins, soldeCoins,
      catalogue: cataloguePrixPacks(),
      saison: SAISON_ACTUELLE, pointsGagnes, missionPoints, clubsCompletes,
      soldePoints: resSolde.status === "fulfilled" ? resSolde.value : 0,
      garantieRare: { packsSansRare: compteurGarantie,
        prochainPackGarantiDans: Math.max(0, ECONOMIE.garantieRareAuPack - compteurGarantie),
        premiumRareGarantie: type === "premium" } };
    await claims.updateOne({ _id: claimId as never, statut: "en-cours" },
      { $set: { statut: "termine", resultat: corpsResultat, maj: new Date() } })
      .catch(() => {});
    marquer("finalisation", debutFinalisation);
    return repondre(corpsResultat);
  } catch (e) {
    // Échec avant toute carte appliquée : remboursement Coins ou
    // restauration exacte du booster selon sa source (quotidien du
    // jour décrémenté, offert/bonus/acheté réincrémenté, idempotent
    // par clé d'ouverture), puis claim libéré : la même clé peut
    // réessayer sans rien perdre. Si la compensation elle-même échoue,
    // le claim est conservé pour empêcher un rejeu qui consommerait
    // une seconde fois. Échec en pleine application : claim conservé
    // en « erreur » pour ne pas rejouer un tirage partiel.
    let message: string;
    if (cartesAppliquees === 0) {
      let compense = true;
      if (debitFait)
        await crediterCoins(db, email, prixCoins, "packs",
          "Remboursement ouverture interrompue", `remboursement-pack:${email}:${cle}`)
          .catch(() => { compense = false; });
      if (consommation)
        await restaurerPack(db, email, album?.id, consommation, claimId)
          .catch(() => { compense = false; });
      if (compense) {
        await libererClaim();
        message = debitFait
          ? "Ouverture interrompue : tes Coins ont été remboursés, réessaie."
          : consommation
            ? "Ouverture interrompue : ton booster a été restauré, réessaie."
            : "Ouverture interrompue : rien n'a été consommé, réessaie.";
      } else {
        message = "Ouverture interrompue et restauration impossible pour l'instant : vérifie tes Coins et tes boosters avant de réessayer, cette ouverture ne sera pas rejouée.";
      }
    } else {
      await claims.updateOne({ _id: claimId as never },
        { $set: { statut: "erreur", maj: new Date() } }).catch(() => {});
      message = "Ouverture interrompue après l'ajout de tes cartes : vérifie ta collection avant de réessayer.";
    }
    console.error("ouverture packs", e);
    return repondre({ erreur: message, code: "ouverture-interrompue" }, 500);
  }
}
