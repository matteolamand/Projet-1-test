// Classement de rareté sourcé (Matteo 2026-12-30) : Ballon d'Or et
// équipe de la semaine d'un média. Aucun nom inventé : chaque liste
// porte sa date, sa source et ses limites d'accès.
//
// Ballon d'Or 2026 (70e cérémonie, 26 octobre 2026) :
// - nominés et top 10 + points : sources primaires gratuites
//   ballondor.com (France Football / L'Équipe) et UEFA, ci-dessous ;
// - rangs 11-12 mentionnés par ballondor.com ;
// - rangs 13-29 : détail des votes publié par France Football /
//   L'Équipe le 30 octobre 2026, sans URL primaire gratuite retrouvée
//   et vérifiable au 2026-12-30 ; recoupés par deux sources
//   secondaires gratuites concordantes, libellées comme telles.
// Mise à jour : une fois par an après la cérémonie, remplacer le
// classement, les dates et les URLs ci-dessous, puis lancer
// scripts/test-rarete-sources.mjs.
//
// Équipe de la semaine : équipe type L'Équipe de Ligue 1, publiée le
// lundi suivant la journée. Au 2026-12-30, la plus récente est la
// J14 (14 décembre 2026), la J15 ne commençant que les 2-3 janvier
// 2027. Aucune URL primaire lequipe.fr librement vérifiable n'a été
// retrouvée : le visuel officiel est relayé gratuitement par les
// clubs concernés (URLs ci-dessous). Mise à jour manuelle chaque
// lundi après vérification du visuel ou d'une source L'Équipe
// accessible, sans contournement de paywall ni scraping du journal :
// remplacer journée, date, XI, notes et URLs de preuve.
export const SOURCES_RARETE = {
  ballonDor: {
    edition: 2026,
    ceremonie: "26 octobre 2026, London Palladium",
    nomines: {
      date: "8 septembre 2026",
      url: "https://ballondor.com/fr/news/posts/quels-sont-les-clubs-qui-comptent-le-plus-grand-nombre-de-nomines-au-ballon-dor-2026",
    },
    classementPrimaire: {
      date: "31 octobre 2026",
      url: "https://ballondor.com/fr/news/posts/qui-a-remporte-le-ballon-dor-2026-decouvrez-le-classement-les-points-les-reactions",
      limite: "Top 10 détaillé avec points, 11e et 12e mentionnés.",
    },
    uefa: {
      date: "26 octobre 2026, mis à jour le 27",
      url: "https://www.uefa.com/uefachampionsleague/news/02aa-21ec47378e70-b29defb43769-1000--harry-kane-wins-2026-mens-ballon-dor/",
    },
    detailVotesSecondaire: [
      "https://www.sport.fr/football/mbappe-battu-de-28-points-seulement-par-kane-lun-des-ballon-dor-les-plus-serres-de-lhistoire-1495538.shtm",
      "https://www.topsportsref.com/fr/ballon-dor-fr/ballon-dor-2026-classement-complet/",
    ],
  },
  equipeSemaine: {
    media: "L'Équipe",
    competition: "Ligue 1 2026-2027",
    journee: "J14",
    date: "14 décembre 2026",
    prochaine: "J15 les 2-3 janvier 2027, équipe type attendue le lundi suivant",
    limite: "Visuel officiel L'Équipe relayé gratuitement par les clubs ; aucune URL primaire lequipe.fr librement vérifiable retrouvée au 2026-12-30.",
    preuves: [
      "https://www.facebook.com/HavreACFOOT/posts/pfbid02xHK6Nz55E6DW4oWR8f8Bw5vkHunkP54vJmzY7xTREQ7XQLzmQ8uYjJ6ZJFMxng2gl",
      "https://www.facebook.com/RCLens/posts/pfbid0bELx6P2uVADoBMTGSGnWzd7XwXBCYH1MS3JDN8EgDXn7V5giuDvV6HwFXQPADqqUl",
      "https://www.facebook.com/AngersSCO/posts/pfbid026Bn4s1M7xDN7V4Gsbu2h9S6nstttZYx48ontx5nLJgvwwcA9u5fxeVQGUvxRFFFhl",
    ],
  },
} as const;

