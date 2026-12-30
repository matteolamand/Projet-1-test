// Gestes d'ouverture de pack (correction Matteo 2026-12-30) :
// le glisser sur les pointillés est prioritaire et verrouille la
// rotation ; on ne tourne le pack qu'en commençant hors de la ligne
// de découpe. La bande tactile est large (doigt sur téléphone) et
// suit la position réelle projetée des pointillés 3D.
export interface LigneDecoupe {
  gauche: number; droite: number; y: number; visible: boolean;
}

export const BANDE_DECOUPE_PX = 64;
export const MARGE_DECOUPE_PX = 40;
// Distance horizontale à parcourir, en fraction de la largeur du
// pack : assez pour sentir la découpe, assez courte pour réussir
// en partant du milieu des pointillés, dans un sens ou dans l'autre.
export const DISTANCE_DECOUPE = 0.58;
export const SEUIL_DECOUPE = 0.92;

export function surLigneDecoupe(x: number, y: number, ligne: LigneDecoupe): boolean {
  if (!ligne.visible) return false;
  return Math.abs(y - ligne.y) <= BANDE_DECOUPE_PX
    && x >= ligne.gauche - MARGE_DECOUPE_PX
    && x <= ligne.droite + MARGE_DECOUPE_PX;
}

// Progression 0..1 selon la distance horizontale parcourue depuis le
// point où le geste de découpe a commencé, quel que soit le sens.
export function progressionDecoupe(xDepart: number, x: number, ligne: LigneDecoupe): number {
  const largeur = Math.max(160, ligne.droite - ligne.gauche);
  return Math.min(1, Math.abs(x - xDepart) / (largeur * DISTANCE_DECOUPE));
}

// Décision robuste sur iPhone : dès qu'un glisser est franchement
// horizontal, c'est une découpe, même si le doigt a commencé un peu
// au-dessus ou au-dessous des pointillés. La rotation du pack se fait
// par le bouton dédié (et un glisser vertical), jamais en concurrence
// avec la découpe.
export function modeGestePack(dx: number, dy: number): "cut" | "rot" | null {
  if (Math.abs(dx) >= 14 && Math.abs(dx) >= Math.abs(dy)) return "cut";
  if (Math.abs(dy) >= 18 && Math.abs(dy) > Math.abs(dx)) return "rot";
  return null;
}

// Côté local du pack d'où part la traînée lumineuse : elle suit le
// doigt à l'écran, face comme dos (le dos est retourné en Y).
export function ancreDecoupe(sensEcran: number, faceVisible: boolean): number {
  const sens = sensEcran < 0 ? -1 : 1;
  return faceVisible ? -sens : sens;
}

// Angle de face le plus proche : pendant la découpe, le pack est
// verrouillé bien à plat, devant ou dos, sans rotation parasite.
export function angleFaceProche(yaw: number): number {
  return Math.round(yaw / Math.PI) * Math.PI;
}
