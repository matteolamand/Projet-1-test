import { CARTES_LDC as CARTES_LDC_BRUTES, type CarteAlbum } from "./cartes-ldc";
import { PHOTOS_LDC } from "./photos-ldc";
import { INFOS_JOUEURS } from "./infos-joueurs";
import { CARTES_COACHS, CARTES_EFFECTIFS, CARTES_ICONES } from "./cartes-speciales";
import { NUMEROS_MAILLOT } from "./numeros-maillot";
import { CARTES_LIGUE1_AUTRES } from "./cartes-ligue1";
import { CARTES_BUNDESLIGA, CARTES_LIGA, CARTES_PREMIER_LEAGUE, CARTES_SERIE_A } from "./cartes-championnats";
import { CATEGORIES_OVERRIDES, ICONES_TIRAGE, SAISON_ACTUELLE } from "./config-jeu";
import { CORRECTIONS_PHOTOS } from "./photos-audit";
import { PHOTOS_COLLECTE } from "./photos-collecte";
import { appliquerPlancherBallon } from "./rarete-sources";

// Audit photos point 6 : photo douteuse avérée corrigée ou retirée
// (silhouette dorée unique), voir photos-audit.ts.
// Règle section 2 (Matteo) : uniquement des photos détourées à fond
// transparent, strCutout sinon strRender (URLs /cutout/ ou /render/),
// jamais strThumb, photo d'action, célébration, complément Wikimedia
// ou décor. Toute autre photo devient la silhouette dorée, et
// photoAction n'est plus jamais affichée (données sources conservées
// dans photos-action-ldc.ts / photos-celebration-ldc.ts /
// photos-complement-ldc.ts, simplement plus branchées).
export const estPhotoDetoureeUrl = (url?: string): boolean =>
  !!url && (url.includes("/cutout/") || url.includes("/render/"));
function appliquerAuditPhotos<T extends CarteAlbum>(cartes: T[]): T[] {
  return cartes.map(c => {
    const correction = CORRECTIONS_PHOTOS[c.id];
    const corrigee = correction
      ? { ...c, photo: correction.photo ?? undefined }
      : c;
    // Collecte 2026-12-31 : cutout au bon club, CC Yes, maillot
    // contrôlé visuellement — prime sur l'ancienne photo écartée.
    const collectee = PHOTOS_COLLECTE[c.id];
    const photo = estPhotoDetoureeUrl(collectee) ? collectee
      : estPhotoDetoureeUrl(corrigee.photo) ? corrigee.photo : undefined;
    return { ...corrigee, photo, photoAction: undefined,
      photoType: undefined, photoContain: !!photo };
  });
}

