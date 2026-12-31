// Configuration unique du jeu (prompt Matteo 2026-12-25, 8 niveaux) :
// niveaux, clubs et couleurs, chances, points, coûts, boosters.
// Modifier les réglages ici, sans toucher au reste du code.
export const NIVEAUX_CARTES = [
  { niveau: 1, nom: "Bronze", etoiles: 1, poussiereClub: true },
  { niveau: 2, nom: "Argent", etoiles: 2, poussiereClub: true },
  { niveau: 3, nom: "Or", etoiles: 3, poussiereClub: true },
  { niveau: 4, nom: "Or noir", etoiles: 4, poussiereClub: false },
  { niveau: 5, nom: "Émeraude", etoiles: 5, poussiereClub: false },
  { niveau: 6, nom: "Rubis", etoiles: 6, poussiereClub: false },
  { niveau: 7, nom: "Diamant", etoiles: 7, poussiereClub: false },
  { niveau: 8, nom: "Holographique", etoiles: 8, poussiereClub: false },
] as const;
// Niveau de départ des cartes déjà obtenues avant l'étape 3 : seuils
// d'exemplaires conservés (migration douce), ensuite le niveau stocké
// en base fait foi et monte par améliorations payées en points.
export const SEUILS_NIVEAU_AFFICHE = [1, 3, 6, 10, 20, 35];
export const NIVEAU_FIXE_CATEGORIE = { icone: 7, star: 6, coach: 4 } as const;
// Bonus de classement (Score) par niveau de carte, index = niveau - 1 :
// Bronze 0, Argent 20, Or 50, Or noir 100, Émeraude 250, Rubis 500,
// Diamant 750, Holographique 1000. Les niveaux 1 à 6 reprennent les
// anciens bonus (Recrue…GOAT) : aucun joueur ne perd de Score, les
// niveaux 7 et 8 (améliorations / Icônes) ajoutent 750 et 1000.
export const BONUS_CLASSEMENT_NIVEAU = [0, 20, 50, 100, 250, 500, 750, 1000] as const;
export function niveauAffiche(exemplaires: number, categorie: string = "joueur"): number {
  if (categorie in NIVEAU_FIXE_CATEGORIE)
    return NIVEAU_FIXE_CATEGORIE[categorie as keyof typeof NIVEAU_FIXE_CATEGORIE];
  let n = 1;
  SEUILS_NIVEAU_AFFICHE.forEach((seuil, i) => { if (exemplaires >= seuil) n = i + 1; });
  return n;
}
// Coût en points pour passer au niveau suivant (index = niveau actuel).
export const COUTS_AMELIORATION = [0, 50, 100, 200, 300, 500, 900, 1600];
export const CATEGORIES_JOUEURS = [
  { id: "icone", nom: "Icône", max: 10, chance: 0.01, pointsDoublon: 100 },
  { id: "star", nom: "Star", max: 40, chance: 0.06, pointsDoublon: 30 },
  { id: "confirme", nom: "Confirmé", max: 90, chance: 0.18, pointsDoublon: 10 },
  { id: "effectif", nom: "Effectif", max: null, chance: 0.75, pointsDoublon: 5 },
] as const;
// Points COMMUNS à tous les albums (correction Matteo 2026-12-26) :
// mission du jour = ouvrir 1 booster (+10, une fois par jour au total) ;
// mini-jeu gagné +5 (3 fois par jour au total) ; club complété +200 une
// fois par saison et par club. Voir points-serveur.ts.
export const POINTS = { missionJour: 10, miniJeuGagne: 5, miniJeuxMaxParJour: 3, clubComplete: 200 };
export const BOOSTERS = { parJourParAlbum: 2, cartesParBooster: 5 };
// Sachets (Matteo 2026-12-30) : le sachet d'un album ne contient que les
// cartes de cet album ; le pack premium commun, plus cher, pioche dans
// tous les albums actifs. Ouverture x1, x5 ou x10 packs de 5 cartes,
// payée en Coins aux prix ci-dessous (défauts modifiables ici, le
// serveur et l'affichage lisent cette seule source). Seul le x1 d'un
// album à boosters (LDC/Ligue 1) sans payerCoins consomme le stock
// quotidien/bonus/acheté existant ; tout le reste débite des Coins.
export type TypePack = "album" | "premium";
export type QuantitePack = 1 | 5 | 10;
export const QUANTITES_PACKS: QuantitePack[] = [1, 5, 10];
export const PRIX_PACKS_COINS: Record<TypePack, Record<QuantitePack, number>> = {
  album: { 1: 400, 5: 1800, 10: 3400 },
  premium: { 1: 600, 5: 2700, 10: 5100 },
};
// Albums spéciaux plus chers : leurs cartes sont garanties rares.
// Économie validée 2026-12-30, remise x5 -10 %, x10 -15 %.
export const PRIX_PACKS_ALBUMS_SPECIAUX: Record<string, Record<QuantitePack, number>> = {
  coachs: { 1: 600, 5: 2700, 10: 5100 },
  "stars-signees": { 1: 1200, 5: 5400, 10: 10200 },
  icones: { 1: 2000, 5: 9000, 10: 17000 },
};
export const ECONOMIE = {
  plafondCoinsMiniJeuxJour: 150,
  missionsCoinsJour: 40,
  garantieRareAuPack: 10,
  premiumRareGarantie: true,
} as const;
export const estQuantitePack = (q: unknown): q is QuantitePack =>
  q === 1 || q === 5 || q === 10;
