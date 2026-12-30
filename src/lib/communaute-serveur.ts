import { ObjectId, type Db } from "mongodb";
import { ALBUMS } from "./albums";
import { estCompteTest } from "./classement-serveur";
import { SAISON_ACTUELLE } from "./config-jeu";

// Communauté (tranche communauté/échanges) : vitrines publiques des
// joueurs, amis (= suivre un joueur) et échanges de doublons entre
// joueurs. Schémas réels inspectés : utilisateurs { nom, email, hash },
// exemplaires { email, carteId, album, saison, club, joueur, nombre,
// niveau, categorieTirage }, vitrine { email, carteId, album, niveau }.
// Aucun e-mail n'est jamais exposé : un joueur est désigné par
// l'identifiant opaque de son compte (comme les adversaires des duels)
// et affiché sous son pseudo (nom du compte, sinon partie avant le @).
// Nouvelles collections : amis { de, vers, date } (de/vers = e-mails,
// jamais renvoyés) et echanges { de, vers, carteOfferte,
// carteDemandee, statut, raison?, date, maj }.
//
// Règle d'échange (modèle simple) : le proposant offre un de ses
// doublons (nombre >= 2, il garde donc toujours sa carte) contre un
// doublon du destinataire (nombre >= 2) qu'il ne possède pas encore.
// À l'acceptation, les stocks sont revérifiés par décréments
// conditionnels (nombre >= 2) : personne ne peut perdre sa dernière
// carte, et un stock qui a bougé entre-temps fait échouer proprement
// l'échange au lieu de créer ou détruire des exemplaires.

export class ErreurCommunaute extends Error {
  statut: number;
  constructor(message: string, statut = 400) {
    super(message);
    this.statut = statut;
  }
}

// Pseudo public : nom du compte s'il existe, sinon la partie de
// l'adresse avant le @ — jamais l'adresse complète.
export function pseudoPublic(nom: unknown, email: unknown): string {
  if (typeof nom === "string" && nom.trim()) return nom.trim();
  const e = typeof email === "string" ? email.trim() : "";
  const arobase = e.indexOf("@");
  return (arobase > 0 ? e.slice(0, arobase) : e) || "Joueur";
}

// Logique pure de validité d'une proposition : renvoie la raison du
// refus, ou null si l'échange peut être proposé.
export function raisonEchangeImpossible(entree: {
  memeJoueur: boolean;
  memeCarte: boolean;
  stockOfferte: number; // exemplaires de la carte offerte chez le proposant
  stockDemandee: number; // exemplaires de la carte demandée chez le destinataire
  possedeDemandee: boolean; // le proposant possède déjà la carte demandée
}): string | null {
  if (entree.memeJoueur) return "Tu ne peux pas échanger avec toi-même.";
  if (entree.memeCarte) return "Choisis deux cartes différentes.";
  if (entree.stockOfferte < 2)
    return "Tu dois posséder la carte offerte en double (au moins 2 exemplaires).";
  if (entree.stockDemandee < 2)
    return "Ce joueur ne possède pas cette carte en double.";
  if (entree.possedeDemandee)
    return "Tu possèdes déjà la carte demandée : choisis une carte qui te manque.";
  return null;
}

const CARTES_PAR_ID = new Map(
  ALBUMS.flatMap(a => a.cartes).map(c => [c.id, c]),
);
const NOM_ALBUM = new Map(ALBUMS.map(a => [a.id, a.nom]));

function resumeCarte(carteId: string, repli?: Record<string, unknown>) {
  const carte = CARTES_PAR_ID.get(carteId);
  const album = carte?.album ?? (typeof repli?.album === "string" ? repli.album : "");
  return {
    carteId,
    joueur: carte?.joueur ?? (typeof repli?.joueur === "string" ? repli.joueur : carteId),
    club: carte?.club ?? (typeof repli?.club === "string" ? repli.club : ""),
    album,
    albumNom: NOM_ALBUM.get(album) ?? album,
  };
}

let indexPrets: Promise<void> | null = null;
function assurerIndex(db: Db): Promise<void> {
  if (!indexPrets) {
    indexPrets = (async () => {
      try {
        await db.collection("amis").createIndex({ de: 1, vers: 1 }, { unique: true });
        await db.collection("echanges").createIndex({ de: 1, date: -1 });
        await db.collection("echanges").createIndex({ vers: 1, date: -1 });
      } catch { /* index déjà là ou doublons anciens : l'upsert reste idempotent */ }
    })();
  }
  return indexPrets;
}