// Album enrichi des photos TheSportsDB mises en cache (silhouette si absente).
const CARTES_LDC: CarteAlbum[] = appliquerAuditPhotos([...CARTES_LDC_BRUTES, ...CARTES_EFFECTIFS].map(c => {
  const p = PHOTOS_LDC[c.id];
  const info = INFOS_JOUEURS[c.id];
  return {
    ...c,
    ...(NUMEROS_MAILLOT[c.id] !== undefined ? { numeroMaillot: NUMEROS_MAILLOT[c.id] } : {}),
    // Section 2 : seule la photo détourée (cutout/render) est gardée ;
    // un strThumb en cache (cutout: false) donne la silhouette dorée,
    // sans repli action/célébration/complément.
    photo: estPhotoDetoureeUrl(p?.photo) ? p!.photo
      : estPhotoDetoureeUrl(c.photo) ? c.photo : undefined,
    ...(p?.poste && !c.poste ? { poste: p.poste } : {}),
    ...(info ? { info, poste: c.poste ?? p?.poste ?? info.poste } : {}),
  };
}));
// Album Stars signées (Matteo 2026-12-24) : le meilleur joueur de chaque
// club LDC, 36 cartes sobres façon référence Baturina (cadre doré épais,
// photo détourée comme les autres albums (section 2), nom + signature dorée stylisée — pas la vraie
// signature copiée). Dérivées des cartes LDC existantes : mêmes photos et
// infos, identifiant propre « star-… », collection séparée.
const STARS_LDC: [string, string][] = [
  ["Paris Saint-Germain", "ldc-paris-saint-germain-dembele"], // Dembélé, Ballon d'Or
  ["Real Madrid", "ldc-real-madrid-mbappe"],
  ["FC Barcelone", "ldc-fc-barcelone-lamine-yamal"],
  ["Bayern Munich", "ldc-bayern-munich-kane"],
  ["Liverpool", "ldc-liverpool-salah"],
  ["Manchester City", "ldc-manchester-city-haaland"],
  ["Arsenal", "ldc-arsenal-saka"],
  ["Chelsea", "ldc-chelsea-palmer"],
  ["Inter Milan", "ldc-inter-milan-lautaro-martinez"],
  ["Borussia Dortmund", "ldc-borussia-dortmund-guirassy"],
  ["Atlético de Madrid", "ldc-atletico-de-madrid-julian-alvarez"],
  ["Bayer Leverkusen", "ldc-bayer-leverkusen-schick"],
  ["Newcastle", "ldc-newcastle-guimaraes"], // capitaine, Isak parti
  ["Tottenham", "ldc-tottenham-kudus"], // Son parti
  ["Juventus", "ldc-juventus-yldz"], // Kenan Yıldız
  ["Naples", "ldc-naples-de-bruyne"],
  ["Benfica", "ldc-benfica-pavlidis"],
  ["Sporting CP", "ldc-sporting-cp-trincao"], // Gyökeres parti
  ["Marseille", "ldc-marseille-greenwood"],
  ["Monaco", "ldc-monaco-akliouche"],
  ["Atalanta", "ldc-atalanta-lookman"],
  ["Villarreal", "ldc-villarreal-pepe"],
  ["Athletic Bilbao", "ldc-athletic-bilbao-nico-williams"],
  ["Eintracht Francfort", "ldc-eintracht-francfort-uzun"], // Ekitike parti
  ["Club Bruges", "ldc-club-bruges-vanaken"], // capitaine
  ["Galatasaray", "ldc-galatasaray-osimhen"],
  ["Olympiacos", "ldc-olympiacos-el-kaabi"],
  ["Slavia Prague", "ldc-slavia-prague-provod"],
  ["PSV Eindhoven", "ldc-psv-eindhoven-saibari"],
  ["Ajax", "ldc-ajax-gloukh"],
  ["Bodø/Glimt", "ldc-bod-glimt-hauge"],
  ["FC Copenhague", "ldc-fc-copenhague-elyounoussi"],
  ["Pafos FC", "ldc-pafos-fc-david-luiz"],
  ["Qarabağ", "ldc-qarabag-zoubir"],
  ["Kairat Almaty", "ldc-kairat-almaty-satpayev"], // pépite signée par Chelsea
  ["Union Saint-Gilloise", "ldc-union-saint-gilloise-david"], // Promise David
];
export const CARTES_STARS: CarteAlbum[] = STARS_LDC.flatMap(([club, id], i) => {
  const base = CARTES_LDC.find(c => c.id === id && c.club === club);
  return base ? [{ ...base, id: `star-${id.slice(4)}`, album: "stars-signees",
    numero: i + 1, categorie: "star" as const }] : [];
});
// Album Ligue 1 (étape 2, 2026-12-25) : 18 clubs, saison 2025-2026.
// PSG/Marseille/Monaco repris des cartes LDC enrichies (photos, infos,
// numéros) avec des identifiants propres « l1-… » : une carte Ligue 1 ne
// compte pas dans l'album LDC et réciproquement. Les 15 autres clubs
// viennent de cartes-ligue1.ts ; photo réutilisée si le joueur est déjà
// connu de l'album LDC (même nom complet), sinon silhouette honnête.
const CLUBS_L1 = ["Paris Saint-Germain", "Marseille", "Monaco", "Lille", "Lyon", "Nice", "Lens", "Strasbourg", "Toulouse", "Brest", "Rennes", "Auxerre", "Angers", "Nantes", "Le Havre", "Lorient", "Paris FC", "Metz"];
const normaliserNom = (n: string) => n.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
const parNomComplet = new Map(CARTES_LDC.filter(c => c.info?.nomComplet).map(c => [normaliserNom(c.info!.nomComplet!), c]));
const CARTES_L1_BRUTES: CarteAlbum[] = appliquerAuditPhotos([
  ...CARTES_LDC.filter(c => ["Paris Saint-Germain", "Marseille", "Monaco"].includes(c.club))
    .map(c => ({ ...c, id: `l1-${c.id.slice(4)}`, album: "ligue-1" })),
  ...CARTES_LIGUE1_AUTRES.map(c => {
    const connu = parNomComplet.get(normaliserNom(c.info?.nomComplet ?? c.joueur));
    return connu?.photo ? { ...c, photo: connu.photo, photoContain: connu.photoContain,
      info: { ...connu.info, ...c.info } } : c;
  }),
].sort((a, b) => CLUBS_L1.indexOf(a.club) - CLUBS_L1.indexOf(b.club))
 .map((c, i) => ({ ...c, numero: i + 1 })));

