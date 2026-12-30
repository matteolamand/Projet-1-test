import type { Db } from "mongodb";
import { ALBUMS } from "./albums";
import { SAISON_ACTUELLE } from "./config-jeu";
import { assurerPortefeuille, crediterCoins } from "./coins-serveur";
import { crediterPoints, soldePoints } from "./points-serveur";
import { jourParis } from "./packs-serveur";
import { bornesSemaineParis, instantMinuitParis, lundiSemaineParis }
  from "./pass-serveur";

// Missions, objectifs, série et pass de saison (tranche 2026-12-30,
// ébauche validée par Matteo). Principes :
// - 3 missions quotidiennes, +40 Coins au total ; 3 hebdomadaires
//   (pack bonus, 200 Points, 150 Coins). Journée et semaine (lundi →
//   dimanche) en heure de Paris, comme le reste du jeu.
// - Série de jours actifs (pack ouvert, partie terminée ou mission
//   réclamée) : au 7e jour, puis tous les 7 jours, +1 pack album bonus.
// - Objectifs de saison collection / album / club de cœur, récompenses
//   annoncées à l'avance, réclamables une fois par saison.
// - Pass de saison 30 niveaux : l'XP se gagne EN JOUANT (activité réelle
//   de la saison + missions/objectifs réclamés), elle ne s'achète
//   JAMAIS. Piste gratuite réclamable niveau par niveau ; piste premium
//   uniquement cosmétique, en préparation, aucun achat proposé.
// Progression calculée depuis les collections existantes (packs,
// parties, exemplaires) : rien n'est demandé au client, le serveur
// revérifie chaque réclamation. Idempotence : missions_reclamations
// (clé unique email + saison + id + période) insérée d'abord, crédit
// ensuite avec la même clé dans transactions_coins /
// transactions_points / bonus_packs, comme le pass premium.
// Pack bonus / pack album : stock « bonus » commun existant
// (bonus_packs, consommes: 0), utilisable sur les albums à boosters.
// Le pack premium commun ne se stocke pas dans le jeu actuel
// (ouverture directe en Coins), donc la récompense hebdomadaire est
// un pack bonus, annoncé comme tel.

export type TypeRecompenseMission =
  "coins" | "points" | "pack-bonus" | "pack-album";
export interface RecompenseMission {
  type: TypeRecompenseMission; montant: number;
}
export function libelleRecompenseMission(r: RecompenseMission): string {
  if (r.type === "coins") return `+${r.montant} Coins`;
  if (r.type === "points") return `+${r.montant} Points`;
  if (r.type === "pack-album")
    return r.montant > 1 ? `+${r.montant} packs album bonus` : "+1 pack album bonus";
  return r.montant > 1 ? `+${r.montant} packs bonus` : "+1 pack bonus";
}

export type MetriqueMission =
  | "packs-jour" | "mini-jeux-jour" | "parties-jour"
  | "packs-semaine" | "mini-jeux-semaine" | "duels-semaine"
  | "collection-cartes" | "album-pourcent" | "club-coeur-pourcent";

export interface DefMission {
  id: string;
  rythme: "quotidienne" | "hebdomadaire" | "saison";
  titre: string;
  description: string;
  metrique: MetriqueMission;
  objectif: number;
  unite: string;
  recompense: RecompenseMission;
  xp: number;
}

// Quotidiennes : 15 + 15 + 10 = 40 Coins par jour au maximum.
export const DEFS_QUOTIDIENNES: readonly DefMission[] = [
  { id: "jour-pack", rythme: "quotidienne", titre: "Ouvre 1 pack",
    description: "Ouvre un pack ou un booster, album au choix.",
    metrique: "packs-jour", objectif: 1, unite: "pack ouvert",
    recompense: { type: "coins", montant: 15 }, xp: 20 },
  { id: "jour-mini-jeu", rythme: "quotidienne", titre: "Termine 1 mini-jeu",
    description: "Termine une partie de mini-jeu, victoire ou non.",
    metrique: "mini-jeux-jour", objectif: 1, unite: "mini-jeu terminé",
    recompense: { type: "coins", montant: 15 }, xp: 20 },
  { id: "jour-parties", rythme: "quotidienne", titre: "Termine 3 parties",
    description: "Mini-jeux et duels confondus, dans la journée.",
    metrique: "parties-jour", objectif: 3, unite: "parties terminées",
    recompense: { type: "coins", montant: 10 }, xp: 20 },
] as const;

