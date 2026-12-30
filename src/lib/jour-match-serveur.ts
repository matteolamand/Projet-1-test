import type { Db } from "mongodb";
import { ALBUMS } from "./albums";
import { estCompteTest } from "./classement-serveur";
import { crediterCoins } from "./coins-serveur";
import { pseudoPublic } from "./communaute-serveur";
import { jourParis } from "./packs-serveur";
import { instantMinuitParis } from "./pass-serveur";

// Jour de match — pronostic de score type MPP (ébauche 2026-12-30),
// gratuit, aucun pari d'argent : on pronostique le score exact
// domicile/extérieur et, en option, un buteur, avant le coup d'envoi.
// Récompenses de l'ébauche : score exact = 100 Coins, buteur exact =
// 1 pack Ligue 1. Points de classement des pronos (distincts du Score
// de collection) : bon résultat (1/N/2) 10, score exact +20 (30 au
// total), buteur +10 — maximum 40 par match.
//
// Honnêteté du calendrier : aucun match réel n'est codé en dur ici.
// Deux sources, dans cet ordre :
// 1. Calendrier configuré côté serveur — variable d'environnement
//    JOUR_MATCH_CALENDRIER_JSON (tableau JSON) et/ou collection Mongo
//    jour_match_evenements. Chaque entrée exige id, domicile,
//    exterieur, coupEnvoi (ISO) et source (d'où vient l'info, affichée
//    avec sa date sourceDate si fournie) ; les entrées invalides sont
//    ignorées, jamais devinées.
// 2. À défaut de match configuré à venir : un « défi hebdo des clubs »
//    interne, explicitement étiqueté match simulé (fictif: true),
//    chaque samedi 21 h (heure de Paris), clubs de Ligue 1 en rotation.
//    Ce n'est pas un vrai match du calendrier et l'interface le dit.
// Le résultat n'est jamais inventé : le règlement n'a lieu que si un
// résultat a été saisi côté serveur (champ resultat d'une entrée du
// calendrier, ou collection jour_match_resultats { matchId, domicile,
// exterieur, buteurs, source, saisiLe }) ET que le coup d'envoi est
// passé. Aucune route publique ne permet de saisir un résultat.
//
// Collections : pronostics_jour_match { email, matchId, domicile,
// exterieur, buteur, domicileClub, exterieurClub, competition,
// coupEnvoi, date, maj, regle?, evaluation?, regleLe? } — un seul
// prono par joueur et par match (index unique), modifiable jusqu'au
// coup d'envoi. Règlement idempotent : réclamation atomique du prono
// (regle), puis crédits avec clés d'idempotence (transactions_coins
// pour les Coins, bonus_packs pour le pack) ; un rejeu répare un
// crédit interrompu sans jamais payer deux fois. Le pack est inséré
// dans bonus_packs comme les bonus de mini-jeux/duels (consommes: 0,
// album "ligue-1") : il compte dans le stock bonus commun aux albums
// à boosters, le système de packs existant ne réservant pas un bonus
// à un seul album.

export const RECOMPENSES_JOUR_MATCH = {
  coinsScoreExact: 100,
  packButeurAlbum: "ligue-1",
  points: { bonResultat: 10, scoreExactBonus: 20, buteur: 10 },
} as const;

export class ErreurJourMatch extends Error {
  statut: number;
  constructor(message: string, statut = 400) {
    super(message);
    this.statut = statut;
  }
}

export interface ResultatMatch {
  domicile: number;
  exterieur: number;
  buteurs: string[];
  source: string | null;
  saisiLe: string | null;
}

export interface MatchVedette {
  id: string;
  domicile: string;
  exterieur: string;
  competition: string;
  coupEnvoi: string; // ISO
  source: string;
  sourceDate: string | null;
  fictif: boolean;
  albumDomicile: string;
  albumExterieur: string;
  resultat: ResultatMatch | null;
}

export interface Pronostic {
  domicile: number;
  exterieur: number;
  buteur: string | null;
  buteurId?: string | null;
}

export interface ButeurDisponible {
  id: string;
  nom: string;
  club: string;
  poste: string | null;
  numeroMaillot: number | null;
}