async function joueurParId(db: Db, joueurId: unknown) {
  if (typeof joueurId !== "string" || !ObjectId.isValid(joueurId))
    throw new ErreurCommunaute("Joueur introuvable.", 404);
  const u = await db.collection("utilisateurs")
    .findOne({ _id: new ObjectId(joueurId) }, { projection: { email: 1, nom: 1 } });
  if (!u || estCompteTest(u.email, u.nom))
    throw new ErreurCommunaute("Joueur introuvable.", 404);
  return u;
}

const saisonCourante = (d: Record<string, unknown>) =>
  !d.saison || d.saison === SAISON_ACTUELLE;

export async function listerCommunaute(db: Db, email: string | null) {
  await assurerIndex(db);
  const [utilisateurs, exemplaires, vitrine, amis, echanges] = await Promise.all([
    db.collection("utilisateurs").find({}, { projection: { email: 1, nom: 1 } }).toArray(),
    db.collection("exemplaires").find({}).toArray(),
    db.collection("vitrine").find({}).toArray(),
    email ? db.collection("amis").find({ de: email }).toArray() : Promise.resolve([]),
    email
      ? db.collection("echanges")
          .find({ $or: [{ de: email }, { vers: email }] })
          .sort({ date: -1 }).limit(100).toArray()
      : Promise.resolve([]),
  ]);

  const parEmail = new Map<string, { id: string; pseudo: string }>();
  for (const u of utilisateurs) {
    if (estCompteTest(u.email, u.nom)) continue;
    parEmail.set(u.email, { id: String(u._id), pseudo: pseudoPublic(u.nom, u.email) });
  }
  const suivis = new Set(amis.map(a => a.vers as string));

  interface Agregat {
    cartes: Set<string>; total: number;
    doublons: ReturnType<typeof resumeCarte>[] & { nombre: number }[];
    vitrine: (ReturnType<typeof resumeCarte> & { niveau: number })[];
  }
  const agregats = new Map<string, Agregat>();
  const agregat = (e: string) => {
    if (!agregats.has(e))
      agregats.set(e, { cartes: new Set(), total: 0, doublons: [], vitrine: [] });
    return agregats.get(e)!;
  };
  for (const ex of exemplaires) {
    if (!parEmail.has(ex.email) || !saisonCourante(ex)) continue;
    const nombre = typeof ex.nombre === "number" ? ex.nombre : 0;
    if (nombre < 1) continue;
    const a = agregat(ex.email);
    a.cartes.add(ex.carteId);
    a.total += nombre;
    if (nombre >= 2)
      a.doublons.push({ ...resumeCarte(ex.carteId, ex), nombre });
  }
  for (const v of vitrine) {
    if (!parEmail.has(v.email)) continue;
    agregat(v.email).vitrine.push({
      ...resumeCarte(v.carteId, v),
      niveau: typeof v.niveau === "number" ? v.niveau : 1,
    });
  }

  const joueurs = [...parEmail.entries()]
    .map(([e, j]) => {
      const a = agregats.get(e);
      return {
        id: j.id,
        pseudo: j.pseudo,
        moi: e === email,
        ami: suivis.has(e),
        cartes: a?.cartes.size ?? 0,
        exemplaires: a?.total ?? 0,
        // Vitrine publique : meilleures cartes améliorées, 8 au plus.
        vitrine: (a?.vitrine ?? []).sort((x, y) => y.niveau - x.niveau).slice(0, 8),
        // Cartes échangeables : ses doublons (nombre >= 2).
        doublons: (a?.doublons ?? [])
          .sort((x, y) => x.joueur.localeCompare(y.joueur, "fr")).slice(0, 80),
      };
    })
    .sort((x, y) => Number(y.moi) - Number(x.moi) || y.cartes - x.cartes)
    .slice(0, 100);

  const moi = email ? joueurs.find(j => j.moi) : undefined;
  return {
    connecte: !!email,
    monId: moi?.id ?? null,
    monPseudo: moi?.pseudo ?? null,
    mesDoublons: moi?.doublons ?? [],
    joueurs,
    echanges: echanges.map(e => {
      const recu = e.vers === email;
      const autre = parEmail.get(recu ? e.de : e.vers);
      return {
        id: String(e._id),
        sens: recu ? "recu" as const : "envoye" as const,
        autreId: autre?.id ?? null,
        autrePseudo: autre?.pseudo ?? "Joueur",
        carteOfferte: resumeCarte(e.carteOfferte),
        carteDemandee: resumeCarte(e.carteDemandee),
        statut: e.statut as string,
        raison: typeof e.raison === "string" ? e.raison : null,
        date: e.date instanceof Date ? e.date.toISOString() : null,
      };
    }),
  };
}