// Hebdomadaires (lundi → dimanche) : pack bonus, 200 Points, 150 Coins.
export const DEFS_HEBDOMADAIRES: readonly DefMission[] = [
  { id: "semaine-packs", rythme: "hebdomadaire", titre: "Ouvre 10 packs",
    description: "Ouvre 10 packs cette semaine, albums confondus.",
    metrique: "packs-semaine", objectif: 10, unite: "packs ouverts",
    recompense: { type: "pack-bonus", montant: 1 }, xp: 100 },
  { id: "semaine-mini-jeux", rythme: "hebdomadaire",
    titre: "Termine 10 mini-jeux",
    description: "Termine 10 parties de mini-jeux cette semaine.",
    metrique: "mini-jeux-semaine", objectif: 10, unite: "mini-jeux terminés",
    recompense: { type: "points", montant: 200 }, xp: 100 },
  { id: "semaine-duels", rythme: "hebdomadaire", titre: "Termine 3 duels",
    description: "Termine 3 duels cette semaine, victoire ou non.",
    metrique: "duels-semaine", objectif: 3, unite: "duels terminés",
    recompense: { type: "coins", montant: 150 }, xp: 100 },
] as const;

// Objectifs de saison : récompenses annoncées, une fois par saison.
// Album = meilleur taux entre les albums à boosters (LDC, Ligue 1).
// Club de cœur = club choisi par le joueur ci-dessous.
export const DEFS_OBJECTIFS: readonly DefMission[] = [
  { id: "objectif-collection-50", rythme: "saison",
    titre: "Collection : 50 cartes différentes",
    description: "Possède 50 cartes différentes cette saison.",
    metrique: "collection-cartes", objectif: 50, unite: "cartes différentes",
    recompense: { type: "coins", montant: 100 }, xp: 100 },
  { id: "objectif-collection-150", rythme: "saison",
    titre: "Collection : 150 cartes différentes",
    description: "Possède 150 cartes différentes cette saison.",
    metrique: "collection-cartes", objectif: 150, unite: "cartes différentes",
    recompense: { type: "points", montant: 200 }, xp: 200 },
  { id: "objectif-collection-300", rythme: "saison",
    titre: "Collection : 300 cartes différentes",
    description: "Possède 300 cartes différentes cette saison.",
    metrique: "collection-cartes", objectif: 300, unite: "cartes différentes",
    recompense: { type: "pack-bonus", montant: 1 }, xp: 300 },
  { id: "objectif-collection-500", rythme: "saison",
    titre: "Collection : 500 cartes différentes",
    description: "Possède 500 cartes différentes cette saison.",
    metrique: "collection-cartes", objectif: 500, unite: "cartes différentes",
    recompense: { type: "coins", montant: 500 }, xp: 500 },
  { id: "objectif-album-10", rythme: "saison",
    titre: "Album complété à 10 %",
    description: "Atteins 10 % d'un album à boosters (Ligue des champions ou Ligue 1).",
    metrique: "album-pourcent", objectif: 10, unite: "% d'album",
    recompense: { type: "points", montant: 100 }, xp: 100 },
  { id: "objectif-album-25", rythme: "saison",
    titre: "Album complété à 25 %",
    description: "Atteins 25 % d'un album à boosters.",
    metrique: "album-pourcent", objectif: 25, unite: "% d'album",
    recompense: { type: "coins", montant: 250 }, xp: 250 },
  { id: "objectif-album-50", rythme: "saison",
    titre: "Album complété à 50 %",
    description: "Atteins la moitié d'un album à boosters.",
    metrique: "album-pourcent", objectif: 50, unite: "% d'album",
    recompense: { type: "pack-bonus", montant: 1 }, xp: 400 },
  { id: "objectif-club-coeur-50", rythme: "saison",
    titre: "Club de cœur complété à 50 %",
    description: "Possède la moitié des cartes de ton club de cœur.",
    metrique: "club-coeur-pourcent", objectif: 50, unite: "% du club de cœur",
    recompense: { type: "points", montant: 150 }, xp: 150 },
  { id: "objectif-club-coeur-100", rythme: "saison",
    titre: "Club de cœur complété à 100 %",
    description: "Possède toutes les cartes de ton club de cœur.",
    metrique: "club-coeur-pourcent", objectif: 100, unite: "% du club de cœur",
    recompense: { type: "pack-album", montant: 1 }, xp: 500 },
] as const;

