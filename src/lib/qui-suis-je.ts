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

export type ModeQuiSuisJe = "facile" | "intermediaire" | "difficile";
export interface ConfigModeQuiSuisJe {
  id: ModeQuiSuisJe;
  label: string;
  description: string;
  pointsManche: number;
  penaliteEssai: number;
  coutIndice: number;
  pointsMinManche: number;
  seuilPack1: number;
  seuilPack2: number;
  coinsDiviseur: number;
  seuilPointsCommuns: number;
  pointsCommuns: number;
}
// Trois niveaux inspirés des questionnaires foot classiques, sans reprendre
// leurs textes : facile = stars et indices directs, intermédiaire = le jeu
// actuel, difficile adouci = mélange stars/confirmés et indices ciblés,
// mais moins évidents qu'en intermédiaire.
export const MODES_QUI_SUIS_JE: Record<ModeQuiSuisJe, ConfigModeQuiSuisJe> = {
  facile: {
    id: "facile", label: "Facile",
    description: "Stars reconnaissables, indices directs, récompenses réduites.",
    pointsManche: 60, penaliteEssai: 15, coutIndice: 8, pointsMinManche: 15,
    seuilPack1: 240, seuilPack2: 9999, coinsDiviseur: 10,
    seuilPointsCommuns: 9999, pointsCommuns: 0,
  },
  intermediaire: {
    id: "intermediaire", label: "Intermédiaire",
    description: "Joueurs variés, indices progressifs, récompenses actuelles.",
    pointsManche: 100, penaliteEssai: 25, coutIndice: 12, pointsMinManche: 25,
    seuilPack1: 300, seuilPack2: 450, coinsDiviseur: 5,
    seuilPointsCommuns: 300, pointsCommuns: 5,
  },
  difficile: {
    id: "difficile", label: "Difficile",
    description: "Stars et confirmés mélangés, indices ciblés moins évidents, récompenses supérieures.",
    pointsManche: 125, penaliteEssai: 25, coutIndice: 10, pointsMinManche: 25,
    seuilPack1: 325, seuilPack2: 550, coinsDiviseur: 4,
    seuilPointsCommuns: 325, pointsCommuns: 8,
  },
};
export const normaliserModeQuiSuisJe = (mode: unknown): ModeQuiSuisJe =>
  mode === "facile" || mode === "difficile" ? mode : "intermediaire";