export interface JoueurBallonDor {
  rang: number; nom: string; points: number; alias: string[];
}
// 30 nominés, deux 29es ex aequo, aucun 30e rang distinct.
export const BALLON_DOR_2026: JoueurBallonDor[] = [
  { rang: 1, nom: "Harry Kane", points: 1055, alias: ["Kane"] },
  { rang: 2, nom: "Kylian Mbappé", points: 1027, alias: ["Mbappé"] },
  { rang: 3, nom: "Lamine Yamal", points: 881, alias: [] },
  { rang: 4, nom: "Rodri", points: 726, alias: ["Rodrigo Hernández"] },
  { rang: 5, nom: "Lionel Messi", points: 612, alias: ["Messi"] },
  { rang: 6, nom: "Khvicha Kvaratskhelia", points: 541, alias: ["Kvaratskhelia"] },
  { rang: 7, nom: "Ousmane Dembélé", points: 418, alias: ["Dembélé"] },
  { rang: 8, nom: "Erling Haaland", points: 378, alias: ["Haaland"] },
  { rang: 9, nom: "Michael Olise", points: 296, alias: ["Olise"] },
  { rang: 10, nom: "Fabián Ruiz", points: 201, alias: ["Fabian Ruiz"] },
  { rang: 11, nom: "Jude Bellingham", points: 107, alias: ["Bellingham"] },
  { rang: 12, nom: "Pau Cubarsí", points: 101, alias: ["Cubarsí", "Pau Cubarsi"] },
  { rang: 13, nom: "Achraf Hakimi", points: 65, alias: ["Hakimi"] },
  { rang: 14, nom: "Vitinha", points: 59, alias: ["Vítor Ferreira"] },
  { rang: 15, nom: "Declan Rice", points: 57, alias: ["Rice"] },
  { rang: 16, nom: "Ferran Torres", points: 44, alias: [] },
  { rang: 17, nom: "Vinícius Júnior", points: 26, alias: ["Vinícius", "Vinicius Junior"] },
  { rang: 18, nom: "Marc Cucurella", points: 16, alias: ["Cucurella"] },
  { rang: 19, nom: "João Neves", points: 15, alias: ["Joao Neves"] },
  { rang: 20, nom: "Willian Pacho", points: 12, alias: ["Pacho"] },
  { rang: 21, nom: "Gabriel Magalhães", points: 11, alias: ["Gabriel"] },
  { rang: 22, nom: "Lautaro Martínez", points: 11, alias: ["Lautaro Martinez"] },
  { rang: 23, nom: "Nuno Mendes", points: 8, alias: [] },
  { rang: 24, nom: "Luis Díaz", points: 8, alias: ["Luis Diaz"] },
  { rang: 25, nom: "Marquinhos", points: 7, alias: [] },
  { rang: 26, nom: "Dayot Upamecano", points: 5, alias: ["Upamecano"] },
  { rang: 27, nom: "Bruno Fernandes", points: 5, alias: [] },
  { rang: 28, nom: "Julián Quiñones", points: 4, alias: ["Julian Quinones"] },
  { rang: 29, nom: "Sadio Mané", points: 2, alias: ["Mané", "Sadio Mane"] },
  { rang: 29, nom: "William Saliba", points: 2, alias: ["Saliba"] },
];

export interface JoueurEquipeSemaine {
  nom: string; club: string; poste: string; note: number; alias: string[];
}
// Équipe type L'Équipe, Ligue 1 J14, 4-4-2, notes sur 10.
export const EQUIPE_SEMAINE: JoueurEquipeSemaine[] = [
  { nom: "Arnaud Bodart", club: "Le Havre", poste: "Gardien", note: 8, alias: ["Bodart"] },
  { nom: "Zachary Athekame", club: "Lyon", poste: "Défenseur", note: 7, alias: ["Athekame"] },
  { nom: "Ousmane Camara", club: "Angers", poste: "Défenseur", note: 7, alias: [] },
  { nom: "Isaak Touré", club: "Lorient", poste: "Défenseur", note: 7, alias: ["Isaak Toure"] },
  { nom: "Mahamadou Nagida", club: "Rennes", poste: "Défenseur", note: 8, alias: ["Nagida"] },
  { nom: "Quentin Ndjantou", club: "Paris Saint-Germain", poste: "Milieu", note: 7, alias: ["Ndjantou"] },
  { nom: "Warren Zaïre-Emery", club: "Paris Saint-Germain", poste: "Milieu", note: 7, alias: ["Zaïre-Emery", "Zaire-Emery"] },
  { nom: "Pierre-Emile Højbjerg", club: "Marseille", poste: "Milieu", note: 7, alias: ["Højbjerg", "Hojbjerg"] },
  { nom: "Hugo Picard", club: "Troyes", poste: "Milieu", note: 7, alias: ["Picard"] },
  { nom: "Florian Sotoca", club: "Lens", poste: "Attaquant", note: 8, alias: ["Sotoca"] },
  { nom: "Amine Gouiri", club: "Marseille", poste: "Attaquant", note: 8, alias: ["Gouiri"] },
];
export const ENTRAINEUR_SEMAINE = { nom: "Luis Enrique", club: "Paris Saint-Germain", note: 8 };

