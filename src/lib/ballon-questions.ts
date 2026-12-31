// Questions « Le ballon » liées aux deux joueurs du duel (prompt
// Matteo 2026-12-31). Générées côté serveur depuis les données
// sources des cartes uniquement : aucune invention, une question
// n'est générée que si la donnée existe, sinon autre type.
//
// Audit couverture (2026-12-31, albums actifs, 3 717 cartes) :
// date de naissance 1 509, nationalité 3 707, poste 3 707,
// numéro 3 661, club 3 717, carrière 686 (≥2 clubs 652),
// taille 346. Lieu de naissance : 0 (absent des sources) →
// question désactivée. Pied fort : 0 → désactivée. Club
// formateur : non prouvé par la carrière → remplacé par
// « premier club de sa carrière », libellé honnêtement.
import { famillePoste, type JoueurEquipe } from "./ballon";

export type TypeQuestionBallon =
  "identite" | "parcours" | "face-a-face" | "profil";
export const LIBELLES_TYPE_QUESTION: Record<TypeQuestionBallon, string> = {
  identite: "Identité", parcours: "Parcours",
  "face-a-face": "Face-à-face", profil: "Profil",
};
export const TYPES_QUESTION: TypeQuestionBallon[] =
  ["identite", "parcours", "face-a-face", "profil"];

export interface QuestionBallonGeneree {
  id: string; type: TypeQuestionBallon; question: string;
  reponses: string[]; bonne: number; explication: string;
  cible: "moi" | "adversaire" | "deux";
}

const norm = (s: string) => s.normalize("NFKD")
  .replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
const melanger = <T,>(t: T[], alea: () => number): T[] => {
  const c = [...t];
  for (let i = c.length - 1; i > 0; i--) {
    const j = Math.floor(alea() * (i + 1));
    [c[i], c[j]] = [c[j], c[i]];
  }
  return c;
};

// 3 leurres plausibles : même album ou même famille de poste
// d'abord, valeurs distinctes et différentes de la bonne réponse.
function leurres(pool: JoueurEquipe[], sujet: JoueurEquipe,
  valeur: (j: JoueurEquipe) => string | undefined,
  bonne: string, exclus: Set<string>, alea: () => number): string[] | null {
  const candidats = pool.filter(j => {
    const v = valeur(j);
    return v && norm(v) !== norm(bonne) && !exclus.has(norm(v));
  });
  const plausibles = candidats.filter(j =>
    j.album === sujet.album
    || (famillePoste(j.poste) !== null
      && famillePoste(j.poste) === famillePoste(sujet.poste)));
  const out: string[] = [];
  for (const j of melanger(plausibles.length >= 12 ? plausibles : candidats, alea)) {
    const v = valeur(j)!;
    if (!out.some(o => norm(o) === norm(v))) out.push(v);
    if (out.length === 3) break;
  }
  return out.length === 3 ? out : null;
}

function assembler(id: string, type: TypeQuestionBallon, question: string,
  bonne: string, faux: string[], explication: string,
  cible: QuestionBallonGeneree["cible"],
  alea: () => number): QuestionBallonGeneree {
  const reponses = melanger([bonne, ...faux], alea);
  return { id, type, question, reponses,
    bonne: reponses.indexOf(bonne), explication, cible };
}

const annee = (j: JoueurEquipe) =>
  j.dateNaissance ? Number(j.dateNaissance.slice(0, 4)) : null;
const dateFr = (iso: string) => {
  const [a, m, j] = iso.split("-");
  return `${j}/${m}/${a}`;
};

type Fabrique = (ctx: {
  moi: JoueurEquipe; adv: JoueurEquipe; pool: JoueurEquipe[];
  sujet: JoueurEquipe; cible: "moi" | "adversaire";
  alea: () => number;
}) => QuestionBallonGeneree | null;