export const configModeQuiSuisJe = (mode?: unknown) => MODES_QUI_SUIS_JE[normaliserModeQuiSuisJe(mode)];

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
    // Poste exact dans tous les modes : les quatre réponses ont toutes un
    // poste exact différent, donc cet indice désigne une seule réponse.
    ajouter("poste", "Poste", choisir([
      `Je joue au poste de ${j.poste.toLowerCase()}.`,
      `Mon poste exact : ${j.poste.toLowerCase()}.`,
      `Sur le terrain, on me place surtout comme ${j.poste.toLowerCase()}.`,
    ], aleatoire), 1.15);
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

  // Le départ est toujours un candidat ciblé, mais son poids d'ouverture
  // reste faible pour ne pas répéter « débuté très jeune ».
    const premier = j.etapes[0] ?? { club: j.clubs[0], annees: j.annees?.[0] };
    const p = periodeEtape(j, 0);
    const ageDepart = p && anneeNaissance ? p.debut - anneeNaissance : null;
    ajouter("depart", "Mes débuts", ageDepart != null && ageDepart <= 19 && aleatoire() < 0.22
      ? `J'ai débuté très jeune à ${premier.club}${p ? ` en ${p.debut}` : ""}.`
      : choisir([
          `Mon premier club connu est ${premier.club}${p ? `, à partir de ${p.debut}` : ""}.`,
          `J'ai commencé ma carrière à ${premier.club}${p ? ` en ${p.debut}` : ""}.`,
        ], aleatoire), 2.1);
  if (clubsUniques.length === 1) {
    ajouter("fidelite", "Fidélité", choisir([
      `Je n'ai connu qu'un seul club dans mon parcours : ${clubsUniques[0]}.`,
      `Toute ma carrière connue s'est faite à ${clubsUniques[0]}.`,
    ], aleatoire), 2.2);
  }

  if (anneeNaissance) {
    const decennie = Math.floor(anneeNaissance / 10) * 10;
    ajouter("decennie", "Génération", choisir([
      `Je suis né dans les années ${decennie}.`,
      `J'appartiens à la génération née dans les années ${decennie}.`,
    ], aleatoire), 0.8);
  }
  if (j.clubs.length >= 4) {
    ajouter("changements", "Voyages", choisir([
      `J'ai changé de club ${j.clubs.length - 1} fois dans le parcours connu.`,
      `Mon parcours connu compte ${j.clubs.length - 1} changements de club.`,
    ], aleatoire), 1.05);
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

  // Faits précis tirés des fiches existantes, sans invention : étape la plus
  // fournie, efficacité, durée connue, date de naissance et taille exactes.
  const etapeMajeure = [...j.etapes]
    .filter(e => e.matchs != null)
    .sort((a, b) => (b.matchs ?? 0) - (a.matchs ?? 0))[0];
  if (etapeMajeure) {
    ajouter("etape-majeure", "Étape majeure", choisir([
      `Le club où j'ai disputé le plus de matchs connus est ${etapeMajeure.club}, avec ${etapeMajeure.matchs} matchs.`,
      `Mon étape la plus fournie en matchs connus : ${etapeMajeure.club} (${etapeMajeure.matchs} matchs).`,
    ], aleatoire), 2.65);
    if (etapeMajeure.buts != null && etapeMajeure.matchs && etapeMajeure.matchs >= 30) {
      const ratio = (etapeMajeure.buts / etapeMajeure.matchs).toFixed(2).replace(".", ",");
      ajouter("efficacite", "Efficacité", `Avec ${etapeMajeure.club}, j'ai tourné à ${ratio} but par match sur mes statistiques connues.`, 2.75);
    }
  }
  const periodesConnues = j.etapes.map((_, index) => periodeEtape(j, index)).filter((x): x is { debut: number; fin: number } => !!x);
  if (periodesConnues.length >= 2) {
    const debut = Math.min(...periodesConnues.map(x => x.debut));
    const fin = Math.max(...periodesConnues.map(x => x.fin));
    if (fin > debut) {
      ajouter("duree-carriere", "Durée", choisir([
        `Mon parcours connu s'étend de ${debut} à ${fin >= 2026 ? "aujourd'hui" : fin}.`,
        `Entre mon premier et mon dernier club datés, on couvre ${debut} à ${fin >= 2026 ? "aujourd'hui" : fin}.`,
      ], aleatoire), 1.85);
    }
  }
  if (j.dateNaissance) {
    const [annee, mois, jour] = j.dateNaissance.slice(0, 10).split("-");
    if (annee && mois && jour) {
      ajouter("naissance", "Naissance", `Je suis né le ${jour}/${mois}/${annee}.`, 2.15);
    }
  }
  if (j.taille) {
    ajouter("taille", "Taille", choisir([
      `Je mesure exactement ${j.taille}.`,
      `Ma taille indiquée est de ${j.taille}.`,
    ], aleatoire), 1.65);
  }

  const initiales = j.nom.split(/\s+/).map(m => m[0]).join(". ") + ".";
  ajouter("final", "Dernier indice",
    `Mon dernier club connu est ${j.clubs[j.clubs.length - 1]}. Mes initiales sont ${initiales}`, 4);
  return candidats;
}

/**
 * Six indices : cinq faits ciblés/variés puis le dernier club + initiales.
 * Les indices génériques (décennie, nombre de clubs, changements) sont
 * fortement dépriorisés : Matteo les trouvait pas assez ciblés. Le premier
 * indice est gratuit ; chaque suivant coûte des points selon le mode.
 */
export const TYPES_INDICES_CIBLES = [
  "club", "moment", "coequipier", "statistique", "etape-majeure", "efficacite",
  "parcours", "longevite", "retour", "depart", "fidelite", "duree-carriere", "naissance", "taille",
] as const;

