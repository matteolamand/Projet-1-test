// Collecte des effectifs 2025-2026 (Premier League, Liga, Serie A, Bundesliga)
// depuis Wikipedia EN : pages saison « 2025–26 X season », section effectif
// première équipe (First team squad / Squad information / Squad / Players /
// Squad and statistics). À défaut de page saison (Pise, Sassuolo), révision
// de la page du club au 1er juin 2026 (fin de saison 2025-2026).
// Exclus : joueurs prêtés sortants (Out on loan), transférés/partis en cours
// de saison (section dédiée ou marque †), jeunes/réserve.
// Aucun joueur ni numéro inventé : numéro absent = pas de numeroMaillot.
// Cache wikitext hors dépôt : /tmp/cardcollector-championnats-cache
// Sortie : src/lib/cartes-championnats.ts + rapport console.
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..");
const CACHE = "/tmp/cardcollector-championnats-cache";
mkdirSync(CACHE, { recursive: true });

// [nom affiché FR (réutiliser les noms LDC existants), titres saison candidats, page club (repli)]
const LIGUES = [
  { album: "premier-league", prefixe: "pl", exportNom: "CARTES_PREMIER_LEAGUE", pageLigue: "2025–26 Premier League", clubs: [
    ["Arsenal", ["2025–26 Arsenal F.C. season"]],
    ["Aston Villa", ["2025–26 Aston Villa F.C. season"]],
    ["Bournemouth", ["2025–26 AFC Bournemouth season"]],
    ["Brentford", ["2025–26 Brentford F.C. season"]],
    ["Brighton", ["2025–26 Brighton & Hove Albion F.C. season"]],
    ["Burnley", ["2025–26 Burnley F.C. season"]],
    ["Chelsea", ["2025–26 Chelsea F.C. season"]],
    ["Crystal Palace", ["2025–26 Crystal Palace F.C. season"]],
    ["Everton", ["2025–26 Everton F.C. season"]],
    ["Fulham", ["2025–26 Fulham F.C. season"]],
    ["Leeds United", ["2025–26 Leeds United F.C. season"]],
    ["Liverpool", ["2025–26 Liverpool F.C. season"]],
    ["Manchester City", ["2025–26 Manchester City F.C. season"]],
    ["Manchester United", ["2025–26 Manchester United F.C. season"]],
    ["Newcastle", ["2025–26 Newcastle United F.C. season"]],
    ["Nottingham Forest", ["2025–26 Nottingham Forest F.C. season"]],
    ["Sunderland", ["2025–26 Sunderland A.F.C. season"]],
    ["Tottenham", ["2025–26 Tottenham Hotspur F.C. season"]],
    ["West Ham", ["2025–26 West Ham United F.C. season"]],
    ["Wolverhampton", ["2025–26 Wolverhampton Wanderers F.C. season"]],
  ]},
  { album: "liga", prefixe: "liga", exportNom: "CARTES_LIGA", pageLigue: "2025–26 La Liga", clubs: [
    ["Alavés", ["2025–26 Deportivo Alavés season"]],
    ["Athletic Bilbao", ["2025–26 Athletic Bilbao season"]],
    ["Atlético de Madrid", ["2025–26 Atlético Madrid season"]],
    ["FC Barcelone", ["2025–26 FC Barcelona season"]],
    ["Celta Vigo", ["2025–26 RC Celta de Vigo season", "2025–26 Celta Vigo season"]],
    ["Elche", ["2025–26 Elche CF season"]],
    ["Espanyol", ["2025–26 RCD Espanyol season"]],
    ["Getafe", ["2025–26 Getafe CF season"]],
    ["Girona", ["2025–26 Girona FC season"]],
    ["Levante", ["2025–26 Levante UD season"]],
    ["Majorque", ["2025–26 RCD Mallorca season"], "RCD Mallorca"],
    ["Osasuna", ["2025–26 CA Osasuna season"]],
    ["Rayo Vallecano", ["2025–26 Rayo Vallecano season"]],
    ["Real Betis", ["2025–26 Real Betis season"]],
    ["Real Madrid", ["2025–26 Real Madrid CF season"]],
    ["Real Oviedo", ["2025–26 Real Oviedo season"]],
    ["Real Sociedad", ["2025–26 Real Sociedad season"]],
    ["Séville", ["2025–26 Sevilla FC season"]],
    ["Valence", ["2025–26 Valencia CF season"]],
    ["Villarreal", ["2025–26 Villarreal CF season"]],
  ]},
  { album: "serie-a", prefixe: "sa", exportNom: "CARTES_SERIE_A", pageLigue: "2025–26 Serie A", clubs: [
    ["Atalanta", ["2025–26 Atalanta BC season"]],
    ["Bologne", ["2025–26 Bologna FC 1909 season"]],
    ["Cagliari", ["2025–26 Cagliari Calcio season"]],
    ["Côme", ["2025–26 Como 1907 season"]],
    ["Crémone", ["2025–26 US Cremonese season"]],
    ["Fiorentina", ["2025–26 ACF Fiorentina season"]],
    ["Gênes", ["2025–26 Genoa CFC season"], "Genoa CFC"],
    ["Inter Milan", ["2025–26 Inter Milan season"]],
    ["Juventus", ["2025–26 Juventus FC season"]],
    ["Lazio", ["2025–26 SS Lazio season"]],
    ["Lecce", ["2025–26 US Lecce season"]],
    ["AC Milan", ["2025–26 AC Milan season"]],
    ["Naples", ["2025–26 SSC Napoli season"]],
    ["Parme", ["2025–26 Parma Calcio 1913 season"], "Parma Calcio 1913"],
    ["Pise", ["2025–26 Pisa SC season", "2025–26 Pisa S.C. season"], "Pisa SC"],
    ["AS Roma", ["2025–26 AS Roma season"]],
    ["Sassuolo", ["2025–26 US Sassuolo Calcio season"], "US Sassuolo Calcio"],
    ["Torino", ["2025–26 Torino FC season"], "Torino FC"],
    ["Udinese", ["2025–26 Udinese Calcio season"]],
    ["Vérone", ["2025–26 Hellas Verona FC season"]],
  ]},
  { album: "bundesliga", prefixe: "bundes", exportNom: "CARTES_BUNDESLIGA", pageLigue: "2025–26 Bundesliga", clubs: [
    ["Augsbourg", ["2025–26 FC Augsburg season"]],
    ["Bayer Leverkusen", ["2025–26 Bayer 04 Leverkusen season"]],
    ["Bayern Munich", ["2025–26 FC Bayern Munich season"]],
    ["Borussia Dortmund", ["2025–26 Borussia Dortmund season"]],
    ["Borussia Mönchengladbach", ["2025–26 Borussia Mönchengladbach season"]],
    ["Eintracht Francfort", ["2025–26 Eintracht Frankfurt season"]],
    ["Fribourg", ["2025–26 SC Freiburg season"]],
    ["Hambourg", ["2025–26 Hamburger SV season"]],
    ["Heidenheim", ["2025–26 1. FC Heidenheim season"]],
    ["Hoffenheim", ["2025–26 TSG 1899 Hoffenheim season"]],
    ["Cologne", ["2025–26 1. FC Köln season"]],
    ["RB Leipzig", ["2025–26 RB Leipzig season"]],
    ["Mayence", ["2025–26 1. FSV Mainz 05 season"]],
    ["St Pauli", ["2025–26 FC St. Pauli season"]],
    ["Stuttgart", ["2025–26 VfB Stuttgart season"]],
    ["Union Berlin", ["2025–26 1. FC Union Berlin season"]],
    ["Werder Brême", ["2025–26 SV Werder Bremen season"]],
    ["Wolfsburg", ["2025–26 VfL Wolfsburg season"]],
  ]},
];