export interface EvaluationPronostic {
  bonResultat: boolean;
  scoreExact: boolean;
  buteurTrouve: boolean;
  pointsClassement: number;
  coins: number;
  packLigue1: boolean;
}

// --- Logique pure : noms, validation, scoring (testée sans Mongo) ---

// Comparaison de buteur insensible aux accents, à la casse et aux
// espaces multiples (« Dembélé » = « dembele »).
export function normaliserNomButeur(nom: unknown): string {
  return typeof nom === "string"
    ? nom.normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
        .toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()
    : "";
}

const scoreValide = (v: unknown): v is number =>
  typeof v === "number" && Number.isInteger(v) && v >= 0 && v <= 15;

// Deux formes du même nom correspondent si elles sont égales une fois
// normalisées, ou si la forme courte (souvent le nom de famille saisi
// dans un résultat, ex. « Dembélé ») termine la forme complète
// (« Ousmane Dembélé »).
export function nomsButeurCorrespondent(a: unknown, b: unknown): boolean {
  const na = normaliserNomButeur(a);
  const nb = normaliserNomButeur(b);
  if (!na || !nb) return false;
  return na === nb || na.endsWith(` ${nb}`) || nb.endsWith(` ${na}`);
}

// Valide un pronostic reçu du client. Quand les effectifs du match
// sont fournis, le buteur doit en faire partie : le client envoie
// l'identifiant choisi dans la liste déroulante, le serveur retrouve
// le nom canonique et refuse tout joueur d'une autre équipe. Un nom
// seul (ancien client) n'est accepté que s'il désigne sans ambiguïté
// un joueur des deux effectifs.
export function validerPronostic(entree: {
  domicile?: unknown; exterieur?: unknown; buteur?: unknown;
  buteurId?: unknown;
}, buteursDisponibles?: ButeurDisponible[]): Pronostic {
  if (!scoreValide(entree.domicile) || !scoreValide(entree.exterieur))
    throw new ErreurJourMatch(
      "Choisis un score entre 0 et 15 buts pour chaque équipe.");
  let buteur: string | null = null;
  let buteurId: string | null = null;
  const idDemande = typeof entree.buteurId === "string"
    && entree.buteurId.trim() ? entree.buteurId.trim() : null;
  if (entree.buteurId !== undefined && entree.buteurId !== null
      && entree.buteurId !== "" && !idDemande)
    throw new ErreurJourMatch("Buteur invalide : choisis-le dans la liste.");
  if (entree.buteur !== undefined && entree.buteur !== null
      && !(typeof entree.buteur === "string" && !entree.buteur.trim())) {
    if (typeof entree.buteur !== "string"
        || entree.buteur.trim().length > 60
        || !normaliserNomButeur(entree.buteur))
      throw new ErreurJourMatch("Nom de buteur invalide (60 caractères max).");
    buteur = entree.buteur.trim().replace(/\s+/g, " ");
  }
  if (buteursDisponibles) {
    let choisi: ButeurDisponible | undefined;
    if (idDemande) {
      choisi = buteursDisponibles.find(b => b.id === idDemande);
      if (!choisi)
        throw new ErreurJourMatch(
          "Choisis un buteur dans les effectifs des deux équipes du match.");
      if (buteur && !nomsButeurCorrespondent(buteur, choisi.nom))
        throw new ErreurJourMatch(
          "Le buteur envoyé ne correspond pas au joueur choisi dans la liste.");
    } else if (buteur) {
      const candidats = buteursDisponibles.filter(b =>
        nomsButeurCorrespondent(buteur, b.nom));
      if (candidats.length !== 1)
        throw new ErreurJourMatch(candidats.length === 0
          ? "Choisis un buteur dans les effectifs des deux équipes du match."
          : "Plusieurs joueurs portent ce nom : choisis le buteur dans la liste déroulante.");
      choisi = candidats[0];
    }
    buteur = choisi?.nom ?? null;
    buteurId = choisi?.id ?? null;
  } else if (idDemande) {
    buteurId = idDemande;
  }
  return { domicile: entree.domicile, exterieur: entree.exterieur,
    buteur, buteurId };
}

