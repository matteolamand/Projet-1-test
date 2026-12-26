// Refonte « Qui suis-je ? » (2026-12-26, demandes Matteo) : joueurs variés,
// quatre réponses plausibles et pénalité au lieu de perdre au premier faux.
// Les indices sont formulés à la première personne et changent d'une manche à
// l'autre : club porté, nationalité, moment important, coéquipier déduit d'une
// période commune réelle, statistiques, parcours... Le club de départ n'est
// qu'un indice possible parmi d'autres, jamais l'ouverture systématique.
// Logique pure, testable ; l'état vit côté serveur dans la partie Mongo.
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
  etapes: { club: string; annees?: string; matchs?: number; buts?: number }[];
  star: boolean;
}

export const ESSAIS_MAX = 4; // les 4 choix peuvent être essayés
export const POINTS_MANCHE = 100;
export const COUT_INDICE = 12; // par indice supplémentaire
export const PENALITE_ESSAI = 25; // par mauvaise réponse (Matteo : 100 → 75 → 50 → 25)
export const POINTS_MIN_MANCHE = 25; // plancher, même avec des indices payants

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
      etapes: info.carriere,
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
      etapes: existant?.etapes ?? c.clubs.map(club => ({ club })),
      star: true,
    });
  }
  return [...parNom.values()];
}

export const POOL_QUI_SUIS_JE: JoueurMystere[] = construirePool();

export interface IndiceQuiSuisJe {
  type: string;
  titre: string;
  texte: string;
}

interface CandidatIndice extends IndiceQuiSuisJe {
  revelation: number; // 1 = générique, 4 = presque la réponse
}

const choisir = <T,>(valeurs: T[], aleatoire: () => number): T =>
  valeurs[Math.min(valeurs.length - 1, Math.floor(aleatoire() * valeurs.length))];

const ALIAS_CLUBS: Record<string, string> = {
  "paris sg": "paris saint germain",
  "psg": "paris saint germain",
  "milan": "ac milan",
  "inter": "inter milan",
  "dortmund": "borussia dortmund",
  "roma": "as roma",
  "bayern": "bayern munich",
  "barca": "fc barcelone",
  "barcelona": "fc barcelone",
  "atletico": "atletico de madrid",
  "atletico madrid": "atletico de madrid",
  "man city": "manchester city",
  "man united": "manchester united",
  "spurs": "tottenham",
  "tottenham hotspur": "tottenham",
  "wolves": "wolverhampton",
  "newcastle united": "newcastle",
  "sporting": "sporting cp",
  "benfica lisbon": "benfica",
  "porto": "fc porto",
  "ajax amsterdam": "ajax",
  "psv": "psv eindhoven",
  "leverkusen": "bayer leverkusen",
  "frankfurt": "eintracht frankfurt",
  "eintracht francfort": "eintracht frankfurt",
};

const clubCanonique = (club: string) => {
  const n = norm(club).replace(/^(fc|ac|as|sc|rc|cd|ud|sd) /, "").trim();
  return ALIAS_CLUBS[n] ?? ALIAS_CLUBS[norm(club)] ?? n;
};

function periode(annees?: string): { debut: number; fin: number } | null {
  if (!annees) return null;
  const anneesTrouvees = annees.match(/\d{4}/g)?.map(Number) ?? [];
  if (!anneesTrouvees.length) return null;
  return {
    debut: anneesTrouvees[0],
    fin: anneesTrouvees[1] ?? (/[–-]\s*$/.test(annees.trim()) ? 2026 : anneesTrouvees[0]),
  };
}

// Période effective d'une étape : une fiche ancienne peut laisser une période
// ouverte (« 2011– ») alors qu'un club suivant daté prouve qu'elle s'est
// terminée avant. On borne alors la fin au début de l'étape suivante datée.
function periodeEtape(
  joueur: JoueurMystere,
  index: number,
): { debut: number; fin: number } | null {
  const p = periode(joueur.etapes[index]?.annees);
  if (!p) return null;
  const suivante = joueur.etapes.slice(index + 1)
    .map(e => periode(e.annees)).find((x): x is { debut: number; fin: number } => !!x);
  return suivante && suivante.debut > p.debut
    ? { debut: p.debut, fin: Math.min(p.fin, suivante.debut) }
    : p;
}

