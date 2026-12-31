// Mini-jeu « Coup d'envoi » — logique PURE reprise du prototype
// jouable de Matteo (coup-d-envoi.html, 2026-12-31), règles telles
// quelles. Remplace « Le ballon ». Étape 1 : entraînement ordinateur.
// - 6 tours, 3 zones (défense, milieu, attaque), gagner 2 zones ;
//   à égalité de zones, le total de puissance départage.
// - Énergie = numéro du tour, non reportée.
// - Coût / puissance : Effectif 1/2, Confirmé 2/4, Star 4/8,
//   Icône 5/11, Légende 6/14. Bonus de niveau +0 à +3.
// - Pose simultanée cachée puis révélation (l'ordinateur ne voit
//   pas les cartes posées ce tour par le joueur).
// - Mauvais poste -3, collectif +1 par coéquipier même club ou pays
//   dans la zone (max +3), pouvoirs par poste et conditions de
//   match : puissances() et CONDITIONS ci-dessous, à l'identique.
// - 4 cartes maximum par joueur et par zone (3 si Terrain lourd).
// - « Tout donner » : la partie passe de 2 à 4 points ; l'adversaire
//   accepte ou abandonne. Disponible à partir du tour 3 (prototype).
import { famillePoste, type JoueurEquipe, type StatutBallon } from "./ballon";

export type PosteCode = "G" | "D" | "M" | "A";
export type StatutCoup = StatutBallon;

export interface CarteCoup extends JoueurEquipe {
  posteCode: PosteCode;
}

export const STATUTS_COUP: Record<StatutCoup, {
  cout: number; puissance: number; note: number; libelle: string;
}> = {
  effectif: { cout: 1, puissance: 2, note: 68, libelle: "Effectif" },
  confirme: { cout: 2, puissance: 4, note: 76, libelle: "Confirmé" },
  star: { cout: 4, puissance: 8, note: 84, libelle: "Star" },
  icone: { cout: 5, puissance: 11, note: 90, libelle: "Icône" },
  legende: { cout: 6, puissance: 14, note: 92, libelle: "Légende" },
};

export const ZONES_COUP = ["Défense", "Milieu", "Attaque"] as const;
export const BONNE_ZONE: Record<PosteCode, number> = { G: 0, D: 0, M: 1, A: 2 };
export const LIBELLES_POSTE_CODE: Record<PosteCode, string> = {
  G: "Gardien", D: "Défenseur", M: "Milieu", A: "Attaquant",
};
// Composition du deck : 1 gardien, 3 défenseurs, 4 milieux, 3 attaquants.
export const COMPOSITION_DECK: PosteCode[] =
  ["G", "D", "D", "D", "M", "M", "M", "M", "A", "A", "A"];

export function posteCodeDe(joueur: JoueurEquipe): PosteCode | null {
  switch (famillePoste(joueur.poste)) {
    case "gardien": return "G";
    case "defense": return "D";
    case "milieu": return "M";
    case "attaque": return "A";
    default: return null;
  }
}
export const versCarteCoup = (j: JoueurEquipe): CarteCoup | null => {
  const posteCode = posteCodeDe(j);
  return posteCode ? { ...j, posteCode } : null;
};

