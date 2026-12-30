import { ObjectId, type ClientSession, type Db } from "mongodb";
import { ALBUMS } from "./albums";
import { estCompteTest } from "./classement-serveur";
import { SAISON_ACTUELLE, categorieTirageCarte } from "./config-jeu";

// Communauté : vitrines publiques des joueurs, amis (= suivre un
// joueur), wishlist (cartes recherchées) et échanges encadrés de
// doublons entre amis. Schémas réels inspectés : utilisateurs
// { nom, email, hash }, exemplaires { email, carteId, album, saison,
// club, joueur, nombre, niveau, categorieTirage }, vitrine
// { email, carteId, album, niveau }. Aucun e-mail n'est jamais exposé :
// un joueur est désigné par l'identifiant opaque de son compte (comme
// les adversaires des duels) et affiché sous son pseudo (nom du compte,
// sinon partie avant le @). Collections : amis { de, vers, date },
// wishlist { email, carteId, date } et echanges { de, vers,
// carteOfferte, carteDemandee, statut, raison?, date, maj }
// (de/vers/email jamais renvoyés).
//
// Échange encadré (aucune revente, aucun euro, aucun Coin) :
// - seulement entre amis (le proposant suit le destinataire, règle
//   « amis » existante de la communauté) et jamais avec soi-même ;
// - doublon contre doublon uniquement (nombre >= 2 des deux côtés :
//   chacun garde toujours sa carte), même catégorie de tirage
//   (Icône/Star/Confirmé/Effectif, albums spéciaux mappés par
//   categorieTirageCarte) ;
// - chacun reçoit une carte qui lui manque ;
// - limites anti multi-compte basiques : wishlist bornée, propositions
//   en attente bornées (total et par ami), échanges acceptés bornés
//   par 24 h des deux côtés, pas de proposition inverse en double.
// À l'acceptation, tout est revérifié (amitié, catégorie, stocks,
// cartes manquantes, plafond 24 h) puis transféré en transaction Mongo
// quand le client le permet (Atlas : oui), sinon par réclamation
// atomique + décréments conditionnels + remboursement : personne ne
// perd sa dernière carte, rejouer l'acceptation est sans effet, et un
// stock qui a bougé fait échouer proprement l'échange.

export const LIMITES_COMMUNAUTE = {
  wishlistMax: 30,
  propositionsEnAttenteMax: 5,
  propositionsParAmiMax: 2,
  echangesAcceptesPar24hMax: 5,
} as const;

export const LIBELLES_CATEGORIE_TIRAGE: Record<string, string> = {
  icone: "Icône", star: "Star", confirme: "Confirmé", effectif: "Effectif",
};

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
// refus, ou null si l'échange peut être proposé. Les champs ami /
// catégories / destinatairePossedeOfferte sont optionnels pour les
// anciens appels, mais le serveur les fournit toujours.
export function raisonEchangeImpossible(entree: {
  memeJoueur: boolean;
  memeCarte: boolean;
  stockOfferte: number; // exemplaires de la carte offerte chez le proposant
  stockDemandee: number; // exemplaires de la carte demandée chez le destinataire
  possedeDemandee: boolean; // le proposant possède déjà la carte demandée
  ami?: boolean; // le destinataire est un ami (suivi) du proposant
  categorieOfferte?: string;
  categorieDemandee?: string;
  destinatairePossedeOfferte?: boolean; // le destinataire possède déjà la carte offerte
}): string | null {
  if (entree.memeJoueur) return "Tu ne peux pas échanger avec toi-même.";
  if (entree.ami === false)
    return "Les échanges sont réservés aux amis : suis d'abord ce joueur.";
  if (entree.memeCarte) return "Choisis deux cartes différentes.";
  if (entree.categorieOfferte && entree.categorieDemandee
      && entree.categorieOfferte !== entree.categorieDemandee)
    return "Les deux cartes doivent être de la même catégorie de tirage "
      + `(${LIBELLES_CATEGORIE_TIRAGE[entree.categorieOfferte] ?? entree.categorieOfferte} `
      + `contre ${LIBELLES_CATEGORIE_TIRAGE[entree.categorieDemandee] ?? entree.categorieDemandee}).`;
  if (entree.stockOfferte < 2)
    return "Tu dois posséder la carte offerte en double (au moins 2 exemplaires).";
  if (entree.stockDemandee < 2)
    return "Ce joueur ne possède pas cette carte en double.";
  if (entree.possedeDemandee)
    return "Tu possèdes déjà la carte demandée : choisis une carte qui te manque.";
  if (entree.destinatairePossedeOfferte)
    return "Ton ami possède déjà la carte offerte : choisis un doublon qui lui manque.";
  return null;
}

