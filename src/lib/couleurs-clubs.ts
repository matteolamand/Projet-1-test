// Couleurs par club : fond (dégradés), accent, et cadre/cadre2 = tons
// réels du cadre de carte (références Matteo : PSG bleu marine, Arsenal
// rouge vif + panneaux marine, Bayern rouge cramoisi plus vif que
// Liverpool bordeaux…). Chaque club a son ton distinct.
export interface CouleursClub { fond: string; accent: string; accent2: string; texte: string; cadre: string; cadre2: string }
const c = (fond: string, accent: string, accent2: string, texte = "#ffffff", cadre = "#2d4d31", cadre2 = "#122e76"): CouleursClub => ({ fond, accent, accent2, texte, cadre, cadre2 });
export const COULEURS_CLUBS: Record<string, CouleursClub> = {
  "Paris Saint-Germain": c("linear-gradient(165deg,#0a1e4a,#050d24 70%)", "#da291c", "#ffffff", "#ffffff", "#0a2a63", "#061a42"),
  "Real Madrid": c("linear-gradient(165deg,#2b2b3a,#101018 70%)", "#f5f0dc", "#c8a028", "#f5f0dc", "#1c1c2e", "#c8a028"),
  "FC Barcelone": c("linear-gradient(165deg,#7a1226,#12245e 75%)", "#a50044", "#edbb00", "#ffffff", "#a50044", "#12245e"),
  "Bayern Munich": c("linear-gradient(165deg,#8f0f1d,#3d050b 75%)", "#dc052d", "#ffffff", "#ffffff", "#dc052d", "#8f0319"),
  "Liverpool": c("linear-gradient(165deg,#8f0f1d,#38060c 75%)", "#c8102e", "#f6eb61", "#ffffff", "#9e0b1f", "#0f3d33"),
  "Manchester City": c("linear-gradient(165deg,#2f6f9f,#0d2c44 75%)", "#6cabdd", "#ffffff", "#ffffff", "#3d8bc2", "#123a5e"),
  "Arsenal": c("linear-gradient(165deg,#8f0f1d,#101c3a 80%)", "#ef0107", "#9c824a", "#ffffff", "#d90429", "#063672"),
  "Chelsea": c("linear-gradient(165deg,#0a2a7a,#04102e 75%)", "#034694", "#ffffff", "#ffffff", "#034694", "#021f47"),
  "Inter Milan": c("linear-gradient(165deg,#0a2a6b,#050505 80%)", "#0068a8", "#ffffff", "#ffffff", "#0068a8", "#0a0a0a"),
  "Borussia Dortmund": c("linear-gradient(165deg,#3a3200,#0a0a0a 75%)", "#fde100", "#000000", "#111111", "#f5c400", "#111111"),
  "Atlético de Madrid": c("linear-gradient(165deg,#8f1220,#1a2a5e 85%)", "#cb3524", "#ffffff", "#ffffff", "#cb3524", "#16265e"),
  "Bayer Leverkusen": c("linear-gradient(165deg,#6b0f16,#0a0a0a 80%)", "#e32221", "#ffffff", "#ffffff", "#c8102e", "#111111"),
  "Newcastle": c("linear-gradient(165deg,#2a2a2a,#050505 75%)", "#ffffff", "#41b6e6", "#ffffff", "#1c1c1c", "#41b6e6"),
  "Tottenham": c("linear-gradient(165deg,#16265e,#050a1e 75%)", "#ffffff", "#132257", "#ffffff", "#132257", "#e8e8e8"),
  "Juventus": c("linear-gradient(165deg,#2a2a2a,#050505 75%)", "#ffffff", "#c8a028", "#ffffff", "#1c1c1c", "#c8a028"),
  "Naples": c("linear-gradient(165deg,#0d4a7a,#051c30 75%)", "#12a0d7", "#ffffff", "#ffffff", "#0f7fc4", "#063a5e"),
  "Benfica": c("linear-gradient(165deg,#8f0f1d,#38060c 75%)", "#e30613", "#ffffff", "#ffffff", "#e30613", "#111111"),
  "Sporting CP": c("linear-gradient(165deg,#0d4a2a,#041a0e 75%)", "#008057", "#ffffff", "#ffffff", "#008057", "#063d29"),
  "Marseille": c("linear-gradient(165deg,#1a5a8f,#081e33 75%)", "#2faee0", "#ffffff", "#ffffff", "#1a7ab8", "#082f4d"),
  "Monaco": c("linear-gradient(165deg,#8f0f1d,#2e2e2e 85%)", "#e63312", "#ffffff", "#ffffff", "#e63312", "#f2f2f2"),
  "Atalanta": c("linear-gradient(165deg,#0a2a6b,#050505 80%)", "#1e71b8", "#ffffff", "#ffffff", "#1e5aa8", "#0a0a0a"),
  "Villarreal": c("linear-gradient(165deg,#4a3d00,#141000 75%)", "#ffe667", "#005187", "#111111", "#e8c400", "#005187"),
  "Athletic Bilbao": c("linear-gradient(165deg,#7a0f1d,#2e2e2e 85%)", "#ee2523", "#ffffff", "#ffffff", "#ee2523", "#111111"),
  "Eintracht Francfort": c("linear-gradient(165deg,#3a0a0a,#050505 80%)", "#e1000f", "#ffffff", "#ffffff", "#e1000f", "#111111"),
  "Club Bruges": c("linear-gradient(165deg,#0a2a7a,#050505 80%)", "#0055a4", "#000000", "#ffffff", "#0055a4", "#0a0a0a"),
  "Galatasaray": c("linear-gradient(165deg,#7a0f16,#3d2400 85%)", "#a90432", "#fdb912", "#ffffff", "#a90432", "#fdb912"),
  "Olympiacos": c("linear-gradient(165deg,#8f0f1d,#38060c 75%)", "#e30613", "#ffffff", "#ffffff", "#d90429", "#ffffff"),
  "Slavia Prague": c("linear-gradient(165deg,#7a0f1d,#2e2e2e 85%)", "#e30613", "#ffffff", "#ffffff", "#b30d24", "#ffffff"),
  "PSV Eindhoven": c("linear-gradient(165deg,#8f0f1d,#38060c 75%)", "#ed1c24", "#ffffff", "#ffffff", "#e63312", "#ffffff"),
  "Ajax": c("linear-gradient(165deg,#7a0f1d,#2e2e2e 85%)", "#d2122e", "#ffffff", "#ffffff", "#d2122e", "#ffffff"),
  "Bodø/Glimt": c("linear-gradient(165deg,#4a3d00,#0a0a0a 80%)", "#ffd200", "#000000", "#111111", "#e8c400", "#111111"),
  "FC Copenhague": c("linear-gradient(165deg,#16265e,#050a1e 75%)", "#ffffff", "#1b2a6b", "#ffffff", "#16265e", "#f2f2f2"),
  "Pafos FC": c("linear-gradient(165deg,#0a2a7a,#04102e 75%)", "#0055a4", "#ffffff", "#ffffff", "#0055a4", "#f2f2f2"),
  "Qarabağ": c("linear-gradient(165deg,#2a2a2a,#050505 75%)", "#ffffff", "#c8a028", "#ffffff", "#1c1c1c", "#7a5c14"),
  "Kairat Almaty": c("linear-gradient(165deg,#4a3d00,#0a0a0a 80%)", "#ffd200", "#000000", "#111111", "#e8c400", "#111111"),
  "Union Saint-Gilloise": c("linear-gradient(165deg,#4a3d00,#0a1e4a 85%)", "#ffd200", "#0055a4", "#111111", "#e8c400", "#0a2a63"),
};
export const COULEURS_DEFAUT = c("linear-gradient(165deg,#2d4d31,#0d1f12 75%)", "#d4af37", "#fadfb5", "#fadfb5", "#2d4d31", "#122e76");
export const couleursClub = (club: string) => COULEURS_CLUBS[club] ?? COULEURS_DEFAUT;

