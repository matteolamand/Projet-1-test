// Designs de pack — nouveau pack de Matteo (2026-12-31, pour-muse_4.zip,
// prompt-muse-nouveau-pack.md) : fond noir à poussière d'or, un seul
// emblème au centre (losange CC, or plein et lettres noires pour le
// Premium), nom de l'album écrit UNE fois avec une fine bande de
// couleurs dessous. Supprimés : écussons des clubs, logo de ligue,
// sponsors, cercles, lignes, « Card Collector », « 18 clubs… »,
// « 5 cartes · booster ». Le même design habille le carrousel de
// l'accueil, la boutique, la page album (SachetPack) et la texture du
// sachet 3D d'ouverture (OuverturePackModele, art() de source/pack.js).
export type EmblemePack =
  | "premium" | "etoiles-europe" | "hexagone" | "couronne" | "flamme"
  | "bouclier" | "sprint" | "orbites" | "anneaux" | "globe" | "continent"
  | "laurier-etoile" | "carte-signee" | "tactique" | "stade" | "sphère-or";

export interface DesignPack {
  albumId: string;
  nom: string;
  lignes: string[]; // nom découpé pour la typographie du sachet
  accroche: string;
  fond1: string; // haut du sachet (couleur de la compétition, profonde)
  fond2: string; // bas du sachet, presque noir teinté
  accent: string; // couleur signature de la ligue (emblème, motif, liserés)
  accent2: string; // second ton du métal / du foil (souvent l'or maison)
  eclat: string; // halo lumineux derrière l'emblème (rgba)
  motif: "etoiles" | "rayures" | "laurier" | "signature" | "terrain" | "continents" | "diagonale" | "arcs";
  embleme: EmblemePack;
  continent?: "afrique" | "amerique" | "asie" | "oceanie";
  statut: "disponible" | "bientot";
  premium?: boolean; // pack commun toutes cartes : noir/or + arc-en-ciel discret
}

// Prix d'ouverture en Coins (Matteo 2026-12-30), affichés partout à
// l'identique ; le serveur reste seul juge du débit. Sachet d'album :
// uniquement les cartes de cet album. Pack premium commun, plus cher :
// toutes les cartes de tous les albums actifs.
export type QuantitePack = 1 | 5 | 10;
export const QUANTITES_PACK: QuantitePack[] = [1, 5, 10];
export const PRIX_PACK_ALBUM: Record<QuantitePack, number> = { 1: 400, 5: 1800, 10: 3400 };
export const PRIX_PACK_PREMIUM: Record<QuantitePack, number> = { 1: 600, 5: 2700, 10: 5100 };
export const PRIX_PACKS_SPECIAUX: Record<string, Record<QuantitePack, number>> = {
  coachs: { 1: 600, 5: 2700, 10: 5100 },
  "stars-signees": { 1: 1200, 5: 5400, 10: 10200 },
  icones: { 1: 2000, 5: 9000, 10: 17000 },
};
export const prixPackAlbum = (albumId: string, quantite: QuantitePack): number =>
  albumId === "premium" ? PRIX_PACK_PREMIUM[quantite]
  : (PRIX_PACKS_SPECIAUX[albumId] ?? PRIX_PACK_ALBUM)[quantite];
export const prixPack = (premium: boolean, quantite: QuantitePack): number =>
  (premium ? PRIX_PACK_PREMIUM : PRIX_PACK_ALBUM)[quantite];
export const formatCoins = (n: number): string => n.toLocaleString("fr-FR");