const PAYS = { ENG:"Angleterre", SCO:"Écosse", WAL:"Pays de Galles", NIR:"Irlande du Nord", IRL:"Irlande",
 ESP:"Espagne", FRA:"France", ITA:"Italie", GER:"Allemagne", DEU:"Allemagne", POR:"Portugal", PRT:"Portugal",
 NED:"Pays-Bas", NLD:"Pays-Bas", HOL:"Pays-Bas", BEL:"Belgique", SUI:"Suisse", CHE:"Suisse", AUT:"Autriche",
 DEN:"Danemark", DNK:"Danemark", NOR:"Norvège", SWE:"Suède", FIN:"Finlande", ISL:"Islande", POL:"Pologne",
 CZE:"Tchéquie", SVK:"Slovaquie", HUN:"Hongrie", CRO:"Croatie", HRV:"Croatie", SRB:"Serbie", BIH:"Bosnie-Herzégovine",
 SVN:"Slovénie", SLO:"Slovénie", MNE:"Monténégro", ALB:"Albanie", KOS:"Kosovo", MKD:"Macédoine du Nord",
 GRE:"Grèce", GRC:"Grèce", TUR:"Turquie", UKR:"Ukraine", RUS:"Russie", BLR:"Belarus", ROU:"Roumanie",
 BUL:"Bulgarie", BGR:"Bulgarie", GEO:"Géorgie", ARM:"Arménie", AZE:"Azerbaïdjan", KAZ:"Kazakhstan",
 ISR:"Israël", CYP:"Chypre", MLT:"Malte", LUX:"Luxembourg", EST:"Estonie", LVA:"Lettonie", LTU:"Lituanie",
 MDA:"Moldavie", AND:"Andorre", FRO:"Îles Féroé", GIB:"Gibraltar", SMR:"Saint-Marin", LIE:"Liechtenstein",
 BRA:"Brésil", ARG:"Argentine", URU:"Uruguay", URY:"Uruguay", PAR:"Paraguay", PRY:"Paraguay", CHI:"Chili", CHL:"Chili",
 COL:"Colombie", PER:"Pérou", ECU:"Équateur", VEN:"Venezuela", BOL:"Bolivie", MEX:"Mexique", USA:"États-Unis",
 CAN:"Canada", CRC:"Costa Rica", CRI:"Costa Rica", PAN:"Panama", HON:"Honduras", HND:"Honduras", GUA:"Guatemala", GTM:"Guatemala",
 SLV:"Salvador", JAM:"Jamaïque", TRI:"Trinité-et-Tobago", TTO:"Trinité-et-Tobago", HAI:"Haïti", HTI:"Haïti",
 DOM:"République dominicaine", CUB:"Cuba", CUW:"Curaçao", SUR:"Suriname", MAR:"Maroc", ALG:"Algérie", DZA:"Algérie",
 TUN:"Tunisie", EGY:"Égypte", NGA:"Nigéria", GHA:"Ghana", CIV:"Côte d'Ivoire", CMR:"Cameroun", SEN:"Sénégal",
 MLI:"Mali", BFA:"Burkina Faso", GUI:"Guinée", GIN:"Guinée", GNB:"Guinée-Bissau", ANG:"Angola", AGO:"Angola",
 MOZ:"Mozambique", RSA:"Afrique du Sud", ZAF:"Afrique du Sud", COD:"RD Congo", COG:"Congo", GAB:"Gabon",
 ZAM:"Zambie", ZMB:"Zambie", ZIM:"Zimbabwe", ZWE:"Zimbabwe", KEN:"Kenya", UGA:"Ouganda", TAN:"Tanzanie", TZA:"Tanzanie",
 ETH:"Éthiopie", CPV:"Cap-Vert", GAM:"Gambie", GMB:"Gambie", SLE:"Sierra Leone", LBR:"Liberia", TOG:"Togo", TGO:"Togo",
 BEN:"Bénin", NIG:"Niger", NER:"Niger", MTN:"Mauritanie", MRT:"Mauritanie", LBY:"Libye", SDN:"Soudan", SOM:"Somalie",
 MAD:"Madagascar", MDG:"Madagascar", COM:"Comores", MRI:"Maurice", MUS:"Maurice", SEY:"Seychelles", SYC:"Seychelles",
 BDI:"Burundi", RWA:"Rwanda", EQG:"Guinée équatoriale", CTA:"République centrafricaine", CAF:"République centrafricaine",
 CHA:"Tchad", TCD:"Tchad", JPN:"Japon", KOR:"Corée du Sud", PRK:"Corée du Nord", CHN:"Chine", AUS:"Australie",
 NZL:"Nouvelle-Zélande", IRN:"Iran", IRQ:"Irak", KSA:"Arabie saoudite", SAU:"Arabie saoudite", QAT:"Qatar",
 UAE:"Émirats arabes unis", ARE:"Émirats arabes unis", KUW:"Koweït", KWT:"Koweït", OMA:"Oman", OMN:"Oman",
 BHR:"Bahreïn", JOR:"Jordanie", LIB:"Liban", LBN:"Liban", SYR:"Syrie", PLE:"Palestine", PSE:"Palestine", YEM:"Yémen",
 UZB:"Ouzbékistan", TJK:"Tadjikistan", KGZ:"Kirghizistan", TKM:"Turkménistan", AFG:"Afghanistan", PAK:"Pakistan",
 IND:"Inde", IDN:"Indonésie", THA:"Thaïlande", VIE:"Viêt Nam", VNM:"Viêt Nam", MAS:"Malaisie", MYS:"Malaisie",
 SIN:"Singapour", SGP:"Singapour", PHI:"Philippines", PHL:"Philippines", HKG:"Hong Kong", TPE:"Taïwan",
 SRI:"Sri Lanka", LKA:"Sri Lanka", BAN:"Bangladesh", BGD:"Bangladesh", NEP:"Népal", NPL:"Népal", MDV:"Maldives",
 BRU:"Brunei", BRN:"Brunei", CAM:"Cambodge", KHM:"Cambodge", LAO:"Laos", MYA:"Myanmar", MMR:"Myanmar",
 TLS:"Timor oriental", PNG:"Papouasie-Nouvelle-Guinée", FIJ:"Fidji", FJI:"Fidji", SOL:"Îles Salomon", SLB:"Îles Salomon",
 TAH:"Tahiti", NCL:"Nouvelle-Calédonie", VAN:"Vanuatu", SSD:"Soudan du Sud", ERI:"Érythrée", DJI:"Djibouti",
 STP:"Sao Tomé-et-Principe", BOT:"Botswana", BWA:"Botswana", NAM:"Namibie", LES:"Lesotho", LSO:"Lesotho",
 SWZ:"Eswatini", MWI:"Malawi", NGR:"Nigéria", IRE:"Irlande", SPA:"Espagne", ROM:"Roumanie", FAR:"Îles Féroé", DRC:"RD Congo", KVX:"Kosovo", GLP:"Guadeloupe" };