export const DEFS_MISSIONS: readonly DefMission[] = [
  ...DEFS_QUOTIDIENNES, ...DEFS_HEBDOMADAIRES, ...DEFS_OBJECTIFS,
];
export const defMissionParId = (id: unknown): DefMission | null =>
  DEFS_MISSIONS.find(d => d.id === id) ?? null;

// Série : bonus au 7e jour actif consécutif, puis tous les 7 jours.
export const SERIE_BONUS_JOURS = 7;
export const RECOMPENSE_SERIE: RecompenseMission =
  { type: "pack-album", montant: 1 };
export const XP_SERIE = 50;
export const ID_SERIE = "serie-jour-7";

// --- Pass de saison : 30 niveaux, XP jouée, jamais achetée ---
export const NIVEAUX_PASS_SAISON = 30;
// XP d'activité réelle de la saison (rétroactive : l'activité déjà
// jouée compte, les collections existantes font foi).
export const XP_ACTIVITE = { pack: 5, miniJeu: 10, duel: 20 } as const;
export function xpDepuisActivite(a: { packs: number; miniJeux: number; duels: number }): number {
  const n = (v: number) => Math.max(0, Math.floor(v) || 0);
  return n(a.packs) * XP_ACTIVITE.pack
    + n(a.miniJeux) * XP_ACTIVITE.miniJeu
    + n(a.duels) * XP_ACTIVITE.duel;
}
// XP cumulée pour atteindre un niveau : palier 100 XP, +20 par niveau.
export function xpCumuleePourNiveau(niveau: number): number {
  const n = Math.min(NIVEAUX_PASS_SAISON, Math.max(1, Math.floor(niveau) || 1));
  return (n - 1) * 100 + 10 * (n - 1) * (n - 2);
}
export function niveauDepuisXp(xp: number): {
  niveau: number; xp: number; xpNiveauActuel: number;
  xpNiveauSuivant: number | null; progression: number; objectif: number | null;
} {
  const total = Math.max(0, Math.floor(xp) || 0);
  let niveau = 1;
  while (niveau < NIVEAUX_PASS_SAISON
    && total >= xpCumuleePourNiveau(niveau + 1)) niveau++;
  const base = xpCumuleePourNiveau(niveau);
  const suivant = niveau < NIVEAUX_PASS_SAISON
    ? xpCumuleePourNiveau(niveau + 1) : null;
  return { niveau, xp: total, xpNiveauActuel: base, xpNiveauSuivant: suivant,
    progression: total - base,
    objectif: suivant === null ? null : suivant - base };
}
// Piste gratuite : récompense annoncée de chaque niveau.
export function recompenseNiveauPass(niveau: number): RecompenseMission {
  if (niveau % 10 === 0) return { type: "pack-bonus", montant: 2 };
  if (niveau % 5 === 0) return { type: "pack-bonus", montant: 1 };
  if (niveau % 2 === 0) return { type: "points", montant: 50 };
  return { type: "coins", montant: 50 };
}
// Piste premium : cosmétique uniquement, en préparation, rien à acheter.
export function cosmetiquePremiumNiveau(niveau: number): string {
  if (niveau % 10 === 0) return "Effet de carte exclusif";
  if (niveau % 5 === 0) return "Cadre de profil doré";
  return "Badge de saison";
}
export const DEFS_NIVEAUX_PASS = Array.from(
  { length: NIVEAUX_PASS_SAISON }, (_, i) => {
    const niveau = i + 1;
    return { niveau, xpRequise: xpCumuleePourNiveau(niveau),
      recompense: recompenseNiveauPass(niveau),
      premiumCosmetique: cosmetiquePremiumNiveau(niveau) };
  });
export const idNiveauPass = (niveau: number) => `pass-niveau-${niveau}`;
export function niveauPassDepuisId(id: unknown): number | null {
  if (typeof id !== "string") return null;
  const m = /^pass-niveau-(\d{1,2})$/.exec(id);
  if (!m) return null;
  const n = Number(m[1]);
  return n >= 1 && n <= NIVEAUX_PASS_SAISON ? n : null;
}

// --- Logique pure dates / périodes / série (testée sans Mongo) ---