export function indicesJoueur(
  j: JoueurMystere,
  aleatoire: () => number = Math.random,
  nomsExclus: string[] = [],
  modeBrut: ModeQuiSuisJe = "intermediaire",
): IndiceQuiSuisJe[] {
  const mode = normaliserModeQuiSuisJe(modeBrut);
  const candidats = candidatsIndices(j, aleatoire, new Set(nomsExclus.map(norm)));
  const final = candidats.find(c => c.type === "final");
  const cibles = new Set<string>(TYPES_INDICES_CIBLES);
  const generiques = new Set(["decennie", "nombre-clubs", "changements", "epoque"]);
  const directs = new Set(["moment", "coequipier", "statistique", "etape-majeure", "efficacite", "parcours"]);
  const ajustement = (c: CandidatIndice) => {
    let score = c.revelation * 10 + aleatoire() * 13;
    if (cibles.has(c.type)) score -= 24;
    if (generiques.has(c.type)) score += 34;
    if (mode === "facile" && directs.has(c.type)) score -= 12;
    // Difficile adouci : on évite seulement de donner d'emblée l'indice le
    // plus signant ; les faits précis arrivent dès les premiers indices.
    if (mode === "difficile" && ["moment", "coequipier"].includes(c.type)) score += 10;
    // Évite que les mêmes faits reviennent dans presque toutes les manches.
    if (c.type === "depart") score += 20;
    if (c.type === "duree-carriere") score += 18;
    if (c.type === "naissance") score += 13;
    if (c.type === "taille") score += 8;
    if (["moment", "coequipier", "parcours", "statistique", "efficacite"].includes(c.type)) score -= 8;
    return score;
  };
  const autres = candidats
    .filter(c => c.type !== "final")
    .map(c => ({ candidat: c, score: ajustement(c) }))
    .sort((a, b) => a.score - b.score)
    .map(({ candidat }) => candidat);

  const poidsOuverture: Record<string, number> = mode === "facile"
    ? { club: 6, moment: 5, coequipier: 5, statistique: 4, "etape-majeure": 4, parcours: 3, longevite: 3, nationalite: 2, poste: 2 }
    : mode === "difficile"
      ? { club: 5, statistique: 4, "etape-majeure": 4, longevite: 4, retour: 3, "duree-carriere": 3, taille: 2, poste: 2, nationalite: 2, parcours: 2 }
      : { club: 5, statistique: 4, "etape-majeure": 4, moment: 3, coequipier: 3, longevite: 3,
          retour: 2, "duree-carriere": 2, taille: 2, poste: 2, nationalite: 2, parcours: 2, depart: 1 };
  const ouverture = autres
    .filter(c => poidsOuverture[c.type])
    .map(c => ({ candidat: c, cle: Math.pow(Math.max(aleatoire(), 1e-9), 1 / poidsOuverture[c.type]) }))
    .sort((a, b) => b.cle - a.cle)[0]?.candidat;

  const selection: CandidatIndice[] = ouverture ? [ouverture] : [];
  const parType = new Map<string, number>();
  if (ouverture) parType.set(ouverture.type, 1);
  const cibleSelection = 5;
  const ajouterSiPossible = (candidat: CandidatIndice) => {
    if (selection.includes(candidat) || selection.length >= cibleSelection) return false;
    const deja = parType.get(candidat.type) ?? 0;
    if (deja >= 1) return false;
    if (generiques.has(candidat.type) && selection.filter(c => generiques.has(c.type)).length >= 1) return false;
    selection.push(candidat);
    parType.set(candidat.type, deja + 1);
    return true;
  };

  // D'abord au moins trois faits ciblés, puis compléter dans l'ordre pondéré.
  for (const candidat of autres) {
    if (selection.filter(c => cibles.has(c.type)).length >= 3) break;
    if (cibles.has(candidat.type)) ajouterSiPossible(candidat);
  }
  for (const candidat of autres) {
    if (selection.length >= cibleSelection) break;
    ajouterSiPossible(candidat);
  }
  // Filet de sécurité si un joueur a très peu de données : compléter sans
  // jamais inventer d'indice, même avec un deuxième générique.
  for (const candidat of autres) {
    if (selection.length >= cibleSelection) break;
    if (selection.includes(candidat)) continue;
    const deja = parType.get(candidat.type) ?? 0;
    if (deja >= (candidat.type === "club" ? 2 : 1)) continue;
    selection.push(candidat);
    parType.set(candidat.type, deja + 1);
  }

  const signature = autres.find(c =>
    ["moment", "coequipier", "parcours", "statistique", "efficacite"].includes(c.type) && !selection.includes(c));
  if (signature && !selection.some(c => ["moment", "coequipier", "parcours", "statistique", "efficacite"].includes(c.type))) {
    const indexRemplacement = selection.findIndex((c, i) => i > 0 && ["depart", "duree-carriere", "naissance", "taille", "nationalite", "poste"].includes(c.type));
    if (indexRemplacement >= 0) selection[indexRemplacement] = signature;
  }

  const clubTypes = ["club", "depart", "fidelite", "parcours", "retour", "longevite", "etape-majeure", "statistique", "efficacite", "coequipier"];
  if (!selection.some(c => clubTypes.includes(c.type))) {
    const club = autres.find(c => clubTypes.includes(c.type) && !selection.includes(c));
    if (club) selection[selection.length - 1] = club;
  }
  if (!selection.some(c => !clubTypes.includes(c.type))) {
    const autre = autres.find(c => !clubTypes.includes(c.type) && !selection.includes(c));
    if (autre) selection[selection.length - 1] = autre;
  }
  const resultat = final ? [...selection, final] : selection;
  return resultat.map(({ type, titre, texte }) => ({ type, titre, texte }));
}