// Logique pure wishlist : ajout idempotent (déjà présente = succès,
// même wishlist pleine), cartes du catalogue seulement, cartes
// manquantes seulement, taille bornée.
export function raisonWishlistImpossible(entree: {
  carteConnue: boolean;
  dejaPossedee: boolean;
  dejaDansWishlist: boolean;
  tailleWishlist: number;
  max?: number;
}): string | null {
  if (!entree.carteConnue) return "Carte inconnue.";
  if (entree.dejaDansWishlist) return null;
  if (entree.dejaPossedee)
    return "Tu possèdes déjà cette carte : la wishlist est pour les cartes qui te manquent.";
  const max = entree.max ?? LIMITES_COMMUNAUTE.wishlistMax;
  if (entree.tailleWishlist >= max)
    return `Wishlist pleine (${max} cartes maximum) : retire une carte pour en ajouter une autre.`;
  return null;
}

// Logique pure des limites anti multi-compte : propositions en attente
// (total + par ami) et échanges acceptés sur 24 h des deux côtés.
export function raisonLimiteEchange(entree: {
  enAttente: number;
  enAttenteAvecAmi: number;
  acceptes24hProposant: number;
  acceptes24hDestinataire: number;
}): string | null {
  if (entree.enAttente >= LIMITES_COMMUNAUTE.propositionsEnAttenteMax)
    return `Limite atteinte : ${LIMITES_COMMUNAUTE.propositionsEnAttenteMax} propositions en attente maximum. `
      + "Attends une réponse ou annule une proposition.";
  if (entree.enAttenteAvecAmi >= LIMITES_COMMUNAUTE.propositionsParAmiMax)
    return `Limite atteinte : ${LIMITES_COMMUNAUTE.propositionsParAmiMax} propositions en attente maximum par ami.`;
  if (entree.acceptes24hProposant >= LIMITES_COMMUNAUTE.echangesAcceptesPar24hMax
      || entree.acceptes24hDestinataire >= LIMITES_COMMUNAUTE.echangesAcceptesPar24hMax)
    return `Limite atteinte : ${LIMITES_COMMUNAUTE.echangesAcceptesPar24hMax} échanges acceptés maximum par 24 h. Réessaie plus tard.`;
  return null;
}

// Aucune contrepartie : un échange ne transporte ni prix, ni euro, ni
// Coins. Tout champ de ce type dans la demande fait refuser la
// proposition au lieu d'être silencieusement ignoré.
const CHAMPS_CONTREPARTIE = new Set([
  "prix", "montant", "euro", "euros", "coin", "coins", "paiement",
  "payment", "price", "vendre", "revente", "vente",
]);
export function champContrepartieInterdite(
  demande: Record<string, unknown>,
): string | null {
  for (const [cle, valeur] of Object.entries(demande ?? {})) {
    if (!CHAMPS_CONTREPARTIE.has(cle.toLowerCase())) continue;
    if (valeur === undefined || valeur === null || valeur === "" || valeur === 0)
      continue;
    return cle;
  }
  return null;
}

const CARTES_PAR_ID = new Map(
  ALBUMS.flatMap(a => a.cartes).map(c => [c.id, c]),
);
const NOM_ALBUM = new Map(ALBUMS.map(a => [a.id, a.nom]));