// Scoring d'un pronostic face à un résultat saisi côté serveur.
export function evaluerPronostic(
  prono: Pronostic, resultat: ResultatMatch,
): EvaluationPronostic {
  const signe = (d: number, e: number) => Math.sign(d - e);
  const bonResultat =
    signe(prono.domicile, prono.exterieur)
      === signe(resultat.domicile, resultat.exterieur);
  const scoreExact = prono.domicile === resultat.domicile
    && prono.exterieur === resultat.exterieur;
  const buteurTrouve = !!prono.buteur && resultat.buteurs.some(
    b => nomsButeurCorrespondent(b, prono.buteur));
  const p = RECOMPENSES_JOUR_MATCH.points;
  return {
    bonResultat,
    scoreExact,
    buteurTrouve,
    pointsClassement: (bonResultat ? p.bonResultat : 0)
      + (scoreExact ? p.scoreExactBonus : 0)
      + (buteurTrouve ? p.buteur : 0),
    coins: scoreExact ? RECOMPENSES_JOUR_MATCH.coinsScoreExact : 0,
    packLigue1: buteurTrouve,
  };
}

export const cleCoinsJourMatch = (matchId: string, email: string) =>
  `jour-match:${matchId}:${email}:coins`;
export const clePackJourMatch = (matchId: string, email: string) =>
  `jour-match:${matchId}:${email}:pack-ligue-1`;

// --- Calendrier configuré : analyse défensive, rien n'est deviné ---

const texte = (v: unknown, max = 120): string | null =>
  typeof v === "string" && v.trim() && v.trim().length <= max
    ? v.trim() : null;

function albumDuClub(club: string): string {
  // Ligue 1 d'abord (album de l'événement), puis les autres albums.
  const ordre = [...ALBUMS].sort((a, b) =>
    Number(b.id === "ligue-1") - Number(a.id === "ligue-1"));
  for (const album of ordre)
    if (album.actif && album.cartes.some(c => c.club === club))
      return album.id;
  return "ligue-1";
}

function analyserResultat(brut: unknown): ResultatMatch | null {
  if (!brut || typeof brut !== "object") return null;
  const r = brut as Record<string, unknown>;
  if (!scoreValide(r.domicile) || !scoreValide(r.exterieur)) return null;
  const buteurs = Array.isArray(r.buteurs)
    ? r.buteurs.map(b => texte(b, 60)).filter((b): b is string => !!b)
    : [];
  return {
    domicile: r.domicile,
    exterieur: r.exterieur,
    buteurs,
    source: texte(r.source, 200),
    saisiLe: texte(r.saisiLe, 40),
  };
}

// Analyse un calendrier configuré (chaîne JSON ou tableau déjà parsé,
// entrées env ou documents Mongo). Entrée valide : id slug, deux clubs
// distincts, coupEnvoi ISO lisible, source non vide. Le reste est
// ignoré silencieusement plutôt qu'interprété.
export function analyserCalendrier(brut: unknown): MatchVedette[] {
  let liste: unknown = brut;
  if (typeof brut === "string") {
    try { liste = JSON.parse(brut); } catch { return []; }
  }
  if (!Array.isArray(liste)) return [];
  const parId = new Map<string, MatchVedette>();
  for (const entree of liste) {
    if (!entree || typeof entree !== "object") continue;
    const e = entree as Record<string, unknown>;
    const id = texte(e.id, 80);
    const domicile = texte(e.domicile, 60);
    const exterieur = texte(e.exterieur, 60);
    const source = texte(e.source, 200);
    const coupEnvoiBrut = e.coupEnvoi instanceof Date
      ? e.coupEnvoi.toISOString() : texte(e.coupEnvoi, 40);
    const coupEnvoi = coupEnvoiBrut ? new Date(coupEnvoiBrut) : null;
    if (!id || !/^[a-z0-9][a-z0-9-]*$/i.test(id)
        || !domicile || !exterieur || domicile === exterieur
        || !source || !coupEnvoi || Number.isNaN(coupEnvoi.getTime()))
      continue;
    parId.set(id, {
      id,
      domicile,
      exterieur,
      competition: texte(e.competition, 80) ?? "Match vedette",
      coupEnvoi: coupEnvoi.toISOString(),
      source,
      sourceDate: texte(e.sourceDate, 40),
      fictif: e.fictif === true,
      albumDomicile: texte(e.albumDomicile, 40) ?? albumDuClub(domicile),
      albumExterieur: texte(e.albumExterieur, 40) ?? albumDuClub(exterieur),
      resultat: analyserResultat(e.resultat),
    });
  }
  return [...parId.values()]
    .sort((a, b) => a.coupEnvoi.localeCompare(b.coupEnvoi));
}