const plusAge: Fabrique = ({ moi, adv, alea }) => {
  if (!moi.dateNaissance || !adv.dateNaissance
    || moi.dateNaissance === adv.dateNaissance) return null;
  const vieux = moi.dateNaissance < adv.dateNaissance ? moi : adv;
  const jeune = vieux === moi ? adv : moi;
  return assembler(`plus-age:${moi.carteId}:${adv.carteId}`, "identite",
    `Lequel des deux est le plus âgé ?`, vieux.joueur,
    [jeune.joueur, "Ils ont exactement le même âge",
      "On ne peut pas le savoir"],
    `${vieux.joueur} est né le ${dateFr(vieux.dateNaissance!)} et `
    + `${jeune.joueur} le ${dateFr(jeune.dateNaissance!)}.`,
    "deux", alea);
};
const anneeNaissance: Fabrique = ({ sujet, cible, alea }) => {
  const a = annee(sujet);
  if (!a) return null;
  const ecarts = melanger([-3, -2, -1, 1, 2, 3], alea).slice(0, 3);
  return assembler(`annee:${sujet.carteId}`, "identite",
    `En quelle année est né ${sujet.joueur} ?`, String(a),
    ecarts.map(e => String(a + e)),
    `${sujet.joueur} est né le ${dateFr(sujet.dateNaissance!)}.`,
    cible, alea);
};
const nationalite: Fabrique = ({ sujet, cible, pool, alea }) => {
  if (!sujet.pays) return null;
  const faux = leurres(pool, sujet, j => j.pays, sujet.pays,
    new Set(), alea);
  if (!faux) return null;
  return assembler(`nationalite:${sujet.carteId}`, "identite",
    `Quelle est la nationalité de ${sujet.joueur} ?`, sujet.pays, faux,
    `${sujet.joueur} est de nationalité ${sujet.pays} (source : sa carte).`,
    cible, alea);
};
const clubAvant: Fabrique = ({ sujet, cible, pool, alea }) => {
  const carriere = sujet.carriereClubs ?? [];
  const idx = carriere.map(norm).lastIndexOf(norm(sujet.club));
  if (idx < 1) return null;
  const avant = carriere[idx - 1];
  if (norm(avant) === norm(sujet.club)) return null;
  const faux = leurres(pool, sujet, j => j.club, avant,
    new Set(carriere.map(norm)), alea);
  if (!faux) return null;
  return assembler(`club-avant:${sujet.carteId}`, "parcours",
    `Dans quel club ${sujet.joueur} jouait-il avant ${sujet.club} ?`,
    avant, faux,
    `Parcours de ${sujet.joueur} : ${carriere.join(" → ")}.`,
    cible, alea);
};
const premierClub: Fabrique = ({ sujet, cible, pool, alea }) => {
  const carriere = sujet.carriereClubs ?? [];
  if (carriere.length < 2) return null;
  const premier = carriere[0];
  const faux = leurres(pool, sujet, j => j.club, premier,
    new Set(carriere.map(norm)), alea);
  if (!faux) return null;
  return assembler(`premier-club:${sujet.carteId}`, "parcours",
    `Quel est le premier club de la carrière de ${sujet.joueur} ?`,
    premier, faux,
    `Parcours de ${sujet.joueur} : ${carriere.join(" → ")}.`,
    cible, alea);
};
const clubJoue: Fabrique = ({ sujet, cible, pool, alea }) => {
  const carriere = sujet.carriereClubs ?? [];
  const anciens = carriere.filter(c => norm(c) !== norm(sujet.club));
  if (!anciens.length) return null;
  const bon = anciens[Math.floor(alea() * anciens.length)];
  const faux = leurres(pool, sujet, j => j.club, bon,
    new Set(carriere.map(norm)), alea);
  if (!faux) return null;
  return assembler(`club-joue:${sujet.carteId}:${norm(bon)}`, "parcours",
    `Dans quel club ${sujet.joueur} a-t-il déjà joué ?`, bon, faux,
    `Parcours de ${sujet.joueur} : ${carriere.join(" → ")}.`,
    cible, alea);
};
const plusGrand: Fabrique = ({ moi, adv, alea }) => {
  if (!moi.tailleCm || !adv.tailleCm || moi.tailleCm === adv.tailleCm)
    return null;
  const grand = moi.tailleCm > adv.tailleCm ? moi : adv;
  const petit = grand === moi ? adv : moi;
  const fmt = (cm: number) => `${Math.floor(cm / 100)},${String(cm % 100).padStart(2, "0")} m`;
  return assembler(`plus-grand:${moi.carteId}:${adv.carteId}`, "face-a-face",
    `Lequel des deux est le plus grand ?`, grand.joueur,
    [petit.joueur, "Ils ont exactement la même taille",
      "On ne peut pas le savoir"],
    `${grand.joueur} mesure ${fmt(grand.tailleCm!)} contre `
    + `${fmt(petit.tailleCm!)} pour ${petit.joueur}.`,
    "deux", alea);
};
const commun: Fabrique = ({ moi, adv, pool, alea }) => {
  if (moi.pays && adv.pays && norm(moi.pays) === norm(adv.pays)) {
    const faux = leurres(pool, moi, j => j.pays, moi.pays, new Set(), alea);
    if (faux) return assembler(
      `commun-pays:${moi.carteId}:${adv.carteId}`, "face-a-face",
      `Quel pays ${moi.joueur} et ${adv.joueur} ont-ils en commun ?`,
      moi.pays, faux,
      `${moi.joueur} et ${adv.joueur} sont tous les deux de `
      + `nationalité ${moi.pays}.`, "deux", alea);
  }
  if (norm(moi.club) === norm(adv.club)) {
    const faux = leurres(pool, moi, j => j.club, moi.club, new Set(), alea);
    if (faux) return assembler(
      `commun-club:${moi.carteId}:${adv.carteId}`, "face-a-face",
      `Quel club ${moi.joueur} et ${adv.joueur} ont-ils en commun ?`,
      moi.club, faux,
      `${moi.joueur} et ${adv.joueur} jouent tous les deux à `
      + `${moi.club} sur leurs cartes.`, "deux", alea);
  }
  const carriereAdv = new Set((adv.carriereClubs ?? []).map(norm));
  const intersection = (moi.carriereClubs ?? [])
    .filter(c => carriereAdv.has(norm(c)));
  if (intersection.length) {
    const bon = intersection[0];
    const exclus = new Set([...(moi.carriereClubs ?? []),
      ...(adv.carriereClubs ?? [])].map(norm));
    const faux = leurres(pool, moi, j => j.club, bon, exclus, alea);
    if (faux) return assembler(
      `commun-carriere:${moi.carteId}:${adv.carteId}`, "face-a-face",
      `Quel club ${moi.joueur} et ${adv.joueur} ont-ils en commun `
      + `dans leur parcours ?`, bon, faux,
      `Les deux sont passés par ${bon} : ${moi.joueur} `
      + `(${(moi.carriereClubs ?? []).join(" → ")}) et ${adv.joueur} `
      + `(${(adv.carriereClubs ?? []).join(" → ")}).`, "deux", alea);
  }
  return null;
};
const numero: Fabrique = ({ sujet, cible, pool, alea }) => {
  if (!sujet.numeroMaillot) return null;
  const numeroSujet = sujet.numeroMaillot;
  const proches = pool.filter(j => j.numeroMaillot
    && j.numeroMaillot !== numeroSujet
    && Math.abs(j.numeroMaillot - numeroSujet) <= 12
    && famillePoste(j.poste) === famillePoste(sujet.poste));
  const faux: string[] = [];
  for (const j of melanger(proches, alea)) {
    const v = `N° ${j.numeroMaillot}`;
    if (!faux.includes(v)) faux.push(v);
    if (faux.length === 3) break;
  }
  if (faux.length < 3) return null;
  return assembler(`numero:${sujet.carteId}`, "profil",
    `Quel numéro porte ${sujet.joueur} sur sa carte ?`,
    `N° ${sujet.numeroMaillot}`, faux,
    `${sujet.joueur} porte le numéro ${sujet.numeroMaillot} `
    + `à ${sujet.club}.`, cible, alea);
};
const poste: Fabrique = ({ sujet, cible, pool, alea }) => {
  if (!sujet.poste) return null;
  const faux = leurres(pool, sujet, j => j.poste, sujet.poste,
    new Set(), alea);
  if (!faux) return null;
  return assembler(`poste:${sujet.carteId}`, "profil",
    `À quel poste joue ${sujet.joueur} ?`, sujet.poste, faux,
    `${sujet.joueur} joue au poste de ${sujet.poste.toLowerCase()} `
    + `à ${sujet.club}.`, cible, alea);
};
const taille: Fabrique = ({ sujet, cible, alea }) => {
  if (!sujet.tailleCm) return null;
  const fmt = (cm: number) =>
    `${Math.floor(cm / 100)},${String(cm % 100).padStart(2, "0")} m`;
  const ecarts = melanger([-6, -4, -3, 3, 4, 6], alea).slice(0, 3);
  return assembler(`taille:${sujet.carteId}`, "profil",
    `Quelle est la taille de ${sujet.joueur} ?`, fmt(sujet.tailleCm),
    ecarts.map(e => fmt(sujet.tailleCm! + e)),
    `${sujet.joueur} mesure ${fmt(sujet.tailleCm)} (source : sa carte).`,
    cible, alea);
};