// Amis = suivre un joueur. Idempotent : suivre deux fois ne crée qu'un
// seul lien (upsert sur le couple), ne plus suivre un joueur non suivi
// ne fait rien.
export async function suivreJoueur(db: Db, email: string, joueurId: unknown, suivre: boolean) {
  await assurerIndex(db);
  const cible = await joueurParId(db, joueurId);
  if (cible.email === email)
    throw new ErreurCommunaute("Tu ne peux pas te suivre toi-même.");
  if (suivre) {
    await db.collection("amis").updateOne(
      { de: email, vers: cible.email },
      { $setOnInsert: { de: email, vers: cible.email, date: new Date() } },
      { upsert: true });
  } else {
    await db.collection("amis").deleteOne({ de: email, vers: cible.email });
  }
  return { ok: true, ami: suivre };
}

async function stock(db: Db, email: string, carteId: string): Promise<number> {
  const ex = await db.collection("exemplaires").findOne({ email, carteId });
  if (!ex || !saisonCourante(ex)) return 0;
  return typeof ex.nombre === "number" ? ex.nombre : 0;
}

export async function proposerEchange(db: Db, email: string, demande: {
  joueurId?: unknown; carteOfferte?: unknown; carteDemandee?: unknown;
}) {
  await assurerIndex(db);
  const cible = await joueurParId(db, demande.joueurId);
  const offerte = typeof demande.carteOfferte === "string" ? demande.carteOfferte : "";
  const demandee = typeof demande.carteDemandee === "string" ? demande.carteDemandee : "";
  if (!CARTES_PAR_ID.has(offerte) || !CARTES_PAR_ID.has(demandee))
    throw new ErreurCommunaute("Carte inconnue.", 404);
  const [stockOfferte, stockDemandee, stockMienneDemandee] = await Promise.all([
    stock(db, email, offerte),
    stock(db, cible.email, demandee),
    stock(db, email, demandee),
  ]);
  const raison = raisonEchangeImpossible({
    memeJoueur: cible.email === email,
    memeCarte: offerte === demandee,
    stockOfferte, stockDemandee,
    possedeDemandee: stockMienneDemandee >= 1,
  });
  if (raison) throw new ErreurCommunaute(raison);

  // Idempotent : reproposer le même échange encore en attente renvoie
  // la proposition existante au lieu d'en créer une deuxième.
  const existant = await db.collection("echanges").findOne({
    de: email, vers: cible.email, carteOfferte: offerte,
    carteDemandee: demandee, statut: "en-attente",
  });
  if (existant) return { ok: true, echangeId: String(existant._id), dejaPropose: true };

  const ins = await db.collection("echanges").insertOne({
    de: email, vers: cible.email, carteOfferte: offerte,
    carteDemandee: demandee, statut: "en-attente",
    date: new Date(), maj: new Date(),
  });
  return { ok: true, echangeId: String(ins.insertedId), dejaPropose: false };
}

async function crediterExemplaire(db: Db, email: string, carteId: string) {
  const carte = CARTES_PAR_ID.get(carteId)!;
  await db.collection("exemplaires").updateOne(
    { email, carteId },
    {
      $inc: { nombre: 1 },
      $setOnInsert: {
        email, carteId, album: carte.album, saison: SAISON_ACTUELLE,
        club: carte.club, joueur: carte.joueur, niveau: 1,
        categorieTirage: carte.categorieTirage ?? "effectif",
      },
    },
    { upsert: true });
}