export const normaliserNomRarete = (n: string) =>
  n.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[’']/g, " ").replace(/[^a-z0-9]+/g, " ").trim();

function correspond(noms: (string | undefined)[], cible: string, alias: string[]): boolean {
  const cherches = new Set(noms.filter(Boolean).map(n => normaliserNomRarete(n!)));
  return [cible, ...alias].some(n => cherches.has(normaliserNomRarete(n)));
}

export function ballonDorJoueur(nom: string, nomComplet?: string): JoueurBallonDor | null {
  return BALLON_DOR_2026.find(j => correspond([nom, nomComplet], j.nom, j.alias)) ?? null;
}
export function equipeSemaineJoueur(nom: string, nomComplet?: string): JoueurEquipeSemaine | null {
  return EQUIPE_SEMAINE.find(j => correspond([nom, nomComplet], j.nom, j.alias)) ?? null;
}

// Catégories selon le classement Ballon d'Or, sans changer les
// probabilités de tirage (Icône 1 %, Star 6 %, Confirmé 18 %,
// Effectif 75 %) : rang 1 = Légende Ballon d'Or (titre dans le pool
// Icône, pas une 5e probabilité), rangs 2-5 = Icône, 6-10 = Star,
// 11-29 = Confirmé nominé. Plancher seulement : jamais de
// rétrogradation d'une carte déjà mieux classée dans son album.
export type CategoriePlancher = "icone" | "star" | "confirme";
export function categoriePlancherBallon(rang: number): CategoriePlancher {
  if (rang <= 5) return "icone";
  if (rang <= 10) return "star";
  return "confirme";
}
export function titreBallonDor(rang: number): string {
  if (rang === 1) return "Légende Ballon d'Or 2026";
  if (rang <= 5) return `Icône · Ballon d'Or 2026, ${rang}e`;
  if (rang <= 10) return `Star · Ballon d'Or 2026, ${rang}e`;
  return `Nominé Ballon d'Or 2026, ${rang}e`;
}
const ORDRE_CATEGORIE: Record<string, number> = { effectif: 0, confirme: 1, star: 2, icone: 3 };
export function appliquerPlancherBallon(categorie: string, nom: string, nomComplet?: string): string {
  const joueur = ballonDorJoueur(nom, nomComplet);
  if (!joueur) return categorie;
  const plancher = categoriePlancherBallon(joueur.rang);
  return (ORDRE_CATEGORIE[plancher] ?? 0) > (ORDRE_CATEGORIE[categorie] ?? 0)
    ? plancher : categorie;
}

// Badges affichables d'une carte : Ballon d'Or et/ou équipe de la
// semaine en cours. L'équipe de la semaine rend la carte « rare »
// pour l'animation d'ouverture, sans changer sa probabilité.
export function badgesRarete(nom: string, nomComplet?: string): string[] {
  const badges: string[] = [];
  const ballon = ballonDorJoueur(nom, nomComplet);
  if (ballon) badges.push(titreBallonDor(ballon.rang));
  const semaine = equipeSemaineJoueur(nom, nomComplet);
  if (semaine) badges.push(
    `Équipe de la semaine L'Équipe ${SOURCES_RARETE.equipeSemaine.journee} · ${semaine.note}/10`);
  return badges;
}
export const estRareSemaine = (nom: string, nomComplet?: string): boolean =>
  equipeSemaineJoueur(nom, nomComplet) !== null;