// --- Défi hebdo des clubs (repli honnête, match simulé) ---

// Paires de clubs de Ligue 1 (album ligue-1) en rotation hebdomadaire.
const PAIRES_DEFI: readonly (readonly [string, string])[] = [
  ["Paris Saint-Germain", "Marseille"],
  ["Lyon", "Monaco"],
  ["Lille", "Lens"],
  ["Nice", "Strasbourg"],
  ["Rennes", "Nantes"],
  ["Toulouse", "Brest"],
  ["Auxerre", "Angers"],
  ["Le Havre", "Lorient"],
  ["Paris FC", "Metz"],
];

// Prochain samedi 21 h, heure de Paris, strictement après maintenant.
// (Les changements d'heure européens tombent un dimanche : le samedi
// 21 h = minuit parisien + 21 h, sans ambiguïté.)
export function prochainSamedi21hParis(maintenant = new Date()): Date {
  const [a, m, j] = jourParis(maintenant).split("-").map(Number);
  const base = Date.UTC(a, m - 1, j);
  const jusquaSamedi = (6 - new Date(base).getUTCDay() + 7) % 7;
  for (const ajout of [jusquaSamedi, jusquaSamedi + 7]) {
    const samedi = new Date(base + ajout * 24 * 3600 * 1000)
      .toISOString().slice(0, 10);
    const instant = new Date(
      instantMinuitParis(samedi).getTime() + 21 * 3600 * 1000);
    if (instant > maintenant) return instant;
  }
  throw new Error("samedi introuvable"); // inatteignable
}

// Défi hebdo courant : étiqueté fictif, aucune prétention de calendrier.
export function defiHebdo(maintenant = new Date()): MatchVedette {
  const coupEnvoi = prochainSamedi21hParis(maintenant);
  const samediParis = jourParis(coupEnvoi);
  const [a, m, j] = samediParis.split("-").map(Number);
  const semaine = Math.floor(Date.UTC(a, m - 1, j) / (7 * 24 * 3600 * 1000));
  const [domicile, exterieur] =
    PAIRES_DEFI[((semaine % PAIRES_DEFI.length) + PAIRES_DEFI.length)
      % PAIRES_DEFI.length];
  return {
    id: `defi-hebdo-${samediParis}`,
    domicile,
    exterieur,
    competition: "Défi hebdo des clubs",
    coupEnvoi: coupEnvoi.toISOString(),
    source: "CardCollector — défi hebdo interne, match simulé : "
      + "ce n'est pas un match du calendrier réel. Le résultat est "
      + "saisi côté serveur après le coup d'envoi simulé.",
    sourceDate: null,
    fictif: true,
    albumDomicile: "ligue-1",
    albumExterieur: "ligue-1",
    resultat: null,
  };
}

// Match vedette = prochain match configuré à venir, sinon défi hebdo.
export function choisirMatchVedette(
  configures: MatchVedette[], maintenant = new Date(),
): MatchVedette {
  const aVenir = configures
    .filter(m => new Date(m.coupEnvoi) > maintenant)
    .sort((x, y) => x.coupEnvoi.localeCompare(y.coupEnvoi));
  return aVenir[0] ?? defiHebdo(maintenant);
}

// --- Classement des pronos (logique pure de tri) ---

export interface LigneClassementPronos {
  pseudo: string;
  moi: boolean;
  points: number;
  pronos: number;
  scoresExacts: number;
  buteurs: number;
}