export function ajouterJours(jour: string, n: number): string {
  const [a, m, j] = jour.split("-").map(Number);
  return new Date(Date.UTC(a, m - 1, j) + n * 24 * 3600 * 1000)
    .toISOString().slice(0, 10);
}
// Période de réclamation : jour Paris, lundi de semaine Paris, ou saison.
export function periodeMission(def: DefMission, date = new Date()): string {
  if (def.rythme === "quotidienne") return jourParis(date);
  if (def.rythme === "hebdomadaire") return lundiSemaineParis(date);
  return SAISON_ACTUELLE;
}
export function cleMission(email: string, id: string, periode: string): string {
  return `missions:${email}:${SAISON_ACTUELLE}:${id}:${periode}`;
}
// Début de saison pour l'XP d'activité : 1er août de l'année de début
// de SAISON_ACTUELLE (ex. « 2025-2026 » → 2025-08-01, minuit Paris).
export function debutSaisonPass(): Date {
  const annee = Number(SAISON_ACTUELLE.slice(0, 4)) || 2025;
  return instantMinuitParis(`${annee}-08-01`);
}

export interface EtatSerie {
  serie: number;          // jours actifs consécutifs (aujourd'hui ou hier)
  jourCycle: number;      // position 1..7 dans le cycle en cours (0 si série 0)
  actifAujourdhui: boolean;
  jalons: string[];       // dates des jours 7, 14, 21… de la série en cours
  prochainBonusDans: number; // jours actifs restants avant le prochain bonus
}
// Série courante depuis l'ensemble des jours actifs « AAAA-MM-JJ »
// (heure de Paris). Un jour sans activité casse la série ; si
// aujourd'hui n'est pas encore actif, la série d'hier reste affichée.
export function calculerSerie(joursActifs: Iterable<string>, jourActuel: string): EtatSerie {
  const actifs = new Set(joursActifs);
  const actifAujourdhui = actifs.has(jourActuel);
  let curseur = actifAujourdhui ? jourActuel
    : actifs.has(ajouterJours(jourActuel, -1)) ? ajouterJours(jourActuel, -1)
    : null;
  let serie = 0;
  while (curseur && actifs.has(curseur)) {
    serie++;
    curseur = ajouterJours(curseur, -1);
  }
  const debut = serie > 0
    ? ajouterJours(actifAujourdhui ? jourActuel : ajouterJours(jourActuel, -1),
        -(serie - 1))
    : null;
  const jalons: string[] = [];
  if (debut) for (let k = SERIE_BONUS_JOURS; k <= serie; k += SERIE_BONUS_JOURS)
    jalons.push(ajouterJours(debut, k - 1));
  return { serie, actifAujourdhui,
    jourCycle: serie === 0 ? 0 : ((serie - 1) % SERIE_BONUS_JOURS) + 1,
    jalons,
    prochainBonusDans: serie === 0 ? SERIE_BONUS_JOURS
      : SERIE_BONUS_JOURS - (serie % SERIE_BONUS_JOURS) };
}

export interface StatsMissions {
  packsJour: number; miniJeuxJour: number; partiesJour: number;
  packsSemaine: number; miniJeuxSemaine: number; duelsSemaine: number;
  cartesCollection: number; albumPourcent: number;
  clubCoeurPourcent: number | null;
}
export function progressionMission(def: DefMission, s: StatsMissions): number | null {
  switch (def.metrique) {
    case "packs-jour": return s.packsJour;
    case "mini-jeux-jour": return s.miniJeuxJour;
    case "parties-jour": return s.partiesJour;
    case "packs-semaine": return s.packsSemaine;
    case "mini-jeux-semaine": return s.miniJeuxSemaine;
    case "duels-semaine": return s.duelsSemaine;
    case "collection-cartes": return s.cartesCollection;
    case "album-pourcent": return s.albumPourcent;
    case "club-coeur-pourcent": return s.clubCoeurPourcent;
  }
}

// --- Référentiel albums / clubs (albums à boosters) ---

const ALBUMS_MISSIONS = ALBUMS.filter(a => a.boosters && a.cartes.length > 0);
const CARTE_VERS_ALBUM = new Map<string, string>();
for (const a of ALBUMS_MISSIONS)
  for (const c of a.cartes) CARTE_VERS_ALBUM.set(c.id, a.id);

export interface OptionClubCoeur {
  album: string; albumNom: string; club: string; total: number;
}
export const OPTIONS_CLUB_COEUR: OptionClubCoeur[] = ALBUMS_MISSIONS.flatMap(a => {
  const parClub = new Map<string, number>();
  for (const c of a.cartes) parClub.set(c.club, (parClub.get(c.club) ?? 0) + 1);
  return [...parClub.entries()]
    .map(([club, total]) => ({ album: a.id, albumNom: a.nom, club, total }))
    .sort((x, y) => x.club.localeCompare(y.club, "fr"));
});
export const optionClubCoeur = (album: unknown, club: unknown) =>
  OPTIONS_CLUB_COEUR.find(o => o.album === album && o.club === club) ?? null;