// Catégories de tirage par album (section 5 du prompt, classement initial
// documenté et modifiable dans config-jeu.ts) : Icônes nommées (10 max),
// Stars = meilleur joueur de chaque club (liste STARS_LDC pour la LDC,
// premier joueur non-Icône de chaque club pour la Ligue 1) complétées
// jusqu'à ~40, Confirmés = joueurs suivants de chaque effectif jusqu'à
// ~90, reste Effectif. CATEGORIES_OVERRIDES prime sur tout.
type CategorieTirage = NonNullable<CarteAlbum["categorieTirage"]>;
function classerCategories(cartes: CarteAlbum[], albumId: string): CarteAlbum[] {
  const icones = new Set(ICONES_TIRAGE[albumId] ?? []);
  const clubs = [...new Set(cartes.map(c => c.club))];
  const parClub = clubs.map(club => cartes.filter(c => c.club === club));
  const rang = new Map<string, number>();
  parClub.forEach(liste => liste.forEach((c, i) => rang.set(c.id, i)));
  const starsLdc = new Set(STARS_LDC.map(([, id]) => id));
  const cat = new Map<string, CategorieTirage>();
  for (const c of cartes) if (icones.has(c.joueur) || icones.has(c.info?.nomComplet ?? "")) cat.set(c.id, "icone");
  // Stars : meilleur de chaque club d'abord, puis 2e joueur, jusqu'à 40.
  for (let r = 0; r < 4 && [...cat.values()].filter(v => v === "star").length < 40; r++)
    for (const liste of parClub) {
      const c = liste.find(x => !cat.has(x.id) && (r === 0 ? (albumId !== "ligue-des-champions" || starsLdc.has(x.id) || rang.get(x.id) === 0) : rang.get(x.id) === r));
      if (c && [...cat.values()].filter(v => v === "star").length < 40) cat.set(c.id, "star");
    }
  // Confirmés : joueurs suivants de chaque effectif, jusqu'à 90.
  for (let r = 0; r < 12 && [...cat.values()].filter(v => v === "confirme").length < 90; r++)
    for (const liste of parClub) {
      const c = liste[r];
      if (c && !cat.has(c.id) && [...cat.values()].filter(v => v === "confirme").length < 90) cat.set(c.id, "confirme");
    }
  // Plancher Ballon d'Or 2026 (rarete-sources.ts) : Légende/Icône
  // rangs 1-5, Star 6-10, Confirmé nominé 11-29, jamais de
  // rétrogradation, probabilités de tirage inchangées.
  return cartes.map(c => ({ ...c,
    categorieTirage: appliquerPlancherBallon(
      (CATEGORIES_OVERRIDES[c.id] as CategorieTirage | undefined) ?? cat.get(c.id) ?? "effectif",
      c.joueur, c.info?.nomComplet) as CategorieTirage }));
}
const CARTES_LDC_CLASSEES = classerCategories(CARTES_LDC, "ligue-des-champions");
const CARTES_L1 = classerCategories(CARTES_L1_BRUTES, "ligue-1");
// Albums championnats (Matteo 2026-12-31, prompt-muse-championnats.md) :
// Premier League 20 clubs, Liga 20, Serie A 20, Bundesliga 18, saison
// 2025-2026 comme les albums existants, effectifs Wikipedia EN
// (cartes-championnats.ts). Photo détourée réutilisée seulement si le
// joueur est déjà connu de l'album LDC DANS LE MÊME CLUB (maillot du
// club de la carte) ; sinon silhouette honnête en attendant la collecte
// TheSportsDB. Identifiants propres par album : une carte championnat
// ne compte ni en LDC ni en Ligue 1.
function preparerChampionnat(brutes: CarteAlbum[], albumId: string): CarteAlbum[] {
  const enrichies = appliquerAuditPhotos(brutes.map(c => {
    const connu = parNomComplet.get(normaliserNom(c.info?.nomComplet ?? c.joueur));
    return connu?.photo && connu.club === c.club
      ? { ...c, photo: connu.photo, photoContain: connu.photoContain,
          info: { ...connu.info, ...c.info } } : c;
  })).map((c, i) => ({ ...c, numero: i + 1 }));
  return classerCategories(enrichies, albumId);
}
const CARTES_PL = preparerChampionnat(CARTES_PREMIER_LEAGUE, "premier-league");
const CARTES_LIGA_CLASSEES = preparerChampionnat(CARTES_LIGA, "liga");
const CARTES_SERIE_A_CLASSEES = preparerChampionnat(CARTES_SERIE_A, "serie-a");
const CARTES_BUNDES_CLASSEES = preparerChampionnat(CARTES_BUNDESLIGA, "bundesliga");

