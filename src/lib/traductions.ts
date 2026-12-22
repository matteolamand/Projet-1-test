// Traductions françaises des données source (TheSportsDB mélange FR/EN).
// Table complète des postes rencontrés + variantes anglaises de la source.
const POSTES: Record<string, string> = {
  "Goalkeeper": "Gardien", "Defender": "Défenseur", "Centre-Back": "Défenseur central",
  "Center-Back": "Défenseur central", "Left-Back": "Défenseur gauche", "Right-Back": "Défenseur droit",
  "Defensive Midfield": "Milieu défensif", "Central Midfield": "Milieu central",
  "Attacking Midfield": "Milieu offensif", "Midfielder": "Milieu",
  "Left Midfield": "Milieu gauche", "Right Midfield": "Milieu droit",
  "Left Wing": "Ailier gauche", "Left Winger": "Ailier gauche",
  "Right Wing": "Ailier droit", "Right Winger": "Ailier droit",
  "Centre-Forward": "Avant-centre", "Center-Forward": "Avant-centre",
  "Striker": "Avant-centre", "Second Striker": "Attaquant de soutien",
  "Attacker": "Attaquant", "Forward": "Attaquant", "Winger": "Ailier",
};
const NATIONALITES: Record<string, string> = {
  "The Netherlands": "Pays-Bas", "Netherlands": "Pays-Bas", "Czechia": "Tchéquie",
  "United States": "États-Unis", "Ivory Coast": "Côte d'Ivoire", "Russia": "Russie",
  "Cape Verde": "Cap-Vert", "Belarus": "Biélorussie", "Central African Republic": "République centrafricaine",
  "Peru": "Pérou", "Germany": "Allemagne", "Spain": "Espagne", "Italy": "Italie",
  "Brazil": "Brésil", "England": "Angleterre", "Belgium": "Belgique", "Norway": "Norvège",
  "Argentina": "Argentine", "Sweden": "Suède", "Denmark": "Danemark", "Turkey": "Turquie",
  "Greece": "Grèce", "Morocco": "Maroc", "Croatia": "Croatie", "Nigeria": "Nigéria",
  "Japan": "Japon", "Colombia": "Colombie", "Ecuador": "Équateur", "Senegal": "Sénégal",
  "Switzerland": "Suisse", "Slovakia": "Slovaquie", "Poland": "Pologne", "Israel": "Israël",
  "Hungary": "Hongrie", "Azerbaijan": "Azerbaïdjan", "Austria": "Autriche", "Egypt": "Égypte",
  "Tunisia": "Tunisie", "Serbia": "Serbie", "Romania": "Roumanie", "Montenegro": "Monténégro",
  "Georgia": "Géorgie", "Cyprus": "Chypre", "Algeria": "Algérie", "Scotland": "Écosse",
  "Slovenia": "Slovénie", "Wales": "Pays de Galles", "Mexico": "Mexique", "Finland": "Finlande",
  "Iran": "Iran", "Australia": "Australie", "Cameroon": "Cameroun", "Albania": "Albanie",
  "Armenia": "Arménie", "Guinea": "Guinée", "Burkina Faso": "Burkina Faso",
  "Bosnia and Herzegovina": "Bosnie-Herzégovine",
};
export const posteFr = (poste?: string) => poste ? (POSTES[poste] ?? poste) : undefined;
export const nationaliteFr = (nationalite?: string) =>
  nationalite ? (NATIONALITES[nationalite] ?? nationalite) : undefined;