// --- Serveur Mongo ---

export class ErreurMissions extends Error {
  statut: number;
  constructor(message: string, statut: number) { super(message); this.statut = statut; }
}

const indexPrets = new WeakMap<Db, Promise<void>>();
function assurerIndexMissions(db: Db): Promise<void> {
  let p = indexPrets.get(db);
  if (!p) {
    p = (async () => {
      await db.collection("missions_reclamations")
        .createIndex({ cle: 1 }, { unique: true });
      await db.collection("missions_profil")
        .createIndex({ email: 1, saison: 1 }, { unique: true });
    })().catch(() => { indexPrets.delete(db); });
    indexPrets.set(db, p);
  }
  return p;
}

interface Contexte {
  stats: StatsMissions;
  serie: EtatSerie;
  xp: number; xpActivite: number; xpMissions: number;
  clesReclamees: Set<string>;
  clubCoeur: (OptionClubCoeur & { possedees: number }) | null;
  meilleurAlbum: { album: string; nom: string; possedees: number; total: number } | null;
  soldeCoins: number; soldePoints: number;
}

const nombre = (v: unknown): number =>
  typeof v === "number" && Number.isFinite(v) ? Math.max(0, v) : 0;

async function chargerContexte(db: Db, email: string, maintenant: Date): Promise<Contexte> {
  await assurerIndexMissions(db);
  const debutSaison = debutSaisonPass();
  const bornesSemaine = bornesSemaineParis(maintenant);
  const debutJour = instantMinuitParis(jourParis(maintenant));
  const [packs, parties, exemplaires, reclamations, profil, soldeCoins, soldePts] =
    await Promise.all([
      db.collection("packs").find(
        { email, date: { $gte: debutSaison } },
        { projection: { date: 1, quantite: 1, saison: 1 } }).toArray(),
      // parties.date = création de la partie (fin pour les duels) :
      // même convention que les missions du pass premium existant.
      db.collection("parties").find(
        { email, terminee: true, date: { $gte: debutSaison } },
        { projection: { date: 1, jeu: 1 } }).toArray(),
      db.collection("exemplaires").find({ email },
        { projection: { carteId: 1, nombre: 1, saison: 1 } }).toArray(),
      db.collection("missions_reclamations").find({ email, saison: SAISON_ACTUELLE }).toArray(),
      db.collection("missions_profil").findOne({ email, saison: SAISON_ACTUELLE }),
      assurerPortefeuille(db, email),
      soldePoints(db, email),
    ]);

  const packsSaison = packs.filter(d => !d.saison || d.saison === SAISON_ACTUELLE);
  const comptePacks = (depuis: Date) => packsSaison
    .filter(d => new Date(d.date) >= depuis)
    .reduce((s, d) => s + Math.max(1, nombre(d.quantite) || 1), 0);
  const compteParties = (depuis: Date, filtre: (jeu: string) => boolean) =>
    parties.filter(d => new Date(d.date) >= depuis && filtre(String(d.jeu ?? ""))).length;
  const estDuel = (jeu: string) => jeu === "duel";
  const estMiniJeu = (jeu: string) => jeu !== "duel";

  const possedees = new Set(exemplaires
    .filter(d => (!d.saison || d.saison === SAISON_ACTUELLE) && nombre(d.nombre) > 0)
    .map(d => String(d.carteId)));
  let meilleurAlbum: Contexte["meilleurAlbum"] = null;
  for (const a of ALBUMS_MISSIONS) {
    const n = a.cartes.filter(c => possedees.has(c.id)).length;
    if (!meilleurAlbum || n / a.cartes.length
        > meilleurAlbum.possedees / meilleurAlbum.total)
      meilleurAlbum = { album: a.id, nom: a.nom, possedees: n, total: a.cartes.length };
  }
  const option = profil ? optionClubCoeur(profil.album, profil.club) : null;
  const clubCoeur = option ? { ...option,
    possedees: ALBUMS_MISSIONS.find(a => a.id === option.album)!.cartes
      .filter(c => c.club === option.club && possedees.has(c.id)).length } : null;

  const joursActifs = new Set<string>();
  for (const d of [...packsSaison, ...parties])
    if (d.date) joursActifs.add(jourParis(new Date(d.date)));
  // Réclamer une mission rend le jour actif ; le bonus de série lui-même
  // ne prolonge pas la série (sinon il s'auto-entretiendrait).
  for (const r of reclamations)
    if (r.date && r.id !== ID_SERIE) joursActifs.add(jourParis(new Date(r.date)));

  const xpActivite = xpDepuisActivite({
    packs: comptePacks(debutSaison),
    miniJeux: compteParties(debutSaison, estMiniJeu),
    duels: compteParties(debutSaison, estDuel),
  });
  const xpMissions = reclamations.reduce((s, r) => s + nombre(r.xp), 0);

  return {
    stats: {
      packsJour: comptePacks(debutJour),
      miniJeuxJour: compteParties(debutJour, estMiniJeu),
      partiesJour: compteParties(debutJour, () => true),
      packsSemaine: comptePacks(bornesSemaine.debut),
      miniJeuxSemaine: compteParties(bornesSemaine.debut, estMiniJeu),
      duelsSemaine: compteParties(bornesSemaine.debut, estDuel),
      cartesCollection: possedees.size,
      albumPourcent: meilleurAlbum
        ? Math.floor((meilleurAlbum.possedees / meilleurAlbum.total) * 100) : 0,
      clubCoeurPourcent: clubCoeur
        ? Math.floor((clubCoeur.possedees / clubCoeur.total) * 100) : null,
    },
    serie: calculerSerie(joursActifs, jourParis(maintenant)),
    xp: xpActivite + xpMissions, xpActivite, xpMissions,
    clesReclamees: new Set(reclamations.map(r => String(r.cle))),
    clubCoeur, meilleurAlbum, soldeCoins, soldePoints: soldePts,
  };
}