export const DESIGNS_PACK: DesignPack[] = [
  { albumId: "premium", nom: "Pack Premium", lignes: ["Pack", "Premium"],
    accroche: "Toutes les cartes, tous les albums",
    fond1: "#1d1608", fond2: "#050403", accent: "#f3d577", accent2: "#fff3c4",
    eclat: "rgba(243,213,119,0.4)",
    motif: "etoiles", embleme: "premium", statut: "disponible", premium: true },
  { albumId: "ligue-des-champions", nom: "Ligue des champions", lignes: ["Ligue des", "Champions"],
    accroche: "36 clubs, les soirées européennes",
    fond1: "#0a2a6e", fond2: "#03091f", accent: "#9cc4ff", accent2: "#d4af37",
    eclat: "rgba(90,150,255,0.45)",
    motif: "etoiles", embleme: "etoiles-europe", statut: "disponible" },
  { albumId: "ligue-1", nom: "Ligue 1", lignes: ["Ligue 1"],
    accroche: "18 clubs, le championnat de France",
    fond1: "#0a2342", fond2: "#030d1c", accent: "#2fe6a8", accent2: "#d4af37",
    eclat: "rgba(47,230,168,0.32)",
    motif: "terrain", embleme: "hexagone", statut: "disponible" },
  { albumId: "icones", nom: "Icônes", lignes: ["Icônes"],
    accroche: "Les légendes éternelles",
    fond1: "#211a08", fond2: "#070605", accent: "#f3d577", accent2: "#fff3c4",
    eclat: "rgba(243,213,119,0.38)",
    motif: "laurier", embleme: "laurier-etoile", statut: "disponible" },
  { albumId: "stars-signees", nom: "Stars signées", lignes: ["Stars", "Signées"],
    accroche: "La star de chaque club, signée or",
    fond1: "#341243", fond2: "#0d0512", accent: "#e7c25c", accent2: "#c9b8ff",
    eclat: "rgba(190,150,255,0.36)",
    motif: "signature", embleme: "carte-signee", statut: "disponible" },
  { albumId: "coachs", nom: "Coachs", lignes: ["Coachs"],
    accroche: "Les stratèges du banc",
    fond1: "#12303a", fond2: "#050d10", accent: "#d4af37", accent2: "#7fd4c1",
    eclat: "rgba(127,212,193,0.3)",
    motif: "terrain", embleme: "tactique", statut: "disponible" },
  { albumId: "ligue-europa", nom: "Ligue Europa", lignes: ["Ligue", "Europa"],
    accroche: "Les jeudis européens arrivent",
    fond1: "#4a2406", fond2: "#170b02", accent: "#ff9a3c", accent2: "#d4af37",
    eclat: "rgba(255,138,60,0.4)",
    motif: "etoiles", embleme: "orbites", statut: "bientot" },
  { albumId: "ligue-conference", nom: "Ligue Conférence", lignes: ["Ligue", "Conférence"],
    accroche: "Le tour d'Europe des clubs",
    fond1: "#07301e", fond2: "#02120a", accent: "#2fe6a8", accent2: "#d4af37",
    eclat: "rgba(47,230,168,0.34)",
    motif: "arcs", embleme: "anneaux", statut: "bientot" },
  { albumId: "premier-league", nom: "Premier League", lignes: ["Premier", "League"],
    accroche: "Le championnat d'Angleterre",
    fond1: "#34105e", fond2: "#12041f", accent: "#ff2e7e", accent2: "#04d8e8",
    eclat: "rgba(255,46,126,0.36)",
    motif: "diagonale", embleme: "couronne", statut: "disponible" },
  { albumId: "liga", nom: "Liga", lignes: ["Liga"],
    accroche: "Le championnat d'Espagne",
    fond1: "#4d0d0d", fond2: "#180404", accent: "#ff5a3c", accent2: "#ffb03c",
    eclat: "rgba(255,90,60,0.4)",
    motif: "diagonale", embleme: "flamme", statut: "disponible" },
  { albumId: "serie-a", nom: "Serie A", lignes: ["Serie A"],
    accroche: "Le championnat d'Italie",
    fond1: "#07264f", fond2: "#03101f", accent: "#2e9bff", accent2: "#37d67a",
    eclat: "rgba(46,155,255,0.4)",
    motif: "rayures", embleme: "bouclier", statut: "disponible" },
  { albumId: "bundesliga", nom: "Bundesliga", lignes: ["Bundesliga"],
    accroche: "Le championnat d'Allemagne",
    fond1: "#38060a", fond2: "#140203", accent: "#ff3355", accent2: "#f6e27a",
    eclat: "rgba(255,51,85,0.36)",
    motif: "diagonale", embleme: "sprint", statut: "disponible" },
  { albumId: "euro", nom: "Euro", lignes: ["Euro"],
    accroche: "Le championnat d'Europe des nations",
    fond1: "#0a2a5e", fond2: "#040f24", accent: "#ffd23c", accent2: "#35c4ff",
    eclat: "rgba(53,196,255,0.38)",
    motif: "arcs", embleme: "anneaux", statut: "bientot" },
  { albumId: "coupe-du-monde", nom: "Coupe du Monde", lignes: ["Coupe du", "Monde"],
    accroche: "Le rendez-vous planétaire",
    fond1: "#0d3038", fond2: "#04141a", accent: "#f6e27a", accent2: "#35d0ba",
    eclat: "rgba(246,226,122,0.36)",
    motif: "continents", embleme: "globe", statut: "bientot" },
  { albumId: "can", nom: "CAN", lignes: ["CAN"],
    accroche: "La fête du football africain",
    fond1: "#16400f", fond2: "#060f04", accent: "#e7c25c", accent2: "#d64541",
    eclat: "rgba(231,194,92,0.36)",
    motif: "continents", embleme: "continent", continent: "afrique", statut: "bientot" },
  { albumId: "copa-america", nom: "Copa América", lignes: ["Copa", "América"],
    accroche: "Le football sud-américain",
    fond1: "#0f3a52", fond2: "#04101a", accent: "#6fc3ff", accent2: "#f3d577",
    eclat: "rgba(111,195,255,0.38)",
    motif: "continents", embleme: "continent", continent: "amerique", statut: "bientot" },
  { albumId: "coupe-asie", nom: "Coupe d'Asie", lignes: ["Coupe", "d'Asie"],
    accroche: "Le continent asiatique en jeu",
    fond1: "#3d1230", fond2: "#12040e", accent: "#ff7a9c", accent2: "#e7c25c",
    eclat: "rgba(255,122,156,0.34)",
    motif: "continents", embleme: "continent", continent: "asie", statut: "bientot" },
  { albumId: "coupe-oceanie", nom: "Coupe d'Océanie", lignes: ["Coupe", "d'Océanie"],
    accroche: "Les îles du Pacifique",
    fond1: "#083a46", fond2: "#021014", accent: "#35d0ba", accent2: "#f6e27a",
    eclat: "rgba(53,208,186,0.36)",
    motif: "continents", embleme: "continent", continent: "oceanie", statut: "bientot" },
  { albumId: "stades", nom: "Stades", lignes: ["Stades"],
    accroche: "Les cathédrales du football",
    fond1: "#1a2438", fond2: "#070a12", accent: "#d4af37", accent2: "#9cc4ff",
    eclat: "rgba(156,196,255,0.32)",
    motif: "arcs", embleme: "stade", statut: "bientot" },
  { albumId: "ballon-dor", nom: "Ballon d'Or", lignes: ["Ballon", "d'Or"],
    accroche: "Le meilleur joueur du monde",
    fond1: "#241c08", fond2: "#0a0803", accent: "#f6e27a", accent2: "#fff3c4",
    eclat: "rgba(246,226,122,0.42)",
    motif: "etoiles", embleme: "sphère-or", statut: "bientot" },
];