export function prixPackCoins(type: TypePack, quantite: QuantitePack, album?: string | null): number {
  if (type === "album" && album && PRIX_PACKS_ALBUMS_SPECIAUX[album])
    return PRIX_PACKS_ALBUMS_SPECIAUX[album][quantite];
  return PRIX_PACKS_COINS[type][quantite];
}
// Catalogue affichable (boutique, boutons x1/x5/x10) : prix en Coins et
// nombre total de cartes pour chaque type et chaque quantité.
export function cataloguePrixPacks() {
  const ligne = (type: TypePack) => QUANTITES_PACKS.map(quantite => ({
    type, quantite,
    prixCoins: prixPackCoins(type, quantite),
    cartesParPack: BOOSTERS.cartesParBooster,
    totalCartes: quantite * BOOSTERS.cartesParBooster,
  }));
  return { album: ligne("album"), premium: ligne("premium"),
    speciaux: Object.fromEntries(Object.keys(PRIX_PACKS_ALBUMS_SPECIAUX).map(album => [album,
      QUANTITES_PACKS.map(quantite => ({ type: "album" as const, album, quantite,
        prixCoins: prixPackCoins("album", quantite, album),
        cartesParPack: BOOSTERS.cartesParBooster,
        totalCartes: quantite * BOOSTERS.cartesParBooster }))])),
    cartesParPack: BOOSTERS.cartesParBooster };
}
// Albums spéciaux actifs : catégorie de tirage et niveau fixe de toutes
// leurs cartes (Icônes niveau 7, Stars signées niveau 6, Coachs niveau
// 4). Un Coach vaut « confirmé » au tirage : doublon = 10 points.
export const CATEGORIE_TIRAGE_ALBUM_SPECIAL: Record<string, string> = {
  icones: "icone", "stars-signees": "star", coachs: "confirme",
};
export const NIVEAU_FIXE_ALBUM: Record<string, number> = {
  icones: NIVEAU_FIXE_CATEGORIE.icone,
  "stars-signees": NIVEAU_FIXE_CATEGORIE.star,
  coachs: NIVEAU_FIXE_CATEGORIE.coach,
};
export const niveauFixeAlbum = (album: string): number | null =>
  NIVEAU_FIXE_ALBUM[album] ?? null;