export type EtatMission = "a-recuperer" | "recupere" | "en-cours"
  | "connexion-requise" | "club-a-choisir";

function ligneDef(def: DefMission, ctx: Contexte | null, email: string,
  maintenant: Date) {
  const periode = periodeMission(def, maintenant);
  const progression = ctx ? progressionMission(def, ctx.stats) : null;
  let etat: EtatMission;
  if (!ctx) etat = "connexion-requise";
  else if (ctx.clesReclamees.has(cleMission(email, def.id, periode))) etat = "recupere";
  else if (progression === null) etat = "club-a-choisir";
  else if (progression >= def.objectif) etat = "a-recuperer";
  else etat = "en-cours";
  return { id: def.id, rythme: def.rythme, titre: def.titre,
    description: def.description, objectif: def.objectif, unite: def.unite,
    progression: progression === null ? null
      : Math.min(progression, def.objectif),
    recompense: { ...def.recompense, libelle: libelleRecompenseMission(def.recompense) },
    xp: def.xp, periode, etat };
}

function construireEtat(ctx: Contexte | null, email: string, maintenant: Date) {
  const quotidiennes = DEFS_QUOTIDIENNES.map(d => ligneDef(d, ctx, email, maintenant));
  const hebdomadaires = DEFS_HEBDOMADAIRES.map(d => ligneDef(d, ctx, email, maintenant));
  const objectifs = DEFS_OBJECTIFS.map(d => ligneDef(d, ctx, email, maintenant));
  const serie = ctx?.serie ?? calculerSerie([], jourParis(maintenant));
  const jalonAReclamer = ctx
    ? serie.jalons.find(j => !ctx.clesReclamees.has(cleMission(email, ID_SERIE, j)))
      ?? null
    : null;
  const passXp = niveauDepuisXp(ctx?.xp ?? 0);
  const niveaux = DEFS_NIVEAUX_PASS.map(n => {
    let etat: EtatMission | "verrouille";
    if (!ctx) etat = "connexion-requise";
    else if (ctx.clesReclamees.has(cleMission(email, idNiveauPass(n.niveau), SAISON_ACTUELLE)))
      etat = "recupere";
    else if (passXp.xp >= n.xpRequise) etat = "a-recuperer";
    else etat = "verrouille";
    return { niveau: n.niveau, xpRequise: n.xpRequise,
      recompense: { ...n.recompense, libelle: libelleRecompenseMission(n.recompense) },
      premiumCosmetique: n.premiumCosmetique, etat };
  });
  const aRecuperer = [...quotidiennes, ...hebdomadaires, ...objectifs]
      .filter(d => d.etat === "a-recuperer").length
    + niveaux.filter(n => n.etat === "a-recuperer").length
    + (jalonAReclamer ? 1 : 0);
  return {
    connecte: !!ctx,
    saison: SAISON_ACTUELLE,
    jour: jourParis(maintenant),
    semaineDu: lundiSemaineParis(maintenant),
    soldeCoins: ctx?.soldeCoins ?? 0,
    soldePoints: ctx?.soldePoints ?? 0,
    quotidiennes, hebdomadaires, objectifs,
    totalCoinsQuotidiennes: DEFS_QUOTIDIENNES
      .reduce((s, d) => s + (d.recompense.type === "coins" ? d.recompense.montant : 0), 0),
    serie: { ...serie, bonusJours: SERIE_BONUS_JOURS, id: ID_SERIE,
      recompense: { ...RECOMPENSE_SERIE, libelle: libelleRecompenseMission(RECOMPENSE_SERIE) },
      xp: XP_SERIE, jalonAReclamer,
      etat: (!ctx ? "connexion-requise"
        : jalonAReclamer ? "a-recuperer" : "en-cours") as EtatMission },
    clubCoeur: { choisi: ctx?.clubCoeur ?? null, options: OPTIONS_CLUB_COEUR },
    meilleurAlbum: ctx?.meilleurAlbum ?? null,
    cartesCollection: ctx?.stats.cartesCollection ?? null,
    pass: { ...passXp, xpActivite: ctx?.xpActivite ?? 0,
      xpMissions: ctx?.xpMissions ?? 0, niveaux,
      niveauxTotal: NIVEAUX_PASS_SAISON,
      premiumEnPreparation: true, xpAchetable: false },
    aRecuperer,
  };
}

