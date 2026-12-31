// Licences des photos joueurs utilisées — généré par
// scripts/collecter-licences-photos.mjs le 2026-12-25.
// Pour chaque photo : valeur du champ strCreativeCommons de TheSportsDB
// (null = champ absent ou joueur non retrouvé, jamais inventé), source,
// auteur et licence quand la source les fournit. verifiee = licence libre
// confirmée pour cette URL précise. Couverture : 48/1313
// photos vérifiées, strCreativeCommons Yes 63, No 8,
// inconnu 1242, auteur connu 62.
import { PHOTOS } from "./config-jeu";
import { LICENCES_COLLECTE } from "./photos-collecte";
export interface LicencePhoto {
  joueur: string; club?: string; source: string;
  creativeCommons: string | null; auteur?: string; licence?: string;
  attribution?: string; fiche?: string; note?: string; verifiee: boolean;
}
const LICENCES_BASE: Record<string, LicencePhoto> = {
 "https://r2.thesportsdb.com/images/media/player/cutout/01fcb61762288142.png": {
  "joueur": "Alessandro Buongiorno",
  "club": "Naples",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/04fk081794605561.png": {
  "joueur": "Facundo Buonanotte",
  "club": "Chelsea",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/056a9k1724931349.png": {
  "joueur": "Metehan Baltacı",
  "club": "Galatasaray",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/06mic11797105617.png": {
  "joueur": "Lucas Beraldo",
  "club": "Paris Saint-Germain",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/07fzpg1769331977.png": {
  "joueur": "Leandro Trossard",
  "club": "Arsenal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/08wm3q1756326092.png": {
  "joueur": "Cole Campbell",
  "club": "Borussia Dortmund",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/0a5txs1789723707.png": {
  "joueur": "Julian Brandt",
  "club": "Borussia Dortmund",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/0bzkhb1795176948.png": {
  "joueur": "Rafael Obrador",
  "club": "Benfica",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/0dp1xj1788606745.png": {
  "joueur": "Martin Ødegaard",
  "club": "Arsenal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/0eq73l1787690119.png": {
  "joueur": "Roméo Lavia",
  "club": "Chelsea",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/0ev6001796127307.png": {
  "joueur": "Jorne Spileers",
  "club": "Club Bruges",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/0fy1ir1795101956.png": {
  "joueur": "Unai Gómez",
  "club": "Athletic Bilbao",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/0g3jfq1763068476.png": {
  "joueur": "Ognjen Mimović",
  "club": "Pafos FC",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/0j6yny1788607068.png": {
  "joueur": "Myles Lewis-Skelly",
  "club": "Arsenal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/0l7szu1788114374.png": {
  "joueur": "Rodrygo",
  "club": "Real Madrid",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/0l8tzn1741768720.png": {
  "joueur": "Tomás Araújo",
  "club": "Benfica",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/0obtbx1797370861.png": {
  "joueur": "Elye Wahi",
  "club": "Eintracht Francfort",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/0rhuef1789397465.png": {
  "joueur": "Dominic Solanke",
  "club": "Tottenham",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/0rmwnx1796822996.png": {
  "joueur": "Rob Schoofs",
  "club": "Union Saint-Gilloise",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/0sn8ne1777986866.png": {
  "joueur": "Nəriman Axundzadə",
  "club": "Qarabağ",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/0sobpp1795364078.png": {
  "joueur": "Juan Cabal",
  "club": "Juventus",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/0sqnex1793388376.png": {
  "joueur": "Beñat Prados",
  "club": "Athletic Bilbao",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/0y1dmn1789397584.png": {
  "joueur": "Richarlison",
  "club": "Tottenham",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/0yunf31788550981.png": {
  "joueur": "Virgil van Dijk",
  "club": "Liverpool",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/0zbvs71795612812.png": {
  "joueur": "Trevoh Chalobah",
  "club": "Chelsea",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/0zlyu51795786507.png": {
  "joueur": "Giulian Biancone",
  "club": "Olympiacos",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/11afh31756409066.png": {
  "joueur": "Alphonso Davies",
  "club": "Bayern Munich",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/11d2ua1788591892.png": {
  "joueur": "Wataru Endo",
  "club": "Liverpool",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/123f851769178178.png": {
  "joueur": "Lucas Torreira",
  "club": "Galatasaray",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/15phjf1788606753.png": {
  "joueur": "Eberechi Eze",
  "club": "Arsenal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/15vfkw1795643189.png": {
  "joueur": "Yunus Musah",
  "club": "Atalanta",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/18432v1796829818.png": {
  "joueur": "Cisse Sandra",
  "club": "Club Bruges",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/18k5961787691461.png": {
  "joueur": "Pedro Neto",
  "club": "Chelsea",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/18lmb41759841686.png": {
  "joueur": "Aaron Bouwman",
  "club": "Ajax",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/18olk11612092725.png": {
  "joueur": "Xavier Hernández Creus",
  "club": "FC Barcelone",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/19svl41762976492.png": {
  "joueur": "Oscar Højlund",
  "club": "Eintracht Francfort",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/1d7mzt1797106160.png": {
  "joueur": "Willian Pacho",
  "club": "Paris Saint-Germain",
  "source": "TheSportsDB",
  "creativeCommons": "Yes",
  "auteur": "Bryan Berlin",
  "licence": "CC BY-SA 4.0",
  "attribution": "By Bryan Berlin - Own work, CC BY-SA 4.0, https://commons.wikimedia.org/w/index.php?curid=195271338",
  "fiche": "https://www.thesportsdb.com/player/34198722",
  "verifiee": true
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/1evzz71795034085.png": {
  "joueur": "Pasquale Mazzocchi",
  "club": "Naples",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/1frfvu1756409037.png": {
  "joueur": "Tom Bischof",
  "club": "Bayern Munich",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/1g2vz41795555058.png": {
  "joueur": "Radu Drăgușin",
  "club": "Tottenham",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/1it5ea1769181895.png": {
  "joueur": "Odin Bjørtuft",
  "club": "Bodø/Glimt",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/1kqxaz1759225234.png": {
  "joueur": "Filip Kostić",
  "club": "Juventus",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/1lbrdw1767634399.png": {
  "joueur": "Gustaf Nilsson",
  "club": "Club Bruges",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/1p80qr1764595347.png": {
  "joueur": "Alassane Pléa",
  "club": "PSV Eindhoven",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/1pewgz1788113536.png": {
  "joueur": "Ferland Mendy",
  "club": "Real Madrid",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/1r0qhj1757757822.png": {
  "joueur": "Jordan Larsson",
  "club": "FC Copenhague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/1rh7pn1756316720.png": {
  "joueur": "Nathan Tella",
  "club": "Bayer Leverkusen",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/1vbigz1795182523.png": {
  "joueur": "Nahuel Molina",
  "club": "Atlético de Madrid",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/1wc39s1788605136.png": {
  "joueur": "Leon Goretzka",
  "club": "Bayern Munich",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/1wz9901795431937.png": {
  "joueur": "Ange-Yoan Bonny",
  "club": "Inter Milan",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/21f2vo1762967674.png": {
  "joueur": "Elias Baum",
  "club": "Eintracht Francfort",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/22ti3z1756408943.png": {
  "joueur": "Aleksandar Pavlović",
  "club": "Bayern Munich",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/236o4b1762289648.png": {
  "joueur": "Joan Garcia",
  "club": "FC Barcelone",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/23qzjs1797440978.png": {
  "joueur": "Eric Dier",
  "club": "Monaco",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/29fhtq1795432077.png": {
  "joueur": "Curtis Jones",
  "club": "Liverpool",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/2ab4d81795357425.png": {
  "joueur": "Kenneth Taylor",
  "club": "Ajax",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/2avi7v1756316214.png": {
  "joueur": "Niklas Lomb",
  "club": "Bayer Leverkusen",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/2eqfyx1756316089.png": {
  "joueur": "Christian Kofane",
  "club": "Bayer Leverkusen",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/2fzbko1787727919.png": {
  "joueur": "Jamie Gittens",
  "club": "Chelsea",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/2idime1796395369.png": {
  "joueur": "Emmanuel Addai",
  "club": "Qarabağ",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/2kau8o1769180865.png": {
  "joueur": "Temirlan Anarbekov",
  "club": "Kairat Almaty",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/2ljkmz1586766347.png": {
  "joueur": "Mikel Arteta Amatriain",
  "club": "Arsenal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/2nbj7c1574771874.png": {
  "joueur": "Josep Guardiola Sala",
  "club": "Manchester City",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/2nudp41788605058.png": {
  "joueur": "Ibrahim Mbaye",
  "club": "Paris Saint-Germain",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/2nwz291789053766.png": {
  "joueur": "Marcus Bettinelli",
  "club": "Manchester City",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/2nxa881679997177.png": {
  "joueur": "Antonio Conte",
  "club": "Naples",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/2p4qk91789128413.png": {
  "joueur": "Harvey Barnes",
  "club": "Newcastle",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/2qg0xa1789397524.png": {
  "joueur": "Mathys Tel",
  "club": "Tottenham",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/30bu6h1762291097.png": {
  "joueur": "Rui Silva",
  "club": "Sporting CP",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/30uc0h1794920902.png": {
  "joueur": "Robin Le Normand",
  "club": "Atlético de Madrid",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/335dwm1724784475.png": {
  "joueur": "Dodi Lukébakio",
  "club": "Benfica",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/34l07z1795638769.png": {
  "joueur": "Eljif Elmas",
  "club": "Naples",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/36351x1797508711.png": {
  "joueur": "Amine Gouiri",
  "club": "Marseille",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/374azv1797508640.png": {
  "joueur": "CJ Egan-Riley",
  "club": "Marseille",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/3blc581757088735.png": {
  "joueur": "Mohamed Salah",
  "club": "Liverpool",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/3brugk1787516172.png": {
  "joueur": "Anthony Gordon",
  "club": "Newcastle",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/3cofj41756326544.png": {
  "joueur": "Julian Ryerson",
  "club": "Borussia Dortmund",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/3drher1795431859.png": {
  "joueur": "Manuel Akanji",
  "club": "Inter Milan",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/3dvip21769181094.png": {
  "joueur": "Luís Mata",
  "club": "Kairat Almaty",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/3estib1796127243.png": {
  "joueur": "Kyriani Sabbe",
  "club": "Club Bruges",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/3fv73s1766238293.png": {
  "joueur": "Paul Pogba",
  "club": "Monaco",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/3gi2zl1762290765.png": {
  "joueur": "Iván Fresneda",
  "club": "Sporting CP",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/3it5cf1795638664.png": {
  "joueur": "Marco Carnesecchi",
  "club": "Atalanta",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/3lr2f21769178021.png": {
  "joueur": "Batuhan Şen",
  "club": "Galatasaray",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/3mhmyr1786625502.png": {
  "joueur": "Wout Weghorst",
  "club": "Ajax",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/3pr6431796127393.png": {
  "joueur": "Romeo Vermant",
  "club": "Club Bruges",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/3pudt21664012298.png": {
  "joueur": "Andriy Mykolayovych Shevchenko",
  "club": "Milan AC",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/3q2aka1797441025.png": {
  "joueur": "Aleksandr Golovin",
  "club": "Monaco",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/3rrt8f1797251333.png": {
  "joueur": "Yves Bissouma",
  "club": "Tottenham",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/3s041m1766152345.png": {
  "joueur": "Rubén Blanco",
  "club": "Marseille",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/3tm35b1762888762.png": {
  "joueur": "Santi Comesaña",
  "club": "Villarreal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/3ufc291794950570.png": {
  "joueur": "Mikel Jauregizar",
  "club": "Athletic Bilbao",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/3w7etc1756408662.png": {
  "joueur": "Lennart Karl",
  "club": "Bayern Munich",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/3xg9gq1534530862.png": {
  "joueur": "Diego Pablo Simeone González",
  "club": "Atlético de Madrid",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/3y277g1764595447.png": {
  "joueur": "Ismael Saibari",
  "club": "PSV Eindhoven",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/3yh0co1756326693.png": {
  "joueur": "Patrick Drewes",
  "club": "Borussia Dortmund",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/3yoja81757088527.png": {
  "joueur": "Giorgi Mamardashvili",
  "club": "Liverpool",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/3yv5kw1796127358.png": {
  "joueur": "Hans Vanaken",
  "club": "Club Bruges",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/401mle1762287491.png": {
  "joueur": "Juan Musso",
  "club": "Atlético de Madrid",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/40koh21797508791.png": {
  "joueur": "Jeffrey de Lange",
  "club": "Marseille",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/40qg881794947098.png": {
  "joueur": "Marcos Llorente",
  "club": "Atlético de Madrid",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/45od531740131333.png": {
  "joueur": "Vangelis Pavlidis",
  "club": "Benfica",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/48vedk1789053840.png": {
  "joueur": "Gerónimo Rulli",
  "club": "Marseille",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/49ahmp1764089705.png": {
  "joueur": "Antonio Vergara",
  "club": "Naples",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/4a93d71789128909.png": {
  "joueur": "Alex Murphy",
  "club": "Newcastle",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/4abp571768321270.png": {
  "joueur": "Roony Bardghji",
  "club": "FC Barcelone",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/4bzfvp1608241465.png": {
  "joueur": "Yusuf Yazıcı",
  "club": "Olympiacos",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/4caxpl1789397806.png": {
  "joueur": "Pedro Porro",
  "club": "Tottenham",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/4id0bw1795432157.png": {
  "joueur": "Henrikh Mkhitaryan",
  "club": "Inter Milan",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/4if0571793388000.png": {
  "joueur": "Aitor Paredes",
  "club": "Athletic Bilbao",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/4kndns1795182655.png": {
  "joueur": "Marten de Roon",
  "club": "Atalanta",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/4mfv9u1756408917.png": {
  "joueur": "Raphaël Guerreiro",
  "club": "Bayern Munich",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/4njgvz1795364054.png": {
  "joueur": "Gleison Bremer",
  "club": "Juventus",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/4skahz1761512602.png": {
  "joueur": "Fermín López",
  "club": "FC Barcelone",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/4swvz31795434371.png": {
  "joueur": "Andy Diouf",
  "club": "Inter Milan",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/4wdjtl1762290471.png": {
  "joueur": "Geny Catamo",
  "club": "Sporting CP",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/4wsg361795364133.png": {
  "joueur": "Francisco Conceição",
  "club": "Juventus",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/4x73j71711792104.png": {
  "joueur": "Joshua Wynder",
  "club": "Benfica",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/4z8d4i1796811597.png": {
  "joueur": "Igoh Ogbu",
  "club": "Slavia Prague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/4zpjv11766153131.png": {
  "joueur": "Mason Greenwood",
  "club": "Marseille",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/51pdgg1758217237.png": {
  "joueur": "Samuel Soares",
  "club": "Benfica",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/54kj931772722023.png": {
  "joueur": "Jordi Paulina",
  "club": "Borussia Dortmund",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/558ud01796757879.png": {
  "joueur": "Kōta Takai",
  "club": "Tottenham",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/578sgq1794950635.png": {
  "joueur": "Oihan Sancet",
  "club": "Athletic Bilbao",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/57ckl81793966671.png": {
  "joueur": "João Correia",
  "club": "Pafos FC",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/58tgz91789128617.png": {
  "joueur": "Joe Willock",
  "club": "Newcastle",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/5asi451788113447.png": {
  "joueur": "Antonio Rüdiger",
  "club": "Real Madrid",
  "source": "TheSportsDB",
  "creativeCommons": "No",
  "fiche": "https://www.thesportsdb.com/player/34155217",
  "verifiee": false
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/5dpmqr1764594626.png": {
  "joueur": "Ruben van Bommel",
  "club": "PSV Eindhoven",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/5i3qcs1794950552.png": {
  "joueur": "Gorka Guruzeta",
  "club": "Athletic Bilbao",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/5khwq11742464849.png": {
  "joueur": "Munashe Garananga",
  "club": "FC Copenhague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/5liah41725900363.png": {
  "joueur": "Hans-Dieter Flick",
  "club": "FC Barcelone",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/5mm5kn1788603996.png": {
  "joueur": "Nicolas Jackson",
  "club": "Bayern Munich",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/5nvj9y1794690377.png": {
  "joueur": "José María Giménez",
  "club": "Atlético de Madrid",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/5o32ei1764089547.png": {
  "joueur": "Lorenzo Lucca",
  "club": "Naples",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/5r35n41796127451.png": {
  "joueur": "Carlos Forbs",
  "club": "Club Bruges",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/5uqrqr1629191047.png": {
  "joueur": "Iñigo Lekue",
  "club": "Athletic Bilbao",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/5x1by31578227240.png": {
  "joueur": "Jerry St. Juste",
  "club": "Sporting CP",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/5yf1n81793387886.png": {
  "joueur": "Yuri Berchiche",
  "club": "Athletic Bilbao",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/61a41v1789128750.png": {
  "joueur": "Dan Burn",
  "club": "Newcastle",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/63dodn1789397197.png": {
  "joueur": "Conor Gallagher",
  "club": "Atlético de Madrid",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/64z71g1797105598.png": {
  "joueur": "Maghnes Akliouche",
  "club": "Monaco",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/6526j01762287692.png": {
  "joueur": "Ritsu Dōan",
  "club": "Eintracht Francfort",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/68u7a31762291927.png": {
  "joueur": "Youssoupha Sanyang",
  "club": "Slavia Prague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/693hds1766153380.png": {
  "joueur": "Michael Amir Murillo",
  "club": "Marseille",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/6axv5a1764608955.png": {
  "joueur": "Niek Schiks",
  "club": "PSV Eindhoven",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/6d5fox1793387799.png": {
  "joueur": "Iñaki Williams",
  "club": "Athletic Bilbao",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/6dy5gy1793795362.png": {
  "joueur": "Christos Mouzakitis",
  "club": "Olympiacos",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/6gm9dx1795638802.png": {
  "joueur": "Isak Hien",
  "club": "Atalanta",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/6kcri81762889021.png": {
  "joueur": "Tani Oluwaseyi",
  "club": "Villarreal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/6rcajb1788113814.png": {
  "joueur": "Federico Valverde",
  "club": "Real Madrid",
  "source": "TheSportsDB",
  "creativeCommons": "Yes",
  "auteur": "Real Madrid",
  "licence": "CC BY 3.0",
  "attribution": "By Real Madrid - ? Fede Valverde's dream journey: From Peñarol to rising Real Madrid star!, CC BY 3.0, https://commons.wikimedia.org/w/index.php?curid=112533704",
  "fiche": "https://www.thesportsdb.com/player/34164200",
  "verifiee": true
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/6uj1nl1665653279.png": {
  "joueur": "Ricardo Izecson dos Santos Leite",
  "club": "Milan AC",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/6ulx7f1769182010.png": {
  "joueur": "Fredrik Sjøvold",
  "club": "Bodø/Glimt",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/6wzreu1795638887.png": {
  "joueur": "Sead Kolašinac",
  "club": "Atalanta",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/6x78qe1788796284.png": {
  "joueur": "Anan Khalaili",
  "club": "Union Saint-Gilloise",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/73467l1795432698.png": {
  "joueur": "Lautaro Martínez",
  "club": "Inter Milan",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/736ole1762287487.png": {
  "joueur": "Farès Chaïbi",
  "club": "Eintracht Francfort",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/77oyxw1789050782.png": {
  "joueur": "Exequiel Palacios",
  "club": "Bayer Leverkusen",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/7akt3d1796069249.png": {
  "joueur": "Lucas Michal",
  "club": "Monaco",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/7bj8g11795432248.png": {
  "joueur": "Djed Spence",
  "club": "Tottenham",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/7bn8ym1787691033.png": {
  "joueur": "Moisés Caicedo",
  "club": "Chelsea",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/7bvj891794396918.png": {
  "joueur": "Raul Moro",
  "club": "Ajax",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/7byp0l1793650516.png": {
  "joueur": "Mykhailo Mudryk",
  "club": "Chelsea",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/7ewuqw1759408766.png": {
  "joueur": "Francesco Acerbi",
  "club": "Inter Milan",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/7gjrfq1742483341.png": {
  "joueur": "Magnus Mattsson",
  "club": "FC Copenhague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/7i1ym51793388658.png": {
  "joueur": "Jesús Areso",
  "club": "Athletic Bilbao",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/7i3m1z1797105818.png": {
  "joueur": "Mika Godts",
  "club": "Ajax",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/7idg7x1788113677.png": {
  "joueur": "Jude Bellingham",
  "club": "Real Madrid",
  "source": "TheSportsDB",
  "creativeCommons": "Yes",
  "auteur": "Bryan Berlin",
  "licence": "CC BY-SA 4.0",
  "attribution": "By Bryan Berlin - Own work, CC BY-SA 4.0, https://commons.wikimedia.org/w/index.php?curid=194964000",
  "fiche": "https://www.thesportsdb.com/player/34171882",
  "verifiee": true
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/7ijvor1759225087.png": {
  "joueur": "Jonas Rouhi",
  "club": "Juventus",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/7jy6vt1795364241.png": {
  "joueur": "Lloyd Kelly",
  "club": "Juventus",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/7lw2zv1762888828.png": {
  "joueur": "Juan Marcos Foyth",
  "club": "Villarreal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/7np7651788606735.png": {
  "joueur": "Bukayo Saka",
  "club": "Arsenal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/7oehnr1788881606.png": {
  "joueur": "Hugo Larsson",
  "club": "Eintracht Francfort",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/7oqmb41708032041.png": {
  "joueur": "Daiki Hashioka",
  "club": "Slavia Prague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/7qa3481789117964.png": {
  "joueur": "Mateo Kovačić",
  "club": "Manchester City",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/7rg0fg1757748170.png": {
  "joueur": "Rémy Cabella",
  "club": "Olympiacos",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/7rqg6c1789125000.png": {
  "joueur": "Kieran Trippier",
  "club": "Newcastle",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/7sh8hw1797441158.png": {
  "joueur": "Mohammed Salisu",
  "club": "Monaco",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/7uz8jz1764089409.png": {
  "joueur": "Nikita Contini",
  "club": "Naples",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/7x3pyq1795432009.png": {
  "joueur": "Raffaele Di Gennaro",
  "club": "Inter Milan",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/7xcl5d1762290739.png": {
  "joueur": "Francisco Trincão",
  "club": "Sporting CP",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/7xmcas1793388573.png": {
  "joueur": "Robert Navarro",
  "club": "Athletic Bilbao",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/81lxt31622142920.png": {
  "joueur": "Toni Šunjić",
  "club": "Pafos FC",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/821wys1794920333.png": {
  "joueur": "Jonathan David",
  "club": "Juventus",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/831401.png": {
  "joueur": "Raffaele Palladino",
  "club": "Atalanta",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/83foiy1762288605.png": {
  "joueur": "Youssoufa Moukoko",
  "club": "FC Copenhague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/84mtfk1796127106.png": {
  "joueur": "Nordin Jackers",
  "club": "Club Bruges",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/86fn841717604832.png": {
  "joueur": "Kazımcan Karataş",
  "club": "Galatasaray",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/896xbs1764594499.png": {
  "joueur": "Esmir Bajraktarević",
  "club": "PSV Eindhoven",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/89qaq61762888929.png": {
  "joueur": "Alberto Moleiro",
  "club": "Villarreal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/8abnca1756316053.png": {
  "joueur": "Aleix García",
  "club": "Bayer Leverkusen",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/8ado5b1797508955.png": {
  "joueur": "Timothy Weah",
  "club": "Marseille",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/8b4onj1742469720.png": {
  "joueur": "Oliver Højer",
  "club": "FC Copenhague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/8d8h2y1756316767.png": {
  "joueur": "Malik Tillman",
  "club": "Bayer Leverkusen",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/8dw4231756326486.png": {
  "joueur": "Salih Özcan",
  "club": "Borussia Dortmund",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/8exs1t1795364187.png": {
  "joueur": "Federico Gatti",
  "club": "Juventus",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/8eyjcs1796633017.png": {
  "joueur": "Nathaniel Brown",
  "club": "Eintracht Francfort",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/8gyvc51789397452.png": {
  "joueur": "Dejan Kulusevski",
  "club": "Tottenham",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/8i5j8e1762288449.png": {
  "joueur": "David Neres",
  "club": "Naples",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/8o5pj11788112604.png": {
  "joueur": "Dean Huijsen",
  "club": "Real Madrid",
  "source": "TheSportsDB",
  "creativeCommons": "Yes",
  "auteur": "AFC Bournemouth",
  "licence": "CC BY 3.0",
  "attribution": "By AFC Bournemouth - YouTube: \"I can't wait to help the club progress!\" | Dean Huijsen' first interview as an AFC Bournemouth man (Time: 2m8s) – View/save archived versions on archive.org, CC BY 3.0, https://commons.wikimedia.org/w/index.php?curid=151615986",
  "fiche": "https://www.thesportsdb.com/player/34227523",
  "verifiee": true
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/8ov2ro1788113887.png": {
  "joueur": "Aurélien Tchouaméni",
  "club": "Real Madrid",
  "source": "TheSportsDB",
  "creativeCommons": "No",
  "fiche": "https://www.thesportsdb.com/player/34168133",
  "verifiee": false
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/8pqtpk1793966356.png": {
  "joueur": "Alexandre Brito",
  "club": "Pafos FC",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/8sonv91758217386.png": {
  "joueur": "Samuel Dahl",
  "club": "Benfica",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/8zka3x1789128375.png": {
  "joueur": "William Osula",
  "club": "Newcastle",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/8zlaz51796811738.png": {
  "joueur": "Tomáš Vlček",
  "club": "Slavia Prague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/90zxt31789118332.png": {
  "joueur": "Jérémy Doku",
  "club": "Manchester City",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/91pla41762288186.png": {
  "joueur": "Julián Álvarez",
  "club": "Atlético de Madrid",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/9604g71762288666.png": {
  "joueur": "Carlos Martín",
  "club": "Atlético de Madrid",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/960ypw1795555142.png": {
  "joueur": "Pedro Gonçalves",
  "club": "Sporting CP",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/97co9i1797105862.png": {
  "joueur": "Khvicha Kvaratskhelia",
  "club": "Paris Saint-Germain",
  "source": "TheSportsDB",
  "creativeCommons": "Yes",
  "auteur": "Paté kroute",
  "licence": "CC0",
  "attribution": "By Paté kroute - Own work, CC0, https://commons.wikimedia.org/w/index.php?curid=163317462",
  "fiche": "https://www.thesportsdb.com/player/34178205",
  "verifiee": true
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/99kf7g1789117069.png": {
  "joueur": "Rayan Aït-Nouri",
  "club": "Manchester City",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/9ccmbp1665653152.png": {
  "joueur": "Paolo Cesare Maldini",
  "club": "Milan AC",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/9dhm7l1772033412.png": {
  "joueur": "Mehdi Taremi",
  "club": "Olympiacos",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/9e7os61742467495.png": {
  "joueur": "William Clem",
  "club": "FC Copenhague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/9e7ql31762888843.png": {
  "joueur": "Pape Gueye",
  "club": "Villarreal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/9emon61793388124.png": {
  "joueur": "Iñigo Ruiz de Galarreta",
  "club": "Athletic Bilbao",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/9esd7m1787241502.png": {
  "joueur": "Urko Izeta",
  "club": "Athletic Bilbao",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/9mugow1767102541.png": {
  "joueur": "Mamadou Barry",
  "club": "Union Saint-Gilloise",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/9nt6t31762888747.png": {
  "joueur": "Sergi Cardona",
  "club": "Villarreal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/9oof2c1797440890.png": {
  "joueur": "Folarin Balogun",
  "club": "Monaco",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/9qm9271795364206.png": {
  "joueur": "Nico González",
  "club": "Atlético de Madrid",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/9uexf01756326428.png": {
  "joueur": "Alexander Meyer",
  "club": "Borussia Dortmund",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/9unvfw1767102604.png": {
  "joueur": "Guillaume François",
  "club": "Union Saint-Gilloise",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/9w51mf1775286949.png": {
  "joueur": "Marc-André ter Stegen",
  "club": "FC Barcelone",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/9wxyud1794950686.png": {
  "joueur": "Unai Simón",
  "club": "Athletic Bilbao",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/a12eve1772031497.png": {
  "joueur": "Stefan Ortega",
  "club": "Olympiacos",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/a1hyfj1756416177.png": {
  "joueur": "Dayot Upamecano",
  "club": "Bayern Munich",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/a1u2x81695157220.png": {
  "joueur": "Berat Djimsiti",
  "club": "Atalanta",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/a73ygv1766335330.png": {
  "joueur": "Renato Marin",
  "club": "Paris Saint-Germain",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/aa94fu1796127324.png": {
  "joueur": "Nicolò Tresoldi",
  "club": "Club Bruges",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/abfnsc1797441110.png": {
  "joueur": "Takumi Minamino",
  "club": "Monaco",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/ac123e1762287544.png": {
  "joueur": "Rasmus Kristensen",
  "club": "Eintracht Francfort",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/acp1s31789117935.png": {
  "joueur": "Phil Foden",
  "club": "Manchester City",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/ae7bng1586814446.png": {
  "joueur": "Zinedine Yazid Zidane",
  "club": "Real Madrid",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/aft9lj1795264713.png": {
  "joueur": "Rafa Marín",
  "club": "Villarreal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/ag0sgy1796810592.png": {
  "joueur": "Tomáš Holeš",
  "club": "Slavia Prague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/agfrk61726510225.png": {
  "joueur": "Eric García",
  "club": "FC Barcelone",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/aha2661795639007.png": {
  "joueur": "Mario Pašalić",
  "club": "Atalanta",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/aj935v1796069722.png": {
  "joueur": "Cristian Eugen Chivu",
  "club": "Inter Milan",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/akfmb31762287556.png": {
  "joueur": "Jan Oblak",
  "club": "Atlético de Madrid",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/akqzjg1788113292.png": {
  "joueur": "Marc Cucurella",
  "club": "Chelsea",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/amm91q1726510077.png": {
  "joueur": "Gavi",
  "club": "FC Barcelone",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/ap1jem1767102555.png": {
  "joueur": "Sofiane Boufal",
  "club": "Union Saint-Gilloise",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/ar6mwv1762888718.png": {
  "joueur": "Tajon Buchanan",
  "club": "Villarreal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/arh6bl1797440903.png": {
  "joueur": "Mika Biereth",
  "club": "Monaco",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/axk63s1764089469.png": {
  "joueur": "Billy Gilmour",
  "club": "Naples",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/b0ju3e1764089662.png": {
  "joueur": "Mathías Olivera",
  "club": "Naples",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/b701we1724945952.png": {
  "joueur": "Yunus Akgün",
  "club": "Galatasaray",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/b7truo1762288079.png": {
  "joueur": "Scott McTominay",
  "club": "Naples",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/b7tupo1795364417.png": {
  "joueur": "Carlo Pinsoglio",
  "club": "Juventus",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/b8ffm51788591716.png": {
  "joueur": "Rio Ngumoha",
  "club": "Liverpool",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/b8k6611726510284.png": {
  "joueur": "Frenkie de Jong",
  "club": "FC Barcelone",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/bbn4t31789033451.png": {
  "joueur": "Kalvin Phillips",
  "club": "Manchester City",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/bc3jn51769181808.png": {
  "joueur": "Fredrik Bjørkan",
  "club": "Bodø/Glimt",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/bedkjv1762288303.png": {
  "joueur": "André-Frank Zambo Anguissa",
  "club": "Naples",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/bfzp1g1756325953.png": {
  "joueur": "Maximilian Beier",
  "club": "Borussia Dortmund",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/bgg2ph1789117682.png": {
  "joueur": "Matheus Nunes",
  "club": "Manchester City",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/bk8tq01795364259.png": {
  "joueur": "Teun Koopmeiners",
  "club": "Juventus",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/bl8oj61759224970.png": {
  "joueur": "Pierre Kalulu",
  "club": "Juventus",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/bqdwlt1769178212.png": {
  "joueur": "Leroy Sané",
  "club": "Galatasaray",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/bss1so1789128236.png": {
  "joueur": "Sven Botman",
  "club": "Newcastle",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/bus40f1769180559.png": {
  "joueur": "Egor Sorokin",
  "club": "Kairat Almaty",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/bvm4vi1788550565.png": {
  "joueur": "Bradley Barcola",
  "club": "Paris Saint-Germain",
  "source": "TheSportsDB",
  "creativeCommons": "Yes",
  "auteur": "Bryan Berlin",
  "licence": "CC BY-SA 4.0",
  "attribution": "By Bryan Berlin - Own work, CC BY-SA 4.0, https://commons.wikimedia.org/w/index.php?curid=195787945",
  "fiche": "https://www.thesportsdb.com/player/34197250",
  "verifiee": true
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/bwle6i1789396924.png": {
  "joueur": "Omar Marmoush",
  "club": "Manchester City",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/bwtlqu1794920428.png": {
  "joueur": "Morten Hjulmand",
  "club": "Sporting CP",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/bxmv9f1762291644.png": {
  "joueur": "Christos Zafeiris",
  "club": "Slavia Prague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/bxvoe61775214095.png": {
  "joueur": "Mathias Rasmussen",
  "club": "Union Saint-Gilloise",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/bzntqf1694521940.png": {
  "joueur": "Ken Sema",
  "club": "Pafos FC",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/bztz961793387738.png": {
  "joueur": "Nico Williams",
  "club": "Athletic Bilbao",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/c17gy11766824892.png": {
  "joueur": "Jacob Murphy",
  "club": "Newcastle",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/c1zsd51797105849.png": {
  "joueur": "Lucas Hernandez",
  "club": "Paris Saint-Germain",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/c5o1971789397432.png": {
  "joueur": "Brandon Austin",
  "club": "Tottenham",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/c6i4nd1797106004.png": {
  "joueur": "Senny Mayulu",
  "club": "Paris Saint-Germain",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/c6v6731794584956.png": {
  "joueur": "Zaid Romero",
  "club": "Club Bruges",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/c7p41y1705664759.png": {
  "joueur": "François Mughe",
  "club": "Marseille",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/c874nj1789051941.png": {
  "joueur": "James Trafford",
  "club": "Manchester City",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/c98xoe1769177452.png": {
  "joueur": "Uğurcan Çakır",
  "club": "Galatasaray",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/cc2b9m1742466305.png": {
  "joueur": "Rodrigo Huescas",
  "club": "FC Copenhague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/ccgqei1769181969.png": {
  "joueur": "Jens Petter Hauge",
  "club": "Bodø/Glimt",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/ci6xol1788879012.png": {
  "joueur": "Tyrique George",
  "club": "Chelsea",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/ciy6591797106353.png": {
  "joueur": "Warren Zaïre-Emery",
  "club": "Paris Saint-Germain",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/cjai9h1788113606.png": {
  "joueur": "Denzel Dumfries",
  "club": "Inter Milan",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/cjhsf71759225300.png": {
  "joueur": "Fabio Miretti",
  "club": "Juventus",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/cl8sjx1734784831.png": {
  "joueur": "Arend Martijn Slot",
  "club": "Liverpool",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/cn44j11788113370.png": {
  "joueur": "Álvaro Carreras",
  "club": "Real Madrid",
  "source": "TheSportsDB",
  "creativeCommons": "Yes",
  "auteur": "Sport Lisboa e Benfica",
  "licence": "CC BY 3.0",
  "attribution": "By Sport Lisboa e Benfica - - CONFERÊNCIA DE IMPRENSA | ANTEVISÃO #SLBATM, CC BY 3.0, https://commons.wikimedia.org/w/index.php?curid=153606973",
  "fiche": "https://www.thesportsdb.com/player/34216135",
  "verifiee": true
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/coq2n81797440934.png": {
  "joueur": "Lamine Camara",
  "club": "Monaco",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/cpnmfs1762288328.png": {
  "joueur": "Matteo Politano",
  "club": "Naples",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/cs07hw1795101834.png": {
  "joueur": "David Alaba",
  "club": "Real Madrid",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/cs4nmb1610706093.png": {
  "joueur": "Ulrik Saltnes",
  "club": "Bodø/Glimt",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/ctfe0m1789397551.png": {
  "joueur": "Mohammed Kudus",
  "club": "Tottenham",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/cuzyvo1796811685.png": {
  "joueur": "Ivan Schranz",
  "club": "Slavia Prague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/cwhqp31795639027.png": {
  "joueur": "Giacomo Raspadori",
  "club": "Atlético de Madrid",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/cxrmkm1788114306.png": {
  "joueur": "Kylian Mbappé",
  "club": "Real Madrid",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/cyuz431794571898.png": {
  "joueur": "Axel Tape",
  "club": "Bayer Leverkusen",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/d1t2ik1787691507.png": {
  "joueur": "Marc Guiu",
  "club": "Chelsea",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/d3ico61789128529.png": {
  "joueur": "Anthony Elanga",
  "club": "Newcastle",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/d3yxtg1762288931.png": {
  "joueur": "Gelson Martins",
  "club": "Olympiacos",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/d49y2d1789054180.png": {
  "joueur": "Enzo Fernández",
  "club": "Chelsea",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/d79fh71794946966.png": {
  "joueur": "Johnny Cardoso",
  "club": "Atlético de Madrid",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/d9whh51797441041.png": {
  "joueur": "Lukas Hradecky",
  "club": "Monaco",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/dc6yip1577826002.png": {
  "joueur": "Domingos Quina",
  "club": "Pafos FC",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/dganyd1794920838.png": {
  "joueur": "Marc Pubill",
  "club": "Atlético de Madrid",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/diaokn1788605013.png": {
  "joueur": "Alejandro Garnacho",
  "club": "Chelsea",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/div1tk1788606937.png": {
  "joueur": "Ethan Nwaneri",
  "club": "Arsenal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/dn2jtw1789117992.png": {
  "joueur": "Nico O'Reilly",
  "club": "Manchester City",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/dnnocl1797508654.png": {
  "joueur": "Ulisses Garcia",
  "club": "Marseille",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/drkdt91797106141.png": {
  "joueur": "João Neves",
  "club": "Paris Saint-Germain",
  "source": "TheSportsDB",
  "creativeCommons": "Yes",
  "auteur": "Bryan Berlin",
  "licence": "CC BY-SA 4.0",
  "attribution": "By Bryan Berlin - Own work, CC BY-SA 4.0, https://commons.wikimedia.org/w/index.php?curid=195645235",
  "fiche": "https://www.thesportsdb.com/player/34217442",
  "verifiee": true
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/dtnuoj1795364438.png": {
  "joueur": "Daniele Rugani",
  "club": "Juventus",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/duood61779016362.png": {
  "joueur": "Junnosuke Suzuki",
  "club": "FC Copenhague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/dvvc611762291267.png": {
  "joueur": "Sondre Auklend",
  "club": "Bodø/Glimt",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/dy8l941762288151.png": {
  "joueur": "Koke",
  "club": "Atlético de Madrid",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/dzukrz1756409157.png": {
  "joueur": "Konrad Laimer",
  "club": "Bayern Munich",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/e09k1y1795431972.png": {
  "joueur": "Federico Dimarco",
  "club": "Inter Milan",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/e2iz631650791335.png": {
  "joueur": "Ondřej Kolář",
  "club": "Slavia Prague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/e3ggiv1797106018.png": {
  "joueur": "Nuno Mendes",
  "club": "Paris Saint-Germain",
  "source": "TheSportsDB",
  "creativeCommons": "Yes",
  "licence": "Creative Commons (variante non précisée par TheSportsDB)",
  "fiche": "https://www.thesportsdb.com/player/34178483",
  "verifiee": true
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/e3gjd51797662100.png": {
  "joueur": "Arthur",
  "club": "Bayer Leverkusen",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/e5ggyx1766824870.png": {
  "joueur": "Jamaal Lascelles",
  "club": "Newcastle",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/e7ac601553894511.png": {
  "joueur": "Luciano Spalletti",
  "club": "Juventus",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/e7b0vg1762976805.png": {
  "joueur": "Kauã Santos",
  "club": "Eintracht Francfort",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/e7tnmw1796822763.png": {
  "joueur": "Vic Chambaere",
  "club": "Union Saint-Gilloise",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/e8cart1789115621.png": {
  "joueur": "Erling Haaland",
  "club": "Manchester City",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/e9pfq01797105790.png": {
  "joueur": "Désiré Doué",
  "club": "Paris Saint-Germain",
  "source": "TheSportsDB",
  "creativeCommons": "Yes",
  "auteur": "Bryan Berlin",
  "licence": "CC BY-SA 4.0",
  "attribution": "By Bryan Berlin - Own work, CC BY-SA 4.0, https://commons.wikimedia.org/w/index.php?curid=194368626",
  "fiche": "https://www.thesportsdb.com/player/34200291",
  "verifiee": true
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/eaap091797106284.png": {
  "joueur": "Matvey Safonov",
  "club": "Paris Saint-Germain",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/ecwvvp1718736744.png": {
  "joueur": "David Douděra",
  "club": "Slavia Prague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/edgl5b1769182353.png": {
  "joueur": "Tijjani Reijnders",
  "club": "Manchester City",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/ee49f41765382007.png": {
  "joueur": "Dominik Kotarski",
  "club": "FC Copenhague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/ee50fu1788549908.png": {
  "joueur": "Mohammed Fuseini",
  "club": "Union Saint-Gilloise",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/efjyuo1759497854.png": {
  "joueur": "Oliver Edvardsen",
  "club": "Ajax",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/efqafk1795432194.png": {
  "joueur": "Carlos Augusto",
  "club": "Inter Milan",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/eg2iom1788111915.png": {
  "joueur": "Andriy Lunin",
  "club": "Real Madrid",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/eii3ke1797599833.png": {
  "joueur": "Julien Duranville",
  "club": "Borussia Dortmund",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/emkkrq1762287435.png": {
  "joueur": "Robin Koch",
  "club": "Eintracht Francfort",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/emmcyf1756408968.png": {
  "joueur": "Luis Díaz",
  "club": "Bayern Munich",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/eq8lo71702810630.png": {
  "joueur": "José Luis Mendilibar Etxebarria",
  "club": "Olympiacos",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/eqclrs1741709142.png": {
  "joueur": "Dominik Javorček",
  "club": "Slavia Prague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/erdff61764626084.png": {
  "joueur": "Rayane Bounida",
  "club": "Ajax",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/erhlvk1762292126.png": {
  "joueur": "Lukáš Vorlický",
  "club": "Slavia Prague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/esy9341788606559.png": {
  "joueur": "David Raya",
  "club": "Arsenal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/euvq4j1789045302.png": {
  "joueur": "Cameron Burgess",
  "club": "Union Saint-Gilloise",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/ewis271795431989.png": {
  "joueur": "Pio Esposito",
  "club": "Inter Milan",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/eyuop41759566385.png": {
  "joueur": "Pedro Bicalho",
  "club": "Qarabağ",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/f2efbo1794950657.png": {
  "joueur": "Nico Serrano",
  "club": "Athletic Bilbao",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/f4z9bx1797441241.png": {
  "joueur": "Denis Zakaria",
  "club": "Monaco",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/f5n32i1734099796.png": {
  "joueur": "Derrick Luckassen",
  "club": "Pafos FC",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/f5rne61789053799.png": {
  "joueur": "Gianluigi Donnarumma",
  "club": "Paris Saint-Germain",
  "source": "TheSportsDB",
  "creativeCommons": "Yes",
  "auteur": "MichaelEmilio",
  "licence": "CC BY 4.0",
  "attribution": "By MichaelEmilio - Own work, CC BY 4.0, https://commons.wikimedia.org/w/index.php?curid=182343383",
  "fiche": "https://www.thesportsdb.com/player/34162303",
  "verifiee": true
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/f5u7uw1795182266.png": {
  "joueur": "Leonardo Balerdi",
  "club": "Marseille",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/f6c4oc1762289852.png": {
  "joueur": "Wojciech Szczęsny",
  "club": "FC Barcelone",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/f8dpio1762287254.png": {
  "joueur": "Jonathan Burkardt",
  "club": "Eintracht Francfort",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/fadhtz1787516097.png": {
  "joueur": "Karim Adeyemi",
  "club": "Borussia Dortmund",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/falcqx1759498095.png": {
  "joueur": "Youri Regeer",
  "club": "Ajax",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/febuqo1795364493.png": {
  "joueur": "Guglielmo Vicario",
  "club": "Tottenham",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/ff3c281762288806.png": {
  "joueur": "Anass Salah-Eddine",
  "club": "PSV Eindhoven",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/ffno6e1788113224.png": {
  "joueur": "Ibrahima Konaté",
  "club": "Liverpool",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/ffqi3i1762288171.png": {
  "joueur": "Thiago Almada",
  "club": "Atlético de Madrid",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/fgvi9t1759222392.png": {
  "joueur": "Michele Di Gregorio",
  "club": "Juventus",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/fiixx51785962681.png": {
  "joueur": "Yusuf Demir",
  "club": "Galatasaray",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/fiu43y1762290907.png": {
  "joueur": "Georgios Vagiannidis",
  "club": "Sporting CP",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/fjiwvf1789117765.png": {
  "joueur": "Abdukodir Khusanov",
  "club": "Manchester City",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/fkbmih1791916527.png": {
  "joueur": "Eduardo Quaresma",
  "club": "Sporting CP",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/fkem3e1789051408.png": {
  "joueur": "Kjell Scherpen",
  "club": "Union Saint-Gilloise",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/fkog0j1797508611.png": {
  "joueur": "Nayef Aguerd",
  "club": "Marseille",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/flrjya1787690226.png": {
  "joueur": "Josh Acheampong",
  "club": "Chelsea",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/fn6bu31795467133.png": {
  "joueur": "Hamed Traorè",
  "club": "Marseille",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/fo8frj1795639131.png": {
  "joueur": "Marco Sportiello",
  "club": "Atalanta",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/fq46qr1756315737.png": {
  "joueur": "Loïc Badé",
  "club": "Bayer Leverkusen",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/fvtteu1750921284.png": {
  "joueur": "Jorginho",
  "club": "Kairat Almaty",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/fw07jw1756326507.png": {
  "joueur": "Nico Schlotterbeck",
  "club": "Borussia Dortmund",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/fw2c8c1756315716.png": {
  "joueur": "Robert Andrich",
  "club": "Bayer Leverkusen",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/fwbixl1789128318.png": {
  "joueur": "Joelinton",
  "club": "Newcastle",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/g0wihh1787691412.png": {
  "joueur": "Gabriel Slonina",
  "club": "Chelsea",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/g1fogw1789397914.png": {
  "joueur": "Antonín Kinský",
  "club": "Tottenham",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/g250ni1760213667.png": {
  "joueur": "Joeri Heerkens",
  "club": "Ajax",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/g37omn1795638929.png": {
  "joueur": "Odilon Kossounou",
  "club": "Atalanta",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/g43yx11796822789.png": {
  "joueur": "Raul Florucz",
  "club": "Union Saint-Gilloise",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/g74uos1787690344.png": {
  "joueur": "Aaron Anselmino",
  "club": "Borussia Dortmund",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/g7bqrz1756326448.png": {
  "joueur": "Felix Nmecha",
  "club": "Borussia Dortmund",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/g8qque1789128209.png": {
  "joueur": "Lewis Hall",
  "club": "Newcastle",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/g9wo4x1626385822.png": {
  "joueur": "Landry Dimata",
  "club": "Pafos FC",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/gazsvi1796127016.png": {
  "joueur": "Lynnt Audoor",
  "club": "Club Bruges",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/gbjykc1762291812.png": {
  "joueur": "Štěpán Chaloupek",
  "club": "Slavia Prague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/gd2e6v1797441057.png": {
  "joueur": "Stanis Idumbo",
  "club": "Monaco",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/gfgv301787727867.png": {
  "joueur": "Estêvão",
  "club": "Chelsea",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/gfnt7c1764454261.png": {
  "joueur": "Tygo Land",
  "club": "PSV Eindhoven",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/ggyhy51699794498.png": {
  "joueur": "Mojmír Chytil",
  "club": "Slavia Prague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/gktpip1764609026.png": {
  "joueur": "Joey Veerman",
  "club": "PSV Eindhoven",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/gpm1yj1795639339.png": {
  "joueur": "Davide Zappacosta",
  "club": "Atalanta",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/gq4df31789122427.png": {
  "joueur": "Manor Solomon",
  "club": "Villarreal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/gqnf8g1764595128.png": {
  "joueur": "Nick Olij",
  "club": "PSV Eindhoven",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/grs3841756326161.png": {
  "joueur": "Emre Can",
  "club": "Borussia Dortmund",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/gsv10c1786464176.png": {
  "joueur": "Ármin Pécsi",
  "club": "Liverpool",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/gvbvmd1766824941.png": {
  "joueur": "Emil Krafth",
  "club": "Newcastle",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/gywd441796127211.png": {
  "joueur": "Joel Ordóñez",
  "club": "Club Bruges",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/gyylkr1762888952.png": {
  "joueur": "Gerard Moreno",
  "club": "Villarreal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/h06rpy1789397400.png": {
  "joueur": "Andy Robertson",
  "club": "Liverpool",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/h5n8j21795625457.png": {
  "joueur": "Arthur Theate",
  "club": "Eintracht Francfort",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/h7ra051773916380.png": {
  "joueur": "Roland Sallai",
  "club": "Galatasaray",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/h7u26r1756315418.png": {
  "joueur": "Ernest Poku",
  "club": "Bayer Leverkusen",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/h89zyk1768679563.png": {
  "joueur": "Randal Kolo Muani",
  "club": "Tottenham",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/h8mzu31794584699.png": {
  "joueur": "Dani Carvajal",
  "club": "Real Madrid",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/h9llon1565882993.png": {
  "joueur": "David Luiz",
  "club": "Pafos FC",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/hbx47s1764089345.png": {
  "joueur": "Giuseppe Ambrosino",
  "club": "Naples",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/hfqai91795431955.png": {
  "joueur": "Hakan Çalhanoğlu",
  "club": "Inter Milan",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/hh51i21742465709.png": {
  "joueur": "Marcos López",
  "club": "FC Copenhague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/hk42xc1796812069.png": {
  "joueur": "David Moses",
  "club": "Slavia Prague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/hk62dj1764594990.png": {
  "joueur": "Adamo Nagalo",
  "club": "PSV Eindhoven",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/hk8r431767634379.png": {
  "joueur": "Simon Mignolet",
  "club": "Club Bruges",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/hl5uis1762287328.png": {
  "joueur": "Nnamdi Collins",
  "club": "Eintracht Francfort",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/hmgq8d1794345178.png": {
  "joueur": "Jeanuël Belocian",
  "club": "Bayer Leverkusen",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/hpe7el1789380888.png": {
  "joueur": "Ousmane Diomande",
  "club": "Sporting CP",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/hqyj8f1766153184.png": {
  "joueur": "Facundo Medina",
  "club": "Marseille",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/hrqx0f1788591926.png": {
  "joueur": "Jeremie Frimpong",
  "club": "Liverpool",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/hvd5tq1762288248.png": {
  "joueur": "Amir Rrahmani",
  "club": "Naples",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/hve4md1793388207.png": {
  "joueur": "Álex Berenguer",
  "club": "Athletic Bilbao",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/hwqdej1795273939.png": {
  "joueur": "Ricardo Mangas",
  "club": "Sporting CP",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/hxuw061756326401.png": {
  "joueur": "Filippo Mané",
  "club": "Borussia Dortmund",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/i7lsz21769181019.png": {
  "joueur": "Damir Kasabulat",
  "club": "Kairat Almaty",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/i83ugt1788591597.png": {
  "joueur": "Stefan Bajcetic",
  "club": "Liverpool",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/i87fwf1695157192.png": {
  "joueur": "Mitchel Bakker",
  "club": "Atalanta",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/i9lzwu1795432764.png": {
  "joueur": "Josep Martínez",
  "club": "Inter Milan",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/ic28bp1759697460.png": {
  "joueur": "Jorthy Mokio",
  "club": "Ajax",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/icpfhq1795612830.png": {
  "joueur": "Yan Couto",
  "club": "Borussia Dortmund",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/id59b71789053325.png": {
  "joueur": "Jean-Mattéo Bahoya",
  "club": "Eintracht Francfort",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/idcabl1756315818.png": {
  "joueur": "Mark Flekken",
  "club": "Bayer Leverkusen",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/idkgtl1793965974.png": {
  "joueur": "Samy Mmaee",
  "club": "Qarabağ",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/ifmqaw1769181934.png": {
  "joueur": "Kasper Høgh",
  "club": "Bodø/Glimt",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/ifxn6x1632995975.png": {
  "joueur": "Nicolás Otamendi",
  "club": "Benfica",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/ig3cp41762288430.png": {
  "joueur": "Clément Lenglet",
  "club": "Atlético de Madrid",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/ihgav61758216246.png": {
  "joueur": "Andreas Schjelderup",
  "club": "Benfica",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/ijhkum1794409298.png": {
  "joueur": "Krépin Diatta",
  "club": "Monaco",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/iju4501797105739.png": {
  "joueur": "Lucas Chevalier",
  "club": "Paris Saint-Germain",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/iq9jcp1769177723.png": {
  "joueur": "Ismail Jakobs",
  "club": "Galatasaray",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/irkeiw1788606984.png": {
  "joueur": "Kai Havertz",
  "club": "Arsenal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/istqgy1784661303.png": {
  "joueur": "Nathan Aké",
  "club": "Manchester City",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/iwnph11767634416.png": {
  "joueur": "Raphael Onyedika",
  "club": "Club Bruges",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/ixv7y81789397494.png": {
  "joueur": "Lucas Bergvall",
  "club": "Tottenham",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/iysyeo1769180908.png": {
  "joueur": "Alexander Mrynskiy",
  "club": "Kairat Almaty",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/izl76o1788114611.png": {
  "joueur": "Brahim Díaz",
  "club": "Real Madrid",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/izxc501787221401.png": {
  "joueur": "Mikel Vesga",
  "club": "Athletic Bilbao",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/j4ouvd1756408895.png": {
  "joueur": "Harry Kane",
  "club": "Bayern Munich",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/j9ynf61796127092.png": {
  "joueur": "Mamadou Diakhon",
  "club": "Club Bruges",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/ja1bsd1795639109.png": {
  "joueur": "Gianluca Scamacca",
  "club": "Atalanta",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/ja4e471764595048.png": {
  "joueur": "Armando Obispo",
  "club": "PSV Eindhoven",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/jbdnk91756315963.png": {
  "joueur": "Claudio Echeverri",
  "club": "Bayer Leverkusen",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/jbtrp71748515727.png": {
  "joueur": "Santiago Hezze",
  "club": "Olympiacos",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/jbx72x1796127158.png": {
  "joueur": "Brandon Mechele",
  "club": "Club Bruges",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/jc96so1665733644.png": {
  "joueur": "Xabier Alonso Olano",
  "club": "Real Madrid",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/jcifyz1789725894.png": {
  "joueur": "Gabriel Jesus",
  "club": "Arsenal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/jd618b1797105964.png": {
  "joueur": "Marquinhos",
  "club": "Paris Saint-Germain",
  "source": "TheSportsDB",
  "creativeCommons": "Yes",
  "auteur": "Bryan Berlin",
  "licence": "CC BY-SA 4.0",
  "attribution": "By Bryan Berlin - Own work, CC BY-SA 4.0, https://commons.wikimedia.org/w/index.php?curid=194283027",
  "fiche": "https://www.thesportsdb.com/player/34152561",
  "verifiee": true
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/jh5q3x1764089642.png": {
  "joueur": "Alex Meret",
  "club": "Naples",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/jh8u4k1788606945.png": {
  "joueur": "Mikel Merino",
  "club": "Arsenal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/jhmujz1762976924.png": {
  "joueur": "Can Uzun",
  "club": "Eintracht Francfort",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/jic2ej1795107302.png": {
  "joueur": "Daniel Bragança",
  "club": "Sporting CP",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/jizw6i1789117808.png": {
  "joueur": "Joško Gvardiol",
  "club": "Manchester City",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/jj3s441770198707.png": {
  "joueur": "Ryan Flamingo",
  "club": "PSV Eindhoven",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/jjcdcu1724929815.png": {
  "joueur": "Günay Güvenç",
  "club": "Galatasaray",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/jjod9r1762889004.png": {
  "joueur": "Pau Navarro",
  "club": "Villarreal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/jkao5o1789128263.png": {
  "joueur": "Fabian Schär",
  "club": "Newcastle",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/jkb6aj1789128786.png": {
  "joueur": "Jacob Ramsey",
  "club": "Newcastle",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/jnx5ib1797508828.png": {
  "joueur": "Neal Maupay",
  "club": "Marseille",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/jop7ho1762288170.png": {
  "joueur": "Rasmus Højlund",
  "club": "Naples",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/jqtqvl1797023014.png": {
  "joueur": "Filip Jörgensen",
  "club": "Chelsea",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/js6zhc1795638969.png": {
  "joueur": "Nikola Krstović",
  "club": "Atalanta",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/jttj5w1722882695.png": {
  "joueur": "Steven Berghuis",
  "club": "Ajax",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/jw5gwp1722882413.png": {
  "joueur": "Youri Baas",
  "club": "Ajax",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/jwpxd11742465457.png": {
  "joueur": "Birger Meling",
  "club": "FC Copenhague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/jy70751586640389.png": {
  "joueur": "David Robert Beckham",
  "club": "Manchester United",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/jzgrge1766827300.png": {
  "joueur": "Max Dowman",
  "club": "Arsenal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/k5dzj41764594710.png": {
  "joueur": "Sergiño Dest",
  "club": "PSV Eindhoven",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/k6okbh1796127413.png": {
  "joueur": "Hugo Vetlesen",
  "club": "Club Bruges",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/k77zyf1794947032.png": {
  "joueur": "Dávid Hancko",
  "club": "Atlético de Madrid",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/k9pa2k1789128642.png": {
  "joueur": "Mark Gillespie",
  "club": "Newcastle",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/kamcio1796822707.png": {
  "joueur": "Alexis Mac Allister",
  "club": "Liverpool",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/kc46ez1789397716.png": {
  "joueur": "Archie Gray",
  "club": "Tottenham",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/kc4x061788591818.png": {
  "joueur": "Ryan Gravenberch",
  "club": "Liverpool",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/kd16421793611636.png": {
  "joueur": "Bruno Guimarães",
  "club": "Newcastle",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/kdfwim1787492389.png": {
  "joueur": "Hidemasa Morita",
  "club": "Sporting CP",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/khpcg01586360050.png": {
  "joueur": "Gianluigi Buffon",
  "club": "Juventus",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/kml5u41795357244.png": {
  "joueur": "Alfonso Pedraza",
  "club": "Villarreal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/kqx8go1797251881.png": {
  "joueur": "Caio Henrique",
  "club": "Monaco",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/kqza5y1795432323.png": {
  "joueur": "Piotr Zieliński",
  "club": "Inter Milan",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/ksaqva1788606846.png": {
  "joueur": "Jurriën Timber",
  "club": "Arsenal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/kti0541793388047.png": {
  "joueur": "Dani Vivian",
  "club": "Athletic Bilbao",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/ktmbzp1727027878.png": {
  "joueur": "Gerard Martín",
  "club": "FC Barcelone",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/kx86zz1794920774.png": {
  "joueur": "Alexander Sørloth",
  "club": "Atlético de Madrid",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/kxjkcn1759498060.png": {
  "joueur": "Oscar Gloukh",
  "club": "Ajax",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/l1h5up1797022938.png": {
  "joueur": "Dário Essugo",
  "club": "Chelsea",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/l2p45j1789397537.png": {
  "joueur": "Micky van de Ven",
  "club": "Tottenham",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/l3adij1762289084.png": {
  "joueur": "Rodinei de Almeida",
  "club": "Olympiacos",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/l3wmap1795432305.png": {
  "joueur": "Petar Sučić",
  "club": "Inter Milan",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/l4wto91795554988.png": {
  "joueur": "Marco Brescianini",
  "club": "Atalanta",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/l731ix1792179437.png": {
  "joueur": "Cristian Romero",
  "club": "Tottenham",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/ldato71788591768.png": {
  "joueur": "Giovanni Leoni",
  "club": "Liverpool",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/leyhlg1796822955.png": {
  "joueur": "Kamiel Van de Perre",
  "club": "Union Saint-Gilloise",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/lf73f51764608992.png": {
  "joueur": "Kiliann Sildillia",
  "club": "PSV Eindhoven",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/lfp2421681328922.png": {
  "joueur": "Alexander Bah",
  "club": "Benfica",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/lh4a981762288982.png": {
  "joueur": "Lorenzo Pirola",
  "club": "Olympiacos",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/lhg9vv1788114231.png": {
  "joueur": "Endrick",
  "club": "Real Madrid",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/lhiy2u1724932412.png": {
  "joueur": "Ali Turap Bülbül",
  "club": "Galatasaray",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/lij2kp1797106176.png": {
  "joueur": "Fabián Ruiz",
  "club": "Paris Saint-Germain",
  "source": "TheSportsDB",
  "creativeCommons": "Yes",
  "auteur": "Bryan Berlin",
  "licence": "CC BY-SA 4.0",
  "attribution": "By Bryan Berlin - Own work, CC BY-SA 4.0, https://commons.wikimedia.org/w/index.php?curid=196187949",
  "fiche": "https://www.thesportsdb.com/player/34163617",
  "verifiee": true
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/ljqkhh1756326306.png": {
  "joueur": "Serhou Guirassy",
  "club": "Borussia Dortmund",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/lnikpg1788551025.png": {
  "joueur": "Cody Gakpo",
  "club": "Liverpool",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/lq0aiq1756316748.png": {
  "joueur": "Martin Terrier",
  "club": "Bayer Leverkusen",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/lqt5qe1787690084.png": {
  "joueur": "João Pedro",
  "club": "Chelsea",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/lt518s1722880796.png": {
  "joueur": "Anton Gaaei",
  "club": "Ajax",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/lvjopj1789547963.png": {
  "joueur": "Tosin Adarabioyo",
  "club": "Chelsea",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/lw0qcf1769177786.png": {
  "joueur": "Victor Osimhen",
  "club": "Galatasaray",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/lwqw271788591866.png": {
  "joueur": "Joe Gomez",
  "club": "Liverpool",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/m00erp1762291029.png": {
  "joueur": "Gonçalo Inácio",
  "club": "Sporting CP",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/m0if0e1756326525.png": {
  "joueur": "Marcel Sabitzer",
  "club": "Borussia Dortmund",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/m1kqf11756416127.png": {
  "joueur": "Josip Stanišić",
  "club": "Bayern Munich",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/m1pc981788592154.png": {
  "joueur": "Hugo Ekitike",
  "club": "Liverpool",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/m37g9z1756316409.png": {
  "joueur": "Alejo Sarco",
  "club": "Bayer Leverkusen",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/m4uh701756408877.png": {
  "joueur": "Kim Min-jae",
  "club": "Bayern Munich",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/m58atu1795364353.png": {
  "joueur": "Arkadiusz Milik",
  "club": "Juventus",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/m5n3yj1789397416.png": {
  "joueur": "Ben Davies",
  "club": "Tottenham",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/m75j3g1488485310.png": {
  "joueur": "Ruud Gullit",
  "club": "Milan AC",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/m804ff1796247510.png": {
  "joueur": "Shandre Campbell",
  "club": "Club Bruges",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/m8x5gl1795264672.png": {
  "joueur": "Noa Lang",
  "club": "Naples",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/m95h611758216539.png": {
  "joueur": "Henrique Araújo",
  "club": "Benfica",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/m9n4ja1761512633.png": {
  "joueur": "Lamine Yamal",
  "club": "FC Barcelone",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/m9og0z1789381107.png": {
  "joueur": "Liam Delap",
  "club": "Chelsea",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/mb5f4y1788881247.png": {
  "joueur": "Oscar Bobb",
  "club": "Manchester City",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/mb9khb1789122107.png": {
  "joueur": "Adama Boiro",
  "club": "Athletic Bilbao",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/mgnf751762288836.png": {
  "joueur": "Dennis Man",
  "club": "PSV Eindhoven",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/mgozp51767102639.png": {
  "joueur": "Marc Giger",
  "club": "Union Saint-Gilloise",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/mgpg7l1793966457.png": {
  "joueur": "Bruno Felipe",
  "club": "Pafos FC",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/mk9cq71794950527.png": {
  "joueur": "Unai Egiluz",
  "club": "Athletic Bilbao",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/mlc4me1758217029.png": {
  "joueur": "Anatoliy Trubin",
  "club": "Benfica",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/mldw8p1756325923.png": {
  "joueur": "Waldemar Anton",
  "club": "Borussia Dortmund",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/mqzaxr1797599886.png": {
  "joueur": "Noham Kamara",
  "club": "Paris Saint-Germain",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/mviteh1791989512.png": {
  "joueur": "James",
  "club": "Chelsea",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/my167d1762976608.png": {
  "joueur": "Jessic Ngankam",
  "club": "Eintracht Francfort",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/mzvwt61797105833.png": {
  "joueur": "Achraf Hakimi",
  "club": "Paris Saint-Germain",
  "source": "TheSportsDB",
  "creativeCommons": "Yes",
  "auteur": "Bryan Berlin",
  "licence": "CC BY-SA 4.0",
  "attribution": "By Bryan Berlin - Own work, CC BY-SA 4.0, https://commons.wikimedia.org/w/index.php?curid=193728709",
  "fiche": "https://www.thesportsdb.com/player/34161947",
  "verifiee": true
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/n056fr1788112698.png": {
  "joueur": "Trent Alexander-Arnold",
  "club": "Real Madrid",
  "source": "TheSportsDB",
  "creativeCommons": "Yes",
  "auteur": "Антон Зайцев",
  "licence": "CC BY-SA 3.0",
  "attribution": "By Антон Зайцев - https://www.soccer.ru/galery/1055080/photo/732855, CC BY-SA 3.0, https://commons.wikimedia.org/w/index.php?curid=142061492",
  "fiche": "https://www.thesportsdb.com/player/34161593",
  "verifiee": true
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/n0o9xh1788604786.png": {
  "joueur": "Matteo Ruggeri",
  "club": "Atlético de Madrid",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/n0q2cg1795364459.png": {
  "joueur": "Pape Matar Sarr",
  "club": "Tottenham",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/n0qf8b1674737684.png": {
  "joueur": "Muhammed Cham",
  "club": "Slavia Prague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/n2gd961794946889.png": {
  "joueur": "Pablo Barrios",
  "club": "Atlético de Madrid",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/n3xdaa1764347773.png": {
  "joueur": "Kasper Dolberg",
  "club": "Ajax",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/n58qpg1795621340.png": {
  "joueur": "Daniel Maldini",
  "club": "Atalanta",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/n6vpfp1717762394.png": {
  "joueur": "Musa Qurbanlı",
  "club": "Qarabağ",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/ncb6c41795795639.png": {
  "joueur": "Arthur Vermeeren",
  "club": "Marseille",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/nelxm11791371222.png": {
  "joueur": "Harrison Ashby",
  "club": "Newcastle",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/ng78zv1788291474.png": {
  "joueur": "Kaye Furo",
  "club": "Club Bruges",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/ngqrqj1762888704.png": {
  "joueur": "Ilias Akhomach",
  "club": "Villarreal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/nh1hl51795638750.png": {
  "joueur": "Éderson",
  "club": "Atalanta",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/nh5fcv1797592634.png": {
  "joueur": "Michael Zetterer",
  "club": "Eintracht Francfort",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/niej531742468994.png": {
  "joueur": "Thomas Delaney",
  "club": "FC Copenhague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/njg95e1788551216.png": {
  "joueur": "Florian Wirtz",
  "club": "Liverpool",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/njwduo1797441074.png": {
  "joueur": "Philipp Köhn",
  "club": "Monaco",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/nlihpf1717533911.png": {
  "joueur": "Kaan Ayhan",
  "club": "Galatasaray",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/nmbaae1797105756.png": {
  "joueur": "Ousmane Dembélé",
  "club": "Paris Saint-Germain",
  "source": "TheSportsDB",
  "creativeCommons": "No",
  "fiche": "https://www.thesportsdb.com/player/34161375",
  "verifiee": false
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/nokh2f1792179096.png": {
  "joueur": "Lee Kang-in",
  "club": "Paris Saint-Germain",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/npzn5a1788879250.png": {
  "joueur": "Christian Nørgaard",
  "club": "Arsenal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/nskhxv1758216439.png": {
  "joueur": "Leandro Barreiro",
  "club": "Benfica",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/nstb0j1735882121.png": {
  "joueur": "Bruno Langa",
  "club": "Pafos FC",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/nvp3jz1788606720.png": {
  "joueur": "Gabriel Magalhães",
  "club": "Arsenal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/nvqe861789036809.png": {
  "joueur": "Aaron Ramsdale",
  "club": "Newcastle",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/nx7oze1611167333.png": {
  "joueur": "Andrés Iniesta Luján",
  "club": "FC Barcelone",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/nxughq1794062642.png": {
  "joueur": "Dani Ceballos",
  "club": "Real Madrid",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/o0ii6n1757016009.png": {
  "joueur": "João Palhinha",
  "club": "Tottenham",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/o4flia1764089447.png": {
  "joueur": "Kevin De Bruyne",
  "club": "Naples",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/o7dxi31679149230.png": {
  "joueur": "Owen Wijndal",
  "club": "Ajax",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/oa3p4i1741868651.png": {
  "joueur": "Carney Chukwuemeka",
  "club": "Borussia Dortmund",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/oa8rla1789128171.png": {
  "joueur": "Tino Livramento",
  "club": "Newcastle",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/ocvdwg1788111998.png": {
  "joueur": "Raúl Asencio",
  "club": "Real Madrid",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/oe7gv21759409004.png": {
  "joueur": "Stefan de Vrij",
  "club": "Inter Milan",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/oe7pbb1662473613.png": {
  "joueur": "Okan Buruk",
  "club": "Galatasaray",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/ogs5eh1786625255.png": {
  "joueur": "Remko Pasveer",
  "club": "Ajax",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/ohe2oz1764089427.png": {
  "joueur": "Sam Beukema",
  "club": "Naples",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/oi868u1788591743.png": {
  "joueur": "James McConnell",
  "club": "Ajax",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/ojyx9l1742463026.png": {
  "joueur": "Rúnar Alex Rúnarsson",
  "club": "FC Copenhague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/omd0kz1698248921.png": {
  "joueur": "Thierry Daniel Henry",
  "club": "Arsenal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/omvqka1797106038.png": {
  "joueur": "Quentin Ndjantou",
  "club": "Paris Saint-Germain",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/onrbhh1789128474.png": {
  "joueur": "Sean Steur",
  "club": "Ajax",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/oo0l5m1759222361.png": {
  "joueur": "Mattia Perin",
  "club": "Juventus",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/oqb7rg1756408859.png": {
  "joueur": "Joshua Kimmich",
  "club": "Bayern Munich",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/ot54dm1789397953.png": {
  "joueur": "Destiny Udogie",
  "club": "Tottenham",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/ov30a61795356995.png": {
  "joueur": "Davide Frattesi",
  "club": "Inter Milan",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/ov5tp61789117724.png": {
  "joueur": "Rico Lewis",
  "club": "Manchester City",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/oys62i1762889055.png": {
  "joueur": "Thomas Partey",
  "club": "Villarreal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/oz5hc61789394926.png": {
  "joueur": "Noah Sadiki",
  "club": "Union Saint-Gilloise",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/p4b80x1762287406.png": {
  "joueur": "Mario Götze",
  "club": "Eintracht Francfort",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/p4zq2y1722882731.png": {
  "joueur": "Jay Gorter",
  "club": "Pafos FC",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/p7cgoe1762976372.png": {
  "joueur": "Jens Grahl",
  "club": "Eintracht Francfort",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/p9l1551794062764.png": {
  "joueur": "Diego Conde",
  "club": "Villarreal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/pb7f471788606654.png": {
  "joueur": "Cristhian Mosquera",
  "club": "Arsenal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/pctdwi1788881400.png": {
  "joueur": "Gonzalo García",
  "club": "Real Madrid",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/pd6ti91793611518.png": {
  "joueur": "Christos Tzolis",
  "club": "Club Bruges",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/ph0a3h1688640332.png": {
  "joueur": "Luis Enrique Martínez García",
  "club": "Paris Saint-Germain",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/ph97sr1790855958.png": {
  "joueur": "Vítězslav Jaroš",
  "club": "Ajax",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/pk4wgd1762288382.png": {
  "joueur": "Vanja Milinković-Savić",
  "club": "Naples",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/plx6ss1695157462.png": {
  "joueur": "Francesco Rossi",
  "club": "Atalanta",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/pn9ked1758216686.png": {
  "joueur": "Franjo Ivanović",
  "club": "Benfica",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/pnctap1788606629.png": {
  "joueur": "William Saliba",
  "club": "Arsenal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/pnwfls1769331152.png": {
  "joueur": "Gabriel Martinelli",
  "club": "Arsenal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/pp1m6o1756315346.png": {
  "joueur": "Ibrahim Maza",
  "club": "Bayer Leverkusen",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/pr9x971797600047.png": {
  "joueur": "Loïs Openda",
  "club": "Juventus",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/prcepk1795364333.png": {
  "joueur": "Weston McKennie",
  "club": "Juventus",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/psyucx1795434146.png": {
  "joueur": "Luis Henrique",
  "club": "Inter Milan",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/pu33go1759566962.png": {
  "joueur": "Lukáš Provod",
  "club": "Slavia Prague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/pu4lyb1610705748.png": {
  "joueur": "Nikita Haikin",
  "club": "Bodø/Glimt",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/pvrdld1769181854.png": {
  "joueur": "Håkon Evjen",
  "club": "Bodø/Glimt",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/pwcpvo1756326662.png": {
  "joueur": "Niklas Süle",
  "club": "Borussia Dortmund",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/pxd09d1789128831.png": {
  "joueur": "Lewis Miley",
  "club": "Newcastle",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/q0s3yl1793966267.png": {
  "joueur": "Vlad Dragomir",
  "club": "Pafos FC",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/q3o5u91762287743.png": {
  "joueur": "Michy Batshuayi",
  "club": "Eintracht Francfort",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/q4w0oq1791918232.png": {
  "joueur": "Reggie Walsh",
  "club": "Chelsea",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/q4wdbj1756326141.png": {
  "joueur": "Daniel Svensson",
  "club": "Borussia Dortmund",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/q5vyr81622316551.png": {
  "joueur": "Jan Bořil",
  "club": "Slavia Prague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/q6htd61758216503.png": {
  "joueur": "Gianluca Prestianni",
  "club": "Benfica",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/q6nnho1787689956.png": {
  "joueur": "Cole Palmer",
  "club": "Chelsea",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/q765if1796127291.png": {
  "joueur": "Yann Sommer",
  "club": "Inter Milan",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/qea88i1726509803.png": {
  "joueur": "Jules Koundé",
  "club": "FC Barcelone",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/qgss7i1762964939.png": {
  "joueur": "Fábio Silva",
  "club": "Borussia Dortmund",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/qgt4x11762344326.png": {
  "joueur": "Michal Sadílek",
  "club": "Slavia Prague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/qhtqpf1795176554.png": {
  "joueur": "Vasilije Adžić",
  "club": "Juventus",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/qi2z1d1764089572.png": {
  "joueur": "Romelu Lukaku",
  "club": "Naples",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/qiurmx1796154834.png": {
  "joueur": "Tobe Leysen",
  "club": "Union Saint-Gilloise",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/qjgcnf1795357385.png": {
  "joueur": "Josip Šutalo",
  "club": "Ajax",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/qpmv1x1789547361.png": {
  "joueur": "Dane Scarlett",
  "club": "Tottenham",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/qq41cb1769180654.png": {
  "joueur": "Erkin Tapalov",
  "club": "Kairat Almaty",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/qqk2x91794045502.png": {
  "joueur": "Dastan Satpaev",
  "club": "Kairat Almaty",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/qrnqh11759497959.png": {
  "joueur": "Lucas Rosa",
  "club": "Ajax",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/qrxxvv1430384756.png": {
  "joueur": "Samuel Eto'o Fils",
  "club": "FC Barcelone",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/qsmrsx1762975856.png": {
  "joueur": "Aurélio Buta",
  "club": "Eintracht Francfort",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/qw6xi31797957540.png": {
  "joueur": "Branco van den Boomen",
  "club": "Ajax",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/qwkncg1764089685.png": {
  "joueur": "Leonardo Spinazzola",
  "club": "Naples",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/qz3uhn1769180447.png": {
  "joueur": "Valeriy Gromyko",
  "club": "Kairat Almaty",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/qze6fk1797508668.png": {
  "joueur": "Angel Gomes",
  "club": "Marseille",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/r2mb601795432211.png": {
  "joueur": "Benjamin Pavard",
  "club": "Inter Milan",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/r3v92q1674645446.png": {
  "joueur": "Mislav Oršić",
  "club": "Pafos FC",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/r4vx6b1756408807.png": {
  "joueur": "Michael Olise",
  "club": "Bayern Munich",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/rbijya1764608918.png": {
  "joueur": "Paul Wanner",
  "club": "PSV Eindhoven",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/rcdx6p1762889367.png": {
  "joueur": "Arnau Tenas",
  "club": "Villarreal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/rdlbe71717536148.png": {
  "joueur": "Berkan Kutlu",
  "club": "Galatasaray",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/rexihi1586766270.png": {
  "joueur": "José Mário dos Santos Mourinho Félix",
  "club": "Benfica",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/rhyyig1768854274.png": {
  "joueur": "İlkay Gündoğan",
  "club": "Galatasaray",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/rk8zgx1766238276.png": {
  "joueur": "Kassoum Ouattara",
  "club": "Monaco",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/rl2w191759225532.png": {
  "joueur": "Dušan Vlahović",
  "club": "Juventus",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/rmxhng1794947188.png": {
  "joueur": "Giuliano Simeone",
  "club": "Atlético de Madrid",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/rpjvit1788591636.png": {
  "joueur": "Conor Bradley",
  "club": "Liverpool",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/rquw171780063280.png": {
  "joueur": "Arda Ünyay",
  "club": "Galatasaray",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/rux5hi1789397105.png": {
  "joueur": "Xavi Simons",
  "club": "Tottenham",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/rwwlzp1769177840.png": {
  "joueur": "Gabriel Sara",
  "club": "Galatasaray",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/rxp47m1795555220.png": {
  "joueur": "Franco Mastantuono",
  "club": "Real Madrid",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/ry4wy41797441011.png": {
  "joueur": "Ansu Fati",
  "club": "Monaco",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/rzodco1793651022.png": {
  "joueur": "Levi Colwill",
  "club": "Chelsea",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/s2e3731796395798.png": {
  "joueur": "Henok Teklab",
  "club": "Union Saint-Gilloise",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/s4apzi1615723073.png": {
  "joueur": "Edson Arantes do Nascimento",
  "club": "Santos",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/s8sr041769181767.png": {
  "joueur": "Patrick Berg",
  "club": "Bodø/Glimt",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/s9hzoh1725611346.png": {
  "joueur": "Dani Olmo",
  "club": "FC Barcelone",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/s9kuam1762288353.png": {
  "joueur": "Giovanni Di Lorenzo",
  "club": "Naples",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/sbkth71795034029.png": {
  "joueur": "Juan Jesus",
  "club": "Naples",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/scatlh1794589798.png": {
  "joueur": "Andoni Gorosabel",
  "club": "Athletic Bilbao",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/scl5lc1769177813.png": {
  "joueur": "Mario Lemina",
  "club": "Galatasaray",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/sdtpui1789128444.png": {
  "joueur": "Malick Thiaw",
  "club": "Newcastle",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/sfrp5w1750441360.png": {
  "joueur": "Gabri Veiga",
  "club": "Villarreal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/skh5qz1795107414.png": {
  "joueur": "Kian Fitz-Jim",
  "club": "Ajax",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/sktr381789397763.png": {
  "joueur": "James Maddison",
  "club": "Tottenham",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/sl0jw01795431904.png": {
  "joueur": "Alessandro Bastoni",
  "club": "Inter Milan",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/sm2mer1788591332.png": {
  "joueur": "Trey Nyoni",
  "club": "Liverpool",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/spo0qz1762288279.png": {
  "joueur": "Stanislav Lobotka",
  "club": "Naples",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/sss0ke1788607029.png": {
  "joueur": "Riccardo Calafiori",
  "club": "Arsenal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/su984y1762289118.png": {
  "joueur": "Daniel Podence",
  "club": "Olympiacos",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/sxc6xa1762889036.png": {
  "joueur": "Daniel Parejo",
  "club": "Villarreal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/sytvxb1777628161.png": {
  "joueur": "Tomás Palacios",
  "club": "Inter Milan",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/t5glmm1742483870.png": {
  "joueur": "Viktor Claesson",
  "club": "FC Copenhague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/t5jg971788528301.png": {
  "joueur": "Alejandro Balde",
  "club": "FC Barcelone",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/t92i6n1793388503.png": {
  "joueur": "Alejandro Rego",
  "club": "Athletic Bilbao",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/t9xanl1764594932.png": {
  "joueur": "Matěj Kovář",
  "club": "PSV Eindhoven",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/tc6lcf1789120127.png": {
  "joueur": "Andrey Santos",
  "club": "Chelsea",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/te4cql1702045450.png": {
  "joueur": "Ola Brynhildsen",
  "club": "Bodø/Glimt",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/teyanm1788606898.png": {
  "joueur": "Viktor Gyökeres",
  "club": "Arsenal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/tf13g91789128149.png": {
  "joueur": "Nick Pope",
  "club": "Newcastle",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/tfowak1726948262.png": {
  "joueur": "Davy Klaassen",
  "club": "Ajax",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/thm1iv1795638619.png": {
  "joueur": "Raoul Bellanova",
  "club": "Atalanta",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/tia4oq1762888798.png": {
  "joueur": "Logan Costa",
  "club": "Villarreal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/tiqhh41762288400.png": {
  "joueur": "Antoine Griezmann",
  "club": "Atlético de Madrid",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/tlsbie1796823026.png": {
  "joueur": "Ross Sykes",
  "club": "Union Saint-Gilloise",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/tmtas31789117560.png": {
  "joueur": "Rúben Dias",
  "club": "Manchester City",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/to278z1788607039.png": {
  "joueur": "Martín Zubimendi",
  "club": "Arsenal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/tszmsw1758216058.png": {
  "joueur": "Richard Ríos",
  "club": "Benfica",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/tulqq91756408991.png": {
  "joueur": "Jonas Urbig",
  "club": "Bayern Munich",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/ty4duh1762889321.png": {
  "joueur": "Ayoze Pérez",
  "club": "Villarreal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/tynei31768321729.png": {
  "joueur": "Pau Cubarsí",
  "club": "FC Barcelone",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/u2opeo1766153155.png": {
  "joueur": "Pol Lirola",
  "club": "Marseille",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/u378i21715943934.png": {
  "joueur": "Jindřich Staněk",
  "club": "Slavia Prague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/u3gj2k1762888971.png": {
  "joueur": "Santiago Mouriño",
  "club": "Villarreal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/u47um61789397682.png": {
  "joueur": "Rodrigo Bentancur",
  "club": "Tottenham",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/u4wyov1789125014.png": {
  "joueur": "João Virgínia",
  "club": "Sporting CP",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/u5gqic1748682723.png": {
  "joueur": "Yoram Zague",
  "club": "FC Copenhague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/u91au61586868506.png": {
  "joueur": "Ronaldo de Assis Moreira",
  "club": "FC Barcelone",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/u9bi5v1788879132.png": {
  "joueur": "Brennan Johnson",
  "club": "Tottenham",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/u9j8ug1795432286.png": {
  "joueur": "John Stones",
  "club": "Manchester City",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/u9k3on1793985175.png": {
  "joueur": "Giorgi Kochorashvili",
  "club": "Sporting CP",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/ua3h641674560723.png": {
  "joueur": "Ayman Azhil",
  "club": "Borussia Dortmund",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/ucqzx51789120947.png": {
  "joueur": "Marcus Rashford",
  "club": "FC Barcelone",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/udq0so1756416089.png": {
  "joueur": "Manuel Neuer",
  "club": "Bayern Munich",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/udrnjv1762288198.png": {
  "joueur": "Miguel Gutiérrez",
  "club": "Naples",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/ue7gar1797441225.png": {
  "joueur": "Vanderson",
  "club": "Monaco",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/ugefdc1766153397.png": {
  "joueur": "Bilal Nadir",
  "club": "Marseille",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/uk61mq1796127277.png": {
  "joueur": "Hugo Siquet",
  "club": "Club Bruges",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/ummq671788551244.png": {
  "joueur": "Dominik Szoboszlai",
  "club": "Liverpool",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/uncf0f1769178149.png": {
  "joueur": "Abdülkerim Bardakcı",
  "club": "Galatasaray",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/unnt3z1756409086.png": {
  "joueur": "Serge Gnabry",
  "club": "Bayern Munich",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/uq61lq1762288890.png": {
  "joueur": "Ayoub El Kaabi",
  "club": "Olympiacos",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/ur13p11741292728.png": {
  "joueur": "João Rego",
  "club": "Benfica",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/utfwkg1767634361.png": {
  "joueur": "Bjorn Meijer",
  "club": "Club Bruges",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/uuq15d1796069169.png": {
  "joueur": "Yann Lienard",
  "club": "Monaco",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/uusbg41769181702.png": {
  "joueur": "Sondre Brunstad Fet",
  "club": "Bodø/Glimt",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/ux4qf31789124894.png": {
  "joueur": "John Ruddy",
  "club": "Newcastle",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/uyv6u11795638863.png": {
  "joueur": "Charles De Ketelaere",
  "club": "Atalanta",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/v0va781797441210.png": {
  "joueur": "Jordan Teze",
  "club": "Monaco",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/v19i6l1795613212.png": {
  "joueur": "Robert Sánchez",
  "club": "Chelsea",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/v1ijg61788607059.png": {
  "joueur": "Declan Rice",
  "club": "Arsenal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/v298851606327825.png": {
  "joueur": "Diego Armando Maradona",
  "club": "Naples",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/v30fvr1764608938.png": {
  "joueur": "Mauro Júnior",
  "club": "PSV Eindhoven",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/v3ffze1769180603.png": {
  "joueur": "Aleksandr Martynovich",
  "club": "Kairat Almaty",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/v3ptg81759497926.png": {
  "joueur": "Kō Itakura",
  "club": "Ajax",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/v6r6dh1789397617.png": {
  "joueur": "Sandro Tonali",
  "club": "Newcastle",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/v6s3j31762289013.png": {
  "joueur": "Panagiotis Retsos",
  "club": "Olympiacos",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/v8igd21795364513.png": {
  "joueur": "Nick Woltemade",
  "club": "Newcastle",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/v8rdbx1788606926.png": {
  "joueur": "Noni Madueke",
  "club": "Arsenal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/v9ajfw1610903668.png": {
  "joueur": "Tarik Elyounoussi",
  "club": "FC Copenhague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/va86nq1796835586.png": {
  "joueur": "Ousseynou Niang",
  "club": "Union Saint-Gilloise",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/vabjep1681328214.png": {
  "joueur": "Fredrik Aursnes",
  "club": "Benfica",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/vbd34a1794914412.png": {
  "joueur": "Couhaib Driouech",
  "club": "PSV Eindhoven",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/vbfu111762962744.png": {
  "joueur": "Lucas Vázquez",
  "club": "Bayer Leverkusen",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/vbkv611756416067.png": {
  "joueur": "Jamal Musiala",
  "club": "Bayern Munich",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/vfjd0w1750315193.png": {
  "joueur": "Luis Suárez",
  "club": "Sporting CP",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/vg6w3v1758216092.png": {
  "joueur": "Enzo Barrenechea",
  "club": "Benfica",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/vh48up1795364547.png": {
  "joueur": "Edon Zhegrova",
  "club": "Juventus",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/vlvhj31762962673.png": {
  "joueur": "Eliesse Ben Seghir",
  "club": "Bayer Leverkusen",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/vmohs21795264691.png": {
  "joueur": "Luca Marianucci",
  "club": "Naples",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/vnfiwh1797253368.png": {
  "joueur": "Mikkel Bro Hansen",
  "club": "Bodø/Glimt",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/vqql121759839767.png": {
  "joueur": "Yarek Gasiorowski",
  "club": "PSV Eindhoven",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/vrahkc1793387931.png": {
  "joueur": "Maroan Sannadi",
  "club": "Athletic Bilbao",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/vri4zw1756326279.png": {
  "joueur": "Gregor Kobel",
  "club": "Borussia Dortmund",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/vt1f141788113742.png": {
  "joueur": "Eduardo Camavinga",
  "club": "Real Madrid",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/vtrddu1785612817.png": {
  "joueur": "Robert Lewandowski",
  "club": "FC Barcelone",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/vuccuv1795364096.png": {
  "joueur": "Andrea Cambiaso",
  "club": "Juventus",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/vv3lp21795612979.png": {
  "joueur": "Willy Kambwala",
  "club": "Villarreal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/vwhs941610707746.png": {
  "joueur": "Brede Moe",
  "club": "Bodø/Glimt",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/vy4wa71796823070.png": {
  "joueur": "Adem Zorgane",
  "club": "Union Saint-Gilloise",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/vybgyj1788551101.png": {
  "joueur": "Milos Kerkez",
  "club": "Liverpool",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/w4a9xn1797508926.png": {
  "joueur": "Emerson Palmieri",
  "club": "Marseille",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/w4anq41787690198.png": {
  "joueur": "Jorrel Hato",
  "club": "Chelsea",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/w5ilco1717534510.png": {
  "joueur": "Mauro Icardi",
  "club": "Galatasaray",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/w5p8eo1788111831.png": {
  "joueur": "Thibaut Courtois",
  "club": "Real Madrid",
  "source": "TheSportsDB",
  "creativeCommons": "No",
  "fiche": "https://www.thesportsdb.com/player/34145514",
  "verifiee": false
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/w5rtn91769181392.png": {
  "joueur": "Jostein Gundersen",
  "club": "Bodø/Glimt",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/w94spe1726510018.png": {
  "joueur": "Raphinha",
  "club": "FC Barcelone",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/wazbxu1742484971.png": {
  "joueur": "Andreas Cornelius",
  "club": "FC Copenhague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/wcfy4w1788699948.png": {
  "joueur": "Pascal Groß",
  "club": "Borussia Dortmund",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/wcwwz11796127260.png": {
  "joueur": "Joaquin Seys",
  "club": "Club Bruges",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/we85c01756416147.png": {
  "joueur": "Sven Ulreich",
  "club": "Bayern Munich",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/weqyzh1742467871.png": {
  "joueur": "Lukas Lerager",
  "club": "FC Copenhague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/wf09hz1793826733.png": {
  "joueur": "Roberto De Zerbi",
  "club": "Marseille",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/wfep8o1756316392.png": {
  "joueur": "Jarell Quansah",
  "club": "Bayer Leverkusen",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/wg0pod1772033492.png": {
  "joueur": "Ademola Lookman",
  "club": "Atalanta",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/wiqr8v1663241197.png": {
  "joueur": "Matheus Reis",
  "club": "Sporting CP",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/wjok7s1764608972.png": {
  "joueur": "Jerdy Schouten",
  "club": "PSV Eindhoven",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/wke0hn1794950616.png": {
  "joueur": "Álex Padilla",
  "club": "Athletic Bilbao",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/wleh401682680225.png": {
  "joueur": "Gabriel Pereira",
  "club": "FC Copenhague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/wlknhg1796390772.png": {
  "joueur": "Don-Angelo Konadu",
  "club": "Ajax",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/wm6np51768321476.png": {
  "joueur": "Marc Bernal",
  "club": "FC Barcelone",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/wp2ern1695308880.png": {
  "joueur": "Calvin Ramsay",
  "club": "Liverpool",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/wqaxi41789117883.png": {
  "joueur": "Rayan Cherki",
  "club": "Manchester City",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/wsjd1h1797251299.png": {
  "joueur": "Thilo Kehrer",
  "club": "Monaco",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/wti41r1762962575.png": {
  "joueur": "Equi Fernández",
  "club": "Bayer Leverkusen",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/wtsqsy1424913997.png": {
  "joueur": "Ricardo Esgaio",
  "club": "Sporting CP",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/wxr6d31795643292.png": {
  "joueur": "Gonçalo Ramos",
  "club": "Paris Saint-Germain",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/wy4ir01796127174.png": {
  "joueur": "Wisdom Mike",
  "club": "Bayern Munich",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/wz75qi1789397632.png": {
  "joueur": "Wilson Odobert",
  "club": "Tottenham",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/x1wub91762290869.png": {
  "joueur": "Fotis Ioannidis",
  "club": "Sporting CP",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/x4vrt41793388615.png": {
  "joueur": "Yeray Álvarez",
  "club": "Athletic Bilbao",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/x5czue1788551058.png": {
  "joueur": "Alexander Isak",
  "club": "Liverpool",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/x649bv1795639151.png": {
  "joueur": "Kamaldeen Sulemana",
  "club": "Atalanta",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/x665lb1606483660.png": {
  "joueur": "Andrea Pirlo",
  "club": "Milan AC",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/x6h4q61625193426.png": {
  "joueur": "Fabijan Buntić",
  "club": "Qarabağ",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/x8tfoh1762290645.png": {
  "joueur": "João Simões",
  "club": "Sporting CP",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/x9is0o1794689223.png": {
  "joueur": "Álex Grimaldo",
  "club": "Bayer Leverkusen",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/xa2unw1787690252.png": {
  "joueur": "Malo Gusto",
  "club": "Chelsea",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/xbi5721794950588.png": {
  "joueur": "Aymeric Laporte",
  "club": "Athletic Bilbao",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/xe3hcc1787490788.png": {
  "joueur": "Aurèle Amenda",
  "club": "Eintracht Francfort",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/xeui221762889301.png": {
  "joueur": "Nicolas Pépé",
  "club": "Villarreal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/xfd4pv1797508910.png": {
  "joueur": "Igor Paixão",
  "club": "Marseille",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/xfp62x1762292009.png": {
  "joueur": "Jakub Markovič",
  "club": "Slavia Prague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/xiec991797441094.png": {
  "joueur": "Christian Mawissa",
  "club": "Monaco",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/xj6j4o1788592263.png": {
  "joueur": "Alisson Becker",
  "club": "Liverpool",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/xl7myb1788606866.png": {
  "joueur": "Kepa Arrizabalaga",
  "club": "Arsenal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/xlp81e1716408284.png": {
  "joueur": "Zeno Debast",
  "club": "Sporting CP",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/xmhafw1764595238.png": {
  "joueur": "Ricardo Pepi",
  "club": "PSV Eindhoven",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/xn1lxc1756315789.png": {
  "joueur": "Janis Blaswich",
  "club": "Bayer Leverkusen",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/xnxugy1789382761.png": {
  "joueur": "Kevin Danso",
  "club": "Tottenham",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/xo4fdb1788112164.png": {
  "joueur": "Éder Militão",
  "club": "Real Madrid",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/xo9i2p1795835824.png": {
  "joueur": "Alexis Kalogeropoulos",
  "club": "Olympiacos",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/xofdjl1797440918.png": {
  "joueur": "Paris Brunner",
  "club": "Monaco",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/xsndja1669548676.png": {
  "joueur": "Alexandros Paschalakis",
  "club": "Olympiacos",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/xtinah1756409179.png": {
  "joueur": "Leon Klanac",
  "club": "Bayern Munich",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/xunm0h1788690147.png": {
  "joueur": "Costinha",
  "club": "Olympiacos",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/xus0gs1787690603.png": {
  "joueur": "Geovany Quenda",
  "club": "Sporting CP",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/xv5fxg1762289042.png": {
  "joueur": "Chiquinho",
  "club": "Olympiacos",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/xws7s21795639085.png": {
  "joueur": "Giorgio Scalvini",
  "club": "Atalanta",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/xxb0e11794688848.png": {
  "joueur": "Pierre-Emerick Aubameyang",
  "club": "Marseille",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/xzkvsm1788591958.png": {
  "joueur": "Federico Chiesa",
  "club": "Liverpool",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/xzqmrd1765551900.png": {
  "joueur": "Rasmus Falk",
  "club": "FC Copenhague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/xzyhwj1795364276.png": {
  "joueur": "Manuel Locatelli",
  "club": "Juventus",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/y115691795364476.png": {
  "joueur": "Marcus Thuram",
  "club": "Inter Milan",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/y2l0lx1557831514.png": {
  "joueur": "Vincent Jean Mpoy Kompany",
  "club": "Bayern Munich",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/y35v6i1797106324.png": {
  "joueur": "Vitinha",
  "club": "Paris Saint-Germain",
  "source": "TheSportsDB",
  "creativeCommons": "Yes",
  "auteur": "Bryan Berlin",
  "licence": "CC BY-SA 4.0",
  "attribution": "By Bryan Berlin - Own work, CC BY-SA 4.0, https://commons.wikimedia.org/w/index.php?curid=193151859",
  "fiche": "https://www.thesportsdb.com/player/34173911",
  "verifiee": true
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/y3a12c1758216964.png": {
  "joueur": "Georgiy Sudakov",
  "club": "Benfica",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/y3bmxs1756316512.png": {
  "joueur": "Edmond Tapsoba",
  "club": "Bayer Leverkusen",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/y3v9pn1586766552.png": {
  "joueur": "Edward John Frank Howe",
  "club": "Newcastle",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/y4kk4r1702558909.png": {
  "joueur": "Anders Klynge",
  "club": "Bodø/Glimt",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/y4mua11615720110.png": {
  "joueur": "Marcel van Basten",
  "club": "Milan AC",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/y654101764609008.png": {
  "joueur": "Guus Til",
  "club": "PSV Eindhoven",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/y6c2pt1750491272.png": {
  "joueur": "Jonathan Tah",
  "club": "Bayern Munich",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/y7zvkb1762291858.png": {
  "joueur": "Tomáš Chorý",
  "club": "Slavia Prague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/y81fb11769177306.png": {
  "joueur": "Eren Elmalı",
  "club": "Galatasaray",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/y82eiw1789128342.png": {
  "joueur": "Yoane Wissa",
  "club": "Newcastle",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/y98v5j1788691312.png": {
  "joueur": "Matt O'Riley",
  "club": "Marseille",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/ye5uxo1795639316.png": {
  "joueur": "Nicola Zalewski",
  "club": "Atalanta",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/ye6tv41788113953.png": {
  "joueur": "Arda Güler",
  "club": "Real Madrid",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/yig4r51788606695.png": {
  "joueur": "Piero Hincapié",
  "club": "Arsenal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/ymnhnt1796822919.png": {
  "joueur": "Louis Patris",
  "club": "Union Saint-Gilloise",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/ynkck21768321682.png": {
  "joueur": "Andreas Christensen",
  "club": "FC Barcelone",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/yr2b0a1796395502.png": {
  "joueur": "Dani van den Heuvel",
  "club": "Club Bruges",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/yrsdlp1769177666.png": {
  "joueur": "Ahmed Kutucu",
  "club": "Galatasaray",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/ytdm1g1762888910.png": {
  "joueur": "Georges Mikautadze",
  "club": "Villarreal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/ytwbcx1742471881.png": {
  "joueur": "Elias Achouri",
  "club": "FC Copenhague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/ywkvv41764595295.png": {
  "joueur": "Ivan Perišić",
  "club": "PSV Eindhoven",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/yxvjpo1768228542.png": {
  "joueur": "Freddie Woodman",
  "club": "Liverpool",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/z20rb31762976094.png": {
  "joueur": "Timothy Chandler",
  "club": "Eintracht Francfort",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/z5o9zt1788114155.png": {
  "joueur": "Vinícius Júnior",
  "club": "Real Madrid",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/z5sfyp1756326052.png": {
  "joueur": "Ramy Bensebaini",
  "club": "Borussia Dortmund",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/z5z6bl1767980516.png": {
  "joueur": "Isaac Babadi",
  "club": "PSV Eindhoven",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/z65vuy1605086519.png": {
  "joueur": "Rúben Vezo",
  "club": "Olympiacos",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/z6rj361795264594.png": {
  "joueur": "Benoît Badiashile",
  "club": "Chelsea",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/z7mcxd1756315983.png": {
  "joueur": "Jonas Hofmann",
  "club": "Bayer Leverkusen",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/z9p6o71795639066.png": {
  "joueur": "Lazar Samardžić",
  "club": "Atalanta",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/zbj6kl1796633073.png": {
  "joueur": "Sacha Boey",
  "club": "Bayern Munich",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/zbsia51762287603.png": {
  "joueur": "Ansgar Knauff",
  "club": "Eintracht Francfort",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/zfv07e1788114024.png": {
  "joueur": "Bernardo Silva",
  "club": "Manchester City",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/zfxtjv1756316702.png": {
  "joueur": "Patrik Schick",
  "club": "Bayer Leverkusen",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/zgacyt1794920696.png": {
  "joueur": "Álex Baena",
  "club": "Atlético de Madrid",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/zgpndt1795431889.png": {
  "joueur": "Nicolo Barella",
  "club": "Inter Milan",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/zhgvo81787491719.png": {
  "joueur": "Konstantinos Tzolakis",
  "club": "Olympiacos",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/zhs8151762287564.png": {
  "joueur": "Ellyes Skhiri",
  "club": "Eintracht Francfort",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/zk4tlx1762344244.png": {
  "joueur": "Oscar Dorley",
  "club": "Slavia Prague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/zk8mws1797106303.png": {
  "joueur": "Ferran Torres",
  "club": "FC Barcelone",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/zlf1nv1608647679.png": {
  "joueur": "Lukáš Zima",
  "club": "Slavia Prague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/zo3qz61789128768.png": {
  "joueur": "Amar Dedić",
  "club": "Benfica",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/zpgtol1797508761.png": {
  "joueur": "Geoffrey Kondogbia",
  "club": "Marseille",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/zr9yx71794687637.png": {
  "joueur": "Marc Casadó",
  "club": "FC Barcelone",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/zu3zax1795625717.png": {
  "joueur": "Matteo Darmian",
  "club": "Inter Milan",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/zwfgmo1769177983.png": {
  "joueur": "Wilfried Singo",
  "club": "Galatasaray",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/zxp72a1788550464.png": {
  "joueur": "Ronald Araújo",
  "club": "FC Barcelone",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/cutout/zycoe91701177966.png": {
  "joueur": "Roman Yaremchuk",
  "club": "Olympiacos",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/render/30a21v1659776719.png": {
  "joueur": "Nuno Mendes",
  "club": "Paris Saint-Germain",
  "source": "TheSportsDB",
  "creativeCommons": "Yes",
  "licence": "Creative Commons (variante non précisée par TheSportsDB)",
  "fiche": "https://www.thesportsdb.com/player/34178483",
  "verifiee": true
 },
 "https://r2.thesportsdb.com/images/media/player/render/h9bd261609697470.png": {
  "joueur": "William Saliba",
  "club": "Arsenal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/00ef67d4eca0179bcf6389bbb3f8bff3.jpg/medium": {
  "joueur": "Milos Kerkez",
  "club": "Liverpool",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/01g3a01509973757.jpg/medium": {
  "joueur": "Pierre-Emile Højbjerg",
  "club": "Marseille",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/03tpm61779407988.jpg/medium": {
  "joueur": "Fredrik Bjørkan",
  "club": "Bodø/Glimt",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/0495f90fcee86ebb06f266902364a553.jpg/medium": {
  "joueur": "Ryan Gravenberch",
  "club": "Liverpool",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/04fc06fe6b95e8593998a230bd7bedb4.jpg/medium": {
  "joueur": "Marcus Thuram",
  "club": "Inter Milan",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/04qmar1660764876.jpg/medium": {
  "joueur": "Ivan Perišić",
  "club": "PSV Eindhoven",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/082ae36a269339c02ae0e8faae173814.jpg/medium": {
  "joueur": "Lloyd Kelly",
  "club": "Juventus",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/08afdb442308d1af2edf191fde645cea.jpg/medium": {
  "joueur": "Henrikh Mkhitaryan",
  "club": "Inter Milan",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/0b1a53a79dfb0ae8b0892e4470eb5e85.jpg/medium": {
  "joueur": "Tajon Buchanan",
  "club": "Villarreal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/0cadc39f68c3286b12ff0e04f242ff0d.jpg/medium": {
  "joueur": "Joel Ordóñez",
  "club": "Club Bruges",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/0dt8kc1699132653.jpg/medium": {
  "joueur": "Gabri Veiga",
  "club": "Villarreal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/0ea711658856cafea74b5cef21a84708.jpg/medium": {
  "joueur": "Manuel Neuer",
  "club": "Bayern Munich",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/0eb77733fcc3ff031baa3b8ff8b35094.jpg/medium": {
  "joueur": "Nick Woltemade",
  "club": "Newcastle",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/0fjxro1779386059.jpg/medium": {
  "joueur": "Jonathan Tah",
  "club": "Bayern Munich",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/0p7ekk1660764614.jpg/medium": {
  "joueur": "Alphonso Davies",
  "club": "Bayern Munich",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/0saeov1771265107.jpg/medium": {
  "joueur": "Arda Güler",
  "club": "Real Madrid",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/0t3h3g1771428153.jpg/medium": {
  "joueur": "Robert Sánchez",
  "club": "Chelsea",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/0w9up71770542636.jpg/medium": {
  "joueur": "Harry Kane",
  "club": "Bayern Munich",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/0wmmen1771427233.jpg/medium": {
  "joueur": "Estêvão",
  "club": "Chelsea",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/14b1a678aea5e8158886aa0823c7711b.jpg/medium": {
  "joueur": "Kō Itakura",
  "club": "Ajax",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/14kuzy1771260047.jpg/medium": {
  "joueur": "Raphinha",
  "club": "FC Barcelone",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/151b9243a65247b996eb533bb6d79192.jpg/medium": {
  "joueur": "Manuel Locatelli",
  "club": "Juventus",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/16xv6e1770796369.jpg/medium": {
  "joueur": "Sven Botman",
  "club": "Newcastle",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/17160a8e4190788bf4c02927cddd76cc.jpg/medium": {
  "joueur": "Cristian Romero",
  "club": "Tottenham",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/174cfe85156e9a42458700f2c7debf7e.jpg/medium": {
  "joueur": "Omar Marmoush",
  "club": "Manchester City",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/1aaeae0f7d00745c0c3f9c8bd28dd4e6.jpg/medium": {
  "joueur": "Vanja Milinković-Savić",
  "club": "Naples",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/1ad574ce3a525aad3dc2487a4c76aeda.jpg/medium": {
  "joueur": "Morten Hjulmand",
  "club": "Sporting CP",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/1fb3834b33c833c287ce5abd9df13b7f.jpg/medium": {
  "joueur": "Pierre Kalulu",
  "club": "Juventus",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/1ogy3i1771254580.jpg/medium": {
  "joueur": "Robert Lewandowski",
  "club": "FC Barcelone",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/1p70ww1795714165.jpg/medium": {
  "joueur": "Raul Moro",
  "club": "Ajax",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/1v8m0c1584096441.jpg/medium": {
  "joueur": "Mason Greenwood",
  "club": "Marseille",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/1xzeaw1779407454.jpg/medium": {
  "joueur": "Fredrik Aursnes",
  "club": "Benfica",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/2567d91762291432.jpg/medium": {
  "joueur": "Fredrik Sjøvold",
  "club": "Bodø/Glimt",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/274dbde24814ad09a7943b8d33bd6a13.jpg/medium": {
  "joueur": "Anthony Elanga",
  "club": "Newcastle",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/280baad71e5b65024b474db07e5843e1.jpg/medium": {
  "joueur": "Rui Silva",
  "club": "Sporting CP",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/299a09ebf5ed56ac72c0995978cce634.jpg/medium": {
  "joueur": "Florian Wirtz",
  "club": "Liverpool",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/2e0fcd1f6ad95d518e67464cf9442a4e.jpg/medium": {
  "joueur": "Elye Wahi",
  "club": "Eintracht Francfort",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/2e8a35a8a22756d334f020f380827e08.jpg/medium": {
  "joueur": "Viktor Gyökeres",
  "club": "Arsenal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/2hjwcz1785328531.jpg/medium": {
  "joueur": "Marc Cucurella",
  "club": "Chelsea",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/2ifcru1608328572.jpg/medium": {
  "joueur": "Loïc Badé",
  "club": "Bayer Leverkusen",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/2nvdbm1786385334.jpg/medium": {
  "joueur": "Martín Zubimendi",
  "club": "Arsenal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/2ow8y31570029949.jpg": {
  "joueur": "Haitam Aleesami",
  "club": "Bodø/Glimt",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/2rpez61786385788.jpg/medium": {
  "joueur": "Pedri",
  "club": "FC Barcelone",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/2w39ps1778803599.jpg/medium": {
  "joueur": "Ousmane Dembélé",
  "club": "Paris Saint-Germain",
  "source": "TheSportsDB",
  "creativeCommons": "No",
  "fiche": "https://www.thesportsdb.com/player/34161375",
  "verifiee": false,
  "note": "URL absente de la fiche actuelle du joueur"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/2wmlq91741808436.jpg/medium": {
  "joueur": "Can Uzun",
  "club": "Eintracht Francfort",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/3019e2ccb541216bc94136fc6c5edee2.jpg/medium": {
  "joueur": "Marten de Roon",
  "club": "Atalanta",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/313453e7ffb4f7eb75433d004beeea5c.jpg/medium": {
  "joueur": "Lautaro Martínez",
  "club": "Inter Milan",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/3167381f245cfa148cdefa2d9189fc42.jpg/medium": {
  "joueur": "Nico Williams",
  "club": "Athletic Bilbao",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/31e8921793966582.jpg/medium": {
  "joueur": "João Correia",
  "club": "Pafos FC",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/3384dde33d53f43ce3a2ebf592fd6cee.jpg/medium": {
  "joueur": "Gianluca Scamacca",
  "club": "Atalanta",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/34gnml1733515084.jpg/medium": {
  "joueur": "Franjo Ivanović",
  "club": "Benfica",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/354f67947a1d1dd6acec1f14308003e7.jpg/medium": {
  "joueur": "Phil Foden",
  "club": "Manchester City",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/35da01876ea4abdfee5906b1db69ecf6.jpg/medium": {
  "joueur": "Rasmus Kristensen",
  "club": "Eintracht Francfort",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/36798486d3a5cebe7fcac0a54a2a528f.jpg/medium": {
  "joueur": "Cameron Burgess",
  "club": "Union Saint-Gilloise",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/36bbf8aef59247c6714f145dbe49438b.jpg/medium": {
  "joueur": "Oihan Sancet",
  "club": "Athletic Bilbao",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/36hwgb1660764260.jpg/medium": {
  "joueur": "Benjamin Pavard",
  "club": "Inter Milan",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/372b7d1a421738cc08347d4623a1f87c.jpg/medium": {
  "joueur": "Santi Comesaña",
  "club": "Villarreal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/37819efb91d29bfa4a21709361d3f185.jpg/medium": {
  "joueur": "Alexis Mac Allister",
  "club": "Liverpool",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/38ndp21771266409.jpg/medium": {
  "joueur": "Federico Valverde",
  "club": "Real Madrid",
  "source": "TheSportsDB",
  "creativeCommons": "Yes",
  "auteur": "Real Madrid",
  "licence": "CC BY 3.0",
  "attribution": "By Real Madrid - ? Fede Valverde's dream journey: From Peñarol to rising Real Madrid star!, CC BY 3.0, https://commons.wikimedia.org/w/index.php?curid=112533704",
  "fiche": "https://www.thesportsdb.com/player/34164200",
  "verifiee": false,
  "note": "URL absente de la fiche actuelle du joueur"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/39a9bn1586639520.jpg": {
  "joueur": "Johann Georg Friedrich Grim",
  "club": "Ajax",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/3b3e64ed92c414ced3aa53a4c66f4eec.jpg/medium": {
  "joueur": "Matteo Ruggeri",
  "club": "Atlético de Madrid",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/3ba17cc75f81b4a355bf865365af5b6a.jpg/medium": {
  "joueur": "Hugo Larsson",
  "club": "Eintracht Francfort",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/3ea4yl1787491820.jpg/medium": {
  "joueur": "Konstantinos Tzolakis",
  "club": "Olympiacos",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/3sivzv1725066629.jpg/medium": {
  "joueur": "Richard Ríos",
  "club": "Benfica",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/401273421921bf0364dbff0505a5eac6.jpg/medium": {
  "joueur": "Álex Grimaldo",
  "club": "Bayer Leverkusen",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/411b34ba6b61a2013c5221879dffa66a.jpg/medium": {
  "joueur": "Guglielmo Vicario",
  "club": "Tottenham",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/414fca138c38761edfb81f521b7ffdd4.jpg/medium": {
  "joueur": "Georges Mikautadze",
  "club": "Villarreal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/41e4d3186a8866eafe474f3d545b59f2.jpg/medium": {
  "joueur": "Michele Di Gregorio",
  "club": "Juventus",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/42ad756d5791a7aabccf7624fd11ba7c.jpg/medium": {
  "joueur": "Scott McTominay",
  "club": "Naples",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/463f8a1770217760.jpg/medium": {
  "joueur": "João Neves",
  "club": "Paris Saint-Germain",
  "source": "TheSportsDB",
  "creativeCommons": "Yes",
  "auteur": "Bryan Berlin",
  "licence": "CC BY-SA 4.0",
  "attribution": "By Bryan Berlin - Own work, CC BY-SA 4.0, https://commons.wikimedia.org/w/index.php?curid=195645235",
  "fiche": "https://www.thesportsdb.com/player/34217442",
  "verifiee": false,
  "note": "URL absente de la fiche actuelle du joueur"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/477fe8f279727e2b7a0feb69ca8994ee.jpg/medium": {
  "joueur": "Matheus Nunes",
  "club": "Manchester City",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/47ez1d1777986605.jpg/medium": {
  "joueur": "Nəriman Axundzadə",
  "club": "Qarabağ",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/49d815de67a3f9fb20c9a984bbc15dde.jpg/medium": {
  "joueur": "Jeremie Frimpong",
  "club": "Liverpool",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/4b24166567b5701540632c98fb12b8db.jpg/medium": {
  "joueur": "Francisco Conceição",
  "club": "Juventus",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/4bb72994611cce4e1228023074525ac4.jpg/medium": {
  "joueur": "Giovanni Di Lorenzo",
  "club": "Naples",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/4e85a7219515cd7d34f50d59ef0c94cb.jpg/medium": {
  "joueur": "Iñaki Williams",
  "club": "Athletic Bilbao",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/4ea54de559d1835366fa32bed466d891.jpg/medium": {
  "joueur": "Christos Tzolis",
  "club": "Club Bruges",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/4f9com1609169061.jpg/medium": {
  "joueur": "Youssoufa Moukoko",
  "club": "FC Copenhague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/4icmr01597831379.jpg/medium": {
  "joueur": "Francisco Trincão",
  "club": "Sporting CP",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/4m5wz21769332133.jpg/medium": {
  "joueur": "Riccardo Calafiori",
  "club": "Arsenal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/4pr9591702565157.jpg/medium": {
  "joueur": "Matteo Politano",
  "club": "Naples",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/51fffe3e7d222515999a1d8fa9195759.jpg/medium": {
  "joueur": "João Pedro",
  "club": "Chelsea",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/51zta91784803817.jpg/medium": {
  "joueur": "Karim Adeyemi",
  "club": "Borussia Dortmund",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/5392y81578228284.jpg/medium": {
  "joueur": "Patrik Schick",
  "club": "Bayer Leverkusen",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/53b592f270b11380ac907e94faf241f2.jpg/medium": {
  "joueur": "Yarek Gasiorowski",
  "club": "PSV Eindhoven",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/540b0c03a2ea1f1b1a4e6a2c7c259cb1.jpg/medium": {
  "joueur": "James",
  "club": "Chelsea",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/54zonn1779039115.jpg/medium": {
  "joueur": "Thibaut Courtois",
  "club": "Real Madrid",
  "source": "TheSportsDB",
  "creativeCommons": "No",
  "fiche": "https://www.thesportsdb.com/player/34145514",
  "verifiee": false,
  "note": "URL absente de la fiche actuelle du joueur"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/5534ff76b1b884ebebdf0b2911cddb86.jpg/medium": {
  "joueur": "Éderson",
  "club": "Atalanta",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/55dcb01690988705.jpg/medium": {
  "joueur": "İlkay Gündoğan",
  "club": "Galatasaray",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/55ee3e9c078935d0f47a194a27518416.jpg/medium": {
  "joueur": "Charles De Ketelaere",
  "club": "Atalanta",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/57tsel1759567163.jpg/medium": {
  "joueur": "Lukáš Provod",
  "club": "Slavia Prague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/59cm7k1771427301.jpg/medium": {
  "joueur": "Enzo Fernández",
  "club": "Chelsea",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/5e4da830a957be3d49306d6fb2477a74.jpg/medium": {
  "joueur": "Aymeric Laporte",
  "club": "Athletic Bilbao",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/5eb08c5aa5c9afd0d923242c5b75a3e4.jpg/medium": {
  "joueur": "Noa Lang",
  "club": "Naples",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/5g8b851701348438.jpg/medium": {
  "joueur": "Abdülkerim Bardakcı",
  "club": "Galatasaray",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/5rm3ec1788689921.jpg/medium": {
  "joueur": "Costinha",
  "club": "Olympiacos",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/5wv1ys1786386239.jpg/medium": {
  "joueur": "Fabián Ruiz",
  "club": "Paris Saint-Germain",
  "source": "TheSportsDB",
  "creativeCommons": "Yes",
  "auteur": "Bryan Berlin",
  "licence": "CC BY-SA 4.0",
  "attribution": "By Bryan Berlin - Own work, CC BY-SA 4.0, https://commons.wikimedia.org/w/index.php?curid=196187949",
  "fiche": "https://www.thesportsdb.com/player/34163617",
  "verifiee": false,
  "note": "URL absente de la fiche actuelle du joueur"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/61564a31c3caca60168239126f22d342.jpg/medium": {
  "joueur": "Gleison Bremer",
  "club": "Juventus",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/6172f43ca39cbd1faeb7eb398f995074.jpg/medium": {
  "joueur": "Anton Gaaei",
  "club": "Ajax",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/624568686f20bbce6bfd1b65b265d52d.jpg/medium": {
  "joueur": "Youri Baas",
  "club": "Ajax",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/62ca07f64d329017b36b2c8611945086.jpg/medium": {
  "joueur": "Marco Carnesecchi",
  "club": "Atalanta",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/6467d664040358aea58325d5bf4bedfc.jpg/medium": {
  "joueur": "Vítězslav Jaroš",
  "club": "Ajax",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/692b0bac7c0291e77d28c3088b5166e2.jpg/medium": {
  "joueur": "Stanislav Lobotka",
  "club": "Naples",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/6a81244148a938aafb7a8c330a1db295.jpg/medium": {
  "joueur": "Hans Vanaken",
  "club": "Club Bruges",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/6b6irg1702564420.jpg/medium": {
  "joueur": "Rasmus Falk",
  "club": "FC Copenhague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/6flxn41610363303.jpg/medium": {
  "joueur": "Amir Rrahmani",
  "club": "Naples",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/6lgcz41759567686.jpg/medium": {
  "joueur": "Jonathan Burkardt",
  "club": "Eintracht Francfort",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/6ovfx71547639839.jpg": {
  "joueur": "Johan Blomberg",
  "club": "Bodø/Glimt",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/6ovfx71547639839.jpg/medium": {
  "joueur": "Johan Blomberg",
  "club": "Bodø/Glimt",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/6sse2z1697465457.jpg/medium": {
  "joueur": "Ryan Flamingo",
  "club": "PSV Eindhoven",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/6vfpwl1679241239.jpg/medium": {
  "joueur": "Igor Paixão",
  "club": "Marseille",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/70f012f7ff4940254467d3c6228e3b1a.jpg/medium": {
  "joueur": "Juan Marcos Foyth",
  "club": "Villarreal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/70imvk1770216646.jpg/medium": {
  "joueur": "Désiré Doué",
  "club": "Paris Saint-Germain",
  "source": "TheSportsDB",
  "creativeCommons": "Yes",
  "auteur": "Bryan Berlin",
  "licence": "CC BY-SA 4.0",
  "attribution": "By Bryan Berlin - Own work, CC BY-SA 4.0, https://commons.wikimedia.org/w/index.php?curid=194368626",
  "fiche": "https://www.thesportsdb.com/player/34200291",
  "verifiee": false,
  "note": "URL absente de la fiche actuelle du joueur"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/72bt1k1767633848.jpg/medium": {
  "joueur": "Nicolò Tresoldi",
  "club": "Club Bruges",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/735bf551df9ecad8e66236daafa75167.jpg/medium": {
  "joueur": "Leonardo Spinazzola",
  "club": "Naples",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/769103a0c893eef7f445d0fcd8fd8f9e.jpg/medium": {
  "joueur": "Dominik Szoboszlai",
  "club": "Liverpool",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/76fb841941eef37e1b489c4b3c0c1f69.jpg/medium": {
  "joueur": "Nicolas Pépé",
  "club": "Villarreal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/77qzkw1771264102.jpg/medium": {
  "joueur": "Álvaro Carreras",
  "club": "Real Madrid",
  "source": "TheSportsDB",
  "creativeCommons": "Yes",
  "auteur": "Sport Lisboa e Benfica",
  "licence": "CC BY 3.0",
  "attribution": "By Sport Lisboa e Benfica - - CONFERÊNCIA DE IMPRENSA | ANTEVISÃO #SLBATM, CC BY 3.0, https://commons.wikimedia.org/w/index.php?curid=153606973",
  "fiche": "https://www.thesportsdb.com/player/34216135",
  "verifiee": false,
  "note": "URL absente de la fiche actuelle du joueur"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/78w0nk1723488335.jpg/medium": {
  "joueur": "Santiago Mouriño",
  "club": "Villarreal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/7a78217da559383a4dd2bf6f66d38d84.jpg/medium": {
  "joueur": "Marquinhos",
  "club": "Paris Saint-Germain",
  "source": "TheSportsDB",
  "creativeCommons": "Yes",
  "auteur": "Bryan Berlin",
  "licence": "CC BY-SA 4.0",
  "attribution": "By Bryan Berlin - Own work, CC BY-SA 4.0, https://commons.wikimedia.org/w/index.php?curid=194283027",
  "fiche": "https://www.thesportsdb.com/player/34152561",
  "verifiee": false,
  "note": "URL absente de la fiche actuelle du joueur"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/7aag3g1578225981.jpg/medium": {
  "joueur": "Lukas Hradecky",
  "club": "Monaco",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/7bkiu41779382698.jpg/medium": {
  "joueur": "Maximilian Beier",
  "club": "Borussia Dortmund",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/7czcc91765378274.jpg": {
  "joueur": "Liam West",
  "club": "FC Copenhague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/7d709926fdc873ce31c72ad7f6ebe911.jpg/medium": {
  "joueur": "Nico O'Reilly",
  "club": "Manchester City",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/7e9f583562b98fa20e59472a0603a1f2.jpg/medium": {
  "joueur": "Unai Simón",
  "club": "Athletic Bilbao",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/7i1fob1762290308.jpg/medium": {
  "joueur": "Geovany Quenda",
  "club": "Sporting CP",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/7jbg9y1697712464.jpg/medium": {
  "joueur": "Jarell Quansah",
  "club": "Bayer Leverkusen",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/7n6vkm1628845984.jpg/medium": {
  "joueur": "Xavi Simons",
  "club": "Tottenham",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/7r22gx1779383592.jpg/medium": {
  "joueur": "Joshua Kimmich",
  "club": "Bayern Munich",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/7uz0v61544971521.jpg/medium": {
  "joueur": "Denzel Dumfries",
  "club": "Inter Milan",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/7z9c2k1756315185.jpg/medium": {
  "joueur": "Ibrahim Maza",
  "club": "Bayer Leverkusen",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/7zm66z1544985889.jpg/medium": {
  "joueur": "Lucas Torreira",
  "club": "Galatasaray",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/81sef31771265827.jpg/medium": {
  "joueur": "Rodrygo",
  "club": "Real Madrid",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/83a6e62ac0376502e38cb675da668997.jpg/medium": {
  "joueur": "Arthur Theate",
  "club": "Eintracht Francfort",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/86u8g91601458902.jpg/medium": {
  "joueur": "Lukáš Zima",
  "club": "Slavia Prague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/878e1cb0f920a55946bdbe2cd5ac2cfd.jpg/medium": {
  "joueur": "Youri Regeer",
  "club": "Ajax",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/89a34n1717949091.jpg/medium": {
  "joueur": "Tobe Leysen",
  "club": "Union Saint-Gilloise",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/8dh8xp1678567565.jpg/medium": {
  "joueur": "Gorka Guruzeta",
  "club": "Athletic Bilbao",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/8edcfec4b09355f517288fd0d934e19c.jpg/medium": {
  "joueur": "Brandon Mechele",
  "club": "Club Bruges",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/8fdccd0b2dc492f765275a5278242cc0.jpg/medium": {
  "joueur": "Yuri Berchiche",
  "club": "Athletic Bilbao",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/8l56811701091739.jpg/medium": {
  "joueur": "Jesús Areso",
  "club": "Athletic Bilbao",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/8qh7g01765377888.jpg": {
  "joueur": "Jonathan Moalem",
  "club": "FC Copenhague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/8tii5m1679665480.jpg/medium": {
  "joueur": "Michael Zetterer",
  "club": "Eintracht Francfort",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/8xa8o11767631485.jpg/medium": {
  "joueur": "Bjorn Meijer",
  "club": "Club Bruges",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/8zlulc1601324123.jpg": {
  "joueur": "Marko Janković",
  "club": "Qarabağ",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/8zlulc1601324123.jpg/medium": {
  "joueur": "Marko Janković",
  "club": "Qarabağ",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/914e83408eba6d95cf1583505d4ccb90.jpg/medium": {
  "joueur": "Federico Dimarco",
  "club": "Inter Milan",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/9341a2e97f5fa7058603e6ebe38a7321.jpg/medium": {
  "joueur": "Julian Brandt",
  "club": "Borussia Dortmund",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/938acae8771649f3b0611e2edc37ccba.jpg/medium": {
  "joueur": "Mika Godts",
  "club": "Ajax",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/96b2e2c8c96603ea24c8650b2ec2d5c4.jpg/medium": {
  "joueur": "Dastan Satpaev",
  "club": "Kairat Almaty",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/96e485ea6ed67d9f3c325ec5b22619ba.jpg/medium": {
  "joueur": "Thilo Kehrer",
  "club": "Monaco",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/97259692c933ff3aa35725db3beb4cc6.jpg/medium": {
  "joueur": "Levi Colwill",
  "club": "Chelsea",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/972da7d1827921e707f7aab6bf67eba3.jpg/medium": {
  "joueur": "Isak Hien",
  "club": "Atalanta",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/98he2o1578087724.jpg/medium": {
  "joueur": "Mark Flekken",
  "club": "Bayer Leverkusen",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/992351bafc44abc417f562719420a6f8.jpg/medium": {
  "joueur": "Dávid Hancko",
  "club": "Atlético de Madrid",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/9a9suw1717702769.jpg/medium": {
  "joueur": "Samuel Dahl",
  "club": "Benfica",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/9ab0bbeb43dee58294b96fa86ce8b6eb.jpg/medium": {
  "joueur": "Leonardo Balerdi",
  "club": "Marseille",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/9ad5edb28a5a9a460f2d94a042145626.jpg/medium": {
  "joueur": "Kenneth Taylor",
  "club": "Ajax",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/9c2xgh1647861049.jpg/medium": {
  "joueur": "Guus Til",
  "club": "PSV Eindhoven",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/9c6sim1770894215.jpg/medium": {
  "joueur": "Richarlison",
  "club": "Tottenham",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/9c91e81eff18f58940555bc1d72f6462.jpg/medium": {
  "joueur": "Gianluigi Donnarumma",
  "club": "Paris Saint-Germain",
  "source": "TheSportsDB",
  "creativeCommons": "Yes",
  "auteur": "MichaelEmilio",
  "licence": "CC BY 4.0",
  "attribution": "By MichaelEmilio - Own work, CC BY 4.0, https://commons.wikimedia.org/w/index.php?curid=182343383",
  "fiche": "https://www.thesportsdb.com/player/34162303",
  "verifiee": false,
  "note": "URL absente de la fiche actuelle du joueur"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/9d853422ec0f2af2f8edea1e18c57b5c.jpg/medium": {
  "joueur": "Lucas Bergvall",
  "club": "Tottenham",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/9f3e6c803322b45ff9831e1ef9a2d691.jpg/medium": {
  "joueur": "Ansu Fati",
  "club": "Monaco",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/9f63f358a839705b47d49250a083a134.jpg/medium": {
  "joueur": "Joško Gvardiol",
  "club": "Manchester City",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/9fe0tn1720452118.jpg/medium": {
  "joueur": "Virgil van Dijk",
  "club": "Liverpool",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/9kws2w1684833492.jpg/medium": {
  "joueur": "Rúben Dias",
  "club": "Manchester City",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/a0b12b1770218109.jpg/medium": {
  "joueur": "Vitinha",
  "club": "Paris Saint-Germain",
  "source": "TheSportsDB",
  "creativeCommons": "Yes",
  "auteur": "Bryan Berlin",
  "licence": "CC BY-SA 4.0",
  "attribution": "By Bryan Berlin - Own work, CC BY-SA 4.0, https://commons.wikimedia.org/w/index.php?curid=193151859",
  "fiche": "https://www.thesportsdb.com/player/34173911",
  "verifiee": false,
  "note": "URL absente de la fiche actuelle du joueur"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/a1d9d7450889f68454e4c69738047856.jpg/medium": {
  "joueur": "Anan Khalaili",
  "club": "Union Saint-Gilloise",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/a66k1g1778818296.jpg/medium": {
  "joueur": "Dayot Upamecano",
  "club": "Bayern Munich",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/a70d4b7f966657c953a742cc019fca07.jpg/medium": {
  "joueur": "Ellyes Skhiri",
  "club": "Eintracht Francfort",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/adlsne1705918468.jpg/medium": {
  "joueur": "Jurriën Timber",
  "club": "Arsenal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/afa76c1c0394eb7ec74d88867b87c859.jpg/medium": {
  "joueur": "Nicola Zalewski",
  "club": "Atalanta",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/ahg7031786385437.jpg/medium": {
  "joueur": "Pau Cubarsí",
  "club": "FC Barcelone",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/ai0p7z1772140777.jpg/medium": {
  "joueur": "Brennan Johnson",
  "club": "Tottenham",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/ajcdez1779838792.jpg/medium": {
  "joueur": "Nayef Aguerd",
  "club": "Marseille",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/axl31b1769332282.jpg/medium": {
  "joueur": "Bukayo Saka",
  "club": "Arsenal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/ayiq3r1762290798.jpg/medium": {
  "joueur": "Fotis Ioannidis",
  "club": "Sporting CP",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/b075cd1786385273.jpg/medium": {
  "joueur": "Dani Olmo",
  "club": "FC Barcelone",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/b1da40f5c73dbde5fdbac827467bc7fa.jpg/medium": {
  "joueur": "Alessandro Buongiorno",
  "club": "Naples",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/b1e513e2b85f0df5488c51b5b4d88b65.jpg/medium": {
  "joueur": "Ademola Lookman",
  "club": "Atalanta",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/b32gfw1771426837.jpg/medium": {
  "joueur": "Moisés Caicedo",
  "club": "Chelsea",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/b5e926023388370f6989b545b880888b.jpg/medium": {
  "joueur": "Hugo Vetlesen",
  "club": "Club Bruges",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/b6199b56a64d01f0115a024a8127890f.jpg/medium": {
  "joueur": "Alessandro Bastoni",
  "club": "Inter Milan",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/b6919a6eb2ee991fe76d569cd03f5bf7.jpg/medium": {
  "joueur": "Tomáš Chorý",
  "club": "Slavia Prague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/b72c4c43cb6b08bf23e168a8dd7fa752.jpg/medium": {
  "joueur": "Rasmus Højlund",
  "club": "Naples",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/b7eapb1578087942.jpg/medium": {
  "joueur": "Robin Koch",
  "club": "Eintracht Francfort",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/bb1agj1727415216.jpg": {
  "joueur": "Haaland",
  "club": "Manchester City",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/bb1agj1727415216.jpg/medium": {
  "joueur": "Erling Haaland",
  "club": "Manchester City",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/bcd76c9b1f0212a503150f289027caa4.jpg/medium": {
  "joueur": "Raoul Bellanova",
  "club": "Atalanta",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/biplqi1759566450.jpg/medium": {
  "joueur": "Pedro Bicalho",
  "club": "Qarabağ",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/bvjcy91701018881.jpg": {
  "joueur": "Elvin Cəfərquliyev",
  "club": "Qarabağ",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/bvjcy91701018881.jpg/medium": {
  "joueur": "Elvin Cəfərquliyev",
  "club": "Qarabağ",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/c03fov1770823842.jpg/medium": {
  "joueur": "Rodrigo Bentancur",
  "club": "Tottenham",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/c1849ff1050a764ee957fe5d13464a1a.jpg/medium": {
  "joueur": "Bradley Barcola",
  "club": "Paris Saint-Germain",
  "source": "TheSportsDB",
  "creativeCommons": "Yes",
  "auteur": "Bryan Berlin",
  "licence": "CC BY-SA 4.0",
  "attribution": "By Bryan Berlin - Own work, CC BY-SA 4.0, https://commons.wikimedia.org/w/index.php?curid=195787945",
  "fiche": "https://www.thesportsdb.com/player/34197250",
  "verifiee": false,
  "note": "URL absente de la fiche actuelle du joueur"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/c1apfu1717651056.jpg/medium": {
  "joueur": "Jindřich Staněk",
  "club": "Slavia Prague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/c24ms91780010953.jpg/medium": {
  "joueur": "Giuliano Simeone",
  "club": "Atlético de Madrid",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/c31cd6b7338c125f2c4d81c4549157c1.jpg/medium": {
  "joueur": "Mikel Jauregizar",
  "club": "Athletic Bilbao",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/c3h1671509973972.jpg/medium": {
  "joueur": "Mario Lemina",
  "club": "Galatasaray",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/c3q7f41534327321.jpg/medium": {
  "joueur": "Daniel Parejo",
  "club": "Villarreal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/c3ru7l1680185000.jpg/medium": {
  "joueur": "Julian Ryerson",
  "club": "Borussia Dortmund",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/c4aa3849ea54bfd9ef2cd50455ac9dff.jpg/medium": {
  "joueur": "Alexander Isak",
  "club": "Liverpool",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/c735ni1780010283.jpg/medium": {
  "joueur": "Nicolás Otamendi",
  "club": "Benfica",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/ccd83a86164fe77237cb572edc67baed.jpg/medium": {
  "joueur": "Hakan Çalhanoğlu",
  "club": "Inter Milan",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/cdelb81779382388.jpg/medium": {
  "joueur": "Waldemar Anton",
  "club": "Borussia Dortmund",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/cdjnqt1786385175.jpg": {
  "joueur": "Lamine Yamal",
  "club": "FC Barcelone",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/cdjnqt1786385175.jpg/medium": {
  "joueur": "Lamine Yamal",
  "club": "FC Barcelone",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/cedtu81578119453.jpg/medium": {
  "joueur": "Denis Zakaria",
  "club": "Monaco",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/ciyw971784511340.jpg/medium": {
  "joueur": "Ferran Torres",
  "club": "FC Barcelone",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/cklwjy1770796429.jpg/medium": {
  "joueur": "Dan Burn",
  "club": "Newcastle",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/cltrsj1717651503.jpg/medium": {
  "joueur": "Matěj Kovář",
  "club": "PSV Eindhoven",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/co0ahr1778818162.jpg/medium": {
  "joueur": "Aurélien Tchouaméni",
  "club": "Real Madrid",
  "source": "TheSportsDB",
  "creativeCommons": "No",
  "fiche": "https://www.thesportsdb.com/player/34168133",
  "verifiee": false,
  "note": "URL absente de la fiche actuelle du joueur"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/d1c0956bbe09371f4fae8628dc08915b.jpg/medium": {
  "joueur": "Tomáš Holeš",
  "club": "Slavia Prague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/d1c69ac23ae0179c1c900365f313ca5b.jpg/medium": {
  "joueur": "Raphael Onyedika",
  "club": "Club Bruges",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/d2ce6ef6376e5a4f79837d3f3c81ca6b.jpg/medium": {
  "joueur": "Carlos Forbs",
  "club": "Club Bruges",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/d52b95090fbcf73095b2a006fb6845e2.jpg/medium": {
  "joueur": "David Douděra",
  "club": "Slavia Prague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/d7771a0956fa928b795c84b826bf93e9.jpg/medium": {
  "joueur": "Kjell Scherpen",
  "club": "Union Saint-Gilloise",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/d882186fbfe93dd78257ccffac40da01.jpg/medium": {
  "joueur": "Kamiel Van de Perre",
  "club": "Union Saint-Gilloise",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/d955c8bb4ec3d91c954907bab5d6005c.jpg/medium": {
  "joueur": "Ousmane Diomande",
  "club": "Sporting CP",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/d996559fdce26a973b0b95bd6cdc1a70.jpg/medium": {
  "joueur": "Owen Wijndal",
  "club": "Ajax",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/dc2401194df6d6d699d7968d235c78f6.jpg/medium": {
  "joueur": "Oscar Gloukh",
  "club": "Ajax",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/ddf92cbfe314466686fa6f9ce719722a.jpg/medium": {
  "joueur": "Joey Veerman",
  "club": "PSV Eindhoven",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/de5ff60c964af53ee3b87d4f31ede46a.jpg/medium": {
  "joueur": "Iñigo Ruiz de Galarreta",
  "club": "Athletic Bilbao",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/dl2yx01605709279.jpg/medium": {
  "joueur": "Gregor Kobel",
  "club": "Borussia Dortmund",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/dr16tt1716902766.jpg/medium": {
  "joueur": "Emerson Palmieri",
  "club": "Marseille",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/e0q0vh1663611495.jpg/medium": {
  "joueur": "Kieran Trippier",
  "club": "Newcastle",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/e26rxo1622316542.jpg/medium": {
  "joueur": "Jan Bořil",
  "club": "Slavia Prague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/e35duu1771262822.jpg/medium": {
  "joueur": "Trent Alexander-Arnold",
  "club": "Real Madrid",
  "source": "TheSportsDB",
  "creativeCommons": "Yes",
  "auteur": "Антон Зайцев",
  "licence": "CC BY-SA 3.0",
  "attribution": "By Антон Зайцев - https://www.soccer.ru/galery/1055080/photo/732855, CC BY-SA 3.0, https://commons.wikimedia.org/w/index.php?curid=142061492",
  "fiche": "https://www.thesportsdb.com/player/34161593",
  "verifiee": false,
  "note": "URL absente de la fiche actuelle du joueur"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/e4dbcfa66bdcdfb053c5bb5792deed01.jpg/medium": {
  "joueur": "Gerónimo Rulli",
  "club": "Marseille",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/e73vtf1659989281.jpg/medium": {
  "joueur": "Sergiño Dest",
  "club": "PSV Eindhoven",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/e7b37a7d63ab2eff7cc73968322d7953.jpg/medium": {
  "joueur": "Francesco Acerbi",
  "club": "Inter Milan",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/e9f1d5368f8e2473c90aef9dceb36da0.jpg/medium": {
  "joueur": "Caio Henrique",
  "club": "Monaco",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/eabdccf39c6d45fb88f40c152e58c83d.jpg/medium": {
  "joueur": "Andrea Cambiaso",
  "club": "Juventus",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/ec04cdebc56f2af3dfa2912019df2fe7.jpg/medium": {
  "joueur": "Nathan Tella",
  "club": "Bayer Leverkusen",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/ec3bba0e7403ed399298b6536926d1f0.jpg/medium": {
  "joueur": "Kevin De Bruyne",
  "club": "Naples",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/ec7c9d9c00e44ed0d5d71860a53c2e5b.jpg/medium": {
  "joueur": "Koke",
  "club": "Atlético de Madrid",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/ec927135780f5940e761a89b85a1fede.jpg/medium": {
  "joueur": "Hidemasa Morita",
  "club": "Sporting CP",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/eedde4fe47ebcc1f7f4737414adbf0e8.jpg/medium": {
  "joueur": "Joaquin Seys",
  "club": "Club Bruges",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/ef5ee1ef5a43a5d248d2239010efdef7.jpg/medium": {
  "joueur": "David Neres",
  "club": "Naples",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/emzl1v1749155913.jpg/medium": {
  "joueur": "Bruno Guimarães",
  "club": "Newcastle",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/erguuq1724486226.jpg/medium": {
  "joueur": "Ayoze Pérez",
  "club": "Villarreal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/euk6pu1770893766.jpg/medium": {
  "joueur": "Mohammed Kudus",
  "club": "Tottenham",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/ewzkio1756316136.jpg/medium": {
  "joueur": "Christian Kofane",
  "club": "Bayer Leverkusen",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/exba0b1719209001.jpg/medium": {
  "joueur": "Roland Sallai",
  "club": "Galatasaray",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/f24qqy1546189961.jpg/medium": {
  "joueur": "Mauro Icardi",
  "club": "Galatasaray",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/f26a73ccdc39d9d66f10f9a59ad034fd.jpg/medium": {
  "joueur": "Loïs Openda",
  "club": "Juventus",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/f4nucz1778802906.jpg/medium": {
  "joueur": "Maghnes Akliouche",
  "club": "Monaco",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/f89004bad813a0c16273bb63a255a0ce.jpg/medium": {
  "joueur": "Steven Berghuis",
  "club": "Ajax",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/fc02a39386cb8826d41c4b89ae0e0577.jpg/medium": {
  "joueur": "Cody Gakpo",
  "club": "Liverpool",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/fd340ffcbd34e9a40ec40f3a4ab18129.jpg": {
  "joueur": "Silas Ostrzinski",
  "club": "Borussia Dortmund",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/fgse2c1771254363.jpg/medium": {
  "joueur": "Frenkie de Jong",
  "club": "FC Barcelone",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/fm42f81770797717.jpg/medium": {
  "joueur": "Sandro Tonali",
  "club": "Newcastle",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/fy4skn1786031628.jpg/medium": {
  "joueur": "Ibrahima Konaté",
  "club": "Liverpool",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/g1325q1771427940.jpg/medium": {
  "joueur": "Pedro Neto",
  "club": "Chelsea",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/g3twyb1610449382.jpg/medium": {
  "joueur": "Andreas Cornelius",
  "club": "FC Copenhague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/gaoayy1762291344.jpg/medium": {
  "joueur": "Odin Bjørtuft",
  "club": "Bodø/Glimt",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/gbhpsa1771264927.jpg/medium": {
  "joueur": "Dean Huijsen",
  "club": "Real Madrid",
  "source": "TheSportsDB",
  "creativeCommons": "Yes",
  "auteur": "AFC Bournemouth",
  "licence": "CC BY 3.0",
  "attribution": "By AFC Bournemouth - YouTube: \"I can't wait to help the club progress!\" | Dean Huijsen' first interview as an AFC Bournemouth man (Time: 2m8s) – View/save archived versions on archive.org, CC BY 3.0, https://commons.wikimedia.org/w/index.php?curid=151615986",
  "fiche": "https://www.thesportsdb.com/player/34227523",
  "verifiee": false,
  "note": "URL absente de la fiche actuelle du joueur"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/gc4moq1779382831.jpg/medium": {
  "joueur": "Nathaniel Brown",
  "club": "Eintracht Francfort",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/geqtca1748761604.jpg/medium": {
  "joueur": "Kasper Høgh",
  "club": "Bodø/Glimt",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/gh39fm1770542823.jpg/medium": {
  "joueur": "Eric Dier",
  "club": "Monaco",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/ghod9q1778805401.jpg/medium": {
  "joueur": "Jules Koundé",
  "club": "FC Barcelone",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/gtci9g1699794359.jpg/medium": {
  "joueur": "Mojmír Chytil",
  "club": "Slavia Prague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/h46vb21772032344.jpg/medium": {
  "joueur": "Angel Gomes",
  "club": "Marseille",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/hasaks1642935118.jpg/medium": {
  "joueur": "Giorgio Scalvini",
  "club": "Atalanta",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/hdt64h1609169603.jpg/medium": {
  "joueur": "Ismail Jakobs",
  "club": "Galatasaray",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/hebcen1631044913.jpg/medium": {
  "joueur": "Malik Tillman",
  "club": "Bayer Leverkusen",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/hnv78h1742289489.jpg/medium": {
  "joueur": "Jonathan David",
  "club": "Juventus",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/htv6wy1636109063.jpg/medium": {
  "joueur": "Gonçalo Inácio",
  "club": "Sporting CP",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/i1zh161667119969.jpg/medium": {
  "joueur": "Pablo Barrios",
  "club": "Atlético de Madrid",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/i6l5rw1779384367.jpg/medium": {
  "joueur": "Felix Nmecha",
  "club": "Borussia Dortmund",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/iqosdp1724311723.jpg/medium": {
  "joueur": "Robin Le Normand",
  "club": "Atlético de Madrid",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/iwhry11605453793.jpg/medium": {
  "joueur": "Ritsu Dōan",
  "club": "Eintracht Francfort",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/iybuws1762291686.jpg/medium": {
  "joueur": "Christos Zafeiris",
  "club": "Slavia Prague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/j64kp01701093262.jpg/medium": {
  "joueur": "Alberto Moleiro",
  "club": "Villarreal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/jdf4721742466035.jpg/medium": {
  "joueur": "Rodrigo Huescas",
  "club": "FC Copenhague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/jf2gcn1716705057.jpg/medium": {
  "joueur": "Gabriel Martinelli",
  "club": "Arsenal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/jgpaw41578226047.jpg/medium": {
  "joueur": "Panagiotis Retsos",
  "club": "Olympiacos",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/jphfmh1626385631.jpg/medium": {
  "joueur": "Landry Dimata",
  "club": "Pafos FC",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/js9iir1769181064.jpg/medium": {
  "joueur": "Luís Mata",
  "club": "Kairat Almaty",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/k7gia51610706351.jpg/medium": {
  "joueur": "Sondre Brunstad Fet",
  "club": "Bodø/Glimt",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/ked03r1604865404.jpg/medium": {
  "joueur": "Lukas Lerager",
  "club": "FC Copenhague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/kiacxt1679158182.jpg/medium": {
  "joueur": "Tijjani Reijnders",
  "club": "Manchester City",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/kln3sy1770797142.jpg/medium": {
  "joueur": "Nick Pope",
  "club": "Newcastle",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/kocjlq1612866899.jpg/medium": {
  "joueur": "Dominik Kotarski",
  "club": "FC Copenhague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/kumigl1778817330.jpg/medium": {
  "joueur": "Michael Olise",
  "club": "Bayern Munich",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/kv4bed1786031511.jpg/medium": {
  "joueur": "Bernardo Silva",
  "club": "Manchester City",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/kymheu1779385557.jpg/medium": {
  "joueur": "Leroy Sané",
  "club": "Galatasaray",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/l08fu91609615013.jpg/medium": {
  "joueur": "Djed Spence",
  "club": "Tottenham",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/l1gq7e1770217076.jpg/medium": {
  "joueur": "Khvicha Kvaratskhelia",
  "club": "Paris Saint-Germain",
  "source": "TheSportsDB",
  "creativeCommons": "Yes",
  "auteur": "Paté kroute",
  "licence": "CC0",
  "attribution": "By Paté kroute - Own work, CC0, https://commons.wikimedia.org/w/index.php?curid=163317462",
  "fiche": "https://www.thesportsdb.com/player/34178205",
  "verifiee": false,
  "note": "URL absente de la fiche actuelle du joueur"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/l4gbz61795884606.jpg/medium": {
  "joueur": "Yann Sommer",
  "club": "Inter Milan",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/lg64rt1625533598.jpg/medium": {
  "joueur": "Valeriy Gromyko",
  "club": "Kairat Almaty",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/livh431779262874.jpg/medium": {
  "joueur": "Gabriel Magalhães",
  "club": "Arsenal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/lr2qck1770895095.jpg/medium": {
  "joueur": "Micky van de Ven",
  "club": "Tottenham",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/lrow6b1660051462.jpg/medium": {
  "joueur": "Ricardo Pepi",
  "club": "PSV Eindhoven",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/lwhwh71770216476.jpg/medium": {
  "joueur": "Achraf Hakimi",
  "club": "Paris Saint-Germain",
  "source": "TheSportsDB",
  "creativeCommons": "Yes",
  "auteur": "Bryan Berlin",
  "licence": "CC BY-SA 4.0",
  "attribution": "By Bryan Berlin - Own work, CC BY-SA 4.0, https://commons.wikimedia.org/w/index.php?curid=193728709",
  "fiche": "https://www.thesportsdb.com/player/34161947",
  "verifiee": false,
  "note": "URL absente de la fiche actuelle du joueur"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/lxf1he1771264845.jpg": {
  "joueur": "Vinícius Júnior",
  "club": "Real Madrid",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/lxf1he1771264845.jpg/medium": {
  "joueur": "Vinícius Júnior",
  "club": "Real Madrid",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/lyhkrb1578081599.jpg/medium": {
  "joueur": "Robert Andrich",
  "club": "Bayer Leverkusen",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/m4qf0r1786386458.jpg/medium": {
  "joueur": "David Raya",
  "club": "Arsenal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/m568x71546427386.jpg/medium": {
  "joueur": "Dušan Vlahović",
  "club": "Juventus",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/m7ykj41791639571.jpg": {
  "joueur": "Alejandro Granados",
  "club": "Club Bruges",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/mmxlf31734099764.jpg/medium": {
  "joueur": "Derrick Luckassen",
  "club": "Pafos FC",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/mnj6hw1546611238.jpg/medium": {
  "joueur": "Nicolo Barella",
  "club": "Inter Milan",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/mp77cj1700049295.jpg/medium": {
  "joueur": "Håkon Evjen",
  "club": "Bodø/Glimt",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/mqd2th1786385866.jpg/medium": {
  "joueur": "Pedro Porro",
  "club": "Tottenham",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/mycyce1622023343.jpg/medium": {
  "joueur": "Mislav Oršić",
  "club": "Pafos FC",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/n6d59f1622398771.jpg/medium": {
  "joueur": "Aleksandr Martynovich",
  "club": "Kairat Almaty",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/nd8zl11770024667.jpg/medium": {
  "joueur": "Luis Suárez",
  "club": "Sporting CP",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/nlxc061701150460.jpg": {
  "joueur": "Toral Bayramov",
  "club": "Qarabağ",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/nssdrm1779732330.jpg/medium": {
  "joueur": "Marcos Llorente",
  "club": "Atlético de Madrid",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/o7y57t1718438615.jpg": {
  "joueur": "Salah",
  "club": "Liverpool",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/o7y57t1718438615.jpg/medium": {
  "joueur": "Mohamed Salah",
  "club": "Liverpool",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/oaepf31696926868.jpg/medium": {
  "joueur": "Anass Salah-Eddine",
  "club": "PSV Eindhoven",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/ocycug1770217690.jpg/medium": {
  "joueur": "Nuno Mendes",
  "club": "Paris Saint-Germain",
  "source": "TheSportsDB",
  "creativeCommons": "Yes",
  "licence": "Creative Commons (variante non précisée par TheSportsDB)",
  "fiche": "https://www.thesportsdb.com/player/34178483",
  "verifiee": false,
  "note": "URL absente de la fiche actuelle du joueur"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/ox9wte1717423416.jpg/medium": {
  "joueur": "Marcel Sabitzer",
  "club": "Borussia Dortmund",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/p0xbqo1620380108.jpg/medium": {
  "joueur": "Marcos López",
  "club": "FC Copenhague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/p2za081596279630.jpg/medium": {
  "joueur": "Mehdi Taremi",
  "club": "Olympiacos",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/p7i6xr1605454311.jpg/medium": {
  "joueur": "Stefan Ortega",
  "club": "Olympiacos",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/pbh55u1765378000.jpg": {
  "joueur": "Dominik Sarapata",
  "club": "FC Copenhague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/pi2i4q1771427479.jpg/medium": {
  "joueur": "Alejandro Garnacho",
  "club": "Chelsea",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/ps20em1709733297.jpg/medium": {
  "joueur": "Simon Mignolet",
  "club": "Club Bruges",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/psf4u71639671597.jpg/medium": {
  "joueur": "Ayoub El Kaabi",
  "club": "Olympiacos",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/pvg93m1602960359.jpg/medium": {
  "joueur": "Jens Petter Hauge",
  "club": "Bodø/Glimt",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/py7rgz1778625777.jpg/medium": {
  "joueur": "Daniel Svensson",
  "club": "Borussia Dortmund",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/q20jbn1532078673.jpg/medium": {
  "joueur": "Dani García",
  "club": "Olympiacos",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/q3gswt1660896483.jpg/medium": {
  "joueur": "Pierre-Emerick Aubameyang",
  "club": "Marseille",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/qjx4qh1679484651.jpg/medium": {
  "joueur": "Enzo Barrenechea",
  "club": "Benfica",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/qkw97r1779753703.jpg/medium": {
  "joueur": "Luis Díaz",
  "club": "Bayern Munich",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/qr3fhc1699638020.jpg/medium": {
  "joueur": "Georgiy Sudakov",
  "club": "Benfica",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/qt6elx1578067918.jpg/medium": {
  "joueur": "Takumi Minamino",
  "club": "Monaco",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/qtv86p1779385132.jpg/medium": {
  "joueur": "Antonio Rüdiger",
  "club": "Real Madrid",
  "source": "TheSportsDB",
  "creativeCommons": "No",
  "fiche": "https://www.thesportsdb.com/player/34155217",
  "verifiee": false,
  "note": "URL absente de la fiche actuelle du joueur"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/qxneua1781423822.jpg/medium": {
  "joueur": "Wout Weghorst",
  "club": "Ajax",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/qz8oej1786386371.jpg/medium": {
  "joueur": "Álex Baena",
  "club": "Atlético de Madrid",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/r05pee1612020175.jpg/medium": {
  "joueur": "Dennis Man",
  "club": "PSV Eindhoven",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/r0xwuj1527520342.jpg/medium": {
  "joueur": "Daniel Podence",
  "club": "Olympiacos",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/r3nycn1680872627.jpg/medium": {
  "joueur": "Jean-Mattéo Bahoya",
  "club": "Eintracht Francfort",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/r7yrsa1770541322.jpg/medium": {
  "joueur": "Cole Palmer",
  "club": "Chelsea",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/ranylg1723532557.jpg/medium": {
  "joueur": "Álex Berenguer",
  "club": "Athletic Bilbao",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/rfg8xd1771263826.jpg": {
  "joueur": "Bellingham",
  "club": "Real Madrid",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/rfg8xd1771263826.jpg/medium": {
  "joueur": "Jude Bellingham",
  "club": "Real Madrid",
  "source": "TheSportsDB",
  "creativeCommons": "Yes",
  "auteur": "Bryan Berlin",
  "licence": "CC BY-SA 4.0",
  "attribution": "By Bryan Berlin - Own work, CC BY-SA 4.0, https://commons.wikimedia.org/w/index.php?curid=194964000",
  "fiche": "https://www.thesportsdb.com/player/34171882",
  "verifiee": false,
  "note": "URL absente de la fiche actuelle du joueur"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/rm3tj11741979331.jpg/medium": {
  "joueur": "Julián Álvarez",
  "club": "Atlético de Madrid",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/rqg29y1656075963.jpg/medium": {
  "joueur": "Gabriel Pereira",
  "club": "FC Copenhague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/runv421779407586.jpg/medium": {
  "joueur": "Patrick Berg",
  "club": "Bodø/Glimt",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/s78acl1544695648.jpg/medium": {
  "joueur": "Toni Šunjić",
  "club": "Pafos FC",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/sbxdwn1748515761.jpg/medium": {
  "joueur": "Rodinei de Almeida",
  "club": "Olympiacos",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/sekoz91781208194.jpg/medium": {
  "joueur": "Eberechi Eze",
  "club": "Arsenal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/slx8ts1724311500.jpg/medium": {
  "joueur": "Alexander Sørloth",
  "club": "Atlético de Madrid",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/snhzzq1702566147.jpg/medium": {
  "joueur": "Victor Osimhen",
  "club": "Galatasaray",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/sswaid1767100052.jpg/medium": {
  "joueur": "Raul Florucz",
  "club": "Union Saint-Gilloise",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/swl0ha1779384937.jpg/medium": {
  "joueur": "Aleksandar Pavlović",
  "club": "Bayern Munich",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/syw8dg1779385730.jpg/medium": {
  "joueur": "Nico Schlotterbeck",
  "club": "Borussia Dortmund",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/t4h8zs1715903051.jpg/medium": {
  "joueur": "Anatoliy Trubin",
  "club": "Benfica",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/t6a4501586286290.jpg/medium": {
  "joueur": "Jerdy Schouten",
  "club": "PSV Eindhoven",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/t82fyh1624101582.jpg/medium": {
  "joueur": "Michal Sadílek",
  "club": "Slavia Prague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/tdqnys1701151494.jpg": {
  "joueur": "Bəhlul Mustafazadə",
  "club": "Qarabağ",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/tdqnys1701151494.jpg/medium": {
  "joueur": "Bəhlul Mustafazadə",
  "club": "Qarabağ",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/tg8vxg1771260762.jpg/medium": {
  "joueur": "Alejandro Balde",
  "club": "FC Barcelone",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/tiw8lz1608388237.jpg/medium": {
  "joueur": "Trevoh Chalobah",
  "club": "Chelsea",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/tk93qg1702564078.jpg/medium": {
  "joueur": "Ismael Saibari",
  "club": "PSV Eindhoven",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/tl49qf1549540885.jpg": {
  "joueur": "Thomas Frank",
  "club": "Tottenham",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/towib21662796981.jpg/medium": {
  "joueur": "Iván Fresneda",
  "club": "Sporting CP",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/tqusqf1518270326.jpg/medium": {
  "joueur": "Geoffrey Kondogbia",
  "club": "Marseille",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/trtspe1700755463.jpg/medium": {
  "joueur": "Berat Djimsiti",
  "club": "Atalanta",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/ttlff21727415365.jpg/medium": {
  "joueur": "Martin Ødegaard",
  "club": "Arsenal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/ty3z7g1705918131.jpg/medium": {
  "joueur": "Declan Rice",
  "club": "Arsenal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/tyue7b1505763846.jpg/medium": {
  "joueur": "Jan Oblak",
  "club": "Atlético de Madrid",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/u2f5201660764673.jpg/medium": {
  "joueur": "Serge Gnabry",
  "club": "Bayern Munich",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/u3u3kd1762290439.jpg/medium": {
  "joueur": "Geny Catamo",
  "club": "Sporting CP",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/u6871s1769180690.jpg/medium": {
  "joueur": "Erkin Tapalov",
  "club": "Kairat Almaty",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/uc8q1x1781348667.jpg/medium": {
  "joueur": "Folarin Balogun",
  "club": "Monaco",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/udmegk1779386282.jpg/medium": {
  "joueur": "Malick Thiaw",
  "club": "Newcastle",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/uee5ya1779730733.jpg/medium": {
  "joueur": "Joan Garcia",
  "club": "FC Barcelone",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/ukvmof1769180930.jpg/medium": {
  "joueur": "Alexander Mrynskiy",
  "club": "Kairat Almaty",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/unumhx1610705694.jpg/medium": {
  "joueur": "Nikita Haikin",
  "club": "Bodø/Glimt",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/uqh41y1770542213.jpg/medium": {
  "joueur": "João Palhinha",
  "club": "Tottenham",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/v08cj31778816426.jpg": {
  "joueur": "Mbappé",
  "club": "Real Madrid",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/v08cj31778816426.jpg/medium": {
  "joueur": "Kylian Mbappé",
  "club": "Real Madrid",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/vd8d3j1779040343.jpg/medium": {
  "joueur": "Dodi Lukébakio",
  "club": "Benfica",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/vj8b5f1678272317.jpg/medium": {
  "joueur": "Jorginho",
  "club": "Kairat Almaty",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/vlxxzg1705489304.jpg/medium": {
  "joueur": "Lamine Camara",
  "club": "Monaco",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/vm9ui01770541591.jpg/medium": {
  "joueur": "Konrad Laimer",
  "club": "Bayern Munich",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/vu1c3s1542108992.jpg/medium": {
  "joueur": "Tarik Elyounoussi",
  "club": "FC Copenhague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/vua9911796817979.jpg/medium": {
  "joueur": "Ousseynou Niang",
  "club": "Union Saint-Gilloise",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/w0sp3q1779262968.jpg/medium": {
  "joueur": "William Saliba",
  "club": "Arsenal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/w37jy41703326117.jpg/medium": {
  "joueur": "Jérémy Doku",
  "club": "Manchester City",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/w7k6hy1622405383.jpg/medium": {
  "joueur": "Viktor Claesson",
  "club": "FC Copenhague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/w9v8xx1629191642.jpg/medium": {
  "joueur": "Dani Vivian",
  "club": "Athletic Bilbao",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/wdcahc1767347698.jpg/medium": {
  "joueur": "Ivan Schranz",
  "club": "Slavia Prague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/wh43xb1748515701.jpg/medium": {
  "joueur": "Santiago Hezze",
  "club": "Olympiacos",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/wrgvu81585495401.jpg/medium": {
  "joueur": "Edmond Tapsoba",
  "club": "Bayer Leverkusen",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/x3wfua1488751375.jpg": {
  "joueur": "Hendrik Johannes Cruijff",
  "club": "Ajax",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/x6okm21679159984.jpg/medium": {
  "joueur": "Vangelis Pavlidis",
  "club": "Benfica",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/xguqfk1797914895.jpg": {
  "joueur": "Emmanuel Fully",
  "club": "Slavia Prague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/xhnw6o1672996321.jpg/medium": {
  "joueur": "Uğurcan Çakır",
  "club": "Galatasaray",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/xjidxn1770796294.jpg/medium": {
  "joueur": "Harvey Barnes",
  "club": "Newcastle",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/xl6as41534013643.jpg/medium": {
  "joueur": "Amine Gouiri",
  "club": "Marseille",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/xlyegu1730094804.jpg": {
  "joueur": "Mateusz Kochalski",
  "club": "Qarabağ",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/xlyegu1730094804.jpg/medium": {
  "joueur": "Mateusz Kochalski",
  "club": "Qarabağ",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/xnv7ki1731768704.jpg/medium": {
  "joueur": "Mika Biereth",
  "club": "Monaco",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/xpmyw01702565423.jpg/medium": {
  "joueur": "Antoine Griezmann",
  "club": "Atlético de Madrid",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/xv6yb61724165622.jpg/medium": {
  "joueur": "Sergi Cardona",
  "club": "Villarreal",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/xvddkt1576164161.jpg/medium": {
  "joueur": "Chiquinho",
  "club": "Olympiacos",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/xznr9g1769181280.jpg/medium": {
  "joueur": "Jostein Gundersen",
  "club": "Bodø/Glimt",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/y42vzi1770796833.jpg/medium": {
  "joueur": "Joelinton",
  "club": "Newcastle",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/y4f55i1778543039.jpg/medium": {
  "joueur": "Amar Dedić",
  "club": "Benfica",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/y7kx1d1770217817.jpg/medium": {
  "joueur": "Willian Pacho",
  "club": "Paris Saint-Germain",
  "source": "TheSportsDB",
  "creativeCommons": "Yes",
  "auteur": "Bryan Berlin",
  "licence": "CC BY-SA 4.0",
  "attribution": "By Bryan Berlin - Own work, CC BY-SA 4.0, https://commons.wikimedia.org/w/index.php?curid=195271338",
  "fiche": "https://www.thesportsdb.com/player/34198722",
  "verifiee": false,
  "note": "URL absente de la fiche actuelle du joueur"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/y998n31779384099.jpg/medium": {
  "joueur": "Jamal Musiala",
  "club": "Bayern Munich",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/ycr6lk1795856409.jpg/medium": {
  "joueur": "Nikola Krstović",
  "club": "Atalanta",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/yi6dt21746034945.jpg/medium": {
  "joueur": "Alisson Becker",
  "club": "Liverpool",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/yleib91770796577.jpg/medium": {
  "joueur": "Anthony Gordon",
  "club": "Newcastle",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/yxbsfb1570031114.jpg/medium": {
  "joueur": "Serhou Guirassy",
  "club": "Borussia Dortmund",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/z2wua31527595157.jpg": {
  "joueur": "Nuno Santos",
  "club": "Sporting CP",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/z3i26p1772029986.jpg/medium": {
  "joueur": "Noah Sadiki",
  "club": "Union Saint-Gilloise",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/z41k381594485720.jpg": {
  "joueur": "Michel François Platini",
  "club": "Juventus",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/z4bmo21771260643.jpg/medium": {
  "joueur": "Ronald Araújo",
  "club": "FC Barcelone",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/z58c031679409816.jpg/medium": {
  "joueur": "Lorenzo Pirola",
  "club": "Olympiacos",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/zby8om1718359317.jpg/medium": {
  "joueur": "Aleix García",
  "club": "Bayer Leverkusen",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/zcmex41793966227.jpg/medium": {
  "joueur": "Vlad Dragomir",
  "club": "Pafos FC",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/zf08mq1718898087.jpg/medium": {
  "joueur": "Ange-Yoan Bonny",
  "club": "Inter Milan",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/zvd0xv1741323701.jpg/medium": {
  "joueur": "Vanderson",
  "club": "Monaco",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/zw0dec1622391399.jpg/medium": {
  "joueur": "Egor Sorokin",
  "club": "Kairat Almaty",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://r2.thesportsdb.com/images/media/player/thumb/zw3plw1778902839.jpg/medium": {
  "joueur": "Elias Achouri",
  "club": "FC Copenhague",
  "source": "TheSportsDB",
  "creativeCommons": null,
  "verifiee": false,
  "note": "licence pas encore collectée (limite API), relancer le script"
 },
 "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/00/Abdellah_Zoubir_%28RC_Lens%29.jpg/960px-Abdellah_Zoubir_%28RC_Lens%29.jpg": {
  "joueur": "Abdellah Zoubir",
  "club": "Qarabağ",
  "source": "Wikimedia Commons",
  "creativeCommons": "Yes",
  "auteur": "Liondartois",
  "licence": "CC BY-SA 4.0",
  "fiche": "https://commons.wikimedia.org/wiki/File:Abdellah_Zoubir_(RC_Lens).jpg",
  "verifiee": true
 },
 "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/06/Anouar_Ait_El_Hadj_RUSG_2026.jpg/960px-Anouar_Ait_El_Hadj_RUSG_2026.jpg": {
  "joueur": "Anouar Ait El Hadj",
  "club": "Union Saint-Gilloise",
  "source": "Wikimedia Commons",
  "creativeCommons": "Yes",
  "auteur": "Sidney.Cortez",
  "licence": "CC BY-SA 4.0",
  "fiche": "https://commons.wikimedia.org/wiki/File:Anouar_Ait_El_Hadj_RUSG_2026.jpg",
  "verifiee": true
 },
 "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0d/Kjetil_Knutsen_-_August_2025.jpg/960px-Kjetil_Knutsen_-_August_2025.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail": {
  "joueur": "Kjetil Knutsen",
  "club": "Bodø/Glimt",
  "source": "Wikimedia Commons",
  "creativeCommons": "Yes",
  "auteur": "Lukaseglseer",
  "licence": "CC BY 4.0",
  "fiche": "https://commons.wikimedia.org/wiki/File:Kjetil_Knutsen_-_August_2025.jpg",
  "verifiee": true
 },
 "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1c/Pedri_France_v_Spain_7.24.26-245.jpg/960px-Pedri_France_v_Spain_7.24.26-245.jpg": {
  "joueur": "Pedri",
  "club": "FC Barcelone",
  "source": "Wikimedia Commons",
  "creativeCommons": "Yes",
  "auteur": "Bryan Berlin",
  "licence": "CC BY-SA 4.0",
  "fiche": "https://commons.wikimedia.org/wiki/File:Pedri_France_v_Spain_7.24.26-245.jpg",
  "verifiee": true
 },
 "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/27/2019147182952_2019-05-27_Fussball_1.FC_Kaiserslautern_vs_FC_Bayern_M%C3%BCnchen_-_Sven_-_1D_X_MK_II_-_0109_-_B70I8408_%28cropped%29.jpg/960px-2019147182952_2019-05-27_Fussball_1.FC_Kaiserslautern_vs_FC_Bayern_M%C3%BCnchen_-_Sven_-_1D_X_MK_II_-_0109_-_B70I8408_%28cropped%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail": {
  "joueur": "Niko Kovač",
  "club": "Borussia Dortmund",
  "source": "Wikimedia Commons",
  "creativeCommons": "Yes",
  "auteur": "Sven Mandel",
  "licence": "CC BY-SA 4.0",
  "fiche": "https://commons.wikimedia.org/wiki/File:2019147182952_2019-05-27_Fussball_1.FC_Kaiserslautern_vs_FC_Bayern_M%C3%BCnchen_-_Sven_-_1D_X_MK_II_-_0109_-_B70I8408_(cropped).jpg",
  "verifiee": true
 },
 "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/36/12.12.2025_%E2%80%93_Cerim%C3%B4nia_de_lan%C3%A7amento_do_SBT_News_-_54980664160_%28cropped2%29.jpg/960px-12.12.2025_%E2%80%93_Cerim%C3%B4nia_de_lan%C3%A7amento_do_SBT_News_-_54980664160_%28cropped2%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail": {
  "joueur": "Ronaldo Luís Nazário de Lima",
  "club": "Real Madrid",
  "source": "Wikimedia Commons",
  "creativeCommons": "Yes",
  "auteur": "Lula Oficial",
  "licence": "CC BY-SA 4.0",
  "fiche": "https://commons.wikimedia.org/wiki/File:12.12.2025_%E2%80%93_Cerim%C3%B4nia_de_lan%C3%A7amento_do_SBT_News_-_54980664160_(cropped2).jpg",
  "verifiee": true
 },
 "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/51/Dino_Toppm%C3%B6ller.jpg/960px-Dino_Toppm%C3%B6ller.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail": {
  "joueur": "Dino Nicolas Toppmöller",
  "club": "Eintracht Francfort",
  "source": "Wikimedia Commons",
  "creativeCommons": "Yes",
  "auteur": "Biso",
  "licence": "CC BY 4.0",
  "fiche": "https://commons.wikimedia.org/wiki/File:Dino_Toppm%C3%B6ller.jpg",
  "verifiee": true
 },
 "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/51/Kevin_Rodriguez_Cote_D%27Ivoire_v_Ecuador_14_June_2026-212.jpg/960px-Kevin_Rodriguez_Cote_D%27Ivoire_v_Ecuador_14_June_2026-212.jpg": {
  "joueur": "Rodríguez",
  "club": "Union Saint-Gilloise",
  "source": "Wikimedia Commons",
  "creativeCommons": "Yes",
  "auteur": "Bryan Berlin",
  "licence": "CC BY-SA 4.0",
  "fiche": "https://commons.wikimedia.org/wiki/File:Kevin_Rodriguez_Cote_D%27Ivoire_v_Ecuador_14_June_2026-212.jpg",
  "verifiee": true
 },
 "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5a/25th_Laureus_World_Sports_Awards_-_Ra%C3%BAl_-_240422_132916-2_%28cropped%29.jpg/960px-25th_Laureus_World_Sports_Awards_-_Ra%C3%BAl_-_240422_132916-2_%28cropped%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail": {
  "joueur": "Raúl González Blanco",
  "club": "Real Madrid",
  "source": "Wikimedia Commons",
  "creativeCommons": "Yes",
  "auteur": "Barcex",
  "licence": "CC BY-SA 4.0",
  "fiche": "https://commons.wikimedia.org/wiki/File:25th_Laureus_World_Sports_Awards_-_Ra%C3%BAl_-_240422_132916-2_(cropped).jpg",
  "verifiee": true
 },
 "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/69/1_Juan_Carlos_Carcedo_2018_%28cropped%29.jpg/960px-1_Juan_Carlos_Carcedo_2018_%28cropped%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail": {
  "joueur": "Juan Carlos Carcedo Mardones",
  "club": "Pafos FC",
  "source": "Wikimedia Commons",
  "creativeCommons": "Yes",
  "auteur": "Chensiyuan",
  "licence": "CC BY-SA 4.0",
  "fiche": "https://commons.wikimedia.org/wiki/File:1_Juan_Carlos_Carcedo_2018_(cropped).jpg",
  "verifiee": true
 },
 "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7a/Rodri_Argentina_v_Spain_19_July_2026-187_%28cropped%29.jpg/960px-Rodri_Argentina_v_Spain_19_July_2026-187_%28cropped%29.jpg": {
  "joueur": "Rodri",
  "club": "Manchester City",
  "source": "Wikimedia Commons",
  "creativeCommons": "Yes",
  "auteur": "Bryan Berlin",
  "licence": "CC BY-SA 4.0",
  "fiche": "https://commons.wikimedia.org/wiki/File:Rodri_Argentina_v_Spain_19_July_2026-187_(cropped).jpg",
  "verifiee": true
 },
 "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7e/ECH3035.jpg/960px-ECH3035.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail": {
  "joueur": "Marcelino García Toral",
  "club": "Villarreal",
  "source": "Wikimedia Commons",
  "creativeCommons": "Yes",
  "auteur": "Rodrierrasti",
  "licence": "CC BY-SA 4.0",
  "fiche": "https://commons.wikimedia.org/wiki/File:ECH3035.jpg",
  "verifiee": true
 },
 "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b7/David_Hubert_-_RSCA_%282024%29_%28cropped%29.jpg/960px-David_Hubert_-_RSCA_%282024%29_%28cropped%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail": {
  "joueur": "David Hubert",
  "club": "Union Saint-Gilloise",
  "source": "Wikimedia Commons",
  "creativeCommons": "Yes",
  "auteur": "anderlecht-online.be",
  "licence": "CC BY-SA 4.0",
  "fiche": "https://commons.wikimedia.org/wiki/File:David_Hubert_-_RSCA_(2024)_(cropped).jpg",
  "verifiee": true
 },
 "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b7/Jind%C5%99ich_Trpi%C5%A1ovsk%C3%BD_SK_Slavia_Prague_20261019_%282%29_%28cropped%29.JPG/960px-Jind%C5%99ich_Trpi%C5%A1ovsk%C3%BD_SK_Slavia_Prague_20261019_%282%29_%28cropped%29.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail": {
  "joueur": "Jindřich Trpišovský",
  "club": "Slavia Prague",
  "source": "Wikimedia Commons",
  "creativeCommons": "Yes",
  "auteur": "User:Zafer",
  "licence": "CC BY-SA 4.0",
  "fiche": "https://commons.wikimedia.org/wiki/File:Jind%C5%99ich_Trpi%C5%A1ovsk%C3%BD_SK_Slavia_Prague_20261019_(2)_(cropped).JPG",
  "verifiee": true
 },
 "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/ce/Jacob_Neestrup_2008.jpg/960px-Jacob_Neestrup_2008.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail": {
  "joueur": "Jacob Neestrup Hansen",
  "club": "FC Copenhague",
  "source": "Wikimedia Commons",
  "creativeCommons": "Yes",
  "auteur": "The original uploader was Christianvinter at English Wikipedia.",
  "licence": "CC BY-SA 3.0",
  "fiche": "https://commons.wikimedia.org/wiki/File:Jacob_Neestrup_2008.jpg",
  "verifiee": true
 },
 "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d0/Bar%C4%B1%C5%9F_Alper_Y%C4%B1lmaz_Galatasaray_20261123_%281%29_%28cropped%29.JPG/500px-Bar%C4%B1%C5%9F_Alper_Y%C4%B1lmaz_Galatasaray_20261123_%281%29_%28cropped%29.JPG": {
  "joueur": "Baris Alper Yilmaz",
  "club": "Galatasaray",
  "source": "Wikimedia Commons",
  "creativeCommons": "Yes",
  "auteur": "User:Zafer",
  "licence": "CC BY-SA 4.0",
  "fiche": "https://commons.wikimedia.org/wiki/File:Bar%C4%B1%C5%9F_Alper_Y%C4%B1lmaz_Galatasaray_20261123_(1)_(cropped).JPG",
  "verifiee": true
 },
 "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d3/%D7%A2%D7%95%D7%A4%D7%A8%D7%99_%D7%90%D7%A8%D7%93_3_%28%D7%97%D7%AA%D7%95%D7%9A%29.jpg/960px-%D7%A2%D7%95%D7%A4%D7%A8%D7%99_%D7%90%D7%A8%D7%93_3_%28%D7%97%D7%AA%D7%95%D7%9A%29.jpg": {
  "joueur": "Ofri Arad",
  "club": "Kairat Almaty",
  "source": "Wikimedia Commons",
  "creativeCommons": "Yes",
  "auteur": "Adir Benyamini",
  "licence": "CC BY-SA 4.0",
  "fiche": "https://commons.wikimedia.org/wiki/File:%D7%A2%D7%95%D7%A4%D7%A8%D7%99_%D7%90%D7%A8%D7%93_3_(%D7%97%D7%AA%D7%95%D7%9A).jpg",
  "verifiee": true
 },
 "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ec/Italy_vs_Belgium_-_Sebastien_Pocognoli.jpg/960px-Italy_vs_Belgium_-_Sebastien_Pocognoli.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail": {
  "joueur": "Sébastien Jean Pocognoli",
  "club": "Monaco",
  "source": "Wikimedia Commons",
  "creativeCommons": "Yes",
  "auteur": "Angelo.romano",
  "licence": "CC BY-SA 3.0",
  "fiche": "https://commons.wikimedia.org/wiki/File:Italy_vs_Belgium_-_Sebastien_Pocognoli.jpg",
  "verifiee": true
 },
 "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f2/Ant%C3%B3nio_Silva_USMNT_v_Portugal_Mar_31_2026-19_%28cropped%29.jpg/960px-Ant%C3%B3nio_Silva_USMNT_v_Portugal_Mar_31_2026-19_%28cropped%29.jpg": {
  "joueur": "António Silva",
  "club": "Benfica",
  "source": "Wikimedia Commons",
  "creativeCommons": "Yes",
  "auteur": "Bryan Berlin",
  "licence": "CC BY-SA 4.0",
  "fiche": "https://commons.wikimedia.org/wiki/File:Ant%C3%B3nio_Silva_USMNT_v_Portugal_Mar_31_2026-19_(cropped).jpg",
  "verifiee": true
 },
 "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f7/S%C3%B8nderjyskE_-_FC_K%C3%B8benhavn%2C_27._September_2025_-_j_%28Pantelis_Chatzidiakos%29.jpg/960px-S%C3%B8nderjyskE_-_FC_K%C3%B8benhavn%2C_27._September_2025_-_j_%28Pantelis_Chatzidiakos%29.jpg": {
  "joueur": "Pantelis Hatzidiakos",
  "club": "FC Copenhague",
  "source": "Wikimedia Commons",
  "creativeCommons": "Yes",
  "auteur": "Thomas Dahlstrøm Nielsen",
  "licence": "CC BY 4.0",
  "fiche": "https://commons.wikimedia.org/wiki/File:S%C3%B8nderjyskE_-_FC_K%C3%B8benhavn,_27._September_2025_-_j_(Pantelis_Chatzidiakos).jpg",
  "verifiee": true
 },
 "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f8/Qaraba%C4%9F_vs_Ajax_%2824.10.2024%29_%28Leandro_Andrade%29.jpg/960px-Qaraba%C4%9F_vs_Ajax_%2824.10.2024%29_%28Leandro_Andrade%29.jpg": {
  "joueur": "Leandro Andrade",
  "club": "Qarabağ",
  "source": "Wikimedia Commons",
  "creativeCommons": "Yes",
  "auteur": "SonoGrazy",
  "licence": "CC BY-SA 4.0",
  "fiche": "https://commons.wikimedia.org/wiki/File:Qaraba%C4%9F_vs_Ajax_(24.10.2024)_(Leandro_Andrade).jpg",
  "verifiee": true
 },
 "https://upload.wikimedia.org/wikipedia/commons/2/25/Kevin_Medina.jpg?width=700": {
  "joueur": "Kevin Medina",
  "club": "Qarabağ",
  "source": "Wikimedia Commons",
  "creativeCommons": null,
  "auteur": "Voice of America (Aziz Karimov)",
  "licence": "Public domain",
  "fiche": "https://commons.wikimedia.org/wiki/File:Kevin_Medina.jpg",
  "verifiee": true
 },
 "https://upload.wikimedia.org/wikipedia/commons/5/56/Maresca_Championship_trophy_Leicester_%28cropped%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled": {
  "joueur": "Enzo Maresca",
  "club": "Chelsea",
  "source": "Wikimedia Commons",
  "creativeCommons": "Yes",
  "auteur": "Timfilbert",
  "licence": "CC BY-SA 4.0",
  "fiche": "https://commons.wikimedia.org/wiki/File:Maresca_Championship_trophy_Leicester_(cropped).jpg",
  "verifiee": true
 },
 "https://upload.wikimedia.org/wikipedia/commons/5/59/RuiBorges1.png?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled": {
  "joueur": "Rui Manuel Gomes Borges",
  "club": "Sporting CP",
  "source": "Wikimedia Commons",
  "creativeCommons": "Yes",
  "auteur": "Agência Lusa",
  "licence": "CC BY 3.0",
  "fiche": "https://commons.wikimedia.org/wiki/File:RuiBorges1.png",
  "verifiee": true
 },
 "https://upload.wikimedia.org/wikipedia/commons/5/59/Valverde_2014.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled": {
  "joueur": "Ernesto Valverde Tejedor",
  "club": "Athletic Bilbao",
  "source": "Wikimedia Commons",
  "creativeCommons": "Yes",
  "auteur": "Богдан Заяц",
  "licence": "CC BY-SA 3.0",
  "fiche": "https://commons.wikimedia.org/wiki/File:Valverde_2014.jpg",
  "verifiee": true
 },
 "https://upload.wikimedia.org/wikipedia/commons/7/73/Ivan_Leko_%28cropped%29.png?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled": {
  "joueur": "Ivan Leko",
  "club": "Club Bruges",
  "source": "Wikimedia Commons",
  "creativeCommons": "Yes",
  "auteur": "Ivo Čagalj/PIXSELL",
  "licence": "CC BY 3.0",
  "fiche": "https://commons.wikimedia.org/wiki/File:Ivan_Leko_(cropped).png",
  "verifiee": true
 },
 "https://upload.wikimedia.org/wikipedia/commons/7/77/Peter_Bosz_crop.png?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled": {
  "joueur": "Peter Sylvester Bosz",
  "club": "PSV Eindhoven",
  "source": "Wikimedia Commons",
  "creativeCommons": "Yes",
  "auteur": "User:Conceited_2",
  "licence": "CC BY-SA 3.0",
  "fiche": "https://commons.wikimedia.org/wiki/File:Peter_Bosz_crop.png",
  "verifiee": true
 },
 "https://upload.wikimedia.org/wikipedia/commons/7/7f/Kasper_Hjulmand_2013_Norsh-Zen.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled": {
  "joueur": "Kasper Hjulmand",
  "club": "Bayer Leverkusen",
  "source": "Wikimedia Commons",
  "creativeCommons": "Yes",
  "auteur": "Вячеслав Евдокимов",
  "licence": "CC BY-SA 3.0",
  "fiche": "https://commons.wikimedia.org/wiki/File:Kasper_Hjulmand_2013_Norsh-Zen.jpg",
  "verifiee": true
 },
 "https://upload.wikimedia.org/wikipedia/commons/8/87/Gurban_Gurbanov_2022.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled": {
  "joueur": "Qurban Qurbanov",
  "club": "Qarabağ",
  "source": "Wikimedia Commons",
  "creativeCommons": "Yes",
  "auteur": "Dilaver Najafov",
  "licence": "CC BY-SA 4.0",
  "fiche": "https://commons.wikimedia.org/wiki/File:Gurban_Gurbanov_2022.jpg",
  "verifiee": true
 },
 "https://upload.wikimedia.org/wikipedia/commons/9/9e/Pierre-Emile_H%C3%B8jbjerg.jpg?width=700": {
  "joueur": "Pierre-Emile Højbjerg",
  "club": "Marseille",
  "source": "Wikimedia Commons",
  "creativeCommons": "Yes",
  "auteur": "Ardfern",
  "licence": "CC BY-SA 4.0",
  "fiche": "https://commons.wikimedia.org/wiki/File:Pierre-Emile_H%C3%B8jbjerg.jpg",
  "verifiee": true
 },
 "https://upload.wikimedia.org/wikipedia/commons/a/a7/Kady_Borges_2022.jpg?width=700": {
  "joueur": "Kady Borges",
  "club": "Qarabağ",
  "source": "Wikimedia Commons",
  "creativeCommons": "Yes",
  "auteur": "Dilaver Najafov",
  "licence": "CC BY-SA 4.0",
  "fiche": "https://commons.wikimedia.org/wiki/File:Kady_Borges_2022.jpg",
  "verifiee": true
 },
 "https://upload.wikimedia.org/wikipedia/commons/e/e0/Kenan_Y%C4%B1ld%C4%B1z_in_the_international_match_%28March_2025%29_%28cropped%29.jpg?width=700": {
  "joueur": "Kenan Yildiz",
  "club": "Juventus",
  "source": "Wikimedia Commons",
  "creativeCommons": null,
  "auteur": "Original:  mlsz.hu – the official website of the Hungarian Football Federation / Derivative work:  Danyele",
  "licence": "Attribution",
  "fiche": "https://commons.wikimedia.org/wiki/File:Kenan_Y%C4%B1ld%C4%B1z_in_the_international_match_(March_2025)_(cropped).jpg",
  "verifiee": false
 }
};
// Collecte 2026-12-31 : 120 cutout CC Yes vérifiées (photos-collecte.ts).
export const LICENCES_PHOTOS: Record<string, LicencePhoto> = {
  ...LICENCES_BASE, ...LICENCES_COLLECTE,
};
/** Réglage (config-jeu.ts) : masquer les photos sans licence vérifiée.
 *  Par défaut désactivé (photos visibles) ; passer à true pour ne garder
 *  que les photos dont la licence libre est confirmée. */
export const photoVisible = (url?: string): boolean =>
  !url || !PHOTOS.masquerSansLicenceVerifiee || LICENCES_PHOTOS[url]?.verifiee === true;
export const photoSiVisible = (url?: string): string | undefined =>
  photoVisible(url) ? url : undefined;
