// Mini-jeu « Le ballon » — logique PURE (aucun accès base/réseau),
// partagée par le serveur (ballon-serveur.ts, qui fait foi) et
// l'affichage client (notes prévisualisées pendant la composition).
// Prompt Matteo 2026-12-31, étape 1 : contre l'ordinateur seulement.
//
// Règles appliquées telles quelles :
// - formation 4-3-3 / 4-4-2 / 3-5-2 / 4-2-3-1, 11 cartes différentes
//   dont un gardien ; hors poste autorisé (gardien compris : un joueur
//   de champ dans les buts, ou un gardien dans le champ, coûte -10) ;
// - note = base du statut + (niveau de la carte - 1), mauvais poste
//   -10, collectif +1 par coéquipier du même club OU du même pays
//   (interprétation retenue : chaque coéquipier qui partage le club
//   ou le pays compte pour 1, même s'il partage les deux), max +3 ;
// - terrain de 5 positions (-2 mon but … 0 milieu … +2 but adverse),
//   11 questions, choix secret du joueur en 8 s (sans choix : le
//   restant le moins fort), question 15 s, force = note + 15 si juste,
//   révélation 4 s, le gagnant avance d'une position ;
// - égalité de force : la réponse juste la plus rapide gagne (si une
//   seule réponse est juste, c'est elle) ; si AUCUNE réponse n'est
//   juste, le ballon ne bouge pas, même si les forces diffèrent ;
// - deux positions d'avance depuis le milieu = BUT, retour au milieu ;
//   après 11 questions, le plus de buts gagne, nul possible.

export type FormationId = "4-3-3" | "4-4-2" | "3-5-2" | "4-2-3-1";
export type Ligne = "gardien" | "defense" | "milieu" | "attaque";
export type StatutBallon = "effectif" | "confirme" | "star" | "icone" | "legende";
export type NiveauBallon = "facile" | "intermediaire" | "difficile";
export type CategorieQuestion = "histoire" | "clubs" | "joueurs" | "regles-tactique";

export const LIBELLES_CATEGORIE: Record<CategorieQuestion, string> = {
  histoire: "Histoire",
  clubs: "Clubs",
  joueurs: "Joueurs",
  "regles-tactique": "Règles et tactique",
};

export interface PosteFormation {
  code: string; // libellé court affiché sur le terrain (G, DD, MC…)
  ligne: Ligne;
  x: number; // % horizontal sur le terrain de composition
  y: number; // % vertical (0 = attaque en haut, 100 = gardien en bas)
}

const G: PosteFormation = { code: "G", ligne: "gardien", x: 50, y: 92 };
const def = (code: string, x: number): PosteFormation =>
  ({ code, ligne: "defense", x, y: 74 });
const mil = (code: string, x: number, y = 48): PosteFormation =>
  ({ code, ligne: "milieu", x, y });
const att = (code: string, x: number, y = 18): PosteFormation =>
  ({ code, ligne: "attaque", x, y });

export const FORMATIONS: Record<FormationId, PosteFormation[]> = {
  "4-3-3": [G,
    def("DD", 82), def("DC", 62), def("DC", 38), def("DG", 18),
    mil("MD", 74), mil("MC", 50), mil("MG", 26),
    att("AD", 80), att("AC", 50, 12), att("AG", 20)],
  "4-4-2": [G,
    def("DD", 82), def("DC", 62), def("DC", 38), def("DG", 18),
    mil("MD", 84), mil("MC", 62), mil("MC", 38), mil("MG", 16),
    att("AC", 64, 14), att("AC", 36, 14)],
  "3-5-2": [G,
    def("DC", 72), def("DC", 50), def("DC", 28),
    mil("MD", 88, 52), mil("MC", 66, 44), mil("MC", 50, 56),
    mil("MC", 34, 44), mil("MG", 12, 52),
    att("AC", 64, 14), att("AC", 36, 14)],
  "4-2-3-1": [G,
    def("DD", 82), def("DC", 62), def("DC", 38), def("DG", 18),
    mil("MDF", 62, 58), mil("MDF", 38, 58),
    mil("MD", 80, 34), mil("MOC", 50, 30), mil("MG", 20, 34),
    att("AC", 50, 12)],
};
export const estFormation = (f: unknown): f is FormationId =>
  typeof f === "string" && f in FORMATIONS;