function categorieCarte(carteId: string): string {
  const carte = CARTES_PAR_ID.get(carteId);
  return carte ? categorieTirageCarte(carte.album, carte.categorieTirage) : "effectif";
}

function resumeCarte(carteId: string, repli?: Record<string, unknown>) {
  const carte = CARTES_PAR_ID.get(carteId);
  const album = carte?.album ?? (typeof repli?.album === "string" ? repli.album : "");
  const categorieTirage = categorieCarte(carteId);
  return {
    carteId,
    joueur: carte?.joueur ?? (typeof repli?.joueur === "string" ? repli.joueur : carteId),
    club: carte?.club ?? (typeof repli?.club === "string" ? repli.club : ""),
    album,
    albumNom: NOM_ALBUM.get(album) ?? album,
    categorieTirage,
    categorieLibelle: LIBELLES_CATEGORIE_TIRAGE[categorieTirage] ?? categorieTirage,
  };
}

// Recherche catalogue (wishlist) : insensible aux accents et à la
// casse, tous les mots doivent matcher joueur/club/album, 2 caractères
// minimum, résultats bornés, nom commençant par la recherche d'abord.
export function normaliserTexte(texte: string): string {
  return texte.normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().trim().replace(/\s+/g, " ");
}
export function filtrerCatalogue(recherche: unknown, limite = 20) {
  const q = normaliserTexte(typeof recherche === "string" ? recherche : "");
  if (q.length < 2) return [];
  const mots = q.split(" ");
  return ALBUMS.flatMap(a => a.cartes)
    .map(c => resumeCarte(c.id))
    .filter(c => {
      const texte = normaliserTexte(`${c.joueur} ${c.club} ${c.albumNom}`);
      return mots.every(m => texte.includes(m));
    })
    .sort((x, y) =>
      Number(normaliserTexte(y.joueur).startsWith(q))
        - Number(normaliserTexte(x.joueur).startsWith(q))
      || x.joueur.localeCompare(y.joueur, "fr")
      || x.club.localeCompare(y.club, "fr"))
    .slice(0, Math.max(1, Math.min(limite, 50)));
}