// Un coéquipier n'est affirmé que si les deux joueurs ont une période datée
// commune dans le même club, sans autre club pendant le cœur de cette période
// (ce qui écarte notamment les prêts où le club d'origine reste dans la fiche).
function coequipierDeduit(
  cible: JoueurMystere,
  aleatoire: () => number,
  nomsExclus: Set<string>,
): { nom: string; club: string } | null {
  const candidats: { nom: string; club: string; score: number }[] = [];
  for (const [indexCible, etape] of cible.etapes.entries()) {
    const pCible = periodeEtape(cible, indexCible);
    if (!pCible || etape.matchs === 0) continue;
    for (const autre of POOL_QUI_SUIS_JE) {
      if (autre.nom === cible.nom || nomsExclus.has(norm(autre.nom))) continue;
      for (const [indexAutre, etapeAutre] of autre.etapes.entries()) {
        if (clubCanonique(etapeAutre.club) !== clubCanonique(etape.club)) continue;
        const pAutre = periodeEtape(autre, indexAutre);
        if (!pAutre || etapeAutre.matchs === 0) continue;
        const debutCommun = Math.max(pCible.debut, pAutre.debut);
        const finCommune = Math.min(pCible.fin, pAutre.fin);
        if (debutCommun >= finCommune) continue;
        const ailleurs = (joueur: JoueurMystere) => joueur.etapes.some((e, index) => {
          if (clubCanonique(e.club) === clubCanonique(etape.club)) return false;
          const p = periodeEtape(joueur, index);
          return !!p && p.debut < finCommune && p.fin > debutCommun;
        });
        if (ailleurs(cible) || ailleurs(autre)) continue;
        candidats.push({
          nom: autre.nom,
          club: etape.club,
          score: (autre.star ? 30 : 0) + (finCommune - debutCommun) * 4 + aleatoire() * 18,
        });
      }
    }
  }
  if (!candidats.length) return null;
  candidats.sort((a, b) => b.score - a.score);
  const meilleur = choisir(candidats.slice(0, Math.min(8, candidats.length)), aleatoire);
  return { nom: meilleur.nom, club: meilleur.club };
}