export interface ConditionCoup {
  id: string; nom: string; description: string; max?: number;
  effet: (c: CarteCoup, zoneCartes: CarteCoup[]) => number;
}
// CONDITIONS du prototype, à l'identique (effets et libellés).
export const CONDITIONS_COUP: ConditionCoup[] = [
  { id: "derby", nom: "Derby",
    description: "+3 aux joueurs d’un même pays réunis ici",
    effet: (c, l) => l.some(o => o !== c && o.pays && o.pays === c.pays) ? 3 : 0 },
  { id: "pluie", nom: "Pluie", description: "Attaquants -2",
    effet: c => c.posteCode === "A" ? -2 : 0 },
  { id: "soir-europeen", nom: "Soir européen",
    description: "Stars, Icônes et Légendes +3",
    effet: c => STATUTS_COUP[c.statut].cout >= 4 ? 3 : 0 },
  { id: "jeunes-pousses", nom: "Jeunes pousses",
    description: "Joueurs Effectif +3",
    effet: c => c.statut === "effectif" ? 3 : 0 },
  { id: "terrain-lourd", nom: "Terrain lourd",
    description: "3 cartes maximum par joueur ici", max: 3, effet: () => 0 },
  { id: "public-en-feu", nom: "Public en feu",
    description: "+4 au premier joueur posé ici",
    effet: (c, l) => l[0] === c ? 4 : 0 },
  { id: "jeu-de-couloirs", nom: "Jeu de couloirs",
    description: "Milieux +3",
    effet: c => c.posteCode === "M" ? 3 : 0 },
];
export const conditionParId = (id?: string | null) =>
  CONDITIONS_COUP.find(c => c.id === id) ?? null;

// Bonus de niveau : niveau 1 à 8 → +0 à +3 (prototype).
export const puissanceBase = (c: CarteCoup) =>
  STATUTS_COUP[c.statut].puissance
  + Math.floor((Math.max(1, Math.min(8, c.niveauCarte)) - 1) / 2);
export const noteCoup = (c: CarteCoup) =>
  STATUTS_COUP[c.statut].note + c.niveauCarte - 1;
export const coutCoup = (c: CarteCoup) => STATUTS_COUP[c.statut].cout;

// puissances() du prototype, à l'identique.
export function puissancesCoup(miennes: CarteCoup[], adverses: CarteCoup[],
  zone: number, condition?: ConditionCoup | null): [number[], number[]] {
  const brut = (l: CarteCoup[]) => l.map(c => {
    let p = puissanceBase(c);
    if (BONNE_ZONE[c.posteCode] !== zone) p -= 3; // mauvais poste
    p += Math.min(3, l.filter(o => o !== c
      && (o.club === c.club || (o.pays && o.pays === c.pays))).length);
    if (c.posteCode === "G" && zone === 0) p += 4; // gardien
    p += l.filter(o => o !== c && o.posteCode === "M").length;
    if (c.posteCode === "D" && l.some(o => o !== c && o.posteCode === "D"))
      p += 2; // charnière
    if (condition) p += condition.effet(c, l);
    return Math.max(0, p);
  });
  const a = brut(miennes), b = brut(adverses);
  const ta = a.reduce((x, y) => x + y, 0), tb = b.reduce((x, y) => x + y, 0);
  miennes.forEach((c, i) => { if (c.posteCode === "A" && ta < tb) a[i] += 3; });
  adverses.forEach((c, i) => { if (c.posteCode === "A" && tb < ta) b[i] += 3; });
  return [a, b];
}

export interface BilanCoup {
  zonesMoi: number; zonesAdversaire: number;
  totalMoi: number; totalAdversaire: number;
  resultat: 1 | 0 | -1; // 1 je gagne, -1 je perds, 0 nul
  totauxZones: { moi: number; adversaire: number }[];
}
// Conditions visibles : la zone i révèle sa condition quand i < tour
// (prototype vue()). Le bilan utilise les conditions visibles.
export const conditionVisible = (conditions: (string | null)[],
  zone: number, tour: number) =>
  zone < tour ? conditionParId(conditions[zone]) : null;