export function trierClassementPronos(
  lignes: LigneClassementPronos[],
): (LigneClassementPronos & { rang: number })[] {
  return [...lignes]
    .sort((x, y) => y.points - x.points
      || y.scoresExacts - x.scoresExacts
      || y.buteurs - x.buteurs
      || x.pseudo.localeCompare(y.pseudo, "fr"))
    .map((l, i) => ({ ...l, rang: i + 1 }));
}

// --- Accès Mongo ---

let indexPrets: Promise<void> | null = null;
function assurerIndex(db: Db): Promise<void> {
  if (!indexPrets) {
    indexPrets = (async () => {
      try {
        await db.collection("pronostics_jour_match")
          .createIndex({ email: 1, matchId: 1 }, { unique: true });
        await db.collection("pronostics_jour_match")
          .createIndex({ matchId: 1 });
      } catch { /* index déjà là ou doublons anciens : l'upsert reste sûr */ }
    })();
  }
  return indexPrets;
}

// Tous les matchs connus du serveur : calendrier env + collection
// jour_match_evenements (prioritaire à id égal, saisie la plus
// récente), résultats de jour_match_resultats appliqués par-dessus
// (y compris pour un défi hebdo passé, dont l'id est daté).
async function matchsConnus(db: Db | null): Promise<MatchVedette[]> {
  const parId = new Map<string, MatchVedette>();
  for (const m of analyserCalendrier(process.env.JOUR_MATCH_CALENDRIER_JSON))
    parId.set(m.id, m);
  if (db) {
    const [evenements, resultats] = await Promise.all([
      db.collection("jour_match_evenements").find({}).limit(200).toArray(),
      db.collection("jour_match_resultats").find({}).limit(500).toArray(),
    ]);
    for (const m of analyserCalendrier(evenements)) parId.set(m.id, m);
    for (const doc of resultats) {
      const matchId = texte(doc.matchId, 80);
      const resultat = analyserResultat(doc);
      if (!matchId || !resultat) continue;
      const connu = parId.get(matchId);
      if (connu) connu.resultat = resultat;
      else if (matchId.startsWith("defi-hebdo-")) {
        // Défi hebdo passé : on reconstruit son identité depuis sa
        // date (samedi) pour pouvoir régler ses pronos.
        const samedi = matchId.slice("defi-hebdo-".length);
        if (/^\d{4}-\d{2}-\d{2}$/.test(samedi)) {
          const reconstruit = defiHebdo(
            new Date(instantMinuitParis(samedi).getTime() - 1000));
          if (reconstruit.id === matchId)
            parId.set(matchId, { ...reconstruit, resultat });
        }
      }
    }
  }
  return [...parId.values()]
    .sort((a, b) => a.coupEnvoi.localeCompare(b.coupEnvoi));
}

// Règle tous les pronos dont le résultat est saisi côté serveur et le
// coup d'envoi passé. Idempotent et réparable : la réclamation est
// atomique, les crédits portent des clés d'idempotence et sont
// retentés à chaque passage (un crédit interrompu est complété, un
// crédit fait n'est jamais doublé).
export async function reglerPronostics(db: Db, maintenant = new Date()) {
  await assurerIndex(db);
  const matchs = (await matchsConnus(db)).filter(m =>
    m.resultat && new Date(m.coupEnvoi) <= maintenant);
  let regles = 0;
  for (const match of matchs) {
    const pronos = await db.collection("pronostics_jour_match")
      .find({ matchId: match.id }).toArray();
    for (const prono of pronos) {
      const evaluation = evaluerPronostic(
        { domicile: prono.domicile, exterieur: prono.exterieur,
          buteur: typeof prono.buteur === "string" ? prono.buteur : null },
        match.resultat!);
      if (prono.regle !== true) {
        const claim = await db.collection("pronostics_jour_match").updateOne(
          { _id: prono._id, regle: { $ne: true } },
          { $set: { regle: true, evaluation, regleLe: maintenant,
              resultat: match.resultat } });
        if (claim.modifiedCount) regles += 1;
      }
      if (evaluation.coins > 0)
        await crediterCoins(db, prono.email, evaluation.coins, "jour-match",
          `Jour de match : score exact ${match.domicile} – ${match.exterieur}`,
          cleCoinsJourMatch(match.id, prono.email));
      if (evaluation.packLigue1) {
        const cle = clePackJourMatch(match.id, prono.email);
        await db.collection("bonus_packs").updateOne(
          { cle },
          { $setOnInsert: { email: prono.email, nombre: 1, consommes: 0,
              source: "jour-match", album: "ligue-1", typePack: "album",
              cle, date: maintenant } },
          { upsert: true });
      }
    }
  }
  return { regles };
}