export async function etatMissions(db: Db, email: string, maintenant = new Date()) {
  return construireEtat(await chargerContexte(db, email, maintenant), email, maintenant);
}
// Catalogue public (visiteur non connecté) : définitions et récompenses
// annoncées, aucun état personnel.
export function catalogueMissions(maintenant = new Date()) {
  return construireEtat(null, "", maintenant);
}

async function crediterRecompense(db: Db, email: string,
  recompense: RecompenseMission, libelle: string, cle: string,
  maintenant: Date): Promise<void> {
  if (recompense.type === "coins") {
    await crediterCoins(db, email, recompense.montant, "missions", libelle, cle);
  } else if (recompense.type === "points") {
    await crediterPoints(db, email, recompense.montant, "missions", cle, libelle);
  } else {
    // Pack bonus / album : stock commun existant. consommes: 0 dès
    // l'insertion pour que le pack se garde jusqu'à ouverture (même
    // convention que le pass premium).
    if (!await db.collection("bonus_packs").findOne({ cle }))
      await db.collection("bonus_packs").insertOne({
        email, nombre: recompense.montant, consommes: 0,
        source: "missions", typeRecompense: recompense.type, cle,
        date: maintenant,
      });
  }
}

interface Cible {
  id: string; periode: string; recompense: RecompenseMission;
  xp: number; libelle: string;
}
// Résout et revérifie l'éligibilité côté serveur, jamais depuis le client.
function resoudreCible(id: unknown, ctx: Contexte, email: string,
  maintenant: Date): Cible {
  const niveau = niveauPassDepuisId(id);
  if (niveau !== null) {
    const def = DEFS_NIVEAUX_PASS[niveau - 1];
    if (ctx.xp < def.xpRequise)
      throw new ErreurMissions(
        `Niveau ${niveau} pas encore atteint : ${ctx.xp}/${def.xpRequise} XP.`, 409);
    return { id: idNiveauPass(niveau), periode: SAISON_ACTUELLE,
      recompense: def.recompense, xp: 0,
      libelle: `Pass de saison niveau ${niveau}` };
  }
  if (id === ID_SERIE) {
    const jalon = ctx.serie.jalons.find(
      j => !ctx.clesReclamees.has(cleMission(email, ID_SERIE, j)));
    if (!jalon)
      throw new ErreurMissions(
        `Bonus de série pas encore débloqué : ${ctx.serie.serie} jour(s) actif(s) de suite, bonus au ${SERIE_BONUS_JOURS}e jour.`, 409);
    return { id: ID_SERIE, periode: jalon, recompense: RECOMPENSE_SERIE,
      xp: XP_SERIE, libelle: `Série de ${SERIE_BONUS_JOURS} jours actifs` };
  }
  const def = defMissionParId(id);
  if (!def) throw new ErreurMissions("Mission inconnue.", 404);
  const progression = progressionMission(def, ctx.stats);
  if (progression === null)
    throw new ErreurMissions("Choisis d'abord ton club de cœur.", 409);
  if (progression < def.objectif)
    throw new ErreurMissions(
      `Pas encore terminé : ${Math.min(progression, def.objectif)}/${def.objectif} ${def.unite}.`, 409);
  return { id: def.id, periode: periodeMission(def, maintenant),
    recompense: def.recompense, xp: def.xp,
    libelle: `Mission : ${def.titre.toLowerCase()}` };
}