// Famille de poste d'une carte (libellés des albums, FR + quelques EN).
// null = inconnu (ou entraîneur) : hors poste partout, donc -10.
export function famillePoste(poste?: string | null): Ligne | null {
  if (!poste) return null;
  const p = poste.normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().trim();
  if (p.startsWith("gardien") || p === "goalkeeper") return "gardien";
  if (p.startsWith("defenseur") || p.startsWith("defender")
    || p.startsWith("arriere")) return "defense";
  if (p.startsWith("milieu") || p.startsWith("midfield")) return "milieu";
  if (p.startsWith("attaquant") || p.startsWith("avant-centre")
    || p.startsWith("ailier") || p.startsWith("attacker")
    || p.includes("wing") || p.startsWith("forward")) return "attaque";
  return null; // entraîneur, inconnu…
}

export const BASE_STATUT: Record<StatutBallon, number> = {
  effectif: 68, confirme: 76, star: 84, icone: 90, legende: 92,
};
export const LIBELLES_STATUT: Record<StatutBallon, string> = {
  effectif: "Effectif", confirme: "Confirmé", star: "Star",
  icone: "Icône", legende: "Légende",
};

export interface JoueurEquipe {
  carteId: string;
  joueur: string;
  club: string;
  pays?: string;
  poste?: string;
  statut: StatutBallon;
  niveauCarte: number; // 1..8, niveau réel retenu (exemplaires/améliorations)
  photo?: string;
  numeroMaillot?: number;
  album: string;
}

export interface NoteDetail {
  base: number;
  bonusNiveau: number;
  malusPoste: number; // 0 ou -10
  collectif: number; // 0..3
  note: number;
}

// Collectif : +1 par coéquipier (dans le 11) du même club OU du même
// pays, plafonné à +3. Un coéquipier qui partage les deux compte 1.
export function collectifJoueur(equipe: JoueurEquipe[], index: number): number {
  const moi = equipe[index];
  let n = 0;
  equipe.forEach((autre, i) => {
    if (i === index) return;
    const memeClub = !!moi.club && autre.club === moi.club;
    const memePays = !!moi.pays && !!autre.pays && autre.pays === moi.pays;
    if (memeClub || memePays) n++;
  });
  return Math.min(3, n);
}

export function noteJoueur(joueur: JoueurEquipe, ligne: Ligne,
  collectif: number): NoteDetail {
  const base = BASE_STATUT[joueur.statut];
  const niveau = Math.max(1, Math.min(8, Math.floor(joueur.niveauCarte) || 1));
  const bonusNiveau = niveau - 1;
  const malusPoste = famillePoste(joueur.poste) === ligne ? 0 : -10;
  const coll = Math.max(0, Math.min(3, collectif));
  return { base, bonusNiveau, malusPoste, collectif: coll,
    note: base + bonusNiveau + malusPoste + coll };
}

// Notes des 11 titulaires, dans l'ordre des postes de la formation.
export function notesEquipe(formation: FormationId,
  equipe: JoueurEquipe[]): NoteDetail[] {
  const postes = FORMATIONS[formation];
  return equipe.map((j, i) =>
    noteJoueur(j, postes[i]?.ligne ?? "milieu", collectifJoueur(equipe, i)));
}

// Sans choix en 8 s : le joueur restant le moins fort (note la plus
// basse ; égalité = premier dans l'ordre de la formation).
export function choixParDefaut(notes: number[], restants: number[]): number {
  let meilleur = restants[0];
  for (const i of restants) if (notes[i] < notes[meilleur]) meilleur = i;
  return meilleur;
}