// Enregistre (ou modifie) le pronostic du joueur pour un match à
// venir : un seul par joueur et par match, fermé au coup d'envoi.
export async function enregistrerPronostic(
  db: Db, email: string,
  entree: { matchId?: unknown; domicile?: unknown;
    exterieur?: unknown; buteur?: unknown; buteurId?: unknown },
  maintenant = new Date(),
) {
  await assurerIndex(db);
  const connus = await matchsConnus(db);
  const vedette = choisirMatchVedette(connus, maintenant);
  const match = connus.find(m => m.id === entree.matchId)
    ?? (vedette.id === entree.matchId ? vedette : null);
  if (!match)
    throw new ErreurJourMatch("Match inconnu : recharge la page.", 404);
  // Validation contre les effectifs des deux équipes de CE match :
  // un joueur d'un autre club est refusé avant toute écriture.
  const prono = validerPronostic(entree, buteursDisponiblesMatch(match));
  if (new Date(match.coupEnvoi) <= maintenant)
    throw new ErreurJourMatch(
      "Trop tard : les pronostics ferment au coup d'envoi.", 409);
  const existant = await db.collection("pronostics_jour_match")
    .findOne({ email, matchId: match.id });
  if (existant?.regle === true)
    throw new ErreurJourMatch("Ce pronostic est déjà réglé.", 409);
  await db.collection("pronostics_jour_match").updateOne(
    { email, matchId: match.id },
    { $set: { ...prono, domicileClub: match.domicile,
        exterieurClub: match.exterieur, competition: match.competition,
        coupEnvoi: new Date(match.coupEnvoi), maj: maintenant },
      $setOnInsert: { email, matchId: match.id, date: maintenant } },
    { upsert: true });
  return etatJourMatch(db, email, maintenant);
}

const rangPosteButeur = (poste: string | null) => {
  const p = normaliserNomButeur(poste);
  if (/gardien|goalkeeper/.test(p)) return 0;
  if (/defenseur|defender|back|arriere|central/.test(p)) return 1;
  if (/milieu|midfield/.test(p)) return 2;
  if (/attaquant|forward|striker|ailier|wing/.test(p)) return 3;
  return 4;
};

// Tous les joueurs des effectifs des deux équipes du match, pour la
// liste déroulante du buteur : album de chaque club, nom complet
// quand il est connu, poste et numéro seulement s'ils existent dans
// les données (rien d'inventé). Triés par équipe, puis gardien →
// défenseurs → milieux → attaquants, puis nom.
export function buteursDisponiblesMatch(
  match: MatchVedette,
): ButeurDisponible[] {
  const parId = new Map<string, ButeurDisponible>();
  for (const [club, albumId] of [
    [match.domicile, match.albumDomicile],
    [match.exterieur, match.albumExterieur],
  ] as const) {
    const album = ALBUMS.find(a => a.id === albumId)
      ?? ALBUMS.find(a => a.id === "ligue-1")!;
    for (const c of album.cartes.filter(x => x.club === club)) {
      if (parId.has(c.id)) continue;
      parId.set(c.id, {
        id: c.id,
        nom: c.info?.nomComplet?.trim() || c.joueur,
        club: c.club,
        poste: c.poste?.trim() || c.info?.poste?.trim() || null,
        numeroMaillot: c.numeroMaillot ?? null,
      });
    }
  }
  const ordreClub = new Map([[match.domicile, 0], [match.exterieur, 1]]);
  return [...parId.values()].sort((a, b) =>
    (ordreClub.get(a.club) ?? 2) - (ordreClub.get(b.club) ?? 2)
    || rangPosteButeur(a.poste) - rangPosteButeur(b.poste)
    || a.nom.localeCompare(b.nom, "fr"));
}