const PAYS_NOMS = { England:"ENG", Scotland:"SCO", Wales:"WAL", "Northern Ireland":"NIR", Ireland:"IRL",
 Spain:"ESP", France:"FRA", Italy:"ITA", Germany:"GER", Portugal:"POR", Netherlands:"NED", Belgium:"BEL",
 Brazil:"BRA", Argentina:"ARG", Croatia:"CRO", Serbia:"SRB", Denmark:"DEN", Norway:"NOR", Sweden:"SWE",
 Poland:"POL", Austria:"AUT", Switzerland:"SUI", Turkey:"TUR", "Czech Republic":"CZE", Czechia:"CZE",
 Slovakia:"SVK", Hungary:"HUN", Greece:"GRE", Ukraine:"UKR", Romania:"ROU", Bulgaria:"BUL", Albania:"ALB",
 Kosovo:"KOS", Montenegro:"MNE", "North Macedonia":"MKD", Slovenia:"SVN", "Bosnia and Herzegovina":"BIH",
 Iceland:"ISL", Finland:"FIN", Estonia:"EST", Latvia:"LVA", Lithuania:"LTU", Georgia:"GEO", Armenia:"ARM",
 Azerbaijan:"AZE", Kazakhstan:"KAZ", Israel:"ISR", Cyprus:"CYP", Malta:"MLT", Luxembourg:"LUX", Moldova:"MDA",
 Uruguay:"URU", Paraguay:"PAR", Chile:"CHI", Colombia:"COL", Peru:"PER", Ecuador:"ECU", Venezuela:"VEN",
 Bolivia:"BOL", Mexico:"MEX", "United States":"USA", Canada:"CAN", Morocco:"MAR", Algeria:"ALG", Tunisia:"TUN",
 Egypt:"EGY", Nigeria:"NGA", Ghana:"GHA", "Ivory Coast":"CIV", Cameroon:"CMR", Senegal:"SEN", Mali:"MLI",
 "Burkina Faso":"BFA", Guinea:"GUI", Angola:"ANG", Mozambique:"MOZ", "South Africa":"RSA", "DR Congo":"COD",
 Congo:"COG", Gabon:"GAB", Zambia:"ZAM", Zimbabwe:"ZIM", Kenya:"KEN", Uganda:"UGA", Tanzania:"TAN",
 "Cape Verde":"CPV", Gambia:"GAM", "Sierra Leone":"SLE", Togo:"TOG", Benin:"BEN", Japan:"JPN",
 "South Korea":"KOR", China:"CHN", Australia:"AUS", "New Zealand":"NZL", Iran:"IRN", Iraq:"IRQ",
 "Saudi Arabia":"KSA", Qatar:"QAT", "United Arab Emirates":"UAE", Jordan:"JOR", Lebanon:"LIB", Syria:"SYR",
 Uzbekistan:"UZB", Indonesia:"IDN", Thailand:"THA", Vietnam:"VIE", Malaysia:"MAS", Philippines:"PHI", Niger:"NIG", Nigeria:"NGA" };

