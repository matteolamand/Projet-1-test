import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { randomUUID } from "node:crypto";
import { emailSession } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import { ALBUMS, palier } from "@/lib/albums";
import { consommerPack, etatPacks } from "@/lib/packs-serveur";
import { decisionIdempotence, empreinteOuverture, estRare,
  preparerCartesAlbum, preparerPoolPremium, tirerPacks, contientRareGarantie,
  type ParametresOuverture } from "@/lib/tirage";
import { BOOSTERS, NIVEAUX_CARTES, POINTS, SAISON_ACTUELLE,
  cataloguePrixPacks, estQuantitePack, niveauFixeAlbum, prixPackCoins, ECONOMIE,
  type TypePack } from "@/lib/config-jeu";
import { crediterCoins, debiterCoins } from "@/lib/coins-serveur";
import { crediterClubComplete, crediterMissionJour, crediterPoints,
  estAlbumPoints, pointsDoublon, soldePoints } from "@/lib/points-serveur";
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
export async function POST(req: Request) {
  const email = await emailSession();
  if (!email) return NextResponse.json({ erreur: "Connecte-toi pour ouvrir un booster." }, { status: 401 });
  const corps = await req.json().catch(() => ({}));
  const type: TypePack = corps.type ?? "album";
  if (type !== "album" && type !== "premium")
    return NextResponse.json({ erreur: "Type de pack inconnu : album ou premium." }, { status: 400 });
  const quantite = corps.quantite ?? 1;
  if (!estQuantitePack(quantite))
    return NextResponse.json({ erreur: "Quantité inconnue : ouvre x1, x5 ou x10 packs." }, { status: 400 });
  const payerCoinsDemande = corps.payerCoins === true;
  let cle = typeof corps.cleIdempotence === "string" ? corps.cleIdempotence.trim() : "";
  if (corps.cleIdempotence !== undefined && (!cle || cle.length > 128))
    return NextResponse.json({ erreur: "cleIdempotence invalide (chaîne de 128 caractères maximum)." }, { status: 400 });
  if (!cle) cle = randomUUID();

  const album = type === "album"
    ? ALBUMS.find(a => a.id === corps.album && a.actif && a.cartes.length > 0)
    : undefined;
  if (type === "album" && !album)
    return NextResponse.json({ erreur: "Album inconnu ou sans cartes : choisis un album actif." }, { status: 404 });
  const albumBoosters = !!album?.boosters;
  const paiementCoins = type === "premium" || quantite > 1
    || payerCoinsDemande || !albumBoosters;
  const prixCoins = paiementCoins ? prixPackCoins(type, quantite, album?.id) : 0;
  const parametres: ParametresOuverture = {
    type, album: album?.id ?? null, quantite, payerCoins: paiementCoins,
  };
  const empreinte = empreinteOuverture(parametres);

  const db = await getDb();
  if (!db) return NextResponse.json({ erreur: "Base de données indisponible." }, { status: 503 });

  // Claim d'idempotence : _id déterministe email:clé, unique par Mongo.
  const claimId = `${email}:${cle}`;
  const claims = db.collection("ouvertures_packs");
  try {
    await claims.insertOne({ _id: claimId as never, email, cle, empreinte,
      parametres, statut: "en-cours", date: new Date() });
  } catch {
    const existant = await claims.findOne({ _id: claimId as never });
    const decision = decisionIdempotence(existant ?? undefined, empreinte);
    if (decision === "rejeu" && existant?.resultat)
      return NextResponse.json({ ...existant.resultat, rejeu: true });
    if (decision === "conflit")
      return NextResponse.json({ erreur: "Cette clé d'idempotence a déjà servi pour une autre ouverture.",
        code: "cle-idempotence-conflit" }, { status: 409 });
    return NextResponse.json({ erreur: "Ouverture déjà en cours avec cette clé : réessaie dans un instant pour récupérer son résultat.",
      code: "ouverture-en-cours" }, { status: 409 });
  }
  const libererClaim = () => claims.deleteOne({ _id: claimId as never, statut: "en-cours" }).catch(() => {});

  let debitFait = false;
  let cartesAppliquees = 0;
  try {
    // Paiement : stock existant (x1 album à boosters) ou débit Coins.
    let sourcePaiement: string;
    let soldeCoins: number | null = null;
    if (paiementCoins) {
      const libelle = `Ouverture x${quantite} pack ${type === "premium" ? "premium commun" : album!.nom}`;
      soldeCoins = await debiterCoins(db, email, prixCoins, "packs", libelle,
        `ouverture-pack:${email}:${cle}`);
      if (soldeCoins === null) {
        await libererClaim();
        return NextResponse.json({ erreur: `Pas assez de Coins : il te faut ${prixCoins} 🪙 pour x${quantite} pack${quantite > 1 ? "s" : ""}. Joue aux mini-jeux pour en gagner !`,
          code: "fonds-insuffisants", type, album: album?.id ?? null,
          quantite, prixCoins, catalogue: cataloguePrixPacks() }, { status: 402 });
      }
      debitFait = true;
      sourcePaiement = "coins";
    } else {
      const source = await consommerPack(db, email, album!.id);
      if (!source) {
        await libererClaim();
        return NextResponse.json({ erreur: "Plus de boosters pour cet album aujourd'hui : les 2 boosters quotidiens reviennent à minuit, ou ouvre un pack en Coins !",
          code: "stock-insuffisant", type, album: album!.id, quantite,
          prixCoins: prixPackCoins("album", 1, album!.id), catalogue: cataloguePrixPacks() }, { status: 429 });
      }
      sourcePaiement = source;
    }

    // Tirage : pool album seul, ou pool commun de tous les albums actifs.
    const pool = type === "premium"
      ? preparerPoolPremium(ALBUMS.filter(a => a.actif && a.cartes.length > 0))
      : preparerCartesAlbum(album!.id, album!.cartes);
    // Anti-doublons + garantie : compteur par album/type, Star ou
    // mieux garantie au 10e pack sans rare ; Premium = rare garantie
    // à chaque pack. Le compteur n'avance qu'avec le claim idempotent.
    const cleGarantie = type === "premium" ? "premium" : album!.id;
    const docGarantie = await db.collection("garantie_rare")
      .findOne({ email, cle: cleGarantie, saison: SAISON_ACTUELLE });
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
    await db.collection("garantie_rare").updateOne(
      { email, cle: cleGarantie, saison: SAISON_ACTUELLE },
      { $set: { email, cle: cleGarantie, saison: SAISON_ACTUELLE,
          packsSansRare: compteurGarantie, maj: new Date() } },
      { upsert: true });
    const packId = new ObjectId();
    let pointsGagnes = 0;
    const resultat = [];
    let index = 0;
    for (const [packIndex, tirees] of packsTires.entries()) {
      for (const carte of tirees) {
        const avant = await db.collection("exemplaires").findOne({ email, carteId: carte.id });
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
        await db.collection("exemplaires").updateOne(
          { email, carteId: carte.id },
          { $set: { email, carteId: carte.id, album: carte.album, saison: SAISON_ACTUELLE,
              club: carte.club, joueur: carte.joueur, nombre, niveau: niveauCarte,
              categorie, categorieTirage: carte.categorieTirage } },
          { upsert: true });
        cartesAppliquees++;
        if (niveauCarte > 1) {
          // Vitrine permanente : toute carte de niveau > 1 y reste.
          await db.collection("vitrine").updateOne(
            { email, carteId: carte.id },
            { $set: { email, carteId: carte.id, album: carte.album, saison: SAISON_ACTUELLE,
                club: carte.club, joueur: carte.joueur, niveau: niveauCarte, maj: new Date() } },
            { upsert: true });
        }
        // Doublon : points automatiques selon la catégorie, solde commun
        // (Coach confirmé = 10, Icône 100, Star 30, Effectif 5).
        let points = 0;
        if (!nouveau) {
          points = pointsDoublon(carte.categorieTirage);
          const credite = await crediterPoints(db, email, points, "doublon",
            `doublon:${packId.toString()}:${index}:${carte.id}`,
            `Doublon ${carte.joueur} (${carte.categorieTirage})`,
            estAlbumPoints(carte.album) ? carte.album : undefined);
          if (credite) pointsGagnes += points; else points = 0;
        }
        resultat.push({ ...carte, exemplaires: nombre, nouveau, niveauCarte,
          points, rare: estRare(carte, niveauCarte), packIndex,
          badgesRarete: badgesRarete(carte.joueur, carte.info?.nomComplet),
          palier: `Niveau ${niveauCarte} — ${NIVEAUX_CARTES[niveauCarte - 1].nom}`,
          palierMonte: false });
        index++;
      }
    }

    // Mission du jour et clubs complétés : seulement sachet d'un album
    // à boosters (jamais premium ni album spécial).
    let missionPoints = 0;
    const clubsCompletes: string[] = [];
    if (type === "album" && albumBoosters && album && estAlbumPoints(album.id)) {
      if (await crediterMissionJour(db, email, album.id)) missionPoints = POINTS.missionJour;
      const clubsTouches = [...new Set(packsTires.flat().map(c => c.club))];
      const possedees = new Set((await db.collection("exemplaires")
        .find({ email }).toArray())
        .filter(d => (!d.saison || d.saison === SAISON_ACTUELLE) && (d.nombre ?? 0) > 0)
        .map(d => d.carteId));
      for (const club of clubsTouches) {
        const cartesClub = album.cartes.filter(c => c.club === club);
        if (cartesClub.length && cartesClub.every(c => possedees.has(c.id))
          && await crediterClubComplete(db, email, album.id, club))
          clubsCompletes.push(club);
      }
    }

    await db.collection("packs").insertOne({ _id: packId, email, type,
      album: album?.id ?? null, quantite,
      cartesParPack: BOOSTERS.cartesParBooster,
      saison: SAISON_ACTUELLE,
      cartes: packsTires.flat().map(c => c.id),
      packsOuverts: packsTires.map((t, i) => ({ index: i, cartes: t.map(c => c.id) })),
      sourcePaiement, prixCoins, cleIdempotence: cle,
      pointsGagnes, missionPoints, clubsCompletes, date: new Date() });
    const apres = await etatPacks(db, email, albumBoosters ? album!.id : undefined);
    const corpsResultat = { ok: true, rejeu: false, cleIdempotence: cle,
      type, album: album?.id ?? null, quantite,
      cartesParPack: BOOSTERS.cartesParBooster,
      totalCartes: resultat.length,
      packsOuverts: packsTires.map((t, i) => ({ index: i, cartes: t.map(c => c.id) })),
      cartes: resultat, packsRestants: apres.total, packs: apres,
      paiement: paiementCoins ? "coins" : "stock",
      sourcePaiement, prixCoins, soldeCoins,
      catalogue: cataloguePrixPacks(),
      saison: SAISON_ACTUELLE, pointsGagnes, missionPoints, clubsCompletes,
      soldePoints: await soldePoints(db, email),
      garantieRare: { packsSansRare: compteurGarantie,
        prochainPackGarantiDans: Math.max(0, ECONOMIE.garantieRareAuPack - compteurGarantie),
        premiumRareGarantie: type === "premium" } };
    await claims.updateOne({ _id: claimId as never, statut: "en-cours" },
      { $set: { statut: "termine", resultat: corpsResultat, maj: new Date() } })
      .catch(() => {});
    return NextResponse.json(corpsResultat);
  } catch (e) {
    // Échec avant toute carte appliquée : remboursement Coins éventuel
    // (clé propre) et claim libéré, la même clé peut réessayer. Échec
    // en pleine application : claim conservé en « erreur » pour ne pas
    // rejouer un tirage partiel ; nouvelle clé pour une nouvelle ouverture.
    if (cartesAppliquees === 0) {
      if (debitFait)
        await crediterCoins(db, email, prixCoins, "packs",
          "Remboursement ouverture interrompue", `remboursement-pack:${email}:${cle}`)
          .catch(() => {});
      await libererClaim();
    } else {
      await claims.updateOne({ _id: claimId as never },
        { $set: { statut: "erreur", maj: new Date() } }).catch(() => {});
    }
    console.error("ouverture packs", e);
    return NextResponse.json({ erreur: "Ouverture interrompue : réessaie." }, { status: 500 });
  }
}