// Cartes en vedette des deux clubs (album du match) + effectifs des
// deux équipes pour le choix du buteur. Lien vers l'album du club,
// aucune chance de tirage modifiée : c'est une vitrine, pas un bonus
// de pack.
function cartesVedette(match: MatchVedette) {
  const rangCategorie: Record<string, number> = {
    icone: 0, star: 1, confirme: 2, effectif: 3,
  };
  const cartes = [];
  for (const [club, albumId] of [
    [match.domicile, match.albumDomicile],
    [match.exterieur, match.albumExterieur],
  ] as const) {
    const album = ALBUMS.find(a => a.id === albumId)
      ?? ALBUMS.find(a => a.id === "ligue-1")!;
    const duClub = album.cartes.filter(c => c.club === club);
    const meilleures = [...duClub].sort((x, y) =>
      (rangCategorie[x.categorieTirage ?? "effectif"] ?? 3)
        - (rangCategorie[y.categorieTirage ?? "effectif"] ?? 3)
      || Number(!!y.photo) - Number(!!x.photo)
      || x.joueur.localeCompare(y.joueur, "fr")).slice(0, 3);
    for (const c of meilleures)
      cartes.push({
        carteId: c.id, joueur: c.joueur, club: c.club,
        album: album.id, albumNom: album.nom,
        categorieTirage: c.categorieTirage ?? "effectif",
        photo: c.photo ?? null, lienAlbum: `/albums/${album.id}`,
      });
  }
  const buteursDisponibles = buteursDisponiblesMatch(match);
  return { cartes, buteursDisponibles,
    // Compatibilité : anciens clients, noms canoniques des effectifs.
    suggestionsButeurs: buteursDisponibles.map(b => b.nom) };
}

function resumeMatch(match: MatchVedette, maintenant: Date) {
  const ouvert = new Date(match.coupEnvoi) > maintenant;
  return {
    id: match.id, domicile: match.domicile, exterieur: match.exterieur,
    competition: match.competition, coupEnvoi: match.coupEnvoi,
    source: match.source, sourceDate: match.sourceDate,
    fictif: match.fictif, ouvert,
    albumDomicile: match.albumDomicile,
    albumExterieur: match.albumExterieur,
    // Un résultat saisi d'avance n'est ni montré ni réglé avant le
    // coup d'envoi.
    resultat: ouvert ? null : match.resultat,
  };
}

const reglesPubliques = () => ({
  coinsScoreExact: RECOMPENSES_JOUR_MATCH.coinsScoreExact,
  packButeurAlbum: RECOMPENSES_JOUR_MATCH.packButeurAlbum,
  points: { ...RECOMPENSES_JOUR_MATCH.points },
});

// État sans base (aperçu honnête : défi hebdo ou calendrier env,
// aucun pronostic ni classement).
export async function etatJourMatchSansBase(maintenant = new Date()) {
  const connus = await matchsConnus(null);
  const vedette = choisirMatchVedette(connus, maintenant);
  const { cartes, buteursDisponibles, suggestionsButeurs } =
    cartesVedette(vedette);
  return {
    connecte: false, baseDisponible: false,
    maintenant: maintenant.toISOString(),
    match: { ...resumeMatch(vedette, maintenant), participants: 0 },
    prochains: connus.filter(m => new Date(m.coupEnvoi) > maintenant)
      .slice(0, 5).map(m => resumeMatch(m, maintenant)),
    monPronostic: null, mesReglements: [],
    classement: { global: [], amis: [] },
    cartesVedette: cartes, buteursDisponibles, suggestionsButeurs,
    regles: reglesPubliques(),
  };
}