// Fabriques par type. « deux » d'abord (préférence du prompt),
// puis questions sur un seul joueur, côté le moins interrogé.
const FABRIQUES: Record<TypeQuestionBallon, Fabrique[]> = {
  identite: [plusAge, anneeNaissance, nationalite],
  parcours: [clubAvant, premierClub, clubJoue],
  "face-a-face": [plusGrand, commun, plusAge],
  profil: [numero, poste, taille],
};

export function genererQuestionBallon(entree: {
  type: TypeQuestionBallon; moi: JoueurEquipe; adversaire: JoueurEquipe;
  pool: JoueurEquipe[];
  compteurs: { moi: number; adversaire: number };
  eviterIds?: Set<string>; aleatoire?: () => number;
}): QuestionBallonGeneree {
  const alea = entree.aleatoire ?? Math.random;
  const types = [entree.type,
    ...melanger(TYPES_QUESTION.filter(t => t !== entree.type), alea)];
  for (const type of types) {
    for (const fabrique of melanger(FABRIQUES[type], alea)) {
      // Essayer les deux côtés, le moins interrogé d'abord ;
      // les fabriques « deux » ignorent le sujet.
      const cotes: ("moi" | "adversaire")[] =
        entree.compteurs.moi <= entree.compteurs.adversaire
          ? ["moi", "adversaire"] : ["adversaire", "moi"];
      for (const cible of cotes) {
        const q = fabrique({
          moi: entree.moi, adv: entree.adversaire, pool: entree.pool,
          sujet: cible === "moi" ? entree.moi : entree.adversaire,
          cible, alea,
        });
        if (q && !entree.eviterIds?.has(q.id)) return q;
      }
    }
  }
  // Filet de sécurité : la nationalité existe pour 3 707/3 717
  // cartes ; si même elle manque, question sur le club de la carte.
  const sujet = entree.moi;
  const faux = leurres(entree.pool, sujet, j => j.club, sujet.club,
    new Set(), alea) ?? ["Real Madrid", "Liverpool", "Bayern Munich"];
  return assembler(`club-carte:${sujet.carteId}`, "identite",
    `Dans quel club joue ${sujet.joueur} sur sa carte ?`,
    sujet.club, faux, `${sujet.joueur} joue à ${sujet.club}.`,
    "moi", alea);
}

export function phraseContexte(position: number, moi: string,
  adversaire: string): string {
  const lieu = position <= -1 ? "Dans ton camp"
    : position >= 1 ? "Dans leur camp" : "Milieu de terrain";
  return `${lieu} : ${moi} vient au duel avec ${adversaire}.`;
}
