// Configuration partagée client/serveur du mini-jeu « 4 indices 1 joueur »
// (refonte 2026-12-28, Matteo : facile / intermédiaire / difficile, sans
// temps de réponse pour l'instant). Aucune donnée de joueur ici : ce fichier
// peut être importé par le navigateur sans embarquer le pool serveur.
export type ModeQuatreIndices = "facile" | "intermediaire" | "difficile";

export interface ConfigModeQuatreIndices {
  id: ModeQuatreIndices;
  label: string;
  description: string;
  pointsManche: number;
  coutIndice: number;
  penaliteEssai: number;
  pointsMinManche: number;
  seuilPack1: number;
  seuilPack2: number;
  coinsDiviseur: number;
  seuilPointsCommuns: number;
  pointsCommuns: number;
}

export const MODES_QUATRE_INDICES: Record<ModeQuatreIndices, ConfigModeQuatreIndices> = {
  facile: {
    id: "facile", label: "Facile",
    description: "Stars reconnaissables, indices directs dès le premier, récompenses réduites.",
    pointsManche: 60, coutIndice: 8, penaliteEssai: 15, pointsMinManche: 15,
    seuilPack1: 240, seuilPack2: 9999, coinsDiviseur: 10,
    seuilPointsCommuns: 9999, pointsCommuns: 0,
  },
  intermediaire: {
    id: "intermediaire", label: "Intermédiaire",
    description: "Joueurs variés, indices progressifs du générique au ciblé, récompenses actuelles.",
    pointsManche: 100, coutIndice: 15, penaliteEssai: 25, pointsMinManche: 25,
    seuilPack1: 300, seuilPack2: 450, coinsDiviseur: 5,
    seuilPointsCommuns: 300, pointsCommuns: 5,
  },
  difficile: {
    id: "difficile", label: "Difficile",
    description: "Joueurs moins connus, indices moins évidents au départ, récompenses supérieures.",
    pointsManche: 125, coutIndice: 20, penaliteEssai: 25, pointsMinManche: 25,
    seuilPack1: 325, seuilPack2: 550, coinsDiviseur: 4,
    seuilPointsCommuns: 325, pointsCommuns: 8,
  },
};

export const normaliserModeQuatreIndices = (mode: unknown): ModeQuatreIndices =>
  mode === "facile" || mode === "difficile" ? mode : "intermediaire";
export const configModeQuatreIndices = (mode?: unknown) =>
  MODES_QUATRE_INDICES[normaliserModeQuatreIndices(mode)];

export const ESSAIS_MAX_QUATRE_INDICES = 4;

// Premier indice gratuit, chaque indice supplémentaire coûte, chaque faux
// coûte aussi ; plancher par niveau, comme « Qui suis-je ? ».
export function pointsPotentielsQuatreIndices(
  indicesReveles: number, essaisRates: number, mode?: unknown,
): number {
  const config = configModeQuatreIndices(mode);
  return Math.max(config.pointsMinManche,
    config.pointsManche
      - config.coutIndice * Math.max(0, indicesReveles - 1)
      - config.penaliteEssai * Math.max(0, essaisRates));
}