export function bilanCoup(zonesMoi: CarteCoup[][],
  zonesAdversaire: CarteCoup[][], conditions: (string | null)[],
  tour: number): BilanCoup {
  let zonesMoiGagnees = 0, zonesAdvGagnees = 0, totalMoi = 0, totalAdv = 0;
  const totauxZones = [0, 1, 2].map(i => {
    const [a, b] = puissancesCoup(zonesMoi[i], zonesAdversaire[i], i,
      conditionVisible(conditions, i, tour));
    const x = a.reduce((s, v) => s + v, 0), y = b.reduce((s, v) => s + v, 0);
    totalMoi += x; totalAdv += y;
    if (x > y) zonesMoiGagnees++;
    if (y > x) zonesAdvGagnees++;
    return { moi: x, adversaire: y };
  });
  const resultat = zonesMoiGagnees !== zonesAdvGagnees
    ? Math.sign(zonesMoiGagnees - zonesAdvGagnees)
    : Math.sign(totalMoi - totalAdv);
  return { zonesMoi: zonesMoiGagnees, zonesAdversaire: zonesAdvGagnees,
    totalMoi, totalAdversaire: totalAdv,
    resultat: resultat as 1 | 0 | -1, totauxZones };
}

export const maxCartesZone = (conditions: (string | null)[],
  zone: number, tour: number) =>
  conditionVisible(conditions, zone, tour)?.max ?? 4;

export function melanger<T>(liste: T[],
  aleatoire: () => number = Math.random): T[] {
  const l = [...liste];
  for (let i = l.length - 1; i > 0; i--) {
    const j = Math.floor(aleatoire() * (i + 1));
    [l[i], l[j]] = [l[j], l[i]];
  }
  return l;
}

// Main de départ du prototype : 4 cartes dont une pas chère
// (Effectif coût 1) si le deck en contient une.
export function mainDepart(deck: CarteCoup[]): {
  main: CarteCoup[]; deck: CarteCoup[];
} {
  const reste = [...deck];
  const i = reste.findIndex(c => coutCoup(c) === 1);
  const main: CarteCoup[] = [];
  if (i >= 0) main.push(reste.splice(i, 1)[0]);
  while (main.length < 4 && reste.length) main.push(reste.shift()!);
  return { main, deck: reste };
}

// Ordinateur du prototype (joueIA), à l'identique : il ne voit pas
// les cartes posées ce tour par le joueur (zonesMoi = avant pose).
// Mute zonesIA/mainIA comme le prototype, retourne les poses.
export function joueOrdinateurCoup(entree: {
  tour: number; mainIA: CarteCoup[]; zonesIA: CarteCoup[][];
  zonesMoi: CarteCoup[][]; conditions: (string | null)[];
  aleatoire?: () => number;
}): { carte: CarteCoup; zone: number }[] {
  const aleatoire = entree.aleatoire ?? Math.random;
  let energie = entree.tour;
  const poses: { carte: CarteCoup; zone: number }[] = [];
  for (;;) {
    let meilleur: { c: CarteCoup; i: number; v: number; cout: number } | null = null;
    for (const c of entree.mainIA) {
      const cout = coutCoup(c);
      if (cout > energie) continue;
      for (let i = 0; i < 3; i++) {
        if (entree.zonesIA[i].length
          >= maxCartesZone(entree.conditions, i, entree.tour)) continue;
        const valeur = (l: CarteCoup[]) => {
          const [a, b] = puissancesCoup(l, entree.zonesMoi[i], i,
            conditionVisible(entree.conditions, i, entree.tour));
          const m = a.reduce((x, y) => x + y, 0) - b.reduce((x, y) => x + y, 0);
          return Math.tanh(m / 6) * 10 + m * 0.1;
        };
        const v = valeur([...entree.zonesIA[i], c])
          - valeur(entree.zonesIA[i]) + cout * 1.5 + aleatoire() * 2;
        if (!meilleur || v > meilleur.v) meilleur = { c, i, v, cout };
      }
    }
    if (!meilleur) break;
    entree.zonesIA[meilleur.i].push(meilleur.c);
    entree.mainIA.splice(entree.mainIA.indexOf(meilleur.c), 1);
    energie -= meilleur.cout;
    poses.push({ carte: meilleur.c, zone: meilleur.i });
  }
  return poses;
}