// Réclame une mission / un objectif / le bonus de série / un niveau du
// pass. Idempotent : rejouer la même réclamation ne crédite jamais
// deux fois (clé unique, crédit porteur de la même clé).
export async function recupererMission(db: Db, email: string, id: unknown,
  maintenant = new Date()) {
  const ctx = await chargerContexte(db, email, maintenant);
  const cible = resoudreCible(id, ctx, email, maintenant);
  const cle = cleMission(email, cible.id, cible.periode);
  const reponse = (deja: boolean, repris = false) => ({
    ok: true, deja, repris, id: cible.id,
    recompense: { ...cible.recompense,
      libelle: libelleRecompenseMission(cible.recompense) },
    xpGagnee: deja ? 0 : cible.xp,
  });
  try {
    await db.collection("missions_reclamations").insertOne({
      cle, email, saison: SAISON_ACTUELLE, id: cible.id,
      periode: cible.periode, xp: cible.xp,
      recompense: cible.recompense, etat: "en-cours", date: maintenant,
    });
  } catch {
    // Déjà réclamé. Si un crédit précédent n'avait pas abouti (état
    // « en-cours » depuis plus d'une minute), on le termine : chaque
    // crédit porte la même clé, donc sans doublon.
    const existante = await db.collection("missions_reclamations").findOne({ cle });
    const age = existante?.date
      ? maintenant.getTime() - new Date(existante.date).getTime() : 0;
    if (existante && existante.etat !== "credite" && age > 60 * 1000) {
      await crediterRecompense(db, email, cible.recompense, cible.libelle, cle, maintenant);
      await db.collection("missions_reclamations").updateOne({ cle },
        { $set: { etat: "credite", maj: maintenant } });
      return reponse(false, true);
    }
    return reponse(true);
  }
  try {
    await crediterRecompense(db, email, cible.recompense, cible.libelle, cle, maintenant);
  } catch (e) {
    await db.collection("missions_reclamations").deleteOne({ cle }).catch(() => {});
    throw e;
  }
  await db.collection("missions_reclamations").updateOne({ cle },
    { $set: { etat: "credite", maj: new Date() } });
  return reponse(false);
}

export async function toutRecupererMissions(db: Db, email: string,
  maintenant = new Date()) {
  const etat = await etatMissions(db, email, maintenant);
  const ids = [...etat.quotidiennes, ...etat.hebdomadaires, ...etat.objectifs]
    .filter(d => d.etat === "a-recuperer").map(d => d.id);
  if (etat.serie.etat === "a-recuperer") ids.push(ID_SERIE);
  for (const n of etat.pass.niveaux)
    if (n.etat === "a-recuperer") ids.push(idNiveauPass(n.niveau));
  const recuperes = [];
  for (const id of ids) {
    const r = await recupererMission(db, email, id, maintenant);
    if (!r.deja) recuperes.push({ id: r.id, recompense: r.recompense, xpGagnee: r.xpGagnee });
  }
  return { ok: true, recuperes };
}

// Club de cœur : choix du joueur parmi les clubs des albums à boosters.
// Modifiable ; les récompenses d'objectifs restent une fois par saison
// et par palier, quel que soit le club choisi ensuite.
export async function choisirClubCoeur(db: Db, email: string,
  album: unknown, club: unknown, maintenant = new Date()) {
  const option = optionClubCoeur(album, club);
  if (!option)
    throw new ErreurMissions("Club inconnu : choisis un club de la liste.", 400);
  await assurerIndexMissions(db);
  await db.collection("missions_profil").updateOne(
    { email, saison: SAISON_ACTUELLE },
    { $set: { email, saison: SAISON_ACTUELLE, album: option.album,
        club: option.club, maj: maintenant } },
    { upsert: true });
  return { ok: true, clubCoeur: option };
}