export interface Album { id: string; nom: string; icone: string; actif: boolean; cartes: CarteAlbum[]; saison?: string; boosters?: boolean }
export const ALBUMS: Album[] = [
  { id: "ligue-des-champions", nom: "Ligue des champions", icone: "🏆", actif: true, cartes: CARTES_LDC_CLASSEES, saison: SAISON_ACTUELLE, boosters: true },
  { id: "ligue-1", nom: "Ligue 1", icone: "🇫🇷", actif: true, cartes: CARTES_L1, saison: SAISON_ACTUELLE, boosters: true },
  { id: "premier-league", nom: "Premier League", icone: "🏴󠁧󠁢󠁥󠁮󠁧󠁿", actif: true, cartes: CARTES_PL, saison: SAISON_ACTUELLE, boosters: true },
  { id: "liga", nom: "Liga", icone: "🇪🇸", actif: true, cartes: CARTES_LIGA_CLASSEES, saison: SAISON_ACTUELLE, boosters: true },
  { id: "serie-a", nom: "Serie A", icone: "🇮🇹", actif: true, cartes: CARTES_SERIE_A_CLASSEES, saison: SAISON_ACTUELLE, boosters: true },
  { id: "bundesliga", nom: "Bundesliga", icone: "🇩🇪", actif: true, cartes: CARTES_BUNDES_CLASSEES, saison: SAISON_ACTUELLE, boosters: true },
  { id: "icones", nom: "Icônes", icone: "★", actif: true, cartes: appliquerAuditPhotos(CARTES_ICONES).map(c => ({ ...c, ...(NUMEROS_MAILLOT[c.id] !== undefined ? { numeroMaillot: NUMEROS_MAILLOT[c.id] } : {}) })) },
  { id: "coachs", nom: "Coachs", icone: "🧠", actif: true, cartes: appliquerAuditPhotos(CARTES_COACHS) },
  { id: "stars-signees", nom: "Stars signées", icone: "✍️", actif: true, cartes: CARTES_STARS },
  { id: "ligue-europa", nom: "Ligue Europa", icone: "🟠", actif: false, cartes: [] },
  { id: "ligue-conference", nom: "Ligue Conférence", icone: "🟢", actif: false, cartes: [] },
  { id: "euro", nom: "Euro à venir", icone: "🇪🇺", actif: false, cartes: [] },
  { id: "coupe-du-monde", nom: "Coupe du Monde à venir", icone: "🌍", actif: false, cartes: [] },
  { id: "can", nom: "CAN", icone: "🌍", actif: false, cartes: [] },
  { id: "copa-america", nom: "Copa América", icone: "🌎", actif: false, cartes: [] },
  { id: "coupe-asie", nom: "Coupe d'Asie", icone: "🌏", actif: false, cartes: [] },
  { id: "coupe-oceanie", nom: "Coupe d'Océanie", icone: "🌏", actif: false, cartes: [] },
  { id: "stades", nom: "Stades", icone: "🏟️", actif: false, cartes: [] },
  { id: "ballon-dor", nom: "Ballon d'Or", icone: "🥇", actif: false, cartes: [] },
];
// Niveaux affichés par exemplaires (nouveaux designs 8 niveaux, Matteo
// 2026-12-25) : 1 Bronze, 3 Argent, 6 Or, 10 Or noir, 20 Émeraude,
// 35 Rubis. Diamant/Holographique réservés aux améliorations (étapes 2-3).
export const PALIERS = [
  { niveau: 1, nom: "Bronze", seuil: 1, couleur: "#7bc47f", fond: "linear-gradient(150deg, #2d4d31 0%, #1c3520 100%)", texte: "#fadfb5", reflet: false },
  { niveau: 2, nom: "Argent", seuil: 3, couleur: "#6ea8ff", fond: "linear-gradient(150deg, #122e76 0%, #0b1d4d 100%)", texte: "#eaf1ff", reflet: false },
  { niveau: 3, nom: "Or", seuil: 6, couleur: "#d18be0", fond: "linear-gradient(150deg, #4F1C51 0%, #2e0f30 100%)", texte: "#f7e8ff", reflet: true },
  { niveau: 4, nom: "Or noir", seuil: 10, couleur: "#fadfb5", fond: "linear-gradient(150deg, #333333 0%, #000000 100%)", texte: "#fadfb5", reflet: true },
  { niveau: 5, nom: "Émeraude", seuil: 20, couleur: "#ffd700", fond: "linear-gradient(150deg, #8a6414 0%, #d4af37 55%, #f6e27a 100%)", texte: "#2a1f00", reflet: true },
  { niveau: 6, nom: "Rubis", seuil: 35, couleur: "#7fe7ff", fond: "linear-gradient(150deg, #a5c8ff 0%, #e8fbff 45%, #b9f2ff 70%, #d9c8ff 100%)", texte: "#0b2a3a", reflet: true },
];
export function palier(exemplaires: number) {
  let actuel = null as null | typeof PALIERS[number];
  for (const p of PALIERS) if (exemplaires >= p.seuil) actuel = p;
  const suivant = PALIERS.find(p => exemplaires < p.seuil) ?? null;
  return { actuel, suivant };
}
export const PACK_TAILLE = 5;
export const PACK_OFFERT_HEURES = 12;
export const PACKS_OFFERTS_MAX = 2;
// Cartes spéciales dans les packs (serveur fait foi) : une Icône dans
// 1 pack sur 25, une Star signée dans 1 pack sur 15, un Coach dans
// 1 pack sur 10, position aléatoire parmi les 5, communes à tous les albums.
export const PROBA_ICONE = 1 / 25;
export const PROBA_STAR = 1 / 15;
export const PROBA_COACH = 1 / 10;
