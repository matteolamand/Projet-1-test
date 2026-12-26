// Refonte « Qui suis-je ? » (2026-12-26, demande Matteo) : principe conservé,
// mais joueurs plus variés/difficiles, indices progressifs variés (pas que
// club après club, départ très jeune d'abord), 3 essais par manche avec
// pénalité au lieu de perdre au premier faux. Logique pure, testable ;
// l'état (indices révélés, essais) vit côté serveur dans la partie Mongo.
import { CARRIERES } from "./carrieres";
import { FAITS_MARQUANTS } from "./faits-marquants";
import { INFOS_JOUEURS } from "./infos-joueurs";

export interface JoueurMystere {
  nom: string;
  poste: string;
  nationalite: string;
  clubs: string[]; // ordre chronologique, premier = club de départ/formation
  annees?: string[];
  dateNaissance?: string;
  taille?: string;
  faitMarquant?: string;
  stats?: string; // matchs/buts connus, libellé honnête
  star: boolean;
}

export const ESSAIS_MAX = 3;
export const POINTS_MANCHE = 100;
export const COUT_INDICE = 12; // par indice supplémentaire
export const PENALITE_ESSAI = 15; // par mauvaise réponse
export const POINTS_MIN_MANCHE = 10;

const norm = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();

// Pool : stars de carrieres.ts + joueurs des fiches réelles (infos-joueurs,
// TheSportsDB en cache) avec carrière d'au moins 3 clubs — beaucoup moins
// évidents que les seules stars. Dédupliqué par nom normalisé, star prioritaire.
function construirePool(): JoueurMystere[] {
  const parNom = new Map<string, JoueurMystere>();
  for (const info of Object.values(INFOS_JOUEURS)) {
    if (!info.nomComplet || !info.carriere || info.carriere.length < 3) continue;
    const clubs = info.carriere.map(e => e.club);
    const avecStats = info.carriere.find(e => e.matchs != null);
    parNom.set(norm(info.nomComplet), {
      nom: info.nomComplet,
      poste: info.poste ?? "Poste non précisé",
      nationalite: info.nationalite ?? "Nationalité non précisée",
      clubs,
      annees: info.carriere.map(e => e.annees ?? ""),
      dateNaissance: info.dateNaissance,
      taille: info.taille,
      faitMarquant: info.faitMarquant,
      stats: avecStats
        ? `${avecStats.matchs} matchs${avecStats.buts != null ? ` et ${avecStats.buts} buts` : ""} connus avec ${avecStats.club}`
        : undefined,
      star: false,
    });
  }
  for (const c of CARRIERES) {
    const cle = norm(c.joueur);
    const existant = parNom.get(cle);
    parNom.set(cle, {
      nom: c.joueur, poste: c.poste, nationalite: c.nationalite, clubs: c.clubs,
      annees: existant?.annees, dateNaissance: existant?.dateNaissance,
      taille: existant?.taille, stats: existant?.stats,
      faitMarquant: FAITS_MARQUANTS[c.joueur] ?? existant?.faitMarquant,
      star: true,
    });
  }
  return [...parNom.values()];
}

export const POOL_QUI_SUIS_JE: JoueurMystere[] = construirePool();

// Indices progressifs variés, du plus dur au plus révélateur. Le premier est
// gratuit ; chaque suivant coûte COUT_INDICE points de score potentiel.
export function indicesJoueur(j: JoueurMystere): { titre: string; texte: string }[] {
  const indices: { titre: string; texte: string }[] = [];
  const anneeDepart = j.annees?.[0] ? ` (${j.annees[0]})` : "";
  indices.push({ titre: "Club de départ", texte: `J'ai débuté très jeune à ${j.clubs[0]}${anneeDepart}.` });
  const anneeNaissance = j.dateNaissance ? Number(j.dateNaissance.slice(0, 4)) : null;
  indices.push({
    titre: "Poste et époque",
    texte: `Je suis ${j.poste.toLowerCase()}${anneeNaissance ? `, né en ${anneeNaissance}` : ""}${j.taille ? `, ${j.taille}` : ""}.`,
  });
  indices.push({ titre: "Nationalité", texte: `Je suis ${j.nationalite}.` });
  const intermediaires = j.clubs.slice(1, -1);
  indices.push({
    titre: "Parcours",
    texte: intermediaires.length
      ? `Après mon club de départ, je suis passé par ${intermediaires.join(", puis ")} — dans cet ordre.`
      : `J'ai fait l'essentiel de ma carrière dans un seul club.`,
  });
  if (j.stats) indices.push({ titre: "Statistiques", texte: `On me connaît notamment ${j.stats}.` });
  if (j.faitMarquant) indices.push({ titre: "Fait marquant", texte: j.faitMarquant });
  const initiales = j.nom.split(/\s+/).map(m => m[0]).join(". ") + ".";
  indices.push({
    titre: "Dernier club et initiales",
    texte: `Mon dernier club connu : ${j.clubs[j.clubs.length - 1]}. Mes initiales : ${initiales}`,
  });
  return indices;
}

export function pointsPotentiels(indicesReveles: number, essaisRates: number): number {
  return Math.max(POINTS_MIN_MANCHE,
    POINTS_MANCHE - COUT_INDICE * Math.max(0, indicesReveles - 1) - PENALITE_ESSAI * essaisRates);
}

// Réponse libre tolérante : nom complet, nom de famille seul, sans accents.
export function reponseCorrecte(saisie: string, nom: string): boolean {
  const s = norm(saisie ?? "");
  if (!s) return false;
  const n = norm(nom);
  if (s === n) return true;
  const parties = n.split(" ");
  const nomFamille = parties[parties.length - 1];
  if (s === nomFamille && nomFamille.length >= 4) return true;
  // Prénom + nom dans le désordre, ou nom composé partiel significatif.
  return parties.length > 1 && s.split(" ").every(m => parties.includes(m)) && s.includes(nomFamille);
}

// 5 manches mélangées : 2 stars max, le reste joueurs moins évidents.
export function tirerManches(aleatoire: () => number = Math.random): JoueurMystere[] {
  const melanger = (a: JoueurMystere[]) => [...a].sort(() => aleatoire() - 0.5);
  const stars = melanger(POOL_QUI_SUIS_JE.filter(j => j.star));
  const autres = melanger(POOL_QUI_SUIS_JE.filter(j => !j.star));
  return melanger([...stars.slice(0, 2), ...autres.slice(0, 3)]);
}