// Drapeau emoji par nationalité (données TheSportsDB, FR et EN mélangés).
export const DRAPEAUX: Record<string, string> = {
  "France": "🇫🇷", "Espagne": "🇪🇸", "Allemagne": "🇩🇪", "Italie": "🇮🇹", "Brésil": "🇧🇷",
  "Angleterre": "🏴󠁧󠁢󠁥󠁮󠁧󠁿", "Portugal": "🇵🇹", "Belgique": "🇧🇪", "The Netherlands": "🇳🇱",
  "Pays-Bas": "🇳🇱", "Norvège": "🇳🇴", "Argentine": "🇦🇷", "Suède": "🇸🇪", "Danemark": "🇩🇰",
  "Czechia": "🇨🇿", "Tchéquie": "🇨🇿", "Uruguay": "🇺🇾", "Turquie": "🇹🇷", "Grèce": "🇬🇷",
  "Maroc": "🇲🇦", "Croatie": "🇭🇷", "Nigéria": "🇳🇬", "Japon": "🇯🇵", "Colombie": "🇨🇴",
  "Canada": "🇨🇦", "Équateur": "🇪🇨", "United States": "🇺🇸", "États-Unis": "🇺🇸",
  "Sénégal": "🇸🇳", "Suisse": "🇨🇭", "Slovaquie": "🇸🇰", "Pologne": "🇵🇱", "Kazakhstan": "🇰🇿",
  "Israël": "🇮🇱", "Hongrie": "🇭🇺", "Ghana": "🇬🇭", "Azerbaïdjan": "🇦🇿", "Autriche": "🇦🇹",
  "Égypte": "🇪🇬", "Ukraine": "🇺🇦", "Tunisie": "🇹🇳", "Serbie": "🇷🇸", "Russia": "🇷🇺",
  "Roumanie": "🇷🇴", "Monténégro": "🇲🇪", "Ivory Coast": "🇨🇮", "Côte d'Ivoire": "🇨🇮",
  "Géorgie": "🇬🇪", "Gabon": "🇬🇦", "Chypre": "🇨🇾", "Cape Verde": "🇨🇻", "Belarus": "🇧🇾",
  "Algérie": "🇩🇿", "Écosse": "🏴󠁧󠁢󠁳󠁣󠁴󠁿", "Slovénie": "🇸🇮", "RD Congo": "🇨🇩", "Peru": "🇵🇪",
  "Pays de Galles": "🏴󠁧󠁢󠁷󠁬󠁳󠁿", "Mozambique": "🇲🇿", "Mexique": "🇲🇽", "Irlande": "🇮🇪",
  "Finlande": "🇫🇮", "Islande": "🇮🇸", "Albanie": "🇦🇱", "Bosnie": "🇧🇦", "Kosovo": "🇽🇰",
  "Mali": "🇲🇱", "Cameroun": "🇨🇲", "Guinée": "🇬🇳", "Angola": "🇦🇴", "Venezuela": "🇻🇪",
  "Paraguay": "🇵🇾", "Chili": "🇨🇱", "Corée du Sud": "🇰🇷", "Australie": "🇦🇺", "Gambie": "🇬🇲",
};