function candidatsIndices(
  j: JoueurMystere,
  aleatoire: () => number,
  nomsExclus: Set<string>,
): CandidatIndice[] {
  const candidats: CandidatIndice[] = [];
  const ajouter = (type: string, titre: string, texte: string, revelation: number) => {
    if (!texte.includes(j.nom)) candidats.push({ type, titre, texte, revelation });
  };
  const anneeNaissance = j.dateNaissance ? Number(j.dateNaissance.slice(0, 4)) : null;
  const clubsUniques = [...new Map(j.clubs.map(club => [clubCanonique(club), club])).values()];

  if (j.nationalite && !j.nationalite.includes("non précisée")) {
    ajouter("nationalite", "Nationalité", choisir([
      `Ma nationalité : ${j.nationalite}.`,
      `Je défends les couleurs de mon pays : ${j.nationalite}.`,
      `Côté sélection, je suis lié à ce pays : ${j.nationalite}.`,
    ], aleatoire), 1.4);
  }

  if (j.poste && !j.poste.includes("non précisé")) {
    ajouter("poste", "Poste", choisir([
      `Je joue comme ${j.poste.toLowerCase()}.`,
      `Mon poste de prédilection : ${j.poste.toLowerCase()}.`,
      `Sur le terrain, on me place surtout comme ${j.poste.toLowerCase()}.`,
    ], aleatoire), 1);
  }

  if (anneeNaissance || j.taille) {
    const details = [
      anneeNaissance ? `mon année de naissance est ${anneeNaissance}` : "",
      j.taille ? `je mesure ${j.taille}` : "",
    ].filter(Boolean).join(" et ");
    ajouter("epoque", "Époque", `Petit indice sur mon profil : ${details}.`, 1.2);
  }

  // Un ou deux clubs tirés dans le parcours, pas forcément le premier.
  const etapesMelangees = melanger(j.etapes.map((etape, index) => ({ etape, index })), aleatoire);
  const clubsDejaCites = new Set<string>();
  for (const { etape, index } of etapesMelangees) {
    if (clubsDejaCites.size >= 2) break;
    const cle = clubCanonique(etape.club);
    if (clubsDejaCites.has(cle)) continue;
    clubsDejaCites.add(cle);
    const p = periodeEtape(j, index);
    const quand = p ? (p.debut === p.fin ? ` en ${p.debut}` : ` entre ${p.debut} et ${p.fin >= 2026 ? "aujourd'hui" : p.fin}`) : "";
    ajouter("club", "Un de mes clubs", choisir([
      `J'ai joué à ${etape.club}${quand}.`,
      `J'ai porté le maillot de ${etape.club}${quand}.`,
      `Je suis passé par ${etape.club}${quand}.`,
      `Dans mon parcours, il y a eu ${etape.club}${quand}.`,
    ], aleatoire), 2);
  }

  // Le départ reste possible, mais seulement dans une minorité de manches.
  if (aleatoire() < 0.32) {
    const premier = j.etapes[0] ?? { club: j.clubs[0], annees: j.annees?.[0] };
    const p = periodeEtape(j, 0);
    const ageDepart = p && anneeNaissance ? p.debut - anneeNaissance : null;
    ajouter("depart", "Mes débuts", ageDepart != null && ageDepart <= 19
      ? `J'ai débuté très jeune à ${premier.club}${p ? ` en ${p.debut}` : ""}.`
      : choisir([
          `Mon premier club connu est ${premier.club}${p ? `, à partir de ${p.debut}` : ""}.`,
          `J'ai commencé ma carrière à ${premier.club}${p ? ` en ${p.debut}` : ""}.`,
        ], aleatoire), 2.1);
  }

  if (clubsUniques.length >= 3) {
    ajouter("nombre-clubs", "Parcours", choisir([
      `Mon parcours compte ${clubsUniques.length} clubs différents.`,
      `J'ai connu ${clubsUniques.length} clubs différents dans ma carrière.`,
    ], aleatoire), 1.1);
  }

  const clubRevenu = clubsUniques.find(club =>
    j.clubs.filter(c => clubCanonique(c) === clubCanonique(club)).length > 1);
  if (clubRevenu) {
    ajouter("retour", "Retour", choisir([
      `Je suis revenu à ${clubRevenu} après l'avoir quitté.`,
      `J'ai porté le maillot de ${clubRevenu} lors de deux passages différents.`,
    ], aleatoire), 2.4);
  }

  const etapeLongue = j.etapes
    .map((etape, index) => ({ etape, p: periodeEtape(j, index) }))
    .filter((x): x is { etape: typeof x.etape; p: { debut: number; fin: number } } => !!x.p && x.p.fin - x.p.debut >= 4)
    .sort((a, b) => (b.p.fin - b.p.debut) - (a.p.fin - a.p.debut))[0];
  if (etapeLongue) {
    ajouter("longevite", "Longévité", choisir([
      `Je suis resté à ${etapeLongue.etape.club} de ${etapeLongue.p.debut} à ${etapeLongue.p.fin >= 2026 ? "aujourd'hui" : etapeLongue.p.fin}.`,
      `J'ai passé plusieurs saisons à ${etapeLongue.etape.club}, de ${etapeLongue.p.debut} à ${etapeLongue.p.fin >= 2026 ? "aujourd'hui" : etapeLongue.p.fin}.`,
    ], aleatoire), 2.3);
  }

  const etapesStats = j.etapes.filter(e => e.matchs != null);
  if (etapesStats.length) {
    const parButs = [...etapesStats].sort((a, b) => (b.buts ?? -1) - (a.buts ?? -1))[0];
    const parMatchs = [...etapesStats].sort((a, b) => (b.matchs ?? 0) - (a.matchs ?? 0))[0];
    const etape = parButs.buts != null && parButs.buts >= 10 && aleatoire() < 0.65 ? parButs : parMatchs;
    ajouter("statistique", "Statistique", etape.buts != null && etape.buts >= 10
      ? choisir([
          `J'ai marqué ${etape.buts} buts en ${etape.matchs} matchs connus avec ${etape.club}.`,
          `Avec ${etape.club}, mes statistiques connues affichent ${etape.buts} buts en ${etape.matchs} matchs.`,
        ], aleatoire)
      : choisir([
          `J'ai disputé ${etape.matchs} matchs connus avec ${etape.club}.`,
          `On me connaît ${etape.matchs} matchs sous le maillot de ${etape.club}.`,
        ], aleatoire), 2.7);
  }

  if (j.faitMarquant) {
    ajouter("moment", "Moment important", choisir([
      `Un moment important de ma carrière : ${j.faitMarquant}.`,
      `On retient notamment ceci de mon parcours : ${j.faitMarquant}.`,
      `Un fait qui a marqué ma carrière : ${j.faitMarquant}.`,
    ], aleatoire), 3);
  }

  const coequipier = coequipierDeduit(j, aleatoire, nomsExclus);
  if (coequipier) {
    ajouter("coequipier", "Coéquipier", choisir([
      `J'ai joué avec ${coequipier.nom} à ${coequipier.club}.`,
      `À ${coequipier.club}, j'ai eu ${coequipier.nom} comme coéquipier.`,
      `Je partageais le vestiaire de ${coequipier.club} avec ${coequipier.nom}.`,
    ], aleatoire), 2.8);
  }

  if (j.clubs.length >= 3) {
    const debut = Math.floor(aleatoire() * (j.clubs.length - 2));
    const sequence = j.clubs.slice(debut, debut + 3);
    ajouter("parcours", "Parcours", choisir([
      `Dans mon parcours, on retrouve ${sequence.join(", puis ")} — dans cet ordre.`,
      `Je suis passé successivement par ${sequence.join(", puis ")}.`,
    ], aleatoire), 3.2);
  }

  const initiales = j.nom.split(/\s+/).map(m => m[0]).join(". ") + ".";
  ajouter("final", "Dernier indice",
    `Mon dernier club connu est ${j.clubs[j.clubs.length - 1]}. Mes initiales sont ${initiales}`, 4);
  return candidats;
}