export const designPack = (albumId: string): DesignPack =>
  DESIGNS_PACK.find(d => d.albumId === albumId)
  ?? DESIGNS_PACK.find(d => d.albumId === "ligue-des-champions")!;

// Dernières sorties de l'accueil : le pack premium commun en premier
// (visible sans glisser), puis les packs d'album ouverts, puis les
// albums annoncés — ordre éditorial, modifiable ici.
export const SORTIES_ACCUEIL: string[] = [
  "premium", "ligue-des-champions", "ligue-1", "premier-league", "liga", "serie-a", "bundesliga", "stars-signees", "icones", "coachs",
  "ligue-europa", "coupe-du-monde", "coupe-asie", "coupe-oceanie",
];

// Bande de couleurs sous le nom : valeurs exactes d'ALBUMS dans
// source/pack.js v5 (pour-muse_5.zip, 2026-12-31), complétées en v6
// (pour-muse_6_0_7dzn.zip, ALBUMS lignes 19-28) pour les albums
// « Bientôt » — euro/europa/conference corrigées (copie LDC en v5).
// Ligue 1 et Premium inchangés ; les autres albums ont leur bande propre.
const OR_BANDE = ["#fff1b8", "#e7c25c", "#a9791f", "#e7c25c", "#fff1b8"];
export const BANDE_PACK: Record<string, string[]> = {
  "ligue-1": ["#2450a8", "#f2f2f2", "#d0313c"],
  "ligue-des-champions": ["#123a8c", "#2f62c9", "#e7c25c", "#2f62c9", "#123a8c"],
  premium: OR_BANDE,
  icones: ["#fff1b8", "#e7c25c", "#fff1b8"],
  coachs: ["#e9efe6", "#e7c25c", "#e9efe6"],
  "stars-signees": ["#fff1b8", "#e7c25c", "#fff1b8"],
  "premier-league": ["#00c2d1", "#ffffff", "#eb2a8c"],
  liga: ["#c60b1e", "#ffc400", "#c60b1e"],
  "serie-a": ["#009246", "#ffffff", "#ce2b37"],
  bundesliga: ["#111111", "#dd0000", "#ffce00"],
  "ligue-europa": ["#ff7a00", "#ffffff", "#ff7a00"],
  "ligue-conference": ["#00b866", "#ffffff", "#00b866"],
  euro: ["#eb284b", "#ffcd00", "#00b9eb"],
  "coupe-du-monde": ["#fff1b8", "#e7c25c", "#fff1b8"],
  can: ["#14783c", "#e8aa28", "#b21e14"],
  "copa-america": ["#3ca0dc", "#ffffff", "#ffcd46"],
  "coupe-asie": ["#e7c25c", "#ffffff", "#e7c25c"],
  "coupe-oceanie": ["#00c8c8", "#ffffff", "#00c8c8"],
  stades: ["#1c8c46", "#ffffff", "#1c8c46"],
  "ballon-dor": ["#fff1b8", "#e7c25c", "#fff1b8"],
};
export const bandePack = (albumId: string): string[] => BANDE_PACK[albumId] ?? OR_BANDE;
// Nom écrit sur le sachet, une seule fois (référence pack.js : PREMIUM,
// LIGUE 1, LIGUE DES CHAMPIONS).
export const nomPack = (albumId: string): string =>
  albumId === "premium" ? "PREMIUM" : designPack(albumId).nom.toUpperCase();