// Code pays flag-icons par nationalité (FR/EN mélangés dans les données).
export const CODES_PAYS: Record<string, string> = {
  "France": "fr", "Espagne": "es", "Spain": "es", "Allemagne": "de", "Germany": "de",
  "Italie": "it", "Italy": "it", "Brésil": "br", "Brazil": "br", "Angleterre": "gb-eng",
  "England": "gb-eng", "Portugal": "pt", "Belgique": "be", "Belgium": "be",
  "The Netherlands": "nl", "Netherlands": "nl", "Pays-Bas": "nl", "Norvège": "no", "Norway": "no",
  "Argentine": "ar", "Argentina": "ar", "Suède": "se", "Sweden": "se", "Danemark": "dk",
  "Denmark": "dk", "Czechia": "cz", "Tchéquie": "cz", "Uruguay": "uy", "Turquie": "tr",
  "Turkey": "tr", "Grèce": "gr", "Greece": "gr", "Maroc": "ma", "Morocco": "ma",
  "Croatie": "hr", "Croatia": "hr", "Nigéria": "ng", "Nigeria": "ng", "Japon": "jp", "Japan": "jp",
  "Colombie": "co", "Colombia": "co", "Canada": "ca", "Équateur": "ec", "Ecuador": "ec",
  "United States": "us", "États-Unis": "us", "Sénégal": "sn", "Senegal": "sn", "Suisse": "ch",
  "Switzerland": "ch", "Slovaquie": "sk", "Slovakia": "sk", "Pologne": "pl", "Poland": "pl",
  "Kazakhstan": "kz", "Israël": "il", "Israel": "il", "Hongrie": "hu", "Hungary": "hu",
  "Ghana": "gh", "Azerbaïdjan": "az", "Azerbaijan": "az", "Autriche": "at", "Austria": "at",
  "Égypte": "eg", "Egypt": "eg", "Ukraine": "ua", "Tunisie": "tn", "Tunisia": "tn",
  "Serbie": "rs", "Serbia": "rs", "Russia": "ru", "Russie": "ru", "Roumanie": "ro", "Romania": "ro",
  "Monténégro": "me", "Montenegro": "me", "Ivory Coast": "ci", "Côte d'Ivoire": "ci",
  "Géorgie": "ge", "Georgia": "ge", "Gabon": "ga", "Chypre": "cy", "Cyprus": "cy",
  "Cape Verde": "cv", "Cap-Vert": "cv", "Belarus": "by", "Biélorussie": "by", "Algérie": "dz",
  "Algeria": "dz", "Écosse": "gb-sct", "Scotland": "gb-sct", "Slovénie": "si", "Slovenia": "si",
  "RD Congo": "cd", "Congo": "cg", "Peru": "pe", "Pérou": "pe", "Pays de Galles": "gb-wls",
  "Wales": "gb-wls", "Mozambique": "mz", "Mexique": "mx", "Mexico": "mx", "Irlande": "ie",
  "Ireland": "ie", "Finlande": "fi", "Finland": "fi", "Islande": "is", "Iceland": "is",
  "Albanie": "al", "Albania": "al", "Bosnie": "ba", "Bosnie-Herzégovine": "ba",
  "Bosnia and Herzegovina": "ba", "Kosovo": "xk", "Mali": "ml", "Cameroun": "cm",
  "Cameroon": "cm", "Guinée": "gn", "Guinea": "gn", "Angola": "ao", "Venezuela": "ve",
  "Paraguay": "py", "Chili": "cl", "Chile": "cl", "Corée du Sud": "kr", "Australie": "au",
  "Australia": "au", "Gambie": "gm", "Arménie": "am", "Armenia": "am", "Burkina Faso": "bf",
  "Iran": "ir", "Afrique du Sud": "za", "Curaçao": "cw",
  "Guinée équatoriale": "gq", "Irlande du Nord": "gb-nir", "Liberia": "lr",
  "Luxembourg": "lu", "Macédoine du Nord": "mk", "Ouzbékistan": "uz",
  "Panama": "pa", "Zimbabwe": "zw", "Central African Republic": "cf", "République centrafricaine": "cf",
};
export const codePays = (nationalite?: string) =>
  nationalite ? CODES_PAYS[nationalite] : undefined;