export async function etatJourMatch(
  db: Db, email: string | null, maintenant = new Date(),
) {
  await assurerIndex(db);
  // Règlement paresseux : dès qu'un résultat est saisi côté serveur,
  // la première visite règle les pronos (idempotent).
  await reglerPronostics(db, maintenant);
  const connus = await matchsConnus(db);
  const vedette = choisirMatchVedette(connus, maintenant);
  const { cartes, buteursDisponibles, suggestionsButeurs } =
    cartesVedette(vedette);

  const [participants, monProno, mesReglements, pronosRegles,
    utilisateurs, amis] = await Promise.all([
    db.collection("pronostics_jour_match")
      .countDocuments({ matchId: vedette.id }),
    email
      ? db.collection("pronostics_jour_match")
          .findOne({ email, matchId: vedette.id })
      : Promise.resolve(null),
    email
      ? db.collection("pronostics_jour_match")
          .find({ email, regle: true }).sort({ regleLe: -1 }).limit(5)
          .toArray()
      : Promise.resolve([]),
    db.collection("pronostics_jour_match").find({ regle: true }).toArray(),
    db.collection("utilisateurs")
      .find({}, { projection: { email: 1, nom: 1 } }).toArray(),
    email
      ? db.collection("amis").find({ de: email }).toArray()
      : Promise.resolve([]),
  ]);

  // Classement des pronos réglés, pseudo public uniquement (jamais
  // d'e-mail), comptes de test exclus comme le classement général.
  const pseudoParEmail = new Map<string, string>();
  for (const u of utilisateurs)
    if (!estCompteTest(u.email, u.nom))
      pseudoParEmail.set(u.email, pseudoPublic(u.nom, u.email));
  const agregats = new Map<string, LigneClassementPronos>();
  for (const p of pronosRegles) {
    const pseudo = pseudoParEmail.get(p.email);
    if (!pseudo) continue;
    const ligne = agregats.get(p.email) ?? {
      pseudo, moi: p.email === email, points: 0, pronos: 0,
      scoresExacts: 0, buteurs: 0,
    };
    const ev = (p.evaluation ?? {}) as Partial<EvaluationPronostic>;
    ligne.points += typeof ev.pointsClassement === "number"
      ? ev.pointsClassement : 0;
    ligne.pronos += 1;
    if (ev.scoreExact) ligne.scoresExacts += 1;
    if (ev.buteurTrouve) ligne.buteurs += 1;
    agregats.set(p.email, ligne);
  }
  const suivis = new Set(amis.map(a => a.vers as string));
  const global = trierClassementPronos([...agregats.values()]).slice(0, 50);
  const classementAmis = trierClassementPronos(
    [...agregats.entries()]
      .filter(([e]) => e === email || suivis.has(e))
      .map(([, l]) => l));

  const resumeProno = (p: Record<string, unknown> | null) => p ? {
    matchId: p.matchId as string,
    domicile: p.domicile as number,
    exterieur: p.exterieur as number,
    buteur: typeof p.buteur === "string" ? p.buteur : null,
    // Ancien prono sans identifiant : rattaché au joueur des effectifs
    // du match vedette si le nom le désigne sans ambiguïté.
    buteurId: typeof p.buteurId === "string" ? p.buteurId
      : p.matchId === vedette.id && typeof p.buteur === "string"
        ? (() => {
            const candidats = buteursDisponibles.filter(b =>
              nomsButeurCorrespondent(p.buteur, b.nom));
            return candidats.length === 1 ? candidats[0].id : null;
          })()
        : null,
    domicileClub: (p.domicileClub as string) ?? null,
    exterieurClub: (p.exterieurClub as string) ?? null,
    regle: p.regle === true,
    evaluation: (p.evaluation as EvaluationPronostic | undefined) ?? null,
    resultat: (p.resultat as ResultatMatch | undefined) ?? null,
    maj: p.maj instanceof Date ? p.maj.toISOString() : null,
  } : null;

  return {
    connecte: !!email, baseDisponible: true,
    maintenant: maintenant.toISOString(),
    match: { ...resumeMatch(vedette, maintenant), participants },
    prochains: connus.filter(m => new Date(m.coupEnvoi) > maintenant)
      .slice(0, 5).map(m => resumeMatch(m, maintenant)),
    monPronostic: resumeProno(monProno),
    mesReglements: mesReglements.map(p => resumeProno(p)!),
    classement: { global, amis: classementAmis },
    cartesVedette: cartes, buteursDisponibles, suggestionsButeurs,
    regles: reglesPubliques(),
  };
}
