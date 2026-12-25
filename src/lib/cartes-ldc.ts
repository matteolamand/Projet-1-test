// Album Ligue des champions : une carte par joueur participant (effectifs principaux, à enrichir).
// photo : URL d'une photo licenciée du joueur, à brancher plus tard (API foot / droits d'image).
// Sans photo, la carte affiche une silhouette + initiales dans la zone photo.
import type { InfoJoueur } from "./infos-joueurs";
export interface CarteAlbum { id: string; album: string; club: string; joueur: string; numero: number; poste?: string; photo?: string; photoContain?: boolean; photoAction?: string; photoType?: "celebration" | "plein-cadre"; info?: InfoJoueur; numeroMaillot?: number; categorie?: "joueur" | "icone" | "coach" | "star"; categorieTirage?: "icone" | "star" | "confirme" | "effectif" }
export const CARTES_LDC: CarteAlbum[] = [
 {
  "id": "ldc-paris-saint-germain-donnarumma",
  "album": "ligue-des-champions",
  "club": "Paris Saint-Germain",
  "joueur": "Donnarumma",
  "numero": 1
 },
 {
  "id": "ldc-paris-saint-germain-hakimi",
  "album": "ligue-des-champions",
  "club": "Paris Saint-Germain",
  "joueur": "Hakimi",
  "numero": 2
 },
 {
  "id": "ldc-paris-saint-germain-marquinhos",
  "album": "ligue-des-champions",
  "club": "Paris Saint-Germain",
  "joueur": "Marquinhos",
  "numero": 3
 },
 {
  "id": "ldc-paris-saint-germain-pacho",
  "album": "ligue-des-champions",
  "club": "Paris Saint-Germain",
  "joueur": "Pacho",
  "numero": 4
 },
 {
  "id": "ldc-paris-saint-germain-nuno-mendes",
  "album": "ligue-des-champions",
  "club": "Paris Saint-Germain",
  "joueur": "Nuno Mendes",
  "numero": 5
 },
 {
  "id": "ldc-paris-saint-germain-vitinha",
  "album": "ligue-des-champions",
  "club": "Paris Saint-Germain",
  "joueur": "Vitinha",
  "numero": 6
 },
 {
  "id": "ldc-paris-saint-germain-fabian-ruiz",
  "album": "ligue-des-champions",
  "club": "Paris Saint-Germain",
  "joueur": "Fabián Ruiz",
  "numero": 7
 },
 {
  "id": "ldc-paris-saint-germain-joao-neves",
  "album": "ligue-des-champions",
  "club": "Paris Saint-Germain",
  "joueur": "João Neves",
  "numero": 8
 },
 {
  "id": "ldc-paris-saint-germain-dembele",
  "album": "ligue-des-champions",
  "club": "Paris Saint-Germain",
  "joueur": "Dembélé",
  "numero": 9
 },
 {
  "id": "ldc-paris-saint-germain-kvaratskhelia",
  "album": "ligue-des-champions",
  "club": "Paris Saint-Germain",
  "joueur": "Kvaratskhelia",
  "numero": 10
 },
 {
  "id": "ldc-paris-saint-germain-doue",
  "album": "ligue-des-champions",
  "club": "Paris Saint-Germain",
  "joueur": "Doué",
  "numero": 11
 },
 {
  "id": "ldc-paris-saint-germain-barcola",
  "album": "ligue-des-champions",
  "club": "Paris Saint-Germain",
  "joueur": "Barcola",
  "numero": 12
 },
 {
  "id": "ldc-real-madrid-courtois",
  "album": "ligue-des-champions",
  "club": "Real Madrid",
  "joueur": "Courtois",
  "numero": 13
 },
 {
  "id": "ldc-real-madrid-alexander-arnold",
  "album": "ligue-des-champions",
  "club": "Real Madrid",
  "joueur": "Alexander-Arnold",
  "numero": 14
 },
 {
  "id": "ldc-real-madrid-rudiger",
  "album": "ligue-des-champions",
  "club": "Real Madrid",
  "joueur": "Rüdiger",
  "numero": 15
 },
 {
  "id": "ldc-real-madrid-huijsen",
  "album": "ligue-des-champions",
  "club": "Real Madrid",
  "joueur": "Huijsen",
  "numero": 16
 },
 {
  "id": "ldc-real-madrid-carreras",
  "album": "ligue-des-champions",
  "club": "Real Madrid",
  "joueur": "Carreras",
  "numero": 17
 },
 {
  "id": "ldc-real-madrid-valverde",
  "album": "ligue-des-champions",
  "club": "Real Madrid",
  "joueur": "Valverde",
  "numero": 18
 },
 {
  "id": "ldc-real-madrid-tchouameni",
  "album": "ligue-des-champions",
  "club": "Real Madrid",
  "joueur": "Tchouaméni",
  "numero": 19
 },
 {
  "id": "ldc-real-madrid-bellingham",
  "album": "ligue-des-champions",
  "club": "Real Madrid",
  "joueur": "Bellingham",
  "numero": 20
 },
 {
  "id": "ldc-real-madrid-arda-guler",
  "album": "ligue-des-champions",
  "club": "Real Madrid",
  "joueur": "Arda Güler",
  "numero": 21
 },
 {
  "id": "ldc-real-madrid-vinicius-junior",
  "album": "ligue-des-champions",
  "club": "Real Madrid",
  "joueur": "Vinícius Júnior",
  "numero": 22
 },
 {
  "id": "ldc-real-madrid-mbappe",
  "album": "ligue-des-champions",
  "club": "Real Madrid",
  "joueur": "Mbappé",
  "numero": 23
 },
 {
  "id": "ldc-real-madrid-rodrygo",
  "album": "ligue-des-champions",
  "club": "Real Madrid",
  "joueur": "Rodrygo",
  "numero": 24
 },
 {
  "id": "ldc-fc-barcelone-joan-garcia",
  "album": "ligue-des-champions",
  "club": "FC Barcelone",
  "joueur": "Joan García",
  "numero": 25
 },
 {
  "id": "ldc-fc-barcelone-kounde",
  "album": "ligue-des-champions",
  "club": "FC Barcelone",
  "joueur": "Koundé",
  "numero": 26
 },
 {
  "id": "ldc-fc-barcelone-cubarsi",
  "album": "ligue-des-champions",
  "club": "FC Barcelone",
  "joueur": "Cubarsí",
  "numero": 27
 },
 {
  "id": "ldc-fc-barcelone-araujo",
  "album": "ligue-des-champions",
  "club": "FC Barcelone",
  "joueur": "Araújo",
  "numero": 28
 },
 {
  "id": "ldc-fc-barcelone-balde",
  "album": "ligue-des-champions",
  "club": "FC Barcelone",
  "joueur": "Balde",
  "numero": 29
 },
 {
  "id": "ldc-fc-barcelone-pedri",
  "album": "ligue-des-champions",
  "club": "FC Barcelone",
  "joueur": "Pedri",
  "numero": 30
 },
 {
  "id": "ldc-fc-barcelone-de-jong",
  "album": "ligue-des-champions",
  "club": "FC Barcelone",
  "joueur": "De Jong",
  "numero": 31
 },
 {
  "id": "ldc-fc-barcelone-olmo",
  "album": "ligue-des-champions",
  "club": "FC Barcelone",
  "joueur": "Olmo",
  "numero": 32
 },
 {
  "id": "ldc-fc-barcelone-lamine-yamal",
  "album": "ligue-des-champions",
  "club": "FC Barcelone",
  "joueur": "Lamine Yamal",
  "numero": 33
 },
 {
  "id": "ldc-fc-barcelone-lewandowski",
  "album": "ligue-des-champions",
  "club": "FC Barcelone",
  "joueur": "Lewandowski",
  "numero": 34
 },
 {
  "id": "ldc-fc-barcelone-raphinha",
  "album": "ligue-des-champions",
  "club": "FC Barcelone",
  "joueur": "Raphinha",
  "numero": 35
 },
 {
  "id": "ldc-fc-barcelone-ferran-torres",
  "album": "ligue-des-champions",
  "club": "FC Barcelone",
  "joueur": "Ferran Torres",
  "numero": 36
 },
 {
  "id": "ldc-bayern-munich-neuer",
  "album": "ligue-des-champions",
  "club": "Bayern Munich",
  "joueur": "Neuer",
  "numero": 37
 },
 {
  "id": "ldc-bayern-munich-laimer",
  "album": "ligue-des-champions",
  "club": "Bayern Munich",
  "joueur": "Laimer",
  "numero": 38
 },
 {
  "id": "ldc-bayern-munich-upamecano",
  "album": "ligue-des-champions",
  "club": "Bayern Munich",
  "joueur": "Upamecano",
  "numero": 39
 },
 {
  "id": "ldc-bayern-munich-tah",
  "album": "ligue-des-champions",
  "club": "Bayern Munich",
  "joueur": "Tah",
  "numero": 40
 },
 {
  "id": "ldc-bayern-munich-davies",
  "album": "ligue-des-champions",
  "club": "Bayern Munich",
  "joueur": "Davies",
  "numero": 41
 },
 {
  "id": "ldc-bayern-munich-kimmich",
  "album": "ligue-des-champions",
  "club": "Bayern Munich",
  "joueur": "Kimmich",
  "numero": 42
 },
 {
  "id": "ldc-bayern-munich-pavlovic",
  "album": "ligue-des-champions",
  "club": "Bayern Munich",
  "joueur": "Pavlović",
  "numero": 43
 },
 {
  "id": "ldc-bayern-munich-olise",
  "album": "ligue-des-champions",
  "club": "Bayern Munich",
  "joueur": "Olise",
  "numero": 44
 },
 {
  "id": "ldc-bayern-munich-musiala",
  "album": "ligue-des-champions",
  "club": "Bayern Munich",
  "joueur": "Musiala",
  "numero": 45
 },
 {
  "id": "ldc-bayern-munich-luis-diaz",
  "album": "ligue-des-champions",
  "club": "Bayern Munich",
  "joueur": "Luis Díaz",
  "numero": 46
 },
 {
  "id": "ldc-bayern-munich-kane",
  "album": "ligue-des-champions",
  "club": "Bayern Munich",
  "joueur": "Kane",
  "numero": 47
 },
 {
  "id": "ldc-bayern-munich-gnabry",
  "album": "ligue-des-champions",
  "club": "Bayern Munich",
  "joueur": "Gnabry",
  "numero": 48
 },
 {
  "id": "ldc-liverpool-alisson",
  "album": "ligue-des-champions",
  "club": "Liverpool",
  "joueur": "Alisson",
  "numero": 49
 },
 {
  "id": "ldc-liverpool-frimpong",
  "album": "ligue-des-champions",
  "club": "Liverpool",
  "joueur": "Frimpong",
  "numero": 50
 },
 {
  "id": "ldc-liverpool-konate",
  "album": "ligue-des-champions",
  "club": "Liverpool",
  "joueur": "Konaté",
  "numero": 51
 },
 {
  "id": "ldc-liverpool-van-dijk",
  "album": "ligue-des-champions",
  "club": "Liverpool",
  "joueur": "Van Dijk",
  "numero": 52
 },
 {
  "id": "ldc-liverpool-kerkez",
  "album": "ligue-des-champions",
  "club": "Liverpool",
  "joueur": "Kerkez",
  "numero": 53
 },
 {
  "id": "ldc-liverpool-gravenberch",
  "album": "ligue-des-champions",
  "club": "Liverpool",
  "joueur": "Gravenberch",
  "numero": 54
 },
 {
  "id": "ldc-liverpool-mac-allister",
  "album": "ligue-des-champions",
  "club": "Liverpool",
  "joueur": "Mac Allister",
  "numero": 55
 },
 {
  "id": "ldc-liverpool-szoboszlai",
  "album": "ligue-des-champions",
  "club": "Liverpool",
  "joueur": "Szoboszlai",
  "numero": 56
 },
 {
  "id": "ldc-liverpool-salah",
  "album": "ligue-des-champions",
  "club": "Liverpool",
  "joueur": "Salah",
  "numero": 57
 },
 {
  "id": "ldc-liverpool-isak",
  "album": "ligue-des-champions",
  "club": "Liverpool",
  "joueur": "Isak",
  "numero": 58
 },
 {
  "id": "ldc-liverpool-wirtz",
  "album": "ligue-des-champions",
  "club": "Liverpool",
  "joueur": "Wirtz",
  "numero": 59
 },
 {
  "id": "ldc-liverpool-gakpo",
  "album": "ligue-des-champions",
  "club": "Liverpool",
  "joueur": "Gakpo",
  "numero": 60
 },
 {
  "id": "ldc-manchester-city-donnarumma",
  "album": "ligue-des-champions",
  "club": "Manchester City",
  "joueur": "Donnarumma",
  "numero": 61
 },
 {
  "id": "ldc-manchester-city-nunes",
  "album": "ligue-des-champions",
  "club": "Manchester City",
  "joueur": "Nunes",
  "numero": 62
 },
 {
  "id": "ldc-manchester-city-dias",
  "album": "ligue-des-champions",
  "club": "Manchester City",
  "joueur": "Dias",
  "numero": 63
 },
 {
  "id": "ldc-manchester-city-gvardiol",
  "album": "ligue-des-champions",
  "club": "Manchester City",
  "joueur": "Gvardiol",
  "numero": 64
 },
 {
  "id": "ldc-manchester-city-o-reilly",
  "album": "ligue-des-champions",
  "club": "Manchester City",
  "joueur": "O'Reilly",
  "numero": 65
 },
 {
  "id": "ldc-manchester-city-rodri",
  "album": "ligue-des-champions",
  "club": "Manchester City",
  "joueur": "Rodri",
  "numero": 66
 },
 {
  "id": "ldc-manchester-city-reijnders",
  "album": "ligue-des-champions",
  "club": "Manchester City",
  "joueur": "Reijnders",
  "numero": 67
 },
 {
  "id": "ldc-manchester-city-bernardo-silva",
  "album": "ligue-des-champions",
  "club": "Manchester City",
  "joueur": "Bernardo Silva",
  "numero": 68
 },
 {
  "id": "ldc-manchester-city-foden",
  "album": "ligue-des-champions",
  "club": "Manchester City",
  "joueur": "Foden",
  "numero": 69
 },
 {
  "id": "ldc-manchester-city-haaland",
  "album": "ligue-des-champions",
  "club": "Manchester City",
  "joueur": "Haaland",
  "numero": 70
 },
 {
  "id": "ldc-manchester-city-doku",
  "album": "ligue-des-champions",
  "club": "Manchester City",
  "joueur": "Doku",
  "numero": 71
 },
 {
  "id": "ldc-manchester-city-marmoush",
  "album": "ligue-des-champions",
  "club": "Manchester City",
  "joueur": "Marmoush",
  "numero": 72
 },
 {
  "id": "ldc-arsenal-raya",
  "album": "ligue-des-champions",
  "club": "Arsenal",
  "joueur": "Raya",
  "numero": 73
 },
 {
  "id": "ldc-arsenal-timber",
  "album": "ligue-des-champions",
  "club": "Arsenal",
  "joueur": "Timber",
  "numero": 74
 },
 {
  "id": "ldc-arsenal-saliba",
  "album": "ligue-des-champions",
  "club": "Arsenal",
  "joueur": "Saliba",
  "numero": 75
 },
 {
  "id": "ldc-arsenal-gabriel",
  "album": "ligue-des-champions",
  "club": "Arsenal",
  "joueur": "Gabriel",
  "numero": 76
 },
 {
  "id": "ldc-arsenal-calafiori",
  "album": "ligue-des-champions",
  "club": "Arsenal",
  "joueur": "Calafiori",
  "numero": 77
 },
 {
  "id": "ldc-arsenal-zubimendi",
  "album": "ligue-des-champions",
  "club": "Arsenal",
  "joueur": "Zubimendi",
  "numero": 78
 },
 {
  "id": "ldc-arsenal-rice",
  "album": "ligue-des-champions",
  "club": "Arsenal",
  "joueur": "Rice",
  "numero": 79
 },
 {
  "id": "ldc-arsenal-degaard",
  "album": "ligue-des-champions",
  "club": "Arsenal",
  "joueur": "Ødegaard",
  "numero": 80
 },
 {
  "id": "ldc-arsenal-saka",
  "album": "ligue-des-champions",
  "club": "Arsenal",
  "joueur": "Saka",
  "numero": 81
 },
 {
  "id": "ldc-arsenal-gyokeres",
  "album": "ligue-des-champions",
  "club": "Arsenal",
  "joueur": "Gyökeres",
  "numero": 82
 },
 {
  "id": "ldc-arsenal-eze",
  "album": "ligue-des-champions",
  "club": "Arsenal",
  "joueur": "Eze",
  "numero": 83
 },
 {
  "id": "ldc-arsenal-martinelli",
  "album": "ligue-des-champions",
  "club": "Arsenal",
  "joueur": "Martinelli",
  "numero": 84
 },
 {
  "id": "ldc-chelsea-sanchez",
  "album": "ligue-des-champions",
  "club": "Chelsea",
  "joueur": "Sánchez",
  "numero": 85
 },
 {
  "id": "ldc-chelsea-james",
  "album": "ligue-des-champions",
  "club": "Chelsea",
  "joueur": "James",
  "numero": 86
 },
 {
  "id": "ldc-chelsea-chalobah",
  "album": "ligue-des-champions",
  "club": "Chelsea",
  "joueur": "Chalobah",
  "numero": 87
 },
 {
  "id": "ldc-chelsea-colwill",
  "album": "ligue-des-champions",
  "club": "Chelsea",
  "joueur": "Colwill",
  "numero": 88
 },
 {
  "id": "ldc-chelsea-cucurella",
  "album": "ligue-des-champions",
  "club": "Chelsea",
  "joueur": "Cucurella",
  "numero": 89
 },
 {
  "id": "ldc-chelsea-caicedo",
  "album": "ligue-des-champions",
  "club": "Chelsea",
  "joueur": "Caicedo",
  "numero": 90
 },
 {
  "id": "ldc-chelsea-enzo-fernandez",
  "album": "ligue-des-champions",
  "club": "Chelsea",
  "joueur": "Enzo Fernández",
  "numero": 91
 },
 {
  "id": "ldc-chelsea-palmer",
  "album": "ligue-des-champions",
  "club": "Chelsea",
  "joueur": "Palmer",
  "numero": 92
 },
 {
  "id": "ldc-chelsea-neto",
  "album": "ligue-des-champions",
  "club": "Chelsea",
  "joueur": "Neto",
  "numero": 93
 },
 {
  "id": "ldc-chelsea-joao-pedro",
  "album": "ligue-des-champions",
  "club": "Chelsea",
  "joueur": "João Pedro",
  "numero": 94
 },
 {
  "id": "ldc-chelsea-estevao",
  "album": "ligue-des-champions",
  "club": "Chelsea",
  "joueur": "Estêvão",
  "numero": 95
 },
 {
  "id": "ldc-chelsea-garnacho",
  "album": "ligue-des-champions",
  "club": "Chelsea",
  "joueur": "Garnacho",
  "numero": 96
 },
 {
  "id": "ldc-inter-milan-sommer",
  "album": "ligue-des-champions",
  "club": "Inter Milan",
  "joueur": "Sommer",
  "numero": 97
 },
 {
  "id": "ldc-inter-milan-pavard",
  "album": "ligue-des-champions",
  "club": "Inter Milan",
  "joueur": "Pavard",
  "numero": 98
 },
 {
  "id": "ldc-inter-milan-acerbi",
  "album": "ligue-des-champions",
  "club": "Inter Milan",
  "joueur": "Acerbi",
  "numero": 99
 },
 {
  "id": "ldc-inter-milan-bastoni",
  "album": "ligue-des-champions",
  "club": "Inter Milan",
  "joueur": "Bastoni",
  "numero": 100
 },
 {
  "id": "ldc-inter-milan-dumfries",
  "album": "ligue-des-champions",
  "club": "Inter Milan",
  "joueur": "Dumfries",
  "numero": 101
 },
 {
  "id": "ldc-inter-milan-barella",
  "album": "ligue-des-champions",
  "club": "Inter Milan",
  "joueur": "Barella",
  "numero": 102
 },
 {
  "id": "ldc-inter-milan-calhanoglu",
  "album": "ligue-des-champions",
  "club": "Inter Milan",
  "joueur": "Çalhanoğlu",
  "numero": 103
 },
 {
  "id": "ldc-inter-milan-mkhitaryan",
  "album": "ligue-des-champions",
  "club": "Inter Milan",
  "joueur": "Mkhitaryan",
  "numero": 104
 },
 {
  "id": "ldc-inter-milan-dimarco",
  "album": "ligue-des-champions",
  "club": "Inter Milan",
  "joueur": "Dimarco",
  "numero": 105
 },
 {
  "id": "ldc-inter-milan-lautaro-martinez",
  "album": "ligue-des-champions",
  "club": "Inter Milan",
  "joueur": "Lautaro Martínez",
  "numero": 106
 },
 {
  "id": "ldc-inter-milan-thuram",
  "album": "ligue-des-champions",
  "club": "Inter Milan",
  "joueur": "Thuram",
  "numero": 107
 },
 {
  "id": "ldc-inter-milan-bonny",
  "album": "ligue-des-champions",
  "club": "Inter Milan",
  "joueur": "Bonny",
  "numero": 108
 },
 {
  "id": "ldc-borussia-dortmund-kobel",
  "album": "ligue-des-champions",
  "club": "Borussia Dortmund",
  "joueur": "Kobel",
  "numero": 109
 },
 {
  "id": "ldc-borussia-dortmund-ryerson",
  "album": "ligue-des-champions",
  "club": "Borussia Dortmund",
  "joueur": "Ryerson",
  "numero": 110
 },
 {
  "id": "ldc-borussia-dortmund-anton",
  "album": "ligue-des-champions",
  "club": "Borussia Dortmund",
  "joueur": "Anton",
  "numero": 111
 },
 {
  "id": "ldc-borussia-dortmund-schlotterbeck",
  "album": "ligue-des-champions",
  "club": "Borussia Dortmund",
  "joueur": "Schlotterbeck",
  "numero": 112
 },
 {
  "id": "ldc-borussia-dortmund-svensson",
  "album": "ligue-des-champions",
  "club": "Borussia Dortmund",
  "joueur": "Svensson",
  "numero": 113
 },
 {
  "id": "ldc-borussia-dortmund-nmecha",
  "album": "ligue-des-champions",
  "club": "Borussia Dortmund",
  "joueur": "Nmecha",
  "numero": 114
 },
 {
  "id": "ldc-borussia-dortmund-sabitzer",
  "album": "ligue-des-champions",
  "club": "Borussia Dortmund",
  "joueur": "Sabitzer",
  "numero": 115
 },
 {
  "id": "ldc-borussia-dortmund-brandt",
  "album": "ligue-des-champions",
  "club": "Borussia Dortmund",
  "joueur": "Brandt",
  "numero": 116
 },
 {
  "id": "ldc-borussia-dortmund-adeyemi",
  "album": "ligue-des-champions",
  "club": "Borussia Dortmund",
  "joueur": "Adeyemi",
  "numero": 117
 },
 {
  "id": "ldc-borussia-dortmund-guirassy",
  "album": "ligue-des-champions",
  "club": "Borussia Dortmund",
  "joueur": "Guirassy",
  "numero": 118
 },
 {
  "id": "ldc-borussia-dortmund-beier",
  "album": "ligue-des-champions",
  "club": "Borussia Dortmund",
  "joueur": "Beier",
  "numero": 119
 },
 {
  "id": "ldc-borussia-dortmund-bellingham",
  "album": "ligue-des-champions",
  "club": "Borussia Dortmund",
  "joueur": "Bellingham",
  "numero": 120
 },
 {
  "id": "ldc-atletico-de-madrid-oblak",
  "album": "ligue-des-champions",
  "club": "Atlético de Madrid",
  "joueur": "Oblak",
  "numero": 121
 },
 {
  "id": "ldc-atletico-de-madrid-llorente",
  "album": "ligue-des-champions",
  "club": "Atlético de Madrid",
  "joueur": "Llorente",
  "numero": 122
 },
 {
  "id": "ldc-atletico-de-madrid-le-normand",
  "album": "ligue-des-champions",
  "club": "Atlético de Madrid",
  "joueur": "Le Normand",
  "numero": 123
 },
 {
  "id": "ldc-atletico-de-madrid-hancko",
  "album": "ligue-des-champions",
  "club": "Atlético de Madrid",
  "joueur": "Hancko",
  "numero": 124
 },
 {
  "id": "ldc-atletico-de-madrid-ruggeri",
  "album": "ligue-des-champions",
  "club": "Atlético de Madrid",
  "joueur": "Ruggeri",
  "numero": 125
 },
 {
  "id": "ldc-atletico-de-madrid-barrios",
  "album": "ligue-des-champions",
  "club": "Atlético de Madrid",
  "joueur": "Barrios",
  "numero": 126
 },
 {
  "id": "ldc-atletico-de-madrid-koke",
  "album": "ligue-des-champions",
  "club": "Atlético de Madrid",
  "joueur": "Koke",
  "numero": 127
 },
 {
  "id": "ldc-atletico-de-madrid-giuliano-simeone",
  "album": "ligue-des-champions",
  "club": "Atlético de Madrid",
  "joueur": "Giuliano Simeone",
  "numero": 128
 },
 {
  "id": "ldc-atletico-de-madrid-baena",
  "album": "ligue-des-champions",
  "club": "Atlético de Madrid",
  "joueur": "Baena",
  "numero": 129
 },
 {
  "id": "ldc-atletico-de-madrid-julian-alvarez",
  "album": "ligue-des-champions",
  "club": "Atlético de Madrid",
  "joueur": "Julián Alvarez",
  "numero": 130
 },
 {
  "id": "ldc-atletico-de-madrid-srloth",
  "album": "ligue-des-champions",
  "club": "Atlético de Madrid",
  "joueur": "Sørloth",
  "numero": 131
 },
 {
  "id": "ldc-atletico-de-madrid-griezmann",
  "album": "ligue-des-champions",
  "club": "Atlético de Madrid",
  "joueur": "Griezmann",
  "numero": 132
 },
 {
  "id": "ldc-bayer-leverkusen-flekken",
  "album": "ligue-des-champions",
  "club": "Bayer Leverkusen",
  "joueur": "Flekken",
  "numero": 133
 },
 {
  "id": "ldc-bayer-leverkusen-quansah",
  "album": "ligue-des-champions",
  "club": "Bayer Leverkusen",
  "joueur": "Quansah",
  "numero": 134
 },
 {
  "id": "ldc-bayer-leverkusen-tapsoba",
  "album": "ligue-des-champions",
  "club": "Bayer Leverkusen",
  "joueur": "Tapsoba",
  "numero": 135
 },
 {
  "id": "ldc-bayer-leverkusen-bade",
  "album": "ligue-des-champions",
  "club": "Bayer Leverkusen",
  "joueur": "Bade",
  "numero": 136
 },
 {
  "id": "ldc-bayer-leverkusen-grimaldo",
  "album": "ligue-des-champions",
  "club": "Bayer Leverkusen",
  "joueur": "Grimaldo",
  "numero": 137
 },
 {
  "id": "ldc-bayer-leverkusen-andrich",
  "album": "ligue-des-champions",
  "club": "Bayer Leverkusen",
  "joueur": "Andrich",
  "numero": 138
 },
 {
  "id": "ldc-bayer-leverkusen-aleix-garcia",
  "album": "ligue-des-champions",
  "club": "Bayer Leverkusen",
  "joueur": "Aleix García",
  "numero": 139
 },
 {
  "id": "ldc-bayer-leverkusen-tillman",
  "album": "ligue-des-champions",
  "club": "Bayer Leverkusen",
  "joueur": "Tillman",
  "numero": 140
 },
 {
  "id": "ldc-bayer-leverkusen-maza",
  "album": "ligue-des-champions",
  "club": "Bayer Leverkusen",
  "joueur": "Maza",
  "numero": 141
 },
 {
  "id": "ldc-bayer-leverkusen-schick",
  "album": "ligue-des-champions",
  "club": "Bayer Leverkusen",
  "joueur": "Schick",
  "numero": 142
 },
 {
  "id": "ldc-bayer-leverkusen-kofane",
  "album": "ligue-des-champions",
  "club": "Bayer Leverkusen",
  "joueur": "Kofane",
  "numero": 143
 },
 {
  "id": "ldc-bayer-leverkusen-tella",
  "album": "ligue-des-champions",
  "club": "Bayer Leverkusen",
  "joueur": "Tella",
  "numero": 144
 },
 {
  "id": "ldc-atalanta-carnesecchi",
  "album": "ligue-des-champions",
  "club": "Atalanta",
  "joueur": "Carnesecchi",
  "numero": 145
 },
 {
  "id": "ldc-atalanta-scalvini",
  "album": "ligue-des-champions",
  "club": "Atalanta",
  "joueur": "Scalvini",
  "numero": 146
 },
 {
  "id": "ldc-atalanta-hien",
  "album": "ligue-des-champions",
  "club": "Atalanta",
  "joueur": "Hien",
  "numero": 147
 },
 {
  "id": "ldc-atalanta-djimsiti",
  "album": "ligue-des-champions",
  "club": "Atalanta",
  "joueur": "Djimsiti",
  "numero": 148
 },
 {
  "id": "ldc-atalanta-bellanova",
  "album": "ligue-des-champions",
  "club": "Atalanta",
  "joueur": "Bellanova",
  "numero": 149
 },
 {
  "id": "ldc-atalanta-ederson",
  "album": "ligue-des-champions",
  "club": "Atalanta",
  "joueur": "Éderson",
  "numero": 150
 },
 {
  "id": "ldc-atalanta-de-roon",
  "album": "ligue-des-champions",
  "club": "Atalanta",
  "joueur": "De Roon",
  "numero": 151
 },
 {
  "id": "ldc-atalanta-zalewski",
  "album": "ligue-des-champions",
  "club": "Atalanta",
  "joueur": "Zalewski",
  "numero": 152
 },
 {
  "id": "ldc-atalanta-de-ketelaere",
  "album": "ligue-des-champions",
  "club": "Atalanta",
  "joueur": "De Ketelaere",
  "numero": 153
 },
 {
  "id": "ldc-atalanta-lookman",
  "album": "ligue-des-champions",
  "club": "Atalanta",
  "joueur": "Lookman",
  "numero": 154
 },
 {
  "id": "ldc-atalanta-scamacca",
  "album": "ligue-des-champions",
  "club": "Atalanta",
  "joueur": "Scamacca",
  "numero": 155
 },
 {
  "id": "ldc-atalanta-krstovic",
  "album": "ligue-des-champions",
  "club": "Atalanta",
  "joueur": "Krstović",
  "numero": 156
 },
 {
  "id": "ldc-juventus-di-gregorio",
  "album": "ligue-des-champions",
  "club": "Juventus",
  "joueur": "Di Gregorio",
  "numero": 157
 },
 {
  "id": "ldc-juventus-kalulu",
  "album": "ligue-des-champions",
  "club": "Juventus",
  "joueur": "Kalulu",
  "numero": 158
 },
 {
  "id": "ldc-juventus-bremer",
  "album": "ligue-des-champions",
  "club": "Juventus",
  "joueur": "Bremer",
  "numero": 159
 },
 {
  "id": "ldc-juventus-kelly",
  "album": "ligue-des-champions",
  "club": "Juventus",
  "joueur": "Kelly",
  "numero": 160
 },
 {
  "id": "ldc-juventus-cambiaso",
  "album": "ligue-des-champions",
  "club": "Juventus",
  "joueur": "Cambiaso",
  "numero": 161
 },
 {
  "id": "ldc-juventus-locatelli",
  "album": "ligue-des-champions",
  "club": "Juventus",
  "joueur": "Locatelli",
  "numero": 162
 },
 {
  "id": "ldc-juventus-thuram",
  "album": "ligue-des-champions",
  "club": "Juventus",
  "joueur": "Thuram",
  "numero": 163
 },
 {
  "id": "ldc-juventus-conceicao",
  "album": "ligue-des-champions",
  "club": "Juventus",
  "joueur": "Conceição",
  "numero": 164
 },
 {
  "id": "ldc-juventus-yldz",
  "album": "ligue-des-champions",
  "club": "Juventus",
  "joueur": "Yıldız",
  "numero": 165
 },
 {
  "id": "ldc-juventus-david",
  "album": "ligue-des-champions",
  "club": "Juventus",
  "joueur": "David",
  "numero": 166
 },
 {
  "id": "ldc-juventus-vlahovic",
  "album": "ligue-des-champions",
  "club": "Juventus",
  "joueur": "Vlahović",
  "numero": 167
 },
 {
  "id": "ldc-juventus-openda",
  "album": "ligue-des-champions",
  "club": "Juventus",
  "joueur": "Openda",
  "numero": 168
 },
 {
  "id": "ldc-naples-milinkovic-savic",
  "album": "ligue-des-champions",
  "club": "Naples",
  "joueur": "Milinković-Savić",
  "numero": 169
 },
 {
  "id": "ldc-naples-di-lorenzo",
  "album": "ligue-des-champions",
  "club": "Naples",
  "joueur": "Di Lorenzo",
  "numero": 170
 },
 {
  "id": "ldc-naples-rrahmani",
  "album": "ligue-des-champions",
  "club": "Naples",
  "joueur": "Rrahmani",
  "numero": 171
 },
 {
  "id": "ldc-naples-buongiorno",
  "album": "ligue-des-champions",
  "club": "Naples",
  "joueur": "Buongiorno",
  "numero": 172
 },
 {
  "id": "ldc-naples-politano",
  "album": "ligue-des-champions",
  "club": "Naples",
  "joueur": "Politano",
  "numero": 173
 },
 {
  "id": "ldc-naples-lobotka",
  "album": "ligue-des-champions",
  "club": "Naples",
  "joueur": "Lobotka",
  "numero": 174
 },
 {
  "id": "ldc-naples-mctominay",
  "album": "ligue-des-champions",
  "club": "Naples",
  "joueur": "McTominay",
  "numero": 175
 },
 {
  "id": "ldc-naples-de-bruyne",
  "album": "ligue-des-champions",
  "club": "Naples",
  "joueur": "De Bruyne",
  "numero": 176
 },
 {
  "id": "ldc-naples-spinazzola",
  "album": "ligue-des-champions",
  "club": "Naples",
  "joueur": "Spinazzola",
  "numero": 177
 },
 {
  "id": "ldc-naples-hjlund",
  "album": "ligue-des-champions",
  "club": "Naples",
  "joueur": "Højlund",
  "numero": 178
 },
 {
  "id": "ldc-naples-neres",
  "album": "ligue-des-champions",
  "club": "Naples",
  "joueur": "Neres",
  "numero": 179
 },
 {
  "id": "ldc-naples-lang",
  "album": "ligue-des-champions",
  "club": "Naples",
  "joueur": "Lang",
  "numero": 180
 },
 {
  "id": "ldc-tottenham-vicario",
  "album": "ligue-des-champions",
  "club": "Tottenham",
  "joueur": "Vicario",
  "numero": 181
 },
 {
  "id": "ldc-tottenham-porro",
  "album": "ligue-des-champions",
  "club": "Tottenham",
  "joueur": "Porro",
  "numero": 182
 },
 {
  "id": "ldc-tottenham-romero",
  "album": "ligue-des-champions",
  "club": "Tottenham",
  "joueur": "Romero",
  "numero": 183
 },
 {
  "id": "ldc-tottenham-van-de-ven",
  "album": "ligue-des-champions",
  "club": "Tottenham",
  "joueur": "Van de Ven",
  "numero": 184
 },
 {
  "id": "ldc-tottenham-spence",
  "album": "ligue-des-champions",
  "club": "Tottenham",
  "joueur": "Spence",
  "numero": 185
 },
 {
  "id": "ldc-tottenham-palhinha",
  "album": "ligue-des-champions",
  "club": "Tottenham",
  "joueur": "Palhinha",
  "numero": 186
 },
 {
  "id": "ldc-tottenham-bentancur",
  "album": "ligue-des-champions",
  "club": "Tottenham",
  "joueur": "Bentancur",
  "numero": 187
 },
 {
  "id": "ldc-tottenham-bergvall",
  "album": "ligue-des-champions",
  "club": "Tottenham",
  "joueur": "Bergvall",
  "numero": 188
 },
 {
  "id": "ldc-tottenham-kudus",
  "album": "ligue-des-champions",
  "club": "Tottenham",
  "joueur": "Kudus",
  "numero": 189
 },
 {
  "id": "ldc-tottenham-richarlison",
  "album": "ligue-des-champions",
  "club": "Tottenham",
  "joueur": "Richarlison",
  "numero": 190
 },
 {
  "id": "ldc-tottenham-simons",
  "album": "ligue-des-champions",
  "club": "Tottenham",
  "joueur": "Simons",
  "numero": 191
 },
 {
  "id": "ldc-tottenham-johnson",
  "album": "ligue-des-champions",
  "club": "Tottenham",
  "joueur": "Johnson",
  "numero": 192
 },
 {
  "id": "ldc-newcastle-pope",
  "album": "ligue-des-champions",
  "club": "Newcastle",
  "joueur": "Pope",
  "numero": 193
 },
 {
  "id": "ldc-newcastle-trippier",
  "album": "ligue-des-champions",
  "club": "Newcastle",
  "joueur": "Trippier",
  "numero": 194
 },
 {
  "id": "ldc-newcastle-thiaw",
  "album": "ligue-des-champions",
  "club": "Newcastle",
  "joueur": "Thiaw",
  "numero": 195
 },
 {
  "id": "ldc-newcastle-botman",
  "album": "ligue-des-champions",
  "club": "Newcastle",
  "joueur": "Botman",
  "numero": 196
 },
 {
  "id": "ldc-newcastle-burn",
  "album": "ligue-des-champions",
  "club": "Newcastle",
  "joueur": "Burn",
  "numero": 197
 },
 {
  "id": "ldc-newcastle-tonali",
  "album": "ligue-des-champions",
  "club": "Newcastle",
  "joueur": "Tonali",
  "numero": 198
 },
 {
  "id": "ldc-newcastle-guimaraes",
  "album": "ligue-des-champions",
  "club": "Newcastle",
  "joueur": "Guimarães",
  "numero": 199
 },
 {
  "id": "ldc-newcastle-joelinton",
  "album": "ligue-des-champions",
  "club": "Newcastle",
  "joueur": "Joelinton",
  "numero": 200
 },
 {
  "id": "ldc-newcastle-elanga",
  "album": "ligue-des-champions",
  "club": "Newcastle",
  "joueur": "Elanga",
  "numero": 201
 },
 {
  "id": "ldc-newcastle-woltemade",
  "album": "ligue-des-champions",
  "club": "Newcastle",
  "joueur": "Woltemade",
  "numero": 202
 },
 {
  "id": "ldc-newcastle-gordon",
  "album": "ligue-des-champions",
  "club": "Newcastle",
  "joueur": "Gordon",
  "numero": 203
 },
 {
  "id": "ldc-newcastle-barnes",
  "album": "ligue-des-champions",
  "club": "Newcastle",
  "joueur": "Barnes",
  "numero": 204
 },
 {
  "id": "ldc-sporting-cp-rui-silva",
  "album": "ligue-des-champions",
  "club": "Sporting CP",
  "joueur": "Rui Silva",
  "numero": 205
 },
 {
  "id": "ldc-sporting-cp-fresneda",
  "album": "ligue-des-champions",
  "club": "Sporting CP",
  "joueur": "Fresneda",
  "numero": 206
 },
 {
  "id": "ldc-sporting-cp-diomande",
  "album": "ligue-des-champions",
  "club": "Sporting CP",
  "joueur": "Diomande",
  "numero": 207
 },
 {
  "id": "ldc-sporting-cp-inacio",
  "album": "ligue-des-champions",
  "club": "Sporting CP",
  "joueur": "Inácio",
  "numero": 208
 },
 {
  "id": "ldc-sporting-cp-araujo",
  "album": "ligue-des-champions",
  "club": "Sporting CP",
  "joueur": "Araújo",
  "numero": 209
 },
 {
  "id": "ldc-sporting-cp-hjulmand",
  "album": "ligue-des-champions",
  "club": "Sporting CP",
  "joueur": "Hjulmand",
  "numero": 210
 },
 {
  "id": "ldc-sporting-cp-morita",
  "album": "ligue-des-champions",
  "club": "Sporting CP",
  "joueur": "Morita",
  "numero": 211
 },
 {
  "id": "ldc-sporting-cp-quenda",
  "album": "ligue-des-champions",
  "club": "Sporting CP",
  "joueur": "Quenda",
  "numero": 212
 },
 {
  "id": "ldc-sporting-cp-trincao",
  "album": "ligue-des-champions",
  "club": "Sporting CP",
  "joueur": "Trincão",
  "numero": 213
 },
 {
  "id": "ldc-sporting-cp-suarez",
  "album": "ligue-des-champions",
  "club": "Sporting CP",
  "joueur": "Suárez",
  "numero": 214
 },
 {
  "id": "ldc-sporting-cp-catamo",
  "album": "ligue-des-champions",
  "club": "Sporting CP",
  "joueur": "Catamo",
  "numero": 215
 },
 {
  "id": "ldc-sporting-cp-ioannidis",
  "album": "ligue-des-champions",
  "club": "Sporting CP",
  "joueur": "Ioannidis",
  "numero": 216
 },
 {
  "id": "ldc-benfica-trubin",
  "album": "ligue-des-champions",
  "club": "Benfica",
  "joueur": "Trubin",
  "numero": 217
 },
 {
  "id": "ldc-benfica-dedic",
  "album": "ligue-des-champions",
  "club": "Benfica",
  "joueur": "Dedić",
  "numero": 218
 },
 {
  "id": "ldc-benfica-antonio-silva",
  "album": "ligue-des-champions",
  "club": "Benfica",
  "joueur": "António Silva",
  "numero": 219
 },
 {
  "id": "ldc-benfica-otamendi",
  "album": "ligue-des-champions",
  "club": "Benfica",
  "joueur": "Otamendi",
  "numero": 220
 },
 {
  "id": "ldc-benfica-dahl",
  "album": "ligue-des-champions",
  "club": "Benfica",
  "joueur": "Dahl",
  "numero": 221
 },
 {
  "id": "ldc-benfica-barrenechea",
  "album": "ligue-des-champions",
  "club": "Benfica",
  "joueur": "Barrenechea",
  "numero": 222
 },
 {
  "id": "ldc-benfica-rios",
  "album": "ligue-des-champions",
  "club": "Benfica",
  "joueur": "Ríos",
  "numero": 223
 },
 {
  "id": "ldc-benfica-aursnes",
  "album": "ligue-des-champions",
  "club": "Benfica",
  "joueur": "Aursnes",
  "numero": 224
 },
 {
  "id": "ldc-benfica-sudakov",
  "album": "ligue-des-champions",
  "club": "Benfica",
  "joueur": "Sudakov",
  "numero": 225
 },
 {
  "id": "ldc-benfica-pavlidis",
  "album": "ligue-des-champions",
  "club": "Benfica",
  "joueur": "Pavlidis",
  "numero": 226
 },
 {
  "id": "ldc-benfica-lukebakio",
  "album": "ligue-des-champions",
  "club": "Benfica",
  "joueur": "Lukebakio",
  "numero": 227
 },
 {
  "id": "ldc-benfica-ivanovic",
  "album": "ligue-des-champions",
  "club": "Benfica",
  "joueur": "Ivanović",
  "numero": 228
 },
 {
  "id": "ldc-marseille-rulli",
  "album": "ligue-des-champions",
  "club": "Marseille",
  "joueur": "Rulli",
  "numero": 229
 },
 {
  "id": "ldc-marseille-pavard",
  "album": "ligue-des-champions",
  "club": "Marseille",
  "joueur": "Pavard",
  "numero": 230
 },
 {
  "id": "ldc-marseille-balerdi",
  "album": "ligue-des-champions",
  "club": "Marseille",
  "joueur": "Balerdi",
  "numero": 231
 },
 {
  "id": "ldc-marseille-aguerd",
  "album": "ligue-des-champions",
  "club": "Marseille",
  "joueur": "Aguerd",
  "numero": 232
 },
 {
  "id": "ldc-marseille-emerson",
  "album": "ligue-des-champions",
  "club": "Marseille",
  "joueur": "Emerson",
  "numero": 233
 },
 {
  "id": "ldc-marseille-hjbjerg",
  "album": "ligue-des-champions",
  "club": "Marseille",
  "joueur": "Højbjerg",
  "numero": 234
 },
 {
  "id": "ldc-marseille-kondogbia",
  "album": "ligue-des-champions",
  "club": "Marseille",
  "joueur": "Kondogbia",
  "numero": 235
 },
 {
  "id": "ldc-marseille-greenwood",
  "album": "ligue-des-champions",
  "club": "Marseille",
  "joueur": "Greenwood",
  "numero": 236
 },
 {
  "id": "ldc-marseille-gomes",
  "album": "ligue-des-champions",
  "club": "Marseille",
  "joueur": "Gomes",
  "numero": 237
 },
 {
  "id": "ldc-marseille-paixao",
  "album": "ligue-des-champions",
  "club": "Marseille",
  "joueur": "Paixão",
  "numero": 238
 },
 {
  "id": "ldc-marseille-aubameyang",
  "album": "ligue-des-champions",
  "club": "Marseille",
  "joueur": "Aubameyang",
  "numero": 239
 },
 {
  "id": "ldc-marseille-gouiri",
  "album": "ligue-des-champions",
  "club": "Marseille",
  "joueur": "Gouiri",
  "numero": 240
 },
 {
  "id": "ldc-monaco-hradecky",
  "album": "ligue-des-champions",
  "club": "Monaco",
  "joueur": "Hradecky",
  "numero": 241
 },
 {
  "id": "ldc-monaco-vanderson",
  "album": "ligue-des-champions",
  "club": "Monaco",
  "joueur": "Vanderson",
  "numero": 242
 },
 {
  "id": "ldc-monaco-kehrer",
  "album": "ligue-des-champions",
  "club": "Monaco",
  "joueur": "Kehrer",
  "numero": 243
 },
 {
  "id": "ldc-monaco-dier",
  "album": "ligue-des-champions",
  "club": "Monaco",
  "joueur": "Dier",
  "numero": 244
 },
 {
  "id": "ldc-monaco-henrique",
  "album": "ligue-des-champions",
  "club": "Monaco",
  "joueur": "Henrique",
  "numero": 245
 },
 {
  "id": "ldc-monaco-camara",
  "album": "ligue-des-champions",
  "club": "Monaco",
  "joueur": "Camara",
  "numero": 246
 },
 {
  "id": "ldc-monaco-zakaria",
  "album": "ligue-des-champions",
  "club": "Monaco",
  "joueur": "Zakaria",
  "numero": 247
 },
 {
  "id": "ldc-monaco-akliouche",
  "album": "ligue-des-champions",
  "club": "Monaco",
  "joueur": "Akliouche",
  "numero": 248
 },
 {
  "id": "ldc-monaco-minamino",
  "album": "ligue-des-champions",
  "club": "Monaco",
  "joueur": "Minamino",
  "numero": 249
 },
 {
  "id": "ldc-monaco-balogun",
  "album": "ligue-des-champions",
  "club": "Monaco",
  "joueur": "Balogun",
  "numero": 250
 },
 {
  "id": "ldc-monaco-biereth",
  "album": "ligue-des-champions",
  "club": "Monaco",
  "joueur": "Biereth",
  "numero": 251
 },
 {
  "id": "ldc-monaco-fati",
  "album": "ligue-des-champions",
  "club": "Monaco",
  "joueur": "Fati",
  "numero": 252
 },
 {
  "id": "ldc-psv-eindhoven-kovar",
  "album": "ligue-des-champions",
  "club": "PSV Eindhoven",
  "joueur": "Kovář",
  "numero": 253
 },
 {
  "id": "ldc-psv-eindhoven-dest",
  "album": "ligue-des-champions",
  "club": "PSV Eindhoven",
  "joueur": "Dest",
  "numero": 254
 },
 {
  "id": "ldc-psv-eindhoven-flamingo",
  "album": "ligue-des-champions",
  "club": "PSV Eindhoven",
  "joueur": "Flamingo",
  "numero": 255
 },
 {
  "id": "ldc-psv-eindhoven-gasiorowski",
  "album": "ligue-des-champions",
  "club": "PSV Eindhoven",
  "joueur": "Gasiorowski",
  "numero": 256
 },
 {
  "id": "ldc-psv-eindhoven-salah-eddine",
  "album": "ligue-des-champions",
  "club": "PSV Eindhoven",
  "joueur": "Salah-Eddine",
  "numero": 257
 },
 {
  "id": "ldc-psv-eindhoven-schouten",
  "album": "ligue-des-champions",
  "club": "PSV Eindhoven",
  "joueur": "Schouten",
  "numero": 258
 },
 {
  "id": "ldc-psv-eindhoven-veerman",
  "album": "ligue-des-champions",
  "club": "PSV Eindhoven",
  "joueur": "Veerman",
  "numero": 259
 },
 {
  "id": "ldc-psv-eindhoven-saibari",
  "album": "ligue-des-champions",
  "club": "PSV Eindhoven",
  "joueur": "Saibari",
  "numero": 260
 },
 {
  "id": "ldc-psv-eindhoven-man",
  "album": "ligue-des-champions",
  "club": "PSV Eindhoven",
  "joueur": "Man",
  "numero": 261
 },
 {
  "id": "ldc-psv-eindhoven-pepi",
  "album": "ligue-des-champions",
  "club": "PSV Eindhoven",
  "joueur": "Pepi",
  "numero": 262
 },
 {
  "id": "ldc-psv-eindhoven-perisic",
  "album": "ligue-des-champions",
  "club": "PSV Eindhoven",
  "joueur": "Perišić",
  "numero": 263
 },
 {
  "id": "ldc-psv-eindhoven-til",
  "album": "ligue-des-champions",
  "club": "PSV Eindhoven",
  "joueur": "Til",
  "numero": 264
 },
 {
  "id": "ldc-ajax-jaros",
  "album": "ligue-des-champions",
  "club": "Ajax",
  "joueur": "Jaros",
  "numero": 265
 },
 {
  "id": "ldc-ajax-gaaei",
  "album": "ligue-des-champions",
  "club": "Ajax",
  "joueur": "Gaaei",
  "numero": 266
 },
 {
  "id": "ldc-ajax-itakura",
  "album": "ligue-des-champions",
  "club": "Ajax",
  "joueur": "Itakura",
  "numero": 267
 },
 {
  "id": "ldc-ajax-baas",
  "album": "ligue-des-champions",
  "club": "Ajax",
  "joueur": "Baas",
  "numero": 268
 },
 {
  "id": "ldc-ajax-wijndal",
  "album": "ligue-des-champions",
  "club": "Ajax",
  "joueur": "Wijndal",
  "numero": 269
 },
 {
  "id": "ldc-ajax-regeer",
  "album": "ligue-des-champions",
  "club": "Ajax",
  "joueur": "Regeer",
  "numero": 270
 },
 {
  "id": "ldc-ajax-taylor",
  "album": "ligue-des-champions",
  "club": "Ajax",
  "joueur": "Taylor",
  "numero": 271
 },
 {
  "id": "ldc-ajax-gloukh",
  "album": "ligue-des-champions",
  "club": "Ajax",
  "joueur": "Gloukh",
  "numero": 272
 },
 {
  "id": "ldc-ajax-berghuis",
  "album": "ligue-des-champions",
  "club": "Ajax",
  "joueur": "Berghuis",
  "numero": 273
 },
 {
  "id": "ldc-ajax-weghorst",
  "album": "ligue-des-champions",
  "club": "Ajax",
  "joueur": "Weghorst",
  "numero": 274
 },
 {
  "id": "ldc-ajax-godts",
  "album": "ligue-des-champions",
  "club": "Ajax",
  "joueur": "Godts",
  "numero": 275
 },
 {
  "id": "ldc-ajax-moro",
  "album": "ligue-des-champions",
  "club": "Ajax",
  "joueur": "Moro",
  "numero": 276
 },
 {
  "id": "ldc-club-bruges-mignolet",
  "album": "ligue-des-champions",
  "club": "Club Bruges",
  "joueur": "Mignolet",
  "numero": 277
 },
 {
  "id": "ldc-club-bruges-seys",
  "album": "ligue-des-champions",
  "club": "Club Bruges",
  "joueur": "Seys",
  "numero": 278
 },
 {
  "id": "ldc-club-bruges-ordonez",
  "album": "ligue-des-champions",
  "club": "Club Bruges",
  "joueur": "Ordóñez",
  "numero": 279
 },
 {
  "id": "ldc-club-bruges-mechele",
  "album": "ligue-des-champions",
  "club": "Club Bruges",
  "joueur": "Mechele",
  "numero": 280
 },
 {
  "id": "ldc-club-bruges-meijer",
  "album": "ligue-des-champions",
  "club": "Club Bruges",
  "joueur": "Meijer",
  "numero": 281
 },
 {
  "id": "ldc-club-bruges-onyedika",
  "album": "ligue-des-champions",
  "club": "Club Bruges",
  "joueur": "Onyedika",
  "numero": 282
 },
 {
  "id": "ldc-club-bruges-vanaken",
  "album": "ligue-des-champions",
  "club": "Club Bruges",
  "joueur": "Vanaken",
  "numero": 283
 },
 {
  "id": "ldc-club-bruges-stankovic",
  "album": "ligue-des-champions",
  "club": "Club Bruges",
  "joueur": "Stanković",
  "numero": 284
 },
 {
  "id": "ldc-club-bruges-forbs",
  "album": "ligue-des-champions",
  "club": "Club Bruges",
  "joueur": "Forbs",
  "numero": 285
 },
 {
  "id": "ldc-club-bruges-tresoldi",
  "album": "ligue-des-champions",
  "club": "Club Bruges",
  "joueur": "Tresoldi",
  "numero": 286
 },
 {
  "id": "ldc-club-bruges-tzolis",
  "album": "ligue-des-champions",
  "club": "Club Bruges",
  "joueur": "Tzolis",
  "numero": 287
 },
 {
  "id": "ldc-club-bruges-vetlesen",
  "album": "ligue-des-champions",
  "club": "Club Bruges",
  "joueur": "Vetlesen",
  "numero": 288
 },
 {
  "id": "ldc-galatasaray-ugurcan-cakr",
  "album": "ligue-des-champions",
  "club": "Galatasaray",
  "joueur": "Uğurcan Çakır",
  "numero": 289
 },
 {
  "id": "ldc-galatasaray-sallai",
  "album": "ligue-des-champions",
  "club": "Galatasaray",
  "joueur": "Sallai",
  "numero": 290
 },
 {
  "id": "ldc-galatasaray-sanchez",
  "album": "ligue-des-champions",
  "club": "Galatasaray",
  "joueur": "Sánchez",
  "numero": 291
 },
 {
  "id": "ldc-galatasaray-bardakc",
  "album": "ligue-des-champions",
  "club": "Galatasaray",
  "joueur": "Bardakcı",
  "numero": 292
 },
 {
  "id": "ldc-galatasaray-jakobs",
  "album": "ligue-des-champions",
  "club": "Galatasaray",
  "joueur": "Jakobs",
  "numero": 293
 },
 {
  "id": "ldc-galatasaray-torreira",
  "album": "ligue-des-champions",
  "club": "Galatasaray",
  "joueur": "Torreira",
  "numero": 294
 },
 {
  "id": "ldc-galatasaray-lemina",
  "album": "ligue-des-champions",
  "club": "Galatasaray",
  "joueur": "Lemina",
  "numero": 295
 },
 {
  "id": "ldc-galatasaray-sane",
  "album": "ligue-des-champions",
  "club": "Galatasaray",
  "joueur": "Sané",
  "numero": 296
 },
 {
  "id": "ldc-galatasaray-gundogan",
  "album": "ligue-des-champions",
  "club": "Galatasaray",
  "joueur": "Gündoğan",
  "numero": 297
 },
 {
  "id": "ldc-galatasaray-ylmaz",
  "album": "ligue-des-champions",
  "club": "Galatasaray",
  "joueur": "Yılmaz",
  "numero": 298
 },
 {
  "id": "ldc-galatasaray-osimhen",
  "album": "ligue-des-champions",
  "club": "Galatasaray",
  "joueur": "Osimhen",
  "numero": 299
 },
 {
  "id": "ldc-galatasaray-icardi",
  "album": "ligue-des-champions",
  "club": "Galatasaray",
  "joueur": "Icardi",
  "numero": 300
 },
 {
  "id": "ldc-slavia-prague-stanek",
  "album": "ligue-des-champions",
  "club": "Slavia Prague",
  "joueur": "Staněk",
  "numero": 301
 },
 {
  "id": "ldc-slavia-prague-doudera",
  "album": "ligue-des-champions",
  "club": "Slavia Prague",
  "joueur": "Douděra",
  "numero": 302
 },
 {
  "id": "ldc-slavia-prague-zima",
  "album": "ligue-des-champions",
  "club": "Slavia Prague",
  "joueur": "Zima",
  "numero": 303
 },
 {
  "id": "ldc-slavia-prague-holes",
  "album": "ligue-des-champions",
  "club": "Slavia Prague",
  "joueur": "Holeš",
  "numero": 304
 },
 {
  "id": "ldc-slavia-prague-boril",
  "album": "ligue-des-champions",
  "club": "Slavia Prague",
  "joueur": "Bořil",
  "numero": 305
 },
 {
  "id": "ldc-slavia-prague-sadilek",
  "album": "ligue-des-champions",
  "club": "Slavia Prague",
  "joueur": "Sadílek",
  "numero": 306
 },
 {
  "id": "ldc-slavia-prague-zafeiris",
  "album": "ligue-des-champions",
  "club": "Slavia Prague",
  "joueur": "Zafeiris",
  "numero": 307
 },
 {
  "id": "ldc-slavia-prague-provod",
  "album": "ligue-des-champions",
  "club": "Slavia Prague",
  "joueur": "Provod",
  "numero": 308
 },
 {
  "id": "ldc-slavia-prague-chytil",
  "album": "ligue-des-champions",
  "club": "Slavia Prague",
  "joueur": "Chytil",
  "numero": 309
 },
 {
  "id": "ldc-slavia-prague-chory",
  "album": "ligue-des-champions",
  "club": "Slavia Prague",
  "joueur": "Chorý",
  "numero": 310
 },
 {
  "id": "ldc-slavia-prague-kusej",
  "album": "ligue-des-champions",
  "club": "Slavia Prague",
  "joueur": "Kušej",
  "numero": 311
 },
 {
  "id": "ldc-slavia-prague-schranz",
  "album": "ligue-des-champions",
  "club": "Slavia Prague",
  "joueur": "Schranz",
  "numero": 312
 },
 {
  "id": "ldc-olympiacos-tzolakis",
  "album": "ligue-des-champions",
  "club": "Olympiacos",
  "joueur": "Tzolakis",
  "numero": 313
 },
 {
  "id": "ldc-olympiacos-costinha",
  "album": "ligue-des-champions",
  "club": "Olympiacos",
  "joueur": "Costinha",
  "numero": 314
 },
 {
  "id": "ldc-olympiacos-retsos",
  "album": "ligue-des-champions",
  "club": "Olympiacos",
  "joueur": "Retsos",
  "numero": 315
 },
 {
  "id": "ldc-olympiacos-pirola",
  "album": "ligue-des-champions",
  "club": "Olympiacos",
  "joueur": "Pirola",
  "numero": 316
 },
 {
  "id": "ldc-olympiacos-ortega",
  "album": "ligue-des-champions",
  "club": "Olympiacos",
  "joueur": "Ortega",
  "numero": 317
 },
 {
  "id": "ldc-olympiacos-dani-garcia",
  "album": "ligue-des-champions",
  "club": "Olympiacos",
  "joueur": "Dani García",
  "numero": 318
 },
 {
  "id": "ldc-olympiacos-hezze",
  "album": "ligue-des-champions",
  "club": "Olympiacos",
  "joueur": "Hezze",
  "numero": 319
 },
 {
  "id": "ldc-olympiacos-rodinei",
  "album": "ligue-des-champions",
  "club": "Olympiacos",
  "joueur": "Rodinei",
  "numero": 320
 },
 {
  "id": "ldc-olympiacos-chiquinho",
  "album": "ligue-des-champions",
  "club": "Olympiacos",
  "joueur": "Chiquinho",
  "numero": 321
 },
 {
  "id": "ldc-olympiacos-el-kaabi",
  "album": "ligue-des-champions",
  "club": "Olympiacos",
  "joueur": "El Kaabi",
  "numero": 322
 },
 {
  "id": "ldc-olympiacos-podence",
  "album": "ligue-des-champions",
  "club": "Olympiacos",
  "joueur": "Podence",
  "numero": 323
 },
 {
  "id": "ldc-olympiacos-taremi",
  "album": "ligue-des-champions",
  "club": "Olympiacos",
  "joueur": "Taremi",
  "numero": 324
 },
 {
  "id": "ldc-fc-copenhague-kotarski",
  "album": "ligue-des-champions",
  "club": "FC Copenhague",
  "joueur": "Kotarski",
  "numero": 325
 },
 {
  "id": "ldc-fc-copenhague-huescas",
  "album": "ligue-des-champions",
  "club": "FC Copenhague",
  "joueur": "Huescas",
  "numero": 326
 },
 {
  "id": "ldc-fc-copenhague-gabriel-pereira",
  "album": "ligue-des-champions",
  "club": "FC Copenhague",
  "joueur": "Gabriel Pereira",
  "numero": 327
 },
 {
  "id": "ldc-fc-copenhague-hatzidiakos",
  "album": "ligue-des-champions",
  "club": "FC Copenhague",
  "joueur": "Hatzidiakos",
  "numero": 328
 },
 {
  "id": "ldc-fc-copenhague-lopez",
  "album": "ligue-des-champions",
  "club": "FC Copenhague",
  "joueur": "López",
  "numero": 329
 },
 {
  "id": "ldc-fc-copenhague-lerager",
  "album": "ligue-des-champions",
  "club": "FC Copenhague",
  "joueur": "Lerager",
  "numero": 330
 },
 {
  "id": "ldc-fc-copenhague-falk",
  "album": "ligue-des-champions",
  "club": "FC Copenhague",
  "joueur": "Falk",
  "numero": 331
 },
 {
  "id": "ldc-fc-copenhague-elyounoussi",
  "album": "ligue-des-champions",
  "club": "FC Copenhague",
  "joueur": "Elyounoussi",
  "numero": 332
 },
 {
  "id": "ldc-fc-copenhague-claesson",
  "album": "ligue-des-champions",
  "club": "FC Copenhague",
  "joueur": "Claesson",
  "numero": 333
 },
 {
  "id": "ldc-fc-copenhague-cornelius",
  "album": "ligue-des-champions",
  "club": "FC Copenhague",
  "joueur": "Cornelius",
  "numero": 334
 },
 {
  "id": "ldc-fc-copenhague-achouri",
  "album": "ligue-des-champions",
  "club": "FC Copenhague",
  "joueur": "Achouri",
  "numero": 335
 },
 {
  "id": "ldc-fc-copenhague-moukoko",
  "album": "ligue-des-champions",
  "club": "FC Copenhague",
  "joueur": "Moukoko",
  "numero": 336
 },
 {
  "id": "ldc-bod-glimt-haikin",
  "album": "ligue-des-champions",
  "club": "Bodø/Glimt",
  "joueur": "Haikin",
  "numero": 337
 },
 {
  "id": "ldc-bod-glimt-sjvold",
  "album": "ligue-des-champions",
  "club": "Bodø/Glimt",
  "joueur": "Sjøvold",
  "numero": 338
 },
 {
  "id": "ldc-bod-glimt-bjrtuft",
  "album": "ligue-des-champions",
  "club": "Bodø/Glimt",
  "joueur": "Bjørtuft",
  "numero": 339
 },
 {
  "id": "ldc-bod-glimt-gundersen",
  "album": "ligue-des-champions",
  "club": "Bodø/Glimt",
  "joueur": "Gundersen",
  "numero": 340
 },
 {
  "id": "ldc-bod-glimt-bjrkan",
  "album": "ligue-des-champions",
  "club": "Bodø/Glimt",
  "joueur": "Bjørkan",
  "numero": 341
 },
 {
  "id": "ldc-bod-glimt-berg",
  "album": "ligue-des-champions",
  "club": "Bodø/Glimt",
  "joueur": "Berg",
  "numero": 342
 },
 {
  "id": "ldc-bod-glimt-evjen",
  "album": "ligue-des-champions",
  "club": "Bodø/Glimt",
  "joueur": "Evjen",
  "numero": 343
 },
 {
  "id": "ldc-bod-glimt-fet",
  "album": "ligue-des-champions",
  "club": "Bodø/Glimt",
  "joueur": "Fet",
  "numero": 344
 },
 {
  "id": "ldc-bod-glimt-blomberg",
  "album": "ligue-des-champions",
  "club": "Bodø/Glimt",
  "joueur": "Blomberg",
  "numero": 345
 },
 {
  "id": "ldc-bod-glimt-hgh",
  "album": "ligue-des-champions",
  "club": "Bodø/Glimt",
  "joueur": "Høgh",
  "numero": 346
 },
 {
  "id": "ldc-bod-glimt-hauge",
  "album": "ligue-des-champions",
  "club": "Bodø/Glimt",
  "joueur": "Hauge",
  "numero": 347
 },
 {
  "id": "ldc-bod-glimt-helmersen",
  "album": "ligue-des-champions",
  "club": "Bodø/Glimt",
  "joueur": "Helmersen",
  "numero": 348
 },
 {
  "id": "ldc-union-saint-gilloise-scherpen",
  "album": "ligue-des-champions",
  "club": "Union Saint-Gilloise",
  "joueur": "Scherpen",
  "numero": 349
 },
 {
  "id": "ldc-union-saint-gilloise-mac-allister",
  "album": "ligue-des-champions",
  "club": "Union Saint-Gilloise",
  "joueur": "Mac Allister",
  "numero": 350
 },
 {
  "id": "ldc-union-saint-gilloise-burgess",
  "album": "ligue-des-champions",
  "club": "Union Saint-Gilloise",
  "joueur": "Burgess",
  "numero": 351
 },
 {
  "id": "ldc-union-saint-gilloise-leysen",
  "album": "ligue-des-champions",
  "club": "Union Saint-Gilloise",
  "joueur": "Leysen",
  "numero": 352
 },
 {
  "id": "ldc-union-saint-gilloise-khalaili",
  "album": "ligue-des-champions",
  "club": "Union Saint-Gilloise",
  "joueur": "Khalaili",
  "numero": 353
 },
 {
  "id": "ldc-union-saint-gilloise-sadiki",
  "album": "ligue-des-champions",
  "club": "Union Saint-Gilloise",
  "joueur": "Sadiki",
  "numero": 354
 },
 {
  "id": "ldc-union-saint-gilloise-van-de-perre",
  "album": "ligue-des-champions",
  "club": "Union Saint-Gilloise",
  "joueur": "Van de Perre",
  "numero": 355
 },
 {
  "id": "ldc-union-saint-gilloise-niang",
  "album": "ligue-des-champions",
  "club": "Union Saint-Gilloise",
  "joueur": "Niáng",
  "numero": 356
 },
 {
  "id": "ldc-union-saint-gilloise-ait-el-hadj",
  "album": "ligue-des-champions",
  "club": "Union Saint-Gilloise",
  "joueur": "Ait El Hadj",
  "numero": 357
 },
 {
  "id": "ldc-union-saint-gilloise-david",
  "album": "ligue-des-champions",
  "club": "Union Saint-Gilloise",
  "joueur": "David",
  "numero": 358
 },
 {
  "id": "ldc-union-saint-gilloise-rodriguez",
  "album": "ligue-des-champions",
  "club": "Union Saint-Gilloise",
  "joueur": "Rodríguez",
  "numero": 359
 },
 {
  "id": "ldc-union-saint-gilloise-florucz",
  "album": "ligue-des-champions",
  "club": "Union Saint-Gilloise",
  "joueur": "Florucz",
  "numero": 360
 },
 {
  "id": "ldc-qarabag-kochalski",
  "album": "ligue-des-champions",
  "club": "Qarabağ",
  "joueur": "Kochalski",
  "numero": 361
 },
 {
  "id": "ldc-qarabag-silva",
  "album": "ligue-des-champions",
  "club": "Qarabağ",
  "joueur": "Silva",
  "numero": 362
 },
 {
  "id": "ldc-qarabag-mustafazad",
  "album": "ligue-des-champions",
  "club": "Qarabağ",
  "joueur": "Mustafazadə",
  "numero": 363
 },
 {
  "id": "ldc-qarabag-medina",
  "album": "ligue-des-champions",
  "club": "Qarabağ",
  "joueur": "Medina",
  "numero": 364
 },
 {
  "id": "ldc-qarabag-cfrquliyev",
  "album": "ligue-des-champions",
  "club": "Qarabağ",
  "joueur": "Cəfərquliyev",
  "numero": 365
 },
 {
  "id": "ldc-qarabag-bicalho",
  "album": "ligue-des-champions",
  "club": "Qarabağ",
  "joueur": "Bicalho",
  "numero": 366
 },
 {
  "id": "ldc-qarabag-jankovic",
  "album": "ligue-des-champions",
  "club": "Qarabağ",
  "joueur": "Janković",
  "numero": 367
 },
 {
  "id": "ldc-qarabag-leandro-andrade",
  "album": "ligue-des-champions",
  "club": "Qarabağ",
  "joueur": "Leandro Andrade",
  "numero": 368
 },
 {
  "id": "ldc-qarabag-zoubir",
  "album": "ligue-des-champions",
  "club": "Qarabağ",
  "joueur": "Zoubir",
  "numero": 369
 },
 {
  "id": "ldc-qarabag-duran",
  "album": "ligue-des-champions",
  "club": "Qarabağ",
  "joueur": "Durán",
  "numero": 370
 },
 {
  "id": "ldc-qarabag-kady",
  "album": "ligue-des-champions",
  "club": "Qarabağ",
  "joueur": "Kady",
  "numero": 371
 },
 {
  "id": "ldc-qarabag-axundzad",
  "album": "ligue-des-champions",
  "club": "Qarabağ",
  "joueur": "Axundzadə",
  "numero": 372
 },
 {
  "id": "ldc-kairat-almaty-zarutskiy",
  "album": "ligue-des-champions",
  "club": "Kairat Almaty",
  "joueur": "Zarutskiy",
  "numero": 373
 },
 {
  "id": "ldc-kairat-almaty-mata",
  "album": "ligue-des-champions",
  "club": "Kairat Almaty",
  "joueur": "Mata",
  "numero": 374
 },
 {
  "id": "ldc-kairat-almaty-martynovich",
  "album": "ligue-des-champions",
  "club": "Kairat Almaty",
  "joueur": "Martynovich",
  "numero": 375
 },
 {
  "id": "ldc-kairat-almaty-sorokin",
  "album": "ligue-des-champions",
  "club": "Kairat Almaty",
  "joueur": "Sorokin",
  "numero": 376
 },
 {
  "id": "ldc-kairat-almaty-tapalov",
  "album": "ligue-des-champions",
  "club": "Kairat Almaty",
  "joueur": "Tapalov",
  "numero": 377
 },
 {
  "id": "ldc-kairat-almaty-glazer",
  "album": "ligue-des-champions",
  "club": "Kairat Almaty",
  "joueur": "Glazer",
  "numero": 378
 },
 {
  "id": "ldc-kairat-almaty-arad",
  "album": "ligue-des-champions",
  "club": "Kairat Almaty",
  "joueur": "Arad",
  "numero": 379
 },
 {
  "id": "ldc-kairat-almaty-mrynskiy",
  "album": "ligue-des-champions",
  "club": "Kairat Almaty",
  "joueur": "Mrynskiy",
  "numero": 380
 },
 {
  "id": "ldc-kairat-almaty-jorginho",
  "album": "ligue-des-champions",
  "club": "Kairat Almaty",
  "joueur": "Jorginho",
  "numero": 381
 },
 {
  "id": "ldc-kairat-almaty-satpayev",
  "album": "ligue-des-champions",
  "club": "Kairat Almaty",
  "joueur": "Satpayev",
  "numero": 382
 },
 {
  "id": "ldc-kairat-almaty-gromyko",
  "album": "ligue-des-champions",
  "club": "Kairat Almaty",
  "joueur": "Gromyko",
  "numero": 383
 },
 {
  "id": "ldc-kairat-almaty-edmilson",
  "album": "ligue-des-champions",
  "club": "Kairat Almaty",
  "joueur": "Edmilson",
  "numero": 384
 },
 {
  "id": "ldc-pafos-fc-michail",
  "album": "ligue-des-champions",
  "club": "Pafos FC",
  "joueur": "Michail",
  "numero": 385
 },
 {
  "id": "ldc-pafos-fc-correia",
  "album": "ligue-des-champions",
  "club": "Pafos FC",
  "joueur": "Correia",
  "numero": 386
 },
 {
  "id": "ldc-pafos-fc-luckassen",
  "album": "ligue-des-champions",
  "club": "Pafos FC",
  "joueur": "Luckassen",
  "numero": 387
 },
 {
  "id": "ldc-pafos-fc-goldar",
  "album": "ligue-des-champions",
  "club": "Pafos FC",
  "joueur": "Goldar",
  "numero": 388
 },
 {
  "id": "ldc-pafos-fc-pileas",
  "album": "ligue-des-champions",
  "club": "Pafos FC",
  "joueur": "Pileas",
  "numero": 389
 },
 {
  "id": "ldc-pafos-fc-sunjic",
  "album": "ligue-des-champions",
  "club": "Pafos FC",
  "joueur": "Šunjić",
  "numero": 390
 },
 {
  "id": "ldc-pafos-fc-dragomir",
  "album": "ligue-des-champions",
  "club": "Pafos FC",
  "joueur": "Dragomir",
  "numero": 391
 },
 {
  "id": "ldc-pafos-fc-jaja",
  "album": "ligue-des-champions",
  "club": "Pafos FC",
  "joueur": "Jajá",
  "numero": 392
 },
 {
  "id": "ldc-pafos-fc-orsic",
  "album": "ligue-des-champions",
  "club": "Pafos FC",
  "joueur": "Oršić",
  "numero": 393
 },
 {
  "id": "ldc-pafos-fc-anderson",
  "album": "ligue-des-champions",
  "club": "Pafos FC",
  "joueur": "Anderson",
  "numero": 394
 },
 {
  "id": "ldc-pafos-fc-dimata",
  "album": "ligue-des-champions",
  "club": "Pafos FC",
  "joueur": "Dimata",
  "numero": 395
 },
 {
  "id": "ldc-pafos-fc-bassouamina",
  "album": "ligue-des-champions",
  "club": "Pafos FC",
  "joueur": "Bassouamina",
  "numero": 396
 },
 {
  "id": "ldc-athletic-bilbao-simon",
  "album": "ligue-des-champions",
  "club": "Athletic Bilbao",
  "joueur": "Simón",
  "numero": 397
 },
 {
  "id": "ldc-athletic-bilbao-areso",
  "album": "ligue-des-champions",
  "club": "Athletic Bilbao",
  "joueur": "Areso",
  "numero": 398
 },
 {
  "id": "ldc-athletic-bilbao-vivian",
  "album": "ligue-des-champions",
  "club": "Athletic Bilbao",
  "joueur": "Vivian",
  "numero": 399
 },
 {
  "id": "ldc-athletic-bilbao-laporte",
  "album": "ligue-des-champions",
  "club": "Athletic Bilbao",
  "joueur": "Laporte",
  "numero": 400
 },
 {
  "id": "ldc-athletic-bilbao-berchiche",
  "album": "ligue-des-champions",
  "club": "Athletic Bilbao",
  "joueur": "Berchiche",
  "numero": 401
 },
 {
  "id": "ldc-athletic-bilbao-jauregizar",
  "album": "ligue-des-champions",
  "club": "Athletic Bilbao",
  "joueur": "Jauregizar",
  "numero": 402
 },
 {
  "id": "ldc-athletic-bilbao-galarreta",
  "album": "ligue-des-champions",
  "club": "Athletic Bilbao",
  "joueur": "Galarreta",
  "numero": 403
 },
 {
  "id": "ldc-athletic-bilbao-sancet",
  "album": "ligue-des-champions",
  "club": "Athletic Bilbao",
  "joueur": "Sancet",
  "numero": 404
 },
 {
  "id": "ldc-athletic-bilbao-inaki-williams",
  "album": "ligue-des-champions",
  "club": "Athletic Bilbao",
  "joueur": "Iñaki Williams",
  "numero": 405
 },
 {
  "id": "ldc-athletic-bilbao-guruzeta",
  "album": "ligue-des-champions",
  "club": "Athletic Bilbao",
  "joueur": "Guruzeta",
  "numero": 406
 },
 {
  "id": "ldc-athletic-bilbao-nico-williams",
  "album": "ligue-des-champions",
  "club": "Athletic Bilbao",
  "joueur": "Nico Williams",
  "numero": 407
 },
 {
  "id": "ldc-athletic-bilbao-berenguer",
  "album": "ligue-des-champions",
  "club": "Athletic Bilbao",
  "joueur": "Berenguer",
  "numero": 408
 },
 {
  "id": "ldc-villarreal-junior",
  "album": "ligue-des-champions",
  "club": "Villarreal",
  "joueur": "Júnior",
  "numero": 409
 },
 {
  "id": "ldc-villarreal-mourino",
  "album": "ligue-des-champions",
  "club": "Villarreal",
  "joueur": "Mouriño",
  "numero": 410
 },
 {
  "id": "ldc-villarreal-foyth",
  "album": "ligue-des-champions",
  "club": "Villarreal",
  "joueur": "Foyth",
  "numero": 411
 },
 {
  "id": "ldc-villarreal-veiga",
  "album": "ligue-des-champions",
  "club": "Villarreal",
  "joueur": "Veiga",
  "numero": 412
 },
 {
  "id": "ldc-villarreal-cardona",
  "album": "ligue-des-champions",
  "club": "Villarreal",
  "joueur": "Cardona",
  "numero": 413
 },
 {
  "id": "ldc-villarreal-parejo",
  "album": "ligue-des-champions",
  "club": "Villarreal",
  "joueur": "Parejo",
  "numero": 414
 },
 {
  "id": "ldc-villarreal-comesana",
  "album": "ligue-des-champions",
  "club": "Villarreal",
  "joueur": "Comesaña",
  "numero": 415
 },
 {
  "id": "ldc-villarreal-buchanan",
  "album": "ligue-des-champions",
  "club": "Villarreal",
  "joueur": "Buchanan",
  "numero": 416
 },
 {
  "id": "ldc-villarreal-moleiro",
  "album": "ligue-des-champions",
  "club": "Villarreal",
  "joueur": "Moleiro",
  "numero": 417
 },
 {
  "id": "ldc-villarreal-pepe",
  "album": "ligue-des-champions",
  "club": "Villarreal",
  "joueur": "Pépé",
  "numero": 418
 },
 {
  "id": "ldc-villarreal-mikautadze",
  "album": "ligue-des-champions",
  "club": "Villarreal",
  "joueur": "Mikautadze",
  "numero": 419
 },
 {
  "id": "ldc-villarreal-ayoze-perez",
  "album": "ligue-des-champions",
  "club": "Villarreal",
  "joueur": "Ayoze Pérez",
  "numero": 420
 },
 {
  "id": "ldc-eintracht-francfort-zetterer",
  "album": "ligue-des-champions",
  "club": "Eintracht Francfort",
  "joueur": "Zetterer",
  "numero": 421
 },
 {
  "id": "ldc-eintracht-francfort-kristensen",
  "album": "ligue-des-champions",
  "club": "Eintracht Francfort",
  "joueur": "Kristensen",
  "numero": 422
 },
 {
  "id": "ldc-eintracht-francfort-koch",
  "album": "ligue-des-champions",
  "club": "Eintracht Francfort",
  "joueur": "Koch",
  "numero": 423
 },
 {
  "id": "ldc-eintracht-francfort-theate",
  "album": "ligue-des-champions",
  "club": "Eintracht Francfort",
  "joueur": "Theate",
  "numero": 424
 },
 {
  "id": "ldc-eintracht-francfort-brown",
  "album": "ligue-des-champions",
  "club": "Eintracht Francfort",
  "joueur": "Brown",
  "numero": 425
 },
 {
  "id": "ldc-eintracht-francfort-skhiri",
  "album": "ligue-des-champions",
  "club": "Eintracht Francfort",
  "joueur": "Skhiri",
  "numero": 426
 },
 {
  "id": "ldc-eintracht-francfort-larsson",
  "album": "ligue-des-champions",
  "club": "Eintracht Francfort",
  "joueur": "Larsson",
  "numero": 427
 },
 {
  "id": "ldc-eintracht-francfort-doan",
  "album": "ligue-des-champions",
  "club": "Eintracht Francfort",
  "joueur": "Dōan",
  "numero": 428
 },
 {
  "id": "ldc-eintracht-francfort-uzun",
  "album": "ligue-des-champions",
  "club": "Eintracht Francfort",
  "joueur": "Uzun",
  "numero": 429
 },
 {
  "id": "ldc-eintracht-francfort-bahoya",
  "album": "ligue-des-champions",
  "club": "Eintracht Francfort",
  "joueur": "Bahoya",
  "numero": 430
 },
 {
  "id": "ldc-eintracht-francfort-burkardt",
  "album": "ligue-des-champions",
  "club": "Eintracht Francfort",
  "joueur": "Burkardt",
  "numero": 431
 },
 {
  "id": "ldc-eintracht-francfort-wahi",
  "album": "ligue-des-champions",
  "club": "Eintracht Francfort",
  "joueur": "Wahi",
  "numero": 432
 }
];