let indexPrets: Promise<void> | null = null;
function assurerIndex(db: Db): Promise<void> {
  if (!indexPrets) {
    indexPrets = (async () => {
      try {
        await db.collection("amis").createIndex({ de: 1, vers: 1 }, { unique: true });
        await db.collection("wishlist").createIndex({ email: 1, carteId: 1 }, { unique: true });
        await db.collection("echanges").createIndex({ de: 1, date: -1 });
        await db.collection("echanges").createIndex({ vers: 1, date: -1 });
      } catch { /* index déjà là ou doublons anciens : les upserts restent idempotents */ }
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

async function stock(db: Db, email: string, carteId: string): Promise<number> {
  const ex = await db.collection("exemplaires").findOne({ email, carteId });
  if (!ex || !saisonCourante(ex)) return 0;
  return typeof ex.nombre === "number" ? ex.nombre : 0;
}

const estAmi = async (db: Db, email: string, autreEmail: string) =>
  !!(await db.collection("amis").findOne({ de: email, vers: autreEmail }));

// Compteurs des limites, calculés sur les échanges des deux joueurs
// (petite échelle communauté : filtrage en mémoire, aucun index requis).
async function compteursLimites(db: Db, email: string, autreEmail: string) {
  const echanges = await db.collection("echanges").find({
    $or: [{ de: email }, { vers: email }, { de: autreEmail }, { vers: autreEmail }],
  }).toArray();
  const ilY24h = Date.now() - 24 * 60 * 60 * 1000;
  const dateMaj = (e: Record<string, unknown>) =>
    e.maj instanceof Date ? e.maj.getTime()
      : e.date instanceof Date ? e.date.getTime() : 0;
  const accepte24h = (qui: string) => echanges.filter(e =>
    e.statut === "accepte" && (e.de === qui || e.vers === qui)
    && dateMaj(e) >= ilY24h).length;
  const enAttente = echanges.filter(e =>
    e.de === email && (e.statut === "en-attente" || e.statut === "en-cours"));
  return {
    enAttente: enAttente.length,
    enAttenteAvecAmi: enAttente.filter(e => e.vers === autreEmail).length,
    acceptes24hProposant: accepte24h(email),
    acceptes24hDestinataire: accepte24h(autreEmail),
  };
}

export async function listerCommunaute(db: Db, email: string | null) {
  await assurerIndex(db);
  const [utilisateurs, exemplaires, vitrine, amis, echanges, wishlist] = await Promise.all([
    db.collection("utilisateurs").find({}, { projection: { email: 1, nom: 1 } }).toArray(),
    db.collection("exemplaires").find({}).toArray(),
    db.collection("vitrine").find({}).toArray(),
    email ? db.collection("amis").find({ de: email }).toArray() : Promise.resolve([]),
    email
      ? db.collection("echanges")
          .find({ $or: [{ de: email }, { vers: email }] })
          .sort({ date: -1 }).limit(100).toArray()
      : Promise.resolve([]),
    email ? db.collection("wishlist").find({ email }).toArray() : Promise.resolve([]),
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

  // Ma wishlist + amis possédant un doublon d'une carte recherchée
  // (amis seulement, jamais les autres joueurs, jamais un e-mail).
  const mesCartes = email ? agregats.get(email)?.cartes ?? new Set<string>() : new Set<string>();
  const doublonsAmis = new Map<string, { id: string; pseudo: string; nombre: number }[]>();
  for (const amiEmail of suivis) {
    const ami = parEmail.get(amiEmail);
    if (!ami || amiEmail === email) continue;
    for (const d of agregats.get(amiEmail)?.doublons ?? []) {
      if (!doublonsAmis.has(d.carteId)) doublonsAmis.set(d.carteId, []);
      doublonsAmis.get(d.carteId)!.push({ id: ami.id, pseudo: ami.pseudo, nombre: d.nombre });
    }
  }
  const maWishlist = wishlist
    .filter(w => CARTES_PAR_ID.has(w.carteId))
    .map(w => {
      const possedee = mesCartes.has(w.carteId);
      return {
        ...resumeCarte(w.carteId),
        possedee,
        amisAvecDoublon: possedee ? [] : (doublonsAmis.get(w.carteId) ?? [])
          .sort((x, y) => x.pseudo.localeCompare(y.pseudo, "fr")),
      };
    })
    .sort((x, y) => x.joueur.localeCompare(y.joueur, "fr"));

  const moi = email ? joueurs.find(j => j.moi) : undefined;
  return {
    connecte: !!email,
    monId: moi?.id ?? null,
    monPseudo: moi?.pseudo ?? null,
    mesDoublons: moi?.doublons ?? [],
    maWishlist,
    wishlistMax: LIMITES_COMMUNAUTE.wishlistMax,
    limitesEchange: LIMITES_COMMUNAUTE,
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

// Recherche catalogue pour la wishlist, annotée possédée / déjà dans
// la wishlist pour l'UI. Connecté seulement (route).
export async function rechercherCatalogue(db: Db, email: string, recherche: unknown) {
  await assurerIndex(db);
  const resultats = filtrerCatalogue(recherche);
  if (resultats.length === 0) return { resultats: [] };
  const [exemplaires, wishlist] = await Promise.all([
    db.collection("exemplaires").find({ email }).toArray(),
    db.collection("wishlist").find({ email }).toArray(),
  ]);
  const possedees = new Set(exemplaires
    .filter(ex => saisonCourante(ex) && typeof ex.nombre === "number" && ex.nombre >= 1)
    .map(ex => ex.carteId as string));
  const dansWishlist = new Set(wishlist.map(w => w.carteId as string));
  return {
    resultats: resultats.map(c => ({
      ...c,
      possedee: possedees.has(c.carteId),
      dansWishlist: dansWishlist.has(c.carteId),
    })),
  };
}

// Ajout wishlist idempotent : ré-ajouter une carte déjà présente est un
// succès sans doublon (index unique + course traitée en déjà présente).
export async function ajouterWishlist(db: Db, email: string, carteId: unknown) {
  await assurerIndex(db);
  const id = typeof carteId === "string" ? carteId : "";
  const [existante, taille, stockMien] = await Promise.all([
    id ? db.collection("wishlist").findOne({ email, carteId: id }) : Promise.resolve(null),
    db.collection("wishlist").countDocuments({ email }),
    id && CARTES_PAR_ID.has(id) ? stock(db, email, id) : Promise.resolve(0),
  ]);
  const raison = raisonWishlistImpossible({
    carteConnue: CARTES_PAR_ID.has(id),
    dejaPossedee: stockMien >= 1,
    dejaDansWishlist: !!existante,
    tailleWishlist: taille,
  });
  if (raison) throw new ErreurCommunaute(raison, raison === "Carte inconnue." ? 404 : 400);
  if (existante) return { ok: true, dejaPresente: true, tailleWishlist: taille };
  try {
    await db.collection("wishlist").insertOne({ email, carteId: id, date: new Date() });
  } catch (e) {
    if ((e as { code?: number })?.code === 11000)
      return { ok: true, dejaPresente: true, tailleWishlist: taille };
    throw e;
  }
  return { ok: true, dejaPresente: false, tailleWishlist: taille + 1 };
}

// Retrait wishlist idempotent : retirer une carte absente est un succès.
export async function retirerWishlist(db: Db, email: string, carteId: unknown) {
  await assurerIndex(db);
  if (typeof carteId !== "string" || !carteId)
    throw new ErreurCommunaute("Carte inconnue.", 404);
  const res = await db.collection("wishlist").deleteOne({ email, carteId });
  return { ok: true, retiree: res.deletedCount > 0 };
}

export async function proposerEchange(
  db: Db, email: string,
  demande: { joueurId?: unknown; carteOfferte?: unknown; carteDemandee?: unknown }
    & Record<string, unknown>,
) {
  await assurerIndex(db);
  if (champContrepartieInterdite(demande))
    throw new ErreurCommunaute(
      "Échange encadré : aucune revente, aucun euro, aucun Coin — "
      + "un doublon contre un doublon de même catégorie, entre amis.");
  const cible = await joueurParId(db, demande.joueurId);
  const offerte = typeof demande.carteOfferte === "string" ? demande.carteOfferte : "";
  const demandee = typeof demande.carteDemandee === "string" ? demande.carteDemandee : "";
  if (!CARTES_PAR_ID.has(offerte) || !CARTES_PAR_ID.has(demandee))
    throw new ErreurCommunaute("Carte inconnue.", 404);
  const [ami, stockOfferte, stockDemandee, stockMienneDemandee, stockCibleOfferte] =
    await Promise.all([
      estAmi(db, email, cible.email),
      stock(db, email, offerte),
      stock(db, cible.email, demandee),
      stock(db, email, demandee),
      stock(db, cible.email, offerte),
    ]);
  const raison = raisonEchangeImpossible({
    memeJoueur: cible.email === email,
    memeCarte: offerte === demandee,
    stockOfferte, stockDemandee,
    possedeDemandee: stockMienneDemandee >= 1,
    ami,
    categorieOfferte: categorieCarte(offerte),
    categorieDemandee: categorieCarte(demandee),
    destinatairePossedeOfferte: stockCibleOfferte >= 1,
  });
  if (raison) throw new ErreurCommunaute(raison, ami ? 400 : 403);

  // Idempotent : reproposer le même échange encore en attente renvoie
  // la proposition existante au lieu d'en créer une deuxième (et ne
  // consomme pas de limite).
  const existant = await db.collection("echanges").findOne({
    de: email, vers: cible.email, carteOfferte: offerte,
    carteDemandee: demandee, statut: "en-attente",
  });
  if (existant) return { ok: true, echangeId: String(existant._id), dejaPropose: true };
  // Pas de doublon inverse : si l'ami a déjà proposé le même échange
  // dans l'autre sens, c'est à cette proposition qu'il faut répondre.
  const inverse = await db.collection("echanges").findOne({
    de: cible.email, vers: email, carteOfferte: demandee,
    carteDemandee: offerte, statut: "en-attente",
  });
  if (inverse)
    throw new ErreurCommunaute(
      "Ton ami t'a déjà proposé cet échange : réponds à sa proposition dans « Propositions reçues ».", 409);

  const raisonLimite = raisonLimiteEchange(
    await compteursLimites(db, email, cible.email));
  if (raisonLimite) throw new ErreurCommunaute(raisonLimite, 429);

  const ins = await db.collection("echanges").insertOne({
    de: email, vers: cible.email, carteOfferte: offerte,
    carteDemandee: demandee, statut: "en-attente",
    date: new Date(), maj: new Date(),
  });
  return { ok: true, echangeId: String(ins.insertedId), dejaPropose: false };
}

async function crediterExemplaire(
  db: Db, email: string, carteId: string, session?: ClientSession,
) {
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
    { upsert: true, ...(session ? { session } : {}) });
}

const RAISON_STOCK = "Un des doublons n'est plus disponible.";

// Transfert d'un échange accepté. Avec session (transaction), tout est
// atomique : un échec annule réclamation, débits et crédits ensemble.
// Sans session (base sans transactions), réclamation atomique +
// décréments conditionnels + remboursement gardent les exemplaires.
async function executerAcceptation(
  db: Db, echange: Record<string, unknown> & { _id: ObjectId },
  session?: ClientSession,
) {
  const options = session ? { session } : undefined;
  const reclamation = await db.collection("echanges").updateOne(
    { _id: echange._id, statut: "en-attente" },
    { $set: { statut: "en-cours", maj: new Date() } }, options);
  if (reclamation.modifiedCount === 0) {
    const actuel = await db.collection("echanges").findOne({ _id: echange._id }, options);
    if (actuel?.statut === "accepte" || actuel?.statut === "en-cours")
      return { ok: true, statut: actuel.statut as string };
    throw new ErreurCommunaute("Cet échange n'est plus en attente.", 409);
  }

  // Décréments conditionnels : chaque donneur doit encore avoir son
  // doublon (nombre >= 2), sinon rien ne part (remboursement hors
  // transaction, annulation complète en transaction).
  const debitOfferte = await db.collection("exemplaires").updateOne(
    { email: echange.de, carteId: echange.carteOfferte, nombre: { $gte: 2 } },
    { $inc: { nombre: -1 } }, options);
  const debitDemandee = debitOfferte.modifiedCount === 1
    ? await db.collection("exemplaires").updateOne(
        { email: echange.vers, carteId: echange.carteDemandee, nombre: { $gte: 2 } },
        { $inc: { nombre: -1 } }, options)
    : { modifiedCount: 0 };
  if (debitOfferte.modifiedCount !== 1 || debitDemandee.modifiedCount !== 1) {
    if (!session) {
      if (debitOfferte.modifiedCount === 1)
        await db.collection("exemplaires").updateOne(
          { email: echange.de, carteId: echange.carteOfferte },
          { $inc: { nombre: 1 } });
      await db.collection("echanges").updateOne(
        { _id: echange._id, statut: "en-cours" },
        { $set: { statut: "refuse", maj: new Date(), raison: RAISON_STOCK } });
    }
    throw new ErreurCommunaute(
      `${RAISON_STOCK} L'échange est annulé, rien n'a été transféré.`, 409);
  }

  // Crédits croisés, sortie de wishlist des cartes reçues, statut final.
  await crediterExemplaire(db, echange.vers as string, echange.carteOfferte as string, session);
  await crediterExemplaire(db, echange.de as string, echange.carteDemandee as string, session);
  await db.collection("wishlist").deleteOne(
    { email: echange.de, carteId: echange.carteDemandee }, options);
  await db.collection("wishlist").deleteOne(
    { email: echange.vers, carteId: echange.carteOfferte }, options);
  await db.collection("echanges").updateOne(
    { _id: echange._id, statut: "en-cours" },
    { $set: { statut: "accepte", maj: new Date() } }, options);
  return { ok: true, statut: "accepte" };
}

// Accepter / refuser (destinataire) ou annuler (proposant). Chaque
// transition est conditionnelle au statut « en-attente » : rejouer la
// même action est sans effet (idempotent), et deux acceptations
// simultanées ne peuvent pas transférer deux fois.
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
  if (echange.statut === "en-cours") return { ok: true, statut: "en-cours" };
  if (echange.statut !== "en-attente")
    throw new ErreurCommunaute("Cet échange n'est plus en attente.", 409);

  const fermer = async (raison: string) => {
    await db.collection("echanges").updateOne(
      { _id, statut: "en-attente" },
      { $set: { statut: "refuse", maj: new Date(), raison } });
  };

  // Revérification complète au moment de l'acceptation : les règles
  // encadrées valent aussi pour les anciennes propositions.
  if (!(await estAmi(db, echange.de, echange.vers)))
    throw new ErreurCommunaute(
      "Les échanges sont réservés aux amis : le proposant doit te suivre pour que tu puisses accepter.", 403);
  const [stockOfferte, stockDemandee, stockProposantDemandee, stockDestinataireOfferte] =
    await Promise.all([
      stock(db, echange.de, echange.carteOfferte),
      stock(db, echange.vers, echange.carteDemandee),
      stock(db, echange.de, echange.carteDemandee),
      stock(db, echange.vers, echange.carteOfferte),
    ]);
  const raison = raisonEchangeImpossible({
    memeJoueur: echange.de === echange.vers,
    memeCarte: echange.carteOfferte === echange.carteDemandee,
    stockOfferte, stockDemandee,
    possedeDemandee: stockProposantDemandee >= 1,
    ami: true,
    categorieOfferte: categorieCarte(echange.carteOfferte),
    categorieDemandee: categorieCarte(echange.carteDemandee),
    destinatairePossedeOfferte: stockDestinataireOfferte >= 1,
  });
  if (raison) {
    // Situation définitive (stock parti, carte obtenue, catégories
    // différentes) : on clôt proprement, rien n'est transféré.
    await fermer(raison);
    throw new ErreurCommunaute(`${raison} L'échange est annulé, rien n'a été transféré.`, 409);
  }
  const compteurs = await compteursLimites(db, echange.de, echange.vers);
  if (compteurs.acceptes24hProposant >= LIMITES_COMMUNAUTE.echangesAcceptesPar24hMax
      || compteurs.acceptes24hDestinataire >= LIMITES_COMMUNAUTE.echangesAcceptesPar24hMax)
    throw new ErreurCommunaute(
      `Limite atteinte : ${LIMITES_COMMUNAUTE.echangesAcceptesPar24hMax} échanges acceptés maximum par 24 h. Réessaie plus tard.`, 429);

  // Transaction si le client Mongo la permet (Atlas), sinon repli
  // réclamation + décréments conditionnels + remboursement.
  const client = (db as unknown as {
    client?: { startSession?: () => ClientSession };
  }).client;
  if (client?.startSession) {
    const session = client.startSession();
    try {
      return await session.withTransaction(
        () => executerAcceptation(db, echange, session));
    } catch (e) {
      // Transaction annulée : clore la proposition si le stock a bougé
      // entre la revérification et le transfert.
      if (e instanceof ErreurCommunaute && e.message.startsWith(RAISON_STOCK))
        await fermer(RAISON_STOCK);
      throw e;
    } finally {
      await session.endSession().catch(() => {});
    }
  }
  return executerAcceptation(db, echange);
}