export function pointsPotentiels(indicesReveles: number, essaisRates: number, modeBrut: ModeQuiSuisJe = "intermediaire"): number {
  const config = configModeQuiSuisJe(modeBrut);
  return Math.max(config.pointsMinManche,
    config.pointsManche - config.coutIndice * Math.max(0, indicesReveles - 1) - config.penaliteEssai * essaisRates);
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

export const nationaliteCanoniqueQuiSuisJe = (nationalite: string) => {
  const n = norm(nationalite);
  return ALIAS_NATIONALITES[n] ?? n;
};

const ALIAS_POSTES_EXACTS: Record<string, string> = {
  "goalkeeper": "gardien",
  "left wing": "ailier gauche",
  "left winger": "ailier gauche",
  "right wing": "ailier droit",
  "right winger": "ailier droit",
  "attacker": "attaquant",
  "forward": "attaquant",
  "striker": "avant centre",
  "centre forward": "avant centre",
  "center forward": "avant centre",
  "defender": "defenseur",
  "midfielder": "milieu",
};

export const posteExactCanoniqueQuiSuisJe = (poste: string) => {
  const n = norm(poste);
  return ALIAS_POSTES_EXACTS[n] ?? n;
};

function famillePoste(poste: string): string {
  const p = posteExactCanoniqueQuiSuisJe(poste);
  if (p.includes("gardien")) return "gardien";
  if (p.includes("defenseur")) return "defense";
  if (p.includes("milieu")) return "milieu";
  if (p.includes("attaquant") || p.includes("avant centre") || p.includes("ailier")) return "attaque";
  return p;
}

const anneeNaissance = (j: JoueurMystere) =>
  j.dateNaissance ? Number(j.dateNaissance.slice(0, 4)) : null;

const totalConnu = (j: JoueurMystere, champ: "matchs" | "buts") =>
  j.etapes.reduce((total, etape) => total + (etape[champ] ?? 0), 0);

function scorePlausibilite(cible: JoueurMystere, candidat: JoueurMystere): number {
  let score = 0;
  // Même secteur si possible, mais jamais le même poste exact (règle dure).
  if (famillePoste(candidat.poste) === famillePoste(cible.poste)) score += 46;

  const anneeCible = anneeNaissance(cible);
  const anneeCandidat = anneeNaissance(candidat);
  if (anneeCible && anneeCandidat) {
    const ecart = Math.abs(anneeCible - anneeCandidat);
    if (ecart <= 2) score += 28;
    else if (ecart <= 5) score += 21;
    else if (ecart <= 10) score += 12;
    else if (ecart <= 15) score += 5;
  } else {
    score += 5;
  }

  // Profils comparables sans partager nationalité, poste exact ni club :
  // longueur de parcours, volume de matchs/buts connus et notoriété.
  score += Math.max(0, 18 - Math.abs(candidat.clubs.length - cible.clubs.length) * 4);
  const matchsCible = totalConnu(cible, "matchs");
  const matchsCandidat = totalConnu(candidat, "matchs");
  if (matchsCible > 0 && matchsCandidat > 0) {
    const rapport = Math.min(matchsCible, matchsCandidat) / Math.max(matchsCible, matchsCandidat);
    score += rapport * 18;
  }
  const butsCible = totalConnu(cible, "buts");
  const butsCandidat = totalConnu(candidat, "buts");
  if (butsCible > 0 && butsCandidat > 0) {
    const rapport = Math.min(butsCible, butsCandidat) / Math.max(butsCible, butsCandidat);
    score += rapport * 10;
  }
  if (candidat.star === cible.star) score += 8;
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
 * Quatre réponses générées côté serveur avec contraintes DURES, sans aucun
 * relâchement : les quatre nationalités sont toutes différentes, les quatre
 * postes exacts sont tous différents, et aucun leurre n'a porté un club de
 * la cible — donc aucun club cité dans un indice ne peut désigner un leurre.
 * Si le pool ne permettait pas de respecter ces règles, on échoue plutôt que
 * de proposer une question ambiguë.
 */
export function choixReponses(
  cible: JoueurMystere,
  aleatoire: () => number = Math.random,
  exclusions: string[] = [],
  modeBrut: ModeQuiSuisJe = "intermediaire",
): string[] {
  const mode = normaliserModeQuiSuisJe(modeBrut);
  const exclus = new Set([cible.nom, ...exclusions].map(norm));
  const nationalitesPrises = new Set([nationaliteCanoniqueQuiSuisJe(cible.nationalite)]);
  const postesPris = new Set([posteExactCanoniqueQuiSuisJe(cible.poste)]);
  const clubsCible = new Set(cible.clubs.map(clubCanonique));
  const candidats = POOL_QUI_SUIS_JE
    .filter(j => !exclus.has(norm(j.nom)))
    .map(j => ({
      joueur: j,
      score: scorePlausibilite(cible, j)
        + (mode === "facile" && j.star ? 30 : 0)
        + aleatoire() * 14,
    }))
    .sort((a, b) => b.score - a.score)
    .map(({ joueur }) => joueur);

  const leurres: JoueurMystere[] = [];
  for (const candidat of candidats) {
    if (leurres.length >= 3) break;
    const nationalite = nationaliteCanoniqueQuiSuisJe(candidat.nationalite);
    const poste = posteExactCanoniqueQuiSuisJe(candidat.poste);
    if (nationalitesPrises.has(nationalite)) continue;
    if (postesPris.has(poste)) continue;
    if (candidat.clubs.some(club => clubsCible.has(clubCanonique(club)))) continue;
    leurres.push(candidat);
    nationalitesPrises.add(nationalite);
    postesPris.add(poste);
  }
  if (leurres.length < 3) {
    throw new Error(`Impossible de générer 3 leurres stricts pour ${cible.nom}.`);
  }
  return melanger([cible.nom, ...leurres.map(j => j.nom)], aleatoire);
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

// 5 manches selon le mode : facile = stars, intermédiaire = 2 stars max,
// difficile adouci = 2 stars + 3 confirmés/joueurs moins connus.
export function tirerManches(
  aleatoire: () => number = Math.random,
  modeBrut: ModeQuiSuisJe = "intermediaire",
): JoueurMystere[] {
  const mode = normaliserModeQuiSuisJe(modeBrut);
  const stars = melanger(POOL_QUI_SUIS_JE.filter(j => j.star), aleatoire);
  const autres = melanger(POOL_QUI_SUIS_JE.filter(j => !j.star), aleatoire);
  if (mode === "facile") return stars.slice(0, 5);
  if (mode === "difficile") return melanger([...stars.slice(0, 2), ...autres.slice(0, 3)], aleatoire);
  const nombreStars = aleatoire() < 0.5 ? 1 : 2;
  return melanger([...stars.slice(0, nombreStars), ...autres.slice(0, 5 - nombreStars)], aleatoire);
}