// Catégorie de tirage d'une carte selon son album d'origine : mapping
// spécial ci-dessus, sinon la catégorie LDC/Ligue 1 déjà classée.
export function categorieTirageCarte(album: string,
  categorieTirage?: string): string {
  return CATEGORIE_TIRAGE_ALBUM_SPECIAL[album] ?? categorieTirage ?? "effectif";
}
// Carte rare = animation spéciale à l'ouverture (et elle seule) :
// Icône, Star ou Coach, ou toute carte de niveau 4 (Or noir) et plus.
export function estCarteRare(categorieTirage: string, niveau: number,
  album?: string): boolean {
  return categorieTirage === "icone" || categorieTirage === "star"
    || categorieTirage === "coach" || album === "coachs" || niveau >= 4;
}
// Étape 2 (albums et boosters) : saison en cours, albums à boosters propres.
// Les collections se renouvellent chaque saison : changer SAISON_ACTUELLE
// repart sur des albums vides, la Vitrine garde les cartes améliorées.
export const SAISON_ACTUELLE = "2025-2026";
export const ALBUMS_BOOSTERS = ["ligue-des-champions", "ligue-1", "premier-league", "liga", "serie-a", "bundesliga"] as const;
// Catégories de tirage (section 5 du prompt) : chances par carte tirée.
// Classement initial documenté dans albums.ts (Icônes nommées ci-dessous,
// Stars = meilleur joueur de chaque club + compléments, Confirmés = titulaires
// probables suivants, reste Effectif), modifiable ici par identifiant de carte.
export const CATEGORIES_OVERRIDES: Record<string, string> = {};
export const ICONES_TIRAGE: Record<string, string[]> = {
  "ligue-des-champions": ["Dembélé", "Mbappé", "Lamine Yamal", "Kane", "Salah", "Haaland", "Bellingham", "Vinícius", "Rodri", "Pedri"],
  "premier-league": ["Mohamed Salah", "Erling Haaland", "Bukayo Saka", "Cole Palmer", "Bruno Fernandes", "Alexander Isak", "Declan Rice", "Phil Foden", "Florian Wirtz", "Virgil van Dijk"],
  "liga": ["Kylian Mbappé", "Lamine Yamal", "Pedri", "Vinícius Júnior", "Jude Bellingham", "Raphinha", "Antoine Griezmann", "Nico Williams", "Julián Alvarez", "Federico Valverde"],
  "serie-a": ["Lautaro Martínez", "Kevin De Bruyne", "Kenan Yıldız", "Rafael Leão", "Marcus Thuram", "Paulo Dybala", "Christian Pulisic", "Scott McTominay", "Nicolò Barella", "Alessandro Bastoni"],
  "bundesliga": ["Harry Kane", "Jamal Musiala", "Michael Olise", "Joshua Kimmich", "Serhou Guirassy", "Patrik Schick", "Luis Díaz", "Aleksandar Pavlović", "Victor Boniface", "Dayot Upamecano"],
  "ligue-1": ["Dembélé", "Kvaratskhelia", "Hakimi", "Vitinha", "Greenwood", "Akliouche", "Olivier Giroud", "Florian Thauvin", "Emmanuel Emegha", "Corentin Tolisso"],
};
export function tirerCategorie(rng: () => number = Math.random): string {
  const r = rng(); let cumul = 0;
  for (const c of CATEGORIES_JOUEURS) { cumul += c.chance; if (r < cumul) return c.id; }
  return "effectif";
}
// Photos joueurs : licences collectées dans licences-photos.ts (page
// /credits). masquerSansLicenceVerifiee = true pour ne plus afficher que
// les photos dont la licence libre est confirmée (silhouette sinon).
// Défaut false : photos visibles, le temps de juger la couverture.
export const PHOTOS = { masquerSansLicenceVerifiee: false };
// Poussière d’étoiles des niveaux 1 à 3 uniquement : 5 teintes du club,
// du plus sombre au plus clair. Le cadre dépend du niveau, jamais du club.
// Ajouter un club = ajouter une ligne. Paris/Marseille/Monaco/Madrid :
// valeurs du prompt ; autres clubs dérivés de leurs tons réels.
export interface CouleursNiveaux { teinte: [string, string, string, string, string] }
export const CLUBS_NIVEAUX: Record<string, CouleursNiveaux> = {
  "À découvrir": { teinte: ["#050505", "#141414", "#2e2e2e", "#4a4a4a", "#8a8a8a"] },
  "Paris Saint-Germain": { teinte: ["#01030c", "#08205a", "#2344a4", "#d93655", "#ffe3e3"] },
  "Real Madrid": { teinte: ["#05040c", "#241c4d", "#6a5ba8", "#cfc8ee", "#ffffff"] },
  "FC Barcelone": { teinte: ["#02050d", "#08102a", "#a50044", "#a50044", "#edbb00"] },
  "Bayern Munich": { teinte: ["#130003", "#40010b", "#dc052d", "#dc052d", "#ffffff"] },
  "Liverpool": { teinte: ["#020807", "#071b17", "#9e0b1f", "#c8102e", "#f6eb61"] },
  "Manchester City": { teinte: ["#02080d", "#081a2a", "#3d8bc2", "#6cabdd", "#ffffff"] },
  "Arsenal": { teinte: ["#01070f", "#031833", "#d90429", "#ef0107", "#9c824a"] },
  "Chelsea": { teinte: ["#00040a", "#010e20", "#034694", "#034694", "#ffffff"] },
  "Inter Milan": { teinte: ["#010101", "#040404", "#0068a8", "#0068a8", "#ffffff"] },
  "Borussia Dortmund": { teinte: ["#020202", "#080808", "#f5c400", "#fde100", "#fcf0bf"] },
  "Atlético de Madrid": { teinte: ["#03050d", "#0a112a", "#cb3524", "#cb3524", "#ffffff"] },
  "Bayer Leverkusen": { teinte: ["#020202", "#080808", "#c8102e", "#e32221", "#ffffff"] },
  "Newcastle": { teinte: ["#09191f", "#1d5268", "#1c1c1c", "#ffffff", "#41b6e6"] },
  "Tottenham": { teinte: ["#020308", "#060a1a", "#132257", "#ffffff", "#c4c8d5"] },
  "Juventus": { teinte: ["#1b1605", "#5a4812", "#1c1c1c", "#ffffff", "#c8a028"] },
  "Naples": { teinte: ["#01080d", "#031a2a", "#0f7fc4", "#12a0d7", "#ffffff"] },
  "Benfica": { teinte: ["#020202", "#080808", "#e30613", "#e30613", "#ffffff"] },
  "Sporting CP": { teinte: ["#010805", "#031b12", "#008057", "#008057", "#ffffff"] },
  "Marseille": { teinte: ["#010810", "#063a5c", "#1191cc", "#7fd6f7", "#ffffff"] },
  "Monaco": { teinte: ["#0c0102", "#4a0509", "#b30f1c", "#f4585a", "#fff0ec"] },
  "Atalanta": { teinte: ["#010101", "#040404", "#1e5aa8", "#1e71b8", "#ffffff"] },
  "Villarreal": { teinte: ["#000b12", "#00243d", "#e8c400", "#ffe667", "#f9f0bf"] },
  "Athletic Bilbao": { teinte: ["#020202", "#080808", "#ee2523", "#ee2523", "#ffffff"] },
  "Eintracht Francfort": { teinte: ["#020202", "#080808", "#e1000f", "#e1000f", "#ffffff"] },
  "Club Bruges": { teinte: ["#010101", "#040404", "#0055a4", "#0055a4", "#bfd4e8"] },
  "Galatasaray": { teinte: ["#221902", "#725308", "#a90432", "#a90432", "#fdb912"] },
  "Olympiacos": { teinte: ["#140004", "#41010c", "#d90429", "#e30613", "#ffffff"] },
  "Slavia Prague": { teinte: ["#100103", "#36040b", "#b30d24", "#e30613", "#ffffff"] },
  "PSV Eindhoven": { teinte: ["#150402", "#450f05", "#e63312", "#ed1c24", "#ffffff"] },
  "Ajax": { teinte: ["#130204", "#3f050e", "#d2122e", "#d2122e", "#ffffff"] },
  "Bodø/Glimt": { teinte: ["#020202", "#080808", "#e8c400", "#ffd200", "#f9f0bf"] },
  "FC Copenhague": { teinte: ["#020308", "#070b1c", "#16265e", "#ffffff", "#c5c9d7"] },
  "Pafos FC": { teinte: ["#00080f", "#001a31", "#0055a4", "#0055a4", "#ffffff"] },
  "Qarabağ": { teinte: ["#100c03", "#372909", "#1c1c1c", "#ffffff", "#c8a028"] },
  "Kairat Almaty": { teinte: ["#020202", "#080808", "#e8c400", "#ffd200", "#f9f0bf"] },
  "Union Saint-Gilloise": { teinte: ["#01060e", "#04132d", "#e8c400", "#ffd200", "#f9f0bf"] },
  "Lille": { teinte: ["#02050d", "#050d24", "#c8102e", "#e30613", "#ffffff"] },
  "Lyon": { teinte: ["#02040d", "#070d24", "#1b2a6b", "#da291c", "#ffffff"] },
  "Nice": { teinte: ["#020202", "#080808", "#c8102e", "#e30613", "#ffffff"] },
  "Lens": { teinte: ["#0c0102", "#4a0509", "#e8c400", "#ffd200", "#fff0ec"] },
  "Strasbourg": { teinte: ["#010810", "#0a3d5a", "#1f8fc4", "#7fd6f7", "#ffffff"] },
  "Toulouse": { teinte: ["#05020d", "#1c0a30", "#5b2a86", "#9b6dd6", "#ffffff"] },
  "Brest": { teinte: ["#0d0102", "#38060c", "#c8102e", "#e30613", "#ffffff"] },
  "Rennes": { teinte: ["#020202", "#080808", "#c8102e", "#e30613", "#ffffff"] },
  "Auxerre": { teinte: ["#01060d", "#08294d", "#1f6fc4", "#7fb6f7", "#ffffff"] },
  "Angers": { teinte: ["#020202", "#080808", "#1c1c1c", "#ffffff", "#d9d9d9"] },
  "Nantes": { teinte: ["#000a05", "#04391f", "#e8c400", "#ffe667", "#f0fff5"] },
  "Le Havre": { teinte: ["#010810", "#0a3d5a", "#1b2a6b", "#7fb6d9", "#ffffff"] },
  "Lorient": { teinte: ["#0d0501", "#4a2002", "#e86a10", "#f49a4a", "#fff0ec"] },
  "Paris FC": { teinte: ["#02040d", "#070d24", "#1b2a6b", "#7fb6d9", "#ffffff"] },
  "Metz": { teinte: ["#0d0206", "#2a0a16", "#7a1f3d", "#c44a72", "#ffffff"] },
  "AC Milan": { teinte: ["#140000", "#4b0203", "#fb090b", "#fb090b", "#000000"] },
  "AS Roma": { teinte: ["#0b0203", "#2a090e", "#8e1f2f", "#8e1f2f", "#f0bc42"] },
  "Alavés": { teinte: ["#00060d", "#001931", "#0055a4", "#0055a4", "#ffffff"] },
  "Aston Villa": { teinte: ["#080104", "#1e0410", "#670e36", "#670e36", "#95bfe5"] },
  "Augsbourg": { teinte: ["#0e0404", "#37100f", "#ba3733", "#ba3733", "#46714d"] },
  "Bologne": { teinte: ["#0c0203", "#30080b", "#a21c26", "#a21c26", "#1a2f6b"] },
  "Borussia Mönchengladbach": { teinte: ["#000000", "#000000", "#000000", "#000000", "#ffffff"] },
  "Bournemouth": { teinte: ["#110302", "#410c08", "#da291c", "#da291c", "#000000"] },
  "Brentford": { teinte: ["#120001", "#440105", "#e30613", "#e30613", "#ffffff"] },
  "Brighton": { teinte: ["#00060e", "#001a37", "#0057b8", "#0057b8", "#ffffff"] },
  "Burnley": { teinte: ["#080205", "#200814", "#6c1d45", "#6c1d45", "#99d6ea"] },
  "Cagliari": { teinte: ["#0d0203", "#31070d", "#a6192e", "#a6192e", "#002b5c"] },
  "Celta Vigo": { teinte: ["#0b0f13", "#293a47", "#8ac3ee", "#8ac3ee", "#e63312"] },
  "Cologne": { teinte: ["#120202", "#47080a", "#ed1c24", "#ed1c24", "#ffffff"] },
  "Crystal Palace": { teinte: ["#02050b", "#08142a", "#1b458f", "#1b458f", "#c4122e"] },
  "Crémone": { teinte: ["#100103", "#3c040d", "#c8102e", "#c8102e", "#8a8d8f"] },
  "Côme": { teinte: ["#00060d", "#001931", "#0055a4", "#0055a4", "#ffffff"] },
  "Elche": { teinte: ["#000904", "#002412", "#007a3d", "#007a3d", "#ffffff"] },
  "Espanyol": { teinte: ["#00060d", "#001931", "#0055a4", "#0055a4", "#ffffff"] },
  "Everton": { teinte: ["#00040c", "#000f2d", "#003399", "#003399", "#ffffff"] },
  "Fiorentina": { teinte: ["#07030a", "#1a0d27", "#582c83", "#582c83", "#ffffff"] },
  "Fribourg": { teinte: ["#120002", "#430007", "#e2001a", "#e2001a", "#000000"] },
  "Fulham": { teinte: ["#000000", "#000000", "#000000", "#000000", "#ffffff"] },
  "Getafe": { teinte: ["#00070c", "#001a2d", "#005999", "#005999", "#ffffff"] },
  "Girona": { teinte: ["#100204", "#3d0b0f", "#cd2534", "#cd2534", "#ffffff"] },
  "Gênes": { teinte: ["#100103", "#3c040d", "#c8102e", "#c8102e", "#002b5c"] },
  "Hambourg": { teinte: ["#00060d", "#001931", "#0055a4", "#0055a4", "#ffffff"] },
  "Heidenheim": { teinte: ["#120002", "#430007", "#e2001a", "#e2001a", "#003a70"] },
  "Hoffenheim": { teinte: ["#02070e", "#071d36", "#1961b5", "#1961b5", "#ffffff"] },
  "Lazio": { teinte: ["#0a1113", "#28404a", "#87d8f7", "#87d8f7", "#001f3f"] },
  "Lecce": { teinte: ["#131001", "#4a3e06", "#f7d117", "#f7d117", "#c8102e"] },
  "Leeds United": { teinte: ["#141414", "#4c4c4c", "#ffffff", "#ffffff", "#ffcd00"] },
  "Levante": { teinte: ["#00060d", "#001931", "#0055a4", "#0055a4", "#a6192e"] },
  "Majorque": { teinte: ["#120401", "#450f05", "#e63312", "#e63312", "#000000"] },
  "Manchester United": { teinte: ["#110302", "#410c08", "#da291c", "#da291c", "#fbe122"] },
  "Mayence": { teinte: ["#100103", "#3c040d", "#c8102e", "#c8102e", "#ffffff"] },
  "Nottingham Forest": { teinte: ["#110000", "#420000", "#dd0000", "#dd0000", "#ffffff"] },
  "Osasuna": { teinte: ["#100104", "#3f040f", "#d21034", "#d21034", "#001f3f"] },
  "Parme": { teinte: ["#141000", "#4c3f00", "#ffd200", "#ffd200", "#0055a4"] },
  "Pise": { teinte: ["#00060d", "#001931", "#0055a4", "#0055a4", "#000000"] },
  "RB Leipzig": { teinte: ["#110002", "#420009", "#dd001f", "#dd001f", "#ffffff"] },
  "Rayo Vallecano": { teinte: ["#141414", "#4c4c4c", "#ffffff", "#ffffff", "#e63312"] },
  "Real Betis": { teinte: ["#000b06", "#002c16", "#00954c", "#00954c", "#ffffff"] },
  "Real Oviedo": { teinte: ["#00060d", "#001931", "#0055a4", "#0055a4", "#ffffff"] },
  "Real Sociedad": { teinte: ["#00080e", "#001e35", "#0067b1", "#0067b1", "#ffffff"] },
  "Sassuolo": { teinte: ["#000d06", "#003118", "#00a651", "#00a651", "#000000"] },
  "St Pauli": { teinte: ["#080402", "#201109", "#6b3a1f", "#6b3a1f", "#ffffff"] },
  "Stuttgart": { teinte: ["#141414", "#4c4c4c", "#ffffff", "#ffffff", "#e32219"] },
  "Sunderland": { teinte: ["#120103", "#46060c", "#eb172b", "#eb172b", "#ffffff"] },
  "Séville": { teinte: ["#141414", "#4c4c4c", "#ffffff", "#ffffff", "#f43333"] },
  "Torino": { teinte: ["#0b0104", "#290610", "#8a1538", "#8a1538", "#ffffff"] },
  "Udinese": { teinte: ["#000000", "#000000", "#000000", "#000000", "#ffffff"] },
  "Union Berlin": { teinte: ["#100002", "#3f0008", "#d4011d", "#d4011d", "#f7d117"] },
  "Valence": { teinte: ["#141414", "#4c4c4c", "#ffffff", "#ffffff", "#f5a300"] },
  "Vérone": { teinte: ["#141000", "#4c3f00", "#ffd200", "#ffd200", "#002b5c"] },
  "Werder Brême": { teinte: ["#020b06", "#082b18", "#1d9053", "#1d9053", "#ffffff"] },
  "West Ham": { teinte: ["#090304", "#240b11", "#7a263a", "#7a263a", "#1bb1e7"] },
  "Wolfsburg": { teinte: ["#080e03", "#1e350d", "#65b32e", "#65b32e", "#ffffff"] },
  "Wolverhampton": { teinte: ["#140e01", "#4b3705", "#fdb913", "#fdb913", "#231f20"] },
  "Saint-Étienne": { teinte: ["#000a05", "#04391f", "#0d8a4a", "#63d890", "#f0fff5"] },
};
export const teintePoussiereClub = (club: string) =>
  CLUBS_NIVEAUX[club] ?? CLUBS_NIVEAUX["Paris Saint-Germain"];