/**
 * Six ou sept indices tirés parmi les types disponibles, dans un ordre qui
 * change à chaque manche tout en allant globalement du générique au précis.
 * Le premier indice est gratuit ; chaque suivant coûte COUT_INDICE points.
 */
export function indicesJoueur(
  j: JoueurMystere,
  aleatoire: () => number = Math.random,
  nomsExclus: string[] = [],
): IndiceQuiSuisJe[] {
  const candidats = candidatsIndices(j, aleatoire, new Set(nomsExclus.map(norm)));
  const final = candidats.find(c => c.type === "final");
  const autres = candidats
    .filter(c => c.type !== "final")
    .map(c => ({ candidat: c, score: c.revelation * 10 + aleatoire() * 15 }))
    .sort((a, b) => a.score - b.score)
    .map(({ candidat }) => candidat);

  // Ouverture tirée parmi plusieurs types (pondérée vers le générique, sans
  // exclure un club, un moment ou un coéquipier) pour ne pas répéter la même
  // première question à chaque manche.
  const poidsOuverture: Record<string, number> = {
    poste: 3, nationalite: 3, epoque: 2.5, "nombre-clubs": 2, club: 3,
    depart: 1, retour: 1, longevite: 1, statistique: 0.8, coequipier: 0.8, moment: 0.7,
  };
  const ouverture = autres
    .filter(c => poidsOuverture[c.type])
    .map(c => ({ candidat: c, cle: Math.pow(Math.max(aleatoire(), 1e-9), 1 / poidsOuverture[c.type]) }))
    .sort((a, b) => b.cle - a.cle)[0]?.candidat;
  const selection: CandidatIndice[] = ouverture ? [ouverture] : [];
  const parType = new Map<string, number>();
  if (ouverture) parType.set(ouverture.type, 1);
  for (const candidat of autres) {
    if (candidat === ouverture) continue;
    if (selection.length >= 6) break;
    const deja = parType.get(candidat.type) ?? 0;
    if (deja >= (candidat.type === "club" ? 2 : 1)) continue;
    selection.push(candidat);
    parType.set(candidat.type, deja + 1);
  }
  // Réserver une place tardive à un indice « signature » quand les données le
  // permettent : moment important, coéquipier, statistique ou parcours précis.
  const signatures = autres.filter(c =>
    ["moment", "coequipier", "statistique", "parcours"].includes(c.type) && !selection.includes(c));
  if (signatures.length && aleatoire() < 0.88) {
    const signature = choisir(signatures, aleatoire);
    if (selection.length >= 6) selection[selection.length - 1] = signature;
    else selection.push(signature);
  }
  // Garantir au moins un indice de club et un indice qui n'en parle pas.
  if (!selection.some(c => ["club", "depart", "parcours", "retour", "longevite"].includes(c.type))) {
    const club = autres.find(c => c.type === "club" && !selection.includes(c));
    if (club) selection[selection.length - 1] = club;
  }
  if (!selection.some(c => !["club", "depart", "parcours", "retour", "longevite"].includes(c.type))) {
    const autre = autres.find(c => !["club", "depart", "parcours", "retour", "longevite"].includes(c.type) && !selection.includes(c));
    if (autre) selection[selection.length - 1] = autre;
  }
  // Pas de tri strict par révélation : l'ordre déjà pondéré par le score
  // (révélation + aléa) fait varier l'ouverture tout en restant progressif.
  const resultat = final ? [...selection, final] : selection;
  return resultat.map(({ type, titre, texte }) => ({ type, titre, texte }));
}