const POSTES = { GK:"Gardien", DF:"Défenseur", LB:"Défenseur", RB:"Défenseur", CB:"Défenseur", LWB:"Défenseur",
 RWB:"Défenseur", WB:"Défenseur", SW:"Défenseur", MF:"Milieu", DM:"Milieu", CDM:"Milieu", CM:"Milieu",
 AM:"Milieu", CAM:"Milieu", LM:"Milieu", RM:"Milieu", FW:"Attaquant", LW:"Attaquant", RW:"Attaquant",
 ST:"Attaquant", CF:"Attaquant", SS:"Attaquant" };

function slug(s) {
  return s.replace(/æ/gi,"ae").replace(/ø/gi,"o").replace(/ß/g,"ss").replace(/đ/gi,"d")
    .replace(/ł/gi,"l").replace(/þ/gi,"th").replace(/ð/gi,"d")
    .normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase()
    .replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"");
}
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

async function api(params) {
  const url = "https://en.wikipedia.org/w/api.php?" + new URLSearchParams({ format:"json", formatversion:"2", ...params });
  for (let essai = 0; essai < 4; essai++) {
    const res = await fetch(url, { headers: { "User-Agent": "CardCollector/1.0 (collecte effectifs; contact via app)" } });
    if (res.status === 429 || res.status >= 500) { await sleep(3000 * (essai + 1)); continue; }
    if (!res.ok) throw new Error(`HTTP ${res.status} ${url}`);
    return res.json();
  }
  throw new Error("API Wikipedia injoignable après retries: " + url);
}

