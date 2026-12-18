// Photos joueurs TheSportsDB (choix de Matteo) récupérées via l'API gratuite
// et mises en cache ici : aucun appel API à l'affichage.
// cutout = image détourée (fond transparent), sinon photo classique (thumb).
export const PHOTOS_LDC: Record<string, { photo: string; cutout: boolean; poste?: string }> = {};
