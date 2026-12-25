// Configuration unique du jeu (prompt Matteo 2026-12-25, 8 niveaux) :
// niveaux, clubs et couleurs, chances, points, coûts, boosters.
// Modifier les réglages ici, sans toucher au reste du code.
export const NIVEAUX_CARTES = [
  { niveau: 1, nom: "Bronze", etoiles: 1, couleursClub: true },
  { niveau: 2, nom: "Argent", etoiles: 2, couleursClub: true },
  { niveau: 3, nom: "Or", etoiles: 3, couleursClub: true },
  { niveau: 4, nom: "Or noir", etoiles: 4, couleursClub: false },
  { niveau: 5, nom: "Émeraude", etoiles: 5, couleursClub: false },
  { niveau: 6, nom: "Rubis", etoiles: 6, couleursClub: false },
  { niveau: 7, nom: "Diamant", etoiles: 7, couleursClub: false },
  { niveau: 8, nom: "Holographique", etoiles: 8, couleursClub: false },
] as const;
// Niveau affiché en attendant points/améliorations (étapes 2-3) :
// seuils d'exemplaires, Diamant/Holographique réservés aux améliorations.
export const SEUILS_NIVEAU_AFFICHE = [1, 3, 6, 10, 20, 35];
export const NIVEAU_FIXE_CATEGORIE = { icone: 7, star: 6, coach: 4 } as const;
export function niveauAffiche(exemplaires: number, categorie: string = "joueur"): number {
  if (categorie in NIVEAU_FIXE_CATEGORIE)
    return NIVEAU_FIXE_CATEGORIE[categorie as keyof typeof NIVEAU_FIXE_CATEGORIE];
  let n = 1;
  SEUILS_NIVEAU_AFFICHE.forEach((seuil, i) => { if (exemplaires >= seuil) n = i + 1; });
  return n;
}
// Coût en points pour passer au niveau suivant (index = niveau actuel).
export const COUTS_AMELIORATION = [0, 50, 100, 200, 350, 600, 1000, 2000];
export const CATEGORIES_JOUEURS = [
  { id: "icone", nom: "Icône", max: 10, chance: 0.01, pointsDoublon: 100 },
  { id: "star", nom: "Star", max: 40, chance: 0.06, pointsDoublon: 30 },
  { id: "confirme", nom: "Confirmé", max: 90, chance: 0.18, pointsDoublon: 10 },
  { id: "effectif", nom: "Effectif", max: null, chance: 0.75, pointsDoublon: 5 },
] as const;
export const POINTS = { missionJour: 10, miniJeuGagne: 5, miniJeuxMaxParJour: 3, clubComplete: 200 };
export const BOOSTERS = { parJourParAlbum: 2, cartesParBooster: 5 };
// Photos joueurs : licences collectées dans licences-photos.ts (page
// /credits). masquerSansLicenceVerifiee = true pour ne plus afficher que
// les photos dont la licence libre est confirmée (silhouette sinon).
// Défaut false : photos visibles, le temps de juger la couverture.
export const PHOTOS = { masquerSansLicenceVerifiee: false };
// Couleurs des clubs (niveaux 1 à 3) : cadre = --club-1/2/3,
// teinte = 5 couleurs du fond, du plus sombre au plus clair.
// Ajouter un club = ajouter une ligne. Paris/Marseille/Monaco/Madrid :
// valeurs du prompt ; les 32 autres clubs LDC adaptés de leurs tons réels.
export interface CouleursNiveaux { cadre: [string, string, string]; teinte: [string, string, string, string, string] }
export const CLUBS_NIVEAUX: Record<string, CouleursNiveaux> = {
  "À découvrir": { cadre: ["#3a3a3a", "#262626", "#141414"], teinte: ["#050505", "#141414", "#2e2e2e", "#4a4a4a", "#8a8a8a"] },
  "Paris Saint-Germain": { cadre: ["#1d477c", "#132f5a", "#0b1a36"], teinte: ["#01030c", "#08205a", "#2344a4", "#d93655", "#ffe3e3"] },
  "Real Madrid": { cadre: ["#5b4d96", "#3f3470", "#251e47"], teinte: ["#05040c", "#241c4d", "#6a5ba8", "#cfc8ee", "#ffffff"] },
  "FC Barcelone": { cadre: ["#a50044", "#5c1251", "#08102a"], teinte: ["#02050d", "#08102a", "#a50044", "#a50044", "#edbb00"] },
  "Bayern Munich": { cadre: ["#dc052d", "#b60423", "#40010b"], teinte: ["#130003", "#40010b", "#dc052d", "#dc052d", "#ffffff"] },
  "Liverpool": { cadre: ["#9e0b1f", "#562429", "#071b17"], teinte: ["#020807", "#071b17", "#9e0b1f", "#c8102e", "#f6eb61"] },
  "Manchester City": { cadre: ["#3d8bc2", "#286290", "#081a2a"], teinte: ["#02080d", "#081a2a", "#3d8bc2", "#6cabdd", "#ffffff"] },
  "Arsenal": { cadre: ["#d90429", "#701d4e", "#031833"], teinte: ["#01070f", "#031833", "#d90429", "#ef0107", "#9c824a"] },
  "Chelsea": { cadre: ["#034694", "#02326e", "#010e20"], teinte: ["#00040a", "#010e20", "#034694", "#034694", "#ffffff"] },
  "Inter Milan": { cadre: ["#0068a8", "#053959", "#040404"], teinte: ["#010101", "#040404", "#0068a8", "#0068a8", "#ffffff"] },
  "Borussia Dortmund": { cadre: ["#f5c400", "#836a08", "#080808"], teinte: ["#020202", "#080808", "#f5c400", "#fde100", "#fcf0bf"] },
  "Atlético de Madrid": { cadre: ["#cb3524", "#702e41", "#0a112a"], teinte: ["#03050d", "#0a112a", "#cb3524", "#cb3524", "#ffffff"] },
  "Bayer Leverkusen": { cadre: ["#c8102e", "#6c1020", "#080808"], teinte: ["#020202", "#080808", "#c8102e", "#e32221", "#ffffff"] },
  "Newcastle": { cadre: ["#1c1c1c", "#2e6981", "#1d5268"], teinte: ["#09191f", "#1d5268", "#1c1c1c", "#ffffff", "#41b6e6"] },
  "Tottenham": { cadre: ["#132257", "#0c1536", "#060a1a"], teinte: ["#020308", "#060a1a", "#132257", "#ffffff", "#c4c8d5"] },
  "Juventus": { cadre: ["#1c1c1c", "#725e22", "#5a4812"], teinte: ["#1b1605", "#5a4812", "#1c1c1c", "#ffffff", "#c8a028"] },
  "Naples": { cadre: ["#0f7fc4", "#0a5c91", "#031a2a"], teinte: ["#01080d", "#031a2a", "#0f7fc4", "#12a0d7", "#ffffff"] },
  "Benfica": { cadre: ["#e30613", "#7a0c12", "#080808"], teinte: ["#020202", "#080808", "#e30613", "#e30613", "#ffffff"] },
  "Sporting CP": { cadre: ["#008057", "#035e40", "#031b12"], teinte: ["#010805", "#031b12", "#008057", "#008057", "#ffffff"] },
  "Marseille": { cadre: ["#1f8fc4", "#12658f", "#0a3d5a"], teinte: ["#010810", "#063a5c", "#1191cc", "#7fd6f7", "#ffffff"] },
  "Monaco": { cadre: ["#b3202b", "#85121c", "#52090f"], teinte: ["#0c0102", "#4a0509", "#b30f1c", "#f4585a", "#fff0ec"] },
  "Atalanta": { cadre: ["#1e5aa8", "#143259", "#040404"], teinte: ["#010101", "#040404", "#1e5aa8", "#1e71b8", "#ffffff"] },
  "Villarreal": { cadre: ["#e8c400", "#748a44", "#00243d"], teinte: ["#000b12", "#00243d", "#e8c400", "#ffe667", "#f9f0bf"] },
  "Athletic Bilbao": { cadre: ["#ee2523", "#801b1a", "#080808"], teinte: ["#020202", "#080808", "#ee2523", "#ee2523", "#ffffff"] },
  "Eintracht Francfort": { cadre: ["#e1000f", "#790810", "#080808"], teinte: ["#020202", "#080808", "#e1000f", "#e1000f", "#ffffff"] },
  "Club Bruges": { cadre: ["#0055a4", "#053057", "#040404"], teinte: ["#010101", "#040404", "#0055a4", "#0055a4", "#bfd4e8"] },
  "Galatasaray": { cadre: ["#a90432", "#d35e22", "#725308"], teinte: ["#221902", "#725308", "#a90432", "#a90432", "#fdb912"] },
  "Olympiacos": { cadre: ["#d90429", "#870219", "#41010c"], teinte: ["#140004", "#41010c", "#d90429", "#e30613", "#ffffff"] },
  "Slavia Prague": { cadre: ["#b30d24", "#6f0816", "#36040b"], teinte: ["#100103", "#36040b", "#b30d24", "#e30613", "#ffffff"] },
  "PSV Eindhoven": { cadre: ["#e63312", "#8f200b", "#450f05"], teinte: ["#150402", "#450f05", "#e63312", "#ed1c24", "#ffffff"] },
  "Ajax": { cadre: ["#d2122e", "#820b1d", "#3f050e"], teinte: ["#130204", "#3f050e", "#d2122e", "#d2122e", "#ffffff"] },
  "Bodø/Glimt": { cadre: ["#e8c400", "#7c6a08", "#080808"], teinte: ["#020202", "#080808", "#e8c400", "#ffd200", "#f9f0bf"] },
  "FC Copenhague": { cadre: ["#16265e", "#0e183a", "#070b1c"], teinte: ["#020308", "#070b1c", "#16265e", "#ffffff", "#c5c9d7"] },
  "Pafos FC": { cadre: ["#0055a4", "#003566", "#001a31"], teinte: ["#00080f", "#001a31", "#0055a4", "#0055a4", "#ffffff"] },
  "Qarabağ": { cadre: ["#1c1c1c", "#4b3c18", "#372909"], teinte: ["#100c03", "#372909", "#1c1c1c", "#ffffff", "#c8a028"] },
  "Kairat Almaty": { cadre: ["#e8c400", "#7c6a08", "#080808"], teinte: ["#020202", "#080808", "#e8c400", "#ffd200", "#f9f0bf"] },
  "Union Saint-Gilloise": { cadre: ["#e8c400", "#797732", "#04132d"], teinte: ["#01060e", "#04132d", "#e8c400", "#ffd200", "#f9f0bf"] },
  "Saint-Étienne": { cadre: ["#14834a", "#0d5e36", "#073a21"], teinte: ["#000a05", "#04391f", "#0d8a4a", "#63d890", "#f0fff5"] },
};
export const couleursNiveauxClub = (club: string) =>
  CLUBS_NIVEAUX[club] ?? CLUBS_NIVEAUX["Paris Saint-Germain"];