export const packPleinOr = (albumId: string): boolean => albumId === "premium";

// Un design par album (v5, pour-muse_5.zip : ALBUMS, orner, art de
// source/pack.js + fonds-albums/*.jpg ; v6, pour-muse_6_0_7dzn.zip :
// les dix albums « Bientôt », ALBUMS lignes 19-28, metal "gold" = or).
// Ligue 1 et Premium inchangés (poussière d'or, métal or). Aucun logo
// officiel de compétition ou de club. Les fonds JPG sont embarqués en
// SVG texte (même route que fond-or.svg, le push GitHub n'accepte que
// du texte UTF-8), réduits à 768 px de large qualité 74 sans
// dégradation visible sur téléphone.
// Correspondances du modèle : ldc, stars, pl, seriea, bundes (v5) ;
// europa, conference, euro, monde, can, copa, asie, oceanie, stades,
// ballon (v6).
export interface FondPack {
  src: string; // fond plein cadre du sachet (DOM et texture 3D)
  metal: "or" | "argent"; // losange, nom, sertissages
  orne?: "etoiles" | "laurier"; // ornement propre à l'album (orner)
  clair?: boolean; // fond clair : pas de voile sombre, plaque sous le nom
}
export const FOND_PACK: Record<string, FondPack> = {
  // Nuit bleue, projecteurs, arc d'étoiles, métal argent.
  "ligue-des-champions": { src: "/pack-modele/fond-ligue-des-champions.svg", metal: "argent", orne: "etoiles" },
  // Marbre ivoire veiné d'or, couronne de laurier.
  icones: { src: "/pack-modele/fond-icones.svg", metal: "or", orne: "laurier", clair: true },
  // Tableau tactique à la craie.
  coachs: { src: "/pack-modele/fond-coachs.svg", metal: "or" },
  // Cuir noir et paraphes dorés.
  "stars-signees": { src: "/pack-modele/fond-stars-signees.svg", metal: "or" },
  // Violet à facettes, métal argent.
  "premier-league": { src: "/pack-modele/fond-premier-league.svg", metal: "argent" },
  // Rouge à rayons de soleil.
  liga: { src: "/pack-modele/fond-liga.svg", metal: "or" },
  // Marbre azur, métal argent.
  "serie-a": { src: "/pack-modele/fond-serie-a.svg", metal: "argent" },
  // Noir à bandes rouges, métal argent.
  bundesliga: { src: "/pack-modele/fond-bundesliga.svg", metal: "argent" },
  // --- v6 : albums « Bientôt » (fonds-albums/*.jpg du modèle) ---
  // Orange nuit, métal or.
  "ligue-europa": { src: "/pack-modele/fond-ligue-europa.svg", metal: "or" },
  // Vert alvéolé, métal argent.
  "ligue-conference": { src: "/pack-modele/fond-ligue-conference.svg", metal: "argent" },
  // Bleu nuit et ruban arc-en-ciel, métal argent.
  euro: { src: "/pack-modele/fond-euro.svg", metal: "argent" },
  // Globe filaire sur bleu nuit, métal or.
  "coupe-du-monde": { src: "/pack-modele/fond-coupe-du-monde.svg", metal: "or" },
  // Dégradé or/rouge, métal or.
  can: { src: "/pack-modele/fond-can.svg", metal: "or" },
  // Ciel et soleil levant, métal argent.
  "copa-america": { src: "/pack-modele/fond-copa-america.svg", metal: "argent" },
  // Rouge à vagues seigaiha, métal or.
  "coupe-asie": { src: "/pack-modele/fond-coupe-asie.svg", metal: "or" },
  // Lagune turquoise à vagues, métal argent.
  "coupe-oceanie": { src: "/pack-modele/fond-coupe-oceanie.svg", metal: "argent" },
  // Projecteurs et pelouse, métal argent.
  stades: { src: "/pack-modele/fond-stades.svg", metal: "argent" },
  // Rayons d'or, métal or.
  "ballon-dor": { src: "/pack-modele/fond-ballon-dor.svg", metal: "or" },
};
export const fondPack = (albumId: string): FondPack | null => FOND_PACK[albumId] ?? null;
// Nom découpé comme art() v5/v6 : LIGUE DES / CHAMPIONS sur deux
// lignes, tous les autres noms sur une ligne (police réduite jusqu'à
// tenir, y compris LIGUE CONFÉRENCE et COUPE D'OCÉANIE).
export const lignesNomPack = (albumId: string): string[] =>
  albumId === "ligue-des-champions" ? ["LIGUE DES", "CHAMPIONS"] : [nomPack(albumId)];