// Stratégie de choix de l'ordinateur (documentée, simple) : elle garde
// ses forces pour les moments chauds — ballon dans un camp (|position|
// = 1, le prochain duel peut faire but) ou fin de match (manche ≥ 8) :
// elle joue son joueur restant le plus fort. Au milieu en début de
// match, elle joue un joueur du tiers médian de ses restants (ni son
// meilleur, ni son plus faible), tiré au hasard parmi ce tiers.
export function choixOrdinateur(notes: number[], restants: number[],
  position: number, manche: number,
  aleatoire: () => number = Math.random): number {
  const tries = [...restants].sort((a, b) => notes[a] - notes[b]);
  if (Math.abs(position) === 1 || manche >= 8)
    return tries[tries.length - 1];
  const debut = Math.floor(tries.length / 3);
  const fin = Math.max(debut + 1, Math.ceil(tries.length * 2 / 3));
  const tiers = tries.slice(debut, fin);
  return tiers[Math.floor(aleatoire() * tiers.length)] ?? tries[0];
}

export interface ResultatManche {
  forceMoi: number;
  forceAdversaire: number;
  gagnant: "moi" | "adversaire" | null;
  but: "moi" | "adversaire" | null;
  nouvellePosition: number; // -1..1 après résolution (but = retour milieu)
  raison: "force" | "rapidite" | "aucune-juste" | "egalite-parfaite";
}

// Résolution d'une manche. position : -1 mon camp, 0 milieu, +1 leur
// camp (le ballon ne stationne jamais sur un but : ±2 = but immédiat).
export function resoudreManche(entree: {
  position: number;
  noteMoi: number; noteAdversaire: number;
  justeMoi: boolean; justeAdversaire: boolean;
  tempsMoiMs: number | null; tempsAdversaireMs: number | null;
}): ResultatManche {
  const forceMoi = entree.noteMoi + (entree.justeMoi ? 15 : 0);
  const forceAdversaire = entree.noteAdversaire
    + (entree.justeAdversaire ? 15 : 0);
  const base = { forceMoi, forceAdversaire };
  if (!entree.justeMoi && !entree.justeAdversaire)
    return { ...base, gagnant: null, but: null,
      nouvellePosition: entree.position, raison: "aucune-juste" };
  let gagnant: "moi" | "adversaire" | null = null;
  let raison: ResultatManche["raison"] = "force";
  if (forceMoi > forceAdversaire) gagnant = "moi";
  else if (forceAdversaire > forceMoi) gagnant = "adversaire";
  else {
    raison = "rapidite";
    if (entree.justeMoi && !entree.justeAdversaire) gagnant = "moi";
    else if (entree.justeAdversaire && !entree.justeMoi)
      gagnant = "adversaire";
    else if ((entree.tempsMoiMs ?? Infinity)
      < (entree.tempsAdversaireMs ?? Infinity)) gagnant = "moi";
    else if ((entree.tempsAdversaireMs ?? Infinity)
      < (entree.tempsMoiMs ?? Infinity)) gagnant = "adversaire";
    else raison = "egalite-parfaite"; // même force, même temps : immobile
  }
  if (!gagnant)
    return { ...base, gagnant: null, but: null,
      nouvellePosition: entree.position, raison };
  const avance = entree.position + (gagnant === "moi" ? 1 : -1);
  if (avance >= 2)
    return { ...base, gagnant, but: "moi", nouvellePosition: 0, raison };
  if (avance <= -2)
    return { ...base, gagnant, but: "adversaire",
      nouvellePosition: 0, raison };
  return { ...base, gagnant, but: null, nouvellePosition: avance, raison };
}