export function pointsPotentiels(indicesReveles: number, essaisRates: number): number {
  return Math.max(POINTS_MIN_MANCHE,
    POINTS_MANCHE - COUT_INDICE * Math.max(0, indicesReveles - 1) - PENALITE_ESSAI * essaisRates);
}

const ALIAS_NATIONALITES: Record<string, string> = {
  "the netherlands": "pays bas",
  "netherlands": "pays bas",
  "holland": "pays bas",
  "czechia": "tchequie",
  "republique tcheque": "tchequie",
  "usa": "etats unis",
  "united states": "etats unis",
};

const nationaliteCanonique = (nationalite: string) => {
  const n = norm(nationalite);
  return ALIAS_NATIONALITES[n] ?? n;
};

function famillePoste(poste: string): string {
  const p = norm(poste);
  if (p.includes("gardien") || p.includes("goalkeeper")) return "gardien";
  if (p.includes("defenseur") || p.includes("defender") || p.includes("back")) return "defense";
  if (p.includes("milieu") || p.includes("midfield")) return "milieu";
  if (
    p.includes("attaquant") || p.includes("avant centre") || p.includes("ailier") ||
    p.includes("wing") || p.includes("attacker") || p.includes("forward") || p.includes("striker")
  ) return "attaque";
  return p;
}

const anneeNaissance = (j: JoueurMystere) =>
  j.dateNaissance ? Number(j.dateNaissance.slice(0, 4)) : null;

function scorePlausibilite(cible: JoueurMystere, candidat: JoueurMystere): number {
  let score = 0;
  if (norm(candidat.poste) === norm(cible.poste)) score += 72;
  else if (famillePoste(candidat.poste) === famillePoste(cible.poste)) score += 48;

  if (nationaliteCanonique(candidat.nationalite) === nationaliteCanonique(cible.nationalite)) score += 32;

  const anneeCible = anneeNaissance(cible);
  const anneeCandidat = anneeNaissance(candidat);
  if (anneeCible && anneeCandidat) {
    const ecart = Math.abs(anneeCible - anneeCandidat);
    if (ecart <= 2) score += 26;
    else if (ecart <= 5) score += 19;
    else if (ecart <= 10) score += 11;
    else if (ecart <= 15) score += 4;
  } else {
    score += 5;
  }

  const clubsCible = new Set(cible.clubs.map(norm));
  const clubsCommuns = candidat.clubs.filter(club => clubsCible.has(norm(club))).length;
  score += Math.min(36, clubsCommuns * 18);
  if (norm(candidat.clubs[0]) === norm(cible.clubs[0])) score += 12;
  if (norm(candidat.clubs[candidat.clubs.length - 1]) === norm(cible.clubs[cible.clubs.length - 1])) score += 8;
  if (candidat.star === cible.star) score += 6;
  return score;
}

function melanger<T>(valeurs: T[], aleatoire: () => number): T[] {
  const copie = [...valeurs];
  for (let i = copie.length - 1; i > 0; i--) {
    const j = Math.floor(aleatoire() * (i + 1));
    [copie[i], copie[j]] = [copie[j], copie[i]];
  }
  return copie;
}

/**
 * Quatre réponses générées côté serveur : la bonne et trois leurres proches
 * (poste, nationalité, époque et clubs). Le petit aléa évite de toujours
 * proposer les mêmes leurres, sans faire entrer de joueurs hors sujet.
 */
export function choixReponses(
  cible: JoueurMystere,
  aleatoire: () => number = Math.random,
  exclusions: string[] = [],
): string[] {
  const exclus = new Set([cible.nom, ...exclusions].map(norm));
  const leurres = POOL_QUI_SUIS_JE
    .filter(j => !exclus.has(norm(j.nom)))
    .map(j => ({ joueur: j, score: scorePlausibilite(cible, j) + aleatoire() * 14 }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ joueur }) => joueur.nom);
  return melanger([cible.nom, ...leurres], aleatoire);
}

// Réponse libre tolérante conservée pour les parties déjà commencées avant
// le retour aux quatre choix : nom complet ou nom de famille, sans accents.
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