// Wikitext d'une page (cache disque). revisionAvant: date ISO -> dernière révision <= date.
async function wikitext(titre, revisionAvant = null) {
  const cle = slug(titre) + (revisionAvant ? "-avant-" + revisionAvant.slice(0,10) : "") + ".txt";
  const chemin = join(CACHE, cle);
  if (existsSync(chemin)) return { texte: readFileSync(chemin, "utf8"), titreReel: titre, cache: true };
  const params = { action:"query", prop:"revisions", rvprop:"content|timestamp", rvslots:"main", rvlimit:"1", redirects:"1", titles:titre };
  if (revisionAvant) { params.rvstart = revisionAvant; params.rvdir = "older"; }
  const d = await api(params);
  const page = d.query.pages[0];
  if (page.missing || !page.revisions?.length) return null;
  const texte = page.revisions[0].slots.main.content;
  writeFileSync(chemin, texte);
  await sleep(250);
  return { texte, titreReel: page.title, horodatage: page.revisions[0].timestamp };
}

function nettoyer(s) {
  return s.replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<ref[^>]*\/>/g, "").replace(/<ref[^>]*>[\s\S]*?<\/ref>/g, "");
}
function nomLien(cellule) {
  const ill = cellule.match(/\{\{ill\|([^}|]+)(?:\|[^}]*)?\}\}/i);
  if (ill) { const lt = cellule.match(/lt=([^}|]+)/); return (lt ? lt[1] : ill[1]).trim(); }
  const sn = cellule.match(/\{\{sortname(?: flag)?\|([^}]*)\}\}/i);
  if (sn) {
    const parts = sn[1].split("|").map(x => x.trim()).filter(x => x && !/^(nat|dab)=/.test(x));
    if (parts.length >= 2) return (parts[0] + " " + parts[1]).trim();
    if (parts.length === 1) return parts[0];
  }
  // Premier lien qui n'est ni poste, ni capitaine, ni club de provenance évident.
  for (const m of cellule.matchAll(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g)) {
    const cible = m[1].trim(), affiche = (m[2] ?? m[1]).trim();
    if (/captain|association football|goalkeeper|defender|midfielder|forward|winger|striker/i.test(cible)) continue;
    if (/^(GK|DF|MF|FW|LB|RB|CB|DM|CM|AM|LM|RM|LW|RW|ST|CF)$/.test(affiche)) continue;
    return affiche.replace(/'''/g, "").replace(/''/g, "").trim();
  }
  return null;
}
function codeNat(cellule) {
  let m = cellule.match(/\{\{(?:flagicon|fbaicon|flagcountry|flag)\|([A-Za-zÀ-ÿ' -]+?)(?:\||\}\})/i);
  if (m) { const v = m[1].trim(); return /^[A-Z]{3}$/.test(v) ? v : (PAYS_NOMS[v] ?? v); }
  m = cellule.match(/\{\{flagg\|[^|}]+\|([A-Z]{3})\b/i); if (m) return m[1].toUpperCase();
  if (m) return m[1];
  m = cellule.match(/\{\{([A-Z]{3})\}\}/);
  if (m && PAYS[m[1]]) return m[1];
  return null;
}
function posteDe(cellule, groupe) {
  const abbr = cellule.match(/\{\{abbr\|([A-Z]{2,3})\|/);
  if (abbr && POSTES[abbr[1]]) return POSTES[abbr[1]];
  const sansLiens = cellule.replace(/\[\[[^\]|]+\|([^\]]+)\]\]/g, "$1").replace(/\[\[([^\]]+)\]\]/g, "$1");
  for (const tok of sansLiens.split(/[^A-Za-z]+/)) if (POSTES[tok]) return POSTES[tok];
  if (/goalkeeper/i.test(sansLiens)) return "Gardien";
  if (/defender|centre[- ]back|full[- ]back|wing[- ]back/i.test(sansLiens)) return "Défenseur";
  if (/midfielder/i.test(sansLiens)) return "Milieu";
  if (/forward|winger|striker/i.test(sansLiens)) return "Attaquant";
  return groupe ?? null;
}

// Découpe les paramètres d'un template en respectant [[ ]] et {{ }}.
function parametres(corps) {
  const parts = []; let prof = 0, cur = "";
  for (let i = 0; i < corps.length; i++) {
    const deux = corps.slice(i, i + 2);
    if (deux === "[[" || deux === "{{") { prof++; cur += deux; i++; continue; }
    if (deux === "]]" || deux === "}}") { prof--; cur += deux; i++; continue; }
    if (corps[i] === "|" && prof === 0) { parts.push(cur); cur = ""; continue; }
    cur += corps[i];
  }
  parts.push(cur);
  const obj = {};
  for (const p of parts.slice(1)) {
    const eq = p.indexOf("=");
    if (eq > 0) obj[p.slice(0, eq).trim()] = p.slice(eq + 1).trim();
  }
  return obj;
}

function segmentEffectif(texte) {
  const titres = [...texte.matchAll(/^(={2,6})\s*(.+?)\s*\1[ \t]*$/gm)]
    .map(m => ({ niveau: m[1].length, nom: m[2].replace(/\[\[[^\]|]+\|([^\]]+)\]\]/g,"$1").replace(/\[\[|\]\]/g,"").trim(), debut: m.index, finTitre: m.index + m[0].length }));
  const priorites = [
    /first[- ]team squad|current squad|squad information/i,
    /^squad$/i, /^players$/i, /squad and statistics/i, /^first team$/i,
    /squad statistics|player statistics|appearances and goals/i,
  ];
  let choix = null;
  for (const re of priorites) { choix = titres.find(t => re.test(t.nom)); if (choix) break; }
  if (!choix) return null;
  let fin = texte.length;
  for (const t of titres) {
    if (t.debut <= choix.debut) continue;
    if (t.niveau <= choix.niveau) { fin = t.debut; break; }
  }
  let seg = texte.slice(choix.finTitre, fin);
  // Tronquer aux sous-sections exclues (prêts sortants, partis, jeunes…)
  const exclusion = /^(={2,6})\s*(out on loan|players out on loan|transferred|departed|players who left|left during|youth|reserve|academy|under[- ]\d+|loaned out|squad number changes|new contracts|retired|transfers|contract extensions|released)/im;
  const mEx = seg.match(exclusion);
  if (mEx) seg = seg.slice(0, mEx.index);
  return { nom: choix.nom, seg, stats: /statistics|appearances/i.test(choix.nom) };
}

function parseSegment(segBrut, rapport) {
  let seg = nettoyer(segBrut);
  // Marqueurs de tableau : joueurs partis/prêtés en cours de saison -> tout couper après
  const lignesSeg = seg.split("\n");
  let coupe = lignesSeg.length;
  for (let i = 0; i < lignesSeg.length; i++) {
    const l = lignesSeg[i];
    const groupeExclu = /colspan/i.test(l) && /out on loan|loaned out|transferred|departed|left the club|have left|academy players|recalled from loan|released players|players who left/i.test(l);
    const marqueurStats = /^\s*[:|!]?\s*''players? who (featured|left)/i.test(l) || /^\s*''players? who featured/i.test(l);
    if (groupeExclu || marqueurStats) { coupe = i; break; }
  }
  if (coupe < lignesSeg.length) {
    // remonter au |- precedent
    let j = coupe - 1;
    while (j > 0 && !/^\|-/.test(lignesSeg[j])) j--;
    seg = lignesSeg.slice(0, j).join("\n");
  }
  const trouves = []; // {pos, numero, nat, poste, nom}
  // A) Templates Fs/Efs player
  for (const m of seg.matchAll(/\{\{(?:fs|efs|nat fs|football squad|extended football squad|fb si) player\w*\s*\|/gi)) {
    let prof = 0, i = m.index;
    for (; i < seg.length; i++) {
      const deux = seg.slice(i, i + 2);
      if (deux === "{{") { prof++; i++; } else if (deux === "}}") { prof--; i++; if (prof === 0) break; }
    }
    const corps = seg.slice(m.index + 2, i - 1);
    const p = parametres(corps);
    const nomBrut = p.name ?? p.p;
    const nom = nomBrut ? (nomLien(nomBrut) ?? nomBrut.replace(/\[\[|\]\]/g, "").trim()) : null;
    if (!nom) continue;
    const numeroBrut = (p.no ?? p.n ?? "").trim();
    trouves.push({ pos: m.index, numero: /^\d{1,2}$/.test(numeroBrut) ? +numeroBrut : null,
      nat: (p.nat ?? p.nb ?? "").trim() || null, poste: POSTES[(p.pos ?? "").trim()] ?? null, nom, format: "template" });
  }
  // B) Lignes de wikitable
  let groupe = null;
  const lignes = seg.split("\n");
  let ligneCourante = null, offset = 0;
  const flush = () => { if (ligneCourante) traiterLigne(ligneCourante); ligneCourante = null; };
  function traiterLigne(l) {
    const texteLigne = l.cellules.join(" || ");
    if (/colspan/i.test(texteLigne) || l.cellules.length === 1) {
      const t = texteLigne.replace(/<[^>]+>/g, "");
      if (/goalkeepers/i.test(t)) groupe = "Gardien";
      else if (/defenders/i.test(t)) groupe = "Défenseur";
      else if (/midfielders/i.test(t)) groupe = "Milieu";
      else if (/forwards|strikers/i.test(t)) groupe = "Attaquant";
      return;
    }
    if (l.cellules.length < 3) return;
    const cellules = l.cellules.map(c => {
      const parts = c.split("|");
      // style="..." | contenu : retirer le premier segment s'il contient un attribut
      if (parts.length > 1 && /=/.test(parts[0]) && !/\[\[|\{\{/.test(parts[0])) return parts.slice(1).join("|").trim();
      return c.trim();
    });
    let numero = null, nat = null, poste = null, nom = null, idxNom = -1;
    cellules.forEach((c, idx) => {
      const propre = c.replace(/'''/g, "").replace(/<[^>]+>/g, "").trim();
      if (numero === null && idx <= 1 && /^\d{1,2}$/.test(propre)) numero = +propre;
      if (!nat) nat = codeNat(c);
    });
    // Nom : premier lien plausible avant la cellule nationalité/poste, sinon cellule 1
    for (let idx = 0; idx < Math.min(cellules.length, 4); idx++) {
      const c = cellules[idx];
      if (codeNat(c) && !/\[\[/.test(c.replace(/\{\{[^}]*\}\}/g, ""))) continue;
      const n = nomLien(c);
      if (n && !/^(academy|free|loan|undisclosed)$/i.test(n)) { nom = n; idxNom = idx; break; }
    }
    if (!nom) return;
    if (/†|\{\{dagger|<s>/.test(cellules[idxNom])) { rapport.partis++; return; }
    for (let idx = 0; idx < cellules.length; idx++) {
      if (idx === idxNom) continue;
      poste = posteDe(cellules[idx], null);
      if (poste) break;
    }
    if (!poste) poste = groupe;
    if (!nat || !poste) { rapport.lignesIgnorees.push(`${nom} (nat=${nat} poste=${poste})`); return; }
    trouves.push({ pos: l.offset, numero, nat, poste, nom, format: "tableau" });
  }
  for (const ligne of lignes) {
    const debut = offset; offset += ligne.length + 1;
    if (/^\|-/.test(ligne)) { flush(); ligneCourante = { cellules: [], offset: debut }; continue; }
    if (/^\|\}/.test(ligne)) { flush(); groupe = null; continue; }
    if (/^\{\|/.test(ligne)) continue;
    if (/^!/.test(ligne)) {
      if (ligneCourante && /scope\s*=\s*"?row/.test(ligne)) ligneCourante.cellules.push(ligne.slice(1));
      else if (ligneCourante) ligneCourante.cellules.push(...ligne.slice(1).split("!!"));
      continue;
    }
    if (ligneCourante && /^\|/.test(ligne)) {
      ligneCourante.cellules.push(...ligne.slice(1).split("||"));
    } else if (ligneCourante && ligneCourante.cellules.length && ligne.trim()) {
      ligneCourante.cellules[ligneCourante.cellules.length - 1] += "\n" + ligne;
    }
  }
  flush();
  // Dédup par nom normalisé, premier gagnant, ordre du document
  trouves.sort((a, b) => a.pos - b.pos);
  const vus = new Set(), out = [];
  for (const t of trouves) {
    const cle = slug(t.nom);
    if (vus.has(cle)) continue;
    vus.add(cle); out.push(t);
  }
  return out;
}

const rapportGlobal = [];
const sorties = [];

for (const ligue of LIGUES) {
  // Vérification composition : page saison de la ligue
  const pageLigue = await wikitext(ligue.pageLigue);
  const texteLigue = pageLigue?.texte ?? "";
  const cartesLigue = [];
  for (const [club, candidats, pageClub] of ligue.clubs) {
    let page = null, source = null;
    for (const c of candidats) { page = await wikitext(c); if (page) { source = c; break; } }
    let seg = page ? segmentEffectif(page.texte) : null;
    let rapport = { partis: 0, lignesIgnorees: [] };
    let joueurs = seg ? parseSegment(seg.seg, rapport) : [];
    // Repli page du club (révision fin de saison) si pas de page saison,
    // pas de section effectif, effectif trop petit, ou seulement des stats
    // d'apparitions (joueurs sans match absents de la source saison).
    if (!page || !seg || joueurs.length < 15 || seg.stats) {
      const titreClub = pageClub ?? candidats[0].replace(/^2025–26 /, "").replace(/ season$/, "");
      const pageRepli = await wikitext(titreClub, "2026-06-01T00:00:00Z");
      const segRepli = pageRepli ? segmentEffectif(pageRepli.texte) : null;
      const rapportRepli = { partis: 0, lignesIgnorees: [] };
      const joueursRepli = segRepli ? parseSegment(segRepli.seg, rapportRepli) : [];
      if (joueursRepli.length >= 15 && (joueursRepli.length >= joueurs.length || seg?.stats || joueurs.length < 15)) {
        page = pageRepli; seg = segRepli; rapport = rapportRepli; joueurs = joueursRepli;
        source = `${titreClub} (révision ${pageRepli.horodatage ?? "≤2026-06-01"})`;
      }
    }
    if (!page || !seg || !joueurs.length) { rapportGlobal.push({ ligue: ligue.album, club, source, erreur: "effectif introuvable" }); continue; }
    const nomEn = candidats[0].replace(/^2025–26 /, "").replace(/ season$/, "");
    const dansLigue = texteLigue.toLowerCase().includes(nomEn.toLowerCase().split(" ")[0]);
    const idsVus = new Map();
    const cartes = joueurs.map(j => {
      const pays = PAYS[j.nat] ?? PAYS_NOMS[j.nat] ? (PAYS[j.nat] ?? PAYS[PAYS_NOMS[j.nat]]) : null;
      let id = `${ligue.prefixe}-${slug(club)}-${slug(j.nom)}`;
      if (idsVus.has(id)) { const n = idsVus.get(id) + 1; idsVus.set(id, n); id = `${id}-${n}`; } else idsVus.set(id, 1);
      const carte = { id, album: ligue.album, club, joueur: j.nom, numero: 0, poste: j.poste,
        info: { nomComplet: j.nom, nationalite: pays ?? j.nat, poste: j.poste } };
      if (j.numero !== null) carte.numeroMaillot = j.numero;
      return { carte, natBrute: j.nat, paysInconnu: !pays };
    });
    cartes.sort((a, b) => (a.carte.numeroMaillot ?? 999) - (b.carte.numeroMaillot ?? 999) || a.carte.joueur.localeCompare(b.carte.joueur));
    cartesLigue.push(...cartes.map(c => c.carte));
    rapportGlobal.push({ ligue: ligue.album, club, source, section: seg.nom, nb: cartes.length,
      sansNumero: cartes.filter(c => c.carte.numeroMaillot === undefined).map(c => c.carte.joueur),
      paysInconnus: cartes.filter(c => c.paysInconnu).map(c => `${c.carte.joueur}:${c.natBrute}`),
      partisExclus: rapport.partis, lignesIgnorees: rapport.lignesIgnorees, dansPageLigue: dansLigue });
    console.log(`${ligue.album} | ${club} | ${cartes.length} | ${source} | §${seg.nom}`);
  }
  sorties.push({ ligue, cartes: cartesLigue });
}

// Contrôles globaux
const tousIds = sorties.flatMap(s => s.cartes.map(c => c.id));
const doublons = tousIds.filter((id, i) => tousIds.indexOf(id) !== i);

const entete = `// Albums championnats 2025-2026 : Premier League (20 clubs), Liga (20),
// Serie A (20), Bundesliga (18). Effectifs première équipe tels que listés
// sur Wikipedia EN, pages saison « 2025–26 X season » (section effectif),
// collectés le 2026-12-31 par scripts/collecter-championnats.mjs.
// Clubs sans page saison ni section effectif (ou stats d'apparitions
// seulement) : révision de la page du club au 1er juin 2026 (voir rapport). Exclus : prêtés sortants et joueurs partis en cours de
// saison. Numéro de maillot, nationalité (traduite en français) et poste
// générique (GK/DF/MF/FW) tels que fournis, rien d'inventé ; numéro absent
// de la source = pas de numeroMaillot. Noms de clubs : ceux déjà utilisés
// dans l'app quand le club existe en LDC, sinon nom court français usuel.
import type { CarteAlbum } from "./cartes-ldc";
`;
let contenu = entete;
for (const { ligue, cartes } of sorties) {
  contenu += `\nexport const ${ligue.exportNom}: CarteAlbum[] = [\n`;
  contenu += cartes.map(c => " " + JSON.stringify(c) + ",").join("\n");
  contenu += "\n];\n";
}
contenu += `\nexport const CARTES_CHAMPIONNATS: CarteAlbum[] = [\n  ...${sorties.map(s => s.ligue.exportNom).join(",\n  ...")},\n];\n`;
writeFileSync(join(RACINE, "src/lib/cartes-championnats.ts"), contenu);

console.log("\n=== RAPPORT ===");
for (const { ligue, cartes } of sorties) console.log(`${ligue.album}: ${cartes.length} cartes`);
console.log(`TOTAL: ${tousIds.length}, doublons d'id: ${doublons.length}`, doublons);
for (const r of rapportGlobal) {
  if (r.erreur || r.nb < 18 || r.nb > 40 || r.sansNumero?.length || r.paysInconnus?.length || r.lignesIgnorees?.length || !r.dansPageLigue)
    console.log(JSON.stringify(r));
}
writeFileSync(join(CACHE, "rapport.json"), JSON.stringify(rapportGlobal, null, 1));