// Accepter / refuser (destinataire) ou annuler (proposant). Chaque
// transition est conditionnelle au statut « en-attente » : rejouer la
// même action est sans effet (idempotent), et deux acceptations
// simultanées ne peuvent pas transférer deux fois — la première
// réclame l'échange (« en-cours »), l'autre voit le statut final.
export async function repondreEchange(db: Db, email: string, demande: {
  echangeId?: unknown; action?: unknown;
}) {
  await assurerIndex(db);
  if (typeof demande.echangeId !== "string" || !ObjectId.isValid(demande.echangeId))
    throw new ErreurCommunaute("Échange introuvable.", 404);
  const _id = new ObjectId(demande.echangeId);
  const echange = await db.collection("echanges").findOne({ _id });
  if (!echange || (echange.de !== email && echange.vers !== email))
    throw new ErreurCommunaute("Échange introuvable.", 404);
  const action = demande.action;

  if (action === "refuser" || action === "annuler") {
    const acteur = action === "refuser" ? echange.vers : echange.de;
    if (acteur !== email)
      throw new ErreurCommunaute(action === "refuser"
        ? "Seul le destinataire peut refuser cet échange."
        : "Seul le proposant peut annuler cet échange.", 403);
    const statutFinal = action === "refuser" ? "refuse" : "annule";
    if (echange.statut === statutFinal) return { ok: true, statut: statutFinal };
    const maj = await db.collection("echanges").updateOne(
      { _id, statut: "en-attente" },
      { $set: { statut: statutFinal, maj: new Date() } });
    if (maj.modifiedCount === 0)
      throw new ErreurCommunaute("Cet échange n'est plus en attente.", 409);
    return { ok: true, statut: statutFinal };
  }

  if (action !== "accepter")
    throw new ErreurCommunaute("Action inconnue.");
  if (echange.vers !== email)
    throw new ErreurCommunaute("Seul le destinataire peut accepter cet échange.", 403);
  if (echange.statut === "accepte") return { ok: true, statut: "accepte" };
  if (echange.statut !== "en-attente")
    throw new ErreurCommunaute("Cet échange n'est plus en attente.", 409);

  // Réclamation atomique : une seule acceptation passe « en-cours ».
  const reclamation = await db.collection("echanges").updateOne(
    { _id, statut: "en-attente" },
    { $set: { statut: "en-cours", maj: new Date() } });
  if (reclamation.modifiedCount === 0) {
    const actuel = await db.collection("echanges").findOne({ _id });
    if (actuel?.statut === "accepte" || actuel?.statut === "en-cours")
      return { ok: true, statut: actuel.statut as string };
    throw new ErreurCommunaute("Cet échange n'est plus en attente.", 409);
  }

  // Décréments conditionnels : chaque donneur doit encore avoir son
  // doublon (nombre >= 2), sinon on rembourse et on clôt l'échange.
  const debitOfferte = await db.collection("exemplaires").updateOne(
    { email: echange.de, carteId: echange.carteOfferte, nombre: { $gte: 2 } },
    { $inc: { nombre: -1 } });
  const debitDemandee = debitOfferte.modifiedCount === 1
    ? await db.collection("exemplaires").updateOne(
        { email: echange.vers, carteId: echange.carteDemandee, nombre: { $gte: 2 } },
        { $inc: { nombre: -1 } })
    : { modifiedCount: 0 };
  if (debitOfferte.modifiedCount !== 1 || debitDemandee.modifiedCount !== 1) {
    if (debitOfferte.modifiedCount === 1)
      await db.collection("exemplaires").updateOne(
        { email: echange.de, carteId: echange.carteOfferte },
        { $inc: { nombre: 1 } });
    await db.collection("echanges").updateOne(
      { _id, statut: "en-cours" },
      { $set: { statut: "refuse", maj: new Date(),
          raison: "Un des doublons n'est plus disponible." } });
    throw new ErreurCommunaute(
      "Un des doublons n'est plus disponible : l'échange est annulé, rien n'a été transféré.", 409);
  }

  // Crédits croisés, puis statut final.
  await crediterExemplaire(db, echange.vers, echange.carteOfferte);
  await crediterExemplaire(db, echange.de, echange.carteDemandee);
  await db.collection("echanges").updateOne(
    { _id, statut: "en-cours" },
    { $set: { statut: "accepte", maj: new Date() } });
  return { ok: true, statut: "accepte" };
}