// --- Niveaux, récompenses, divisions ---------------------------------------
// Récompenses reprises du duel quiz (MODES_DUEL, duels-serveur.ts) :
// facile victoire 60 / nul 30 / défaite 20 Coins, moyen 80/40/20
// (+1 pack bonus et 5 Points communs en victoire), difficile
// 100/50/25 (+1 pack, 8 Points). Le test scripts/test-ballon.mjs
// vérifie l'égalité avec MODES_DUEL. Plafond : 3 matchs récompensés
// par jour (au-delà, on joue pour le classement seulement).
export const MATCHS_RECOMPENSES_PAR_JOUR = 3;
export const MODES_BALLON: Record<NiveauBallon, {
  nom: string; probaJusteIA: number;
  coinsVictoire: number; coinsNul: number; coinsDefaite: number;
  packsVictoire: number; pointsCommunsVictoire: number;
}> = {
  facile: { nom: "Facile", probaJusteIA: 0.45,
    coinsVictoire: 60, coinsNul: 30, coinsDefaite: 20,
    packsVictoire: 0, pointsCommunsVictoire: 0 },
  intermediaire: { nom: "Moyen", probaJusteIA: 0.65,
    coinsVictoire: 80, coinsNul: 40, coinsDefaite: 20,
    packsVictoire: 1, pointsCommunsVictoire: 5 },
  difficile: { nom: "Difficile", probaJusteIA: 0.80,
    coinsVictoire: 100, coinsNul: 50, coinsDefaite: 25,
    packsVictoire: 1, pointsCommunsVictoire: 8 },
};
export const estNiveauBallon = (n: unknown): n is NiveauBallon =>
  typeof n === "string" && n in MODES_BALLON;

// Classement par divisions : points de classement victoire 3, nul 1,
// défaite 0, cumulés sur tous les matchs contre l'ordinateur.
// Seuils documentés : Bronze 0-9, Argent 10-29, Or 30 et plus.
export const POINTS_CLASSEMENT = { victoire: 3, nul: 1, defaite: 0 } as const;
export function divisionBallon(points: number): {
  nom: "Bronze" | "Argent" | "Or"; seuilSuivant: number | null;
} {
  if (points >= 30) return { nom: "Or", seuilSuivant: null };
  if (points >= 10) return { nom: "Argent", seuilSuivant: 30 };
  return { nom: "Bronze", seuilSuivant: 10 };
}

// --- Catégories de questions -----------------------------------------------
// Mapping des modèles du catalogue quiz-serveur vers les 4 catégories
// affichées. Honnête : le catalogue généré ne contient presque que des
// questions joueurs/clubs/histoire ; « règles et tactique » ne vient
// que de quelques questions manuelles (questions.ts) classées par
// mots-clés ci-dessous. Les comptes réels sont vérifiés par
// scripts/test-ballon.mjs et affichés dans le rapport.
const MODELES_CATEGORIE: Record<string, CategorieQuestion> = {
  nationalite: "joueurs",
  poste: "joueurs",
  coequipier: "joueurs",
  "club-saison": "clubs",
  "club-carriere": "clubs",
  "coupe-palmares": "histoire",
};
const MOTS_REGLES = [
  "combien de joueurs", "combien de temps dure", "combien de points vaut",
  "combien de ligues", "dans quel pays se joue", "hors-jeu", "penalty",
  "carton", "prolongation", "tirs au but", "remplacements",
];
const MOTS_CLUBS = [
  "quel club", "quel stade", "dans quel stade", "surnommé « les",
  "pour hymne", "joue au parc", "club français", "club le plus titré",
  "club écossais", "club a réalisé", "club a enchaîné", "club a gagné son premier",
  "avec quel club", "théâtre des rêves",
];
export function categorieQuestion(modele: string,
  texte = ""): CategorieQuestion {
  if (modele.startsWith("criteres-")) return "joueurs";
  const connue = MODELES_CATEGORIE[modele];
  if (connue) return connue;
  // Questions manuelles : classement par mots-clés, défaut histoire
  // (la plupart portent sur des vainqueurs et des records datés).
  const t = texte.toLowerCase();
  if (MOTS_REGLES.some(m => t.includes(m))) return "regles-tactique";
  if (MOTS_CLUBS.some(m => t.includes(m))) return "clubs";
  if (/^(qui|quel joueur|quel gardien|quel défenseur|quel entraîneur|contre qui|avec quel|depuis quel)/.test(t)
    && !t.includes("gagné") && !t.includes("remporté")
    && !t.includes("vainqueur")) return "joueurs";
  return "histoire";
}

export const QUESTIONS_PAR_MATCH = 11;
export const SECONDES_CHOIX = 8;
export const SECONDES_QUESTION = 15;
export const SECONDES_REVELATION = 4;
export const LIBELLES_POSITION = [
  "Mon but", "Mon camp", "Milieu", "Leur camp", "But adverse",
] as const; // index = position + 2
