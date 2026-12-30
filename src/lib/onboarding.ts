import { CODES_PAYS } from "./couleurs-clubs";
import { LOGOS_CLUBS } from "./logos-clubs";

// Onboarding validé : club de cœur (logos) et nationalité (drapeaux)
// demandés dès la première inscription, modifiables ensuite au profil.
export const CLUBS_COEUR = Object.keys(LOGOS_CLUBS).slice(0, 54)
  // Proxy même origine déjà utilisé pour les packs : les badges
  // TheSportsDB chargent de façon fiable dans le choix du club.
  .map(nom => ({ nom,
    logo: `/api/logo-pack?url=${encodeURIComponent(LOGOS_CLUBS[nom])}` }));
const nomsFrancais = new Set([
  "France","Espagne","Allemagne","Italie","Brésil","Angleterre","Portugal",
  "Belgique","Pays-Bas","Norvège","Argentine","Suède","Danemark","Tchéquie",
  "Uruguay","Turquie","Grèce","Maroc","Croatie","Nigéria","Japon","Colombie",
  "Canada","Équateur","États-Unis","Sénégal","Suisse","Slovaquie","Pologne",
  "Kazakhstan","Israël","Hongrie","Ghana","Azerbaïdjan","Autriche","Égypte",
  "Ukraine","Tunisie","Serbie","Russie","Roumanie","Monténégro","Côte d'Ivoire",
  "Géorgie","Gabon","Chypre","Cap-Vert","Biélorussie","Algérie","Écosse",
  "Slovénie","RD Congo","Congo","Pérou","Pays de Galles","Mozambique","Mexique",
  "Irlande","Finlande","Islande","Albanie","Bosnie-Herzégovine","Kosovo","Mali",
  "Cameroun","Guinée","Angola","Venezuela","Paraguay","Chili","Corée du Sud",
  "Australie","Gambie","Arménie","Burkina Faso","Iran","Afrique du Sud",
  "Curaçao","Guinée équatoriale","Irlande du Nord","Luxembourg",
  "Macédoine du Nord","Ouzbékistan","Panama","Burundi","Bénin","Comores",
  "Guadeloupe","Guinée-Bissau","Guyane","Haïti","Indonésie","Jordanie",
  "Mauritanie","Sierra Leone","Tanzanie","Thaïlande","Togo","Arabie saoudite",
  "Zimbabwe","République centrafricaine",
]);
export const NATIONALITES = Object.entries(CODES_PAYS)
  .filter(([nom]) => nomsFrancais.has(nom))
  .map(([nom, code]) => ({ nom, code }))
  .sort((a, b) => a.nom === "France" ? -1 : b.nom === "France" ? 1
    : a.nom.localeCompare(b.nom, "fr"));
export const estClubCoeur = (v: unknown): v is string =>
  typeof v === "string" && CLUBS_COEUR.some(c => c.nom === v);
export const estNationalite = (v: unknown): v is string =>
  typeof v === "string" && NATIONALITES.some(n => n.nom === v);
export const codeNationalite = (nom?: string | null) =>
  NATIONALITES.find(n => n.nom === nom)?.code;
