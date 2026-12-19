// Infos joueurs pour le dos des cartes (identité, carrière, fait marquant).
// Sources réelles uniquement : TheSportsDB (API gratuite, cache ci-dessous),
// carrieres.ts et faits-marquants.ts pour les stars. Aucun chiffre inventé :
// matchs/buts = totaux connus par ancien club quand la source les fournit
// (pas de stats de saison en cours : non fournies par la source gratuite).
// Couverture : identité 305/432, carrière 276/432,
// matchs/buts par club 185/432, fait marquant 43/432.
export interface EtapeCarriere {
  club: string;
  annees?: string;
  matchs?: number;
  buts?: number;
}
export interface InfoJoueur {
  nomComplet?: string;
  nationalite?: string;
  poste?: string;
  dateNaissance?: string;
  taille?: string;
  carriere?: EtapeCarriere[];
  faitMarquant?: string;
}
export const INFOS_JOUEURS: Record<string, InfoJoueur> = {
 "ldc-paris-saint-germain-donnarumma": {
  "nomComplet": "Gianluigi Donnarumma",
  "nationalite": "Italie",
  "poste": "Gardien",
  "dateNaissance": "1999-02-25",
  "carriere": [
   {
    "club": "Milan",
    "annees": "2015–2021",
    "matchs": 215,
    "buts": 0
   },
   {
    "club": "Paris SG",
    "annees": "2021–2025",
    "matchs": 104,
    "buts": 0
   },
   {
    "club": "Manchester City",
    "annees": "2025–",
    "matchs": 34,
    "buts": 0
   }
  ],
  "faitMarquant": "Héros de l'Italie à l'Euro 2020 aux tirs au but"
 },
 "ldc-paris-saint-germain-hakimi": {
  "nomComplet": "Achraf Hakimi",
  "nationalite": "Maroc",
  "poste": "Défenseur droit",
  "dateNaissance": "1998-11-04",
  "carriere": [
   {
    "club": "Real Madrid",
    "annees": "2017–2020"
   },
   {
    "club": "Dortmund",
    "annees": "2018–2020"
   },
   {
    "club": "Inter",
    "annees": "2020–2021"
   },
   {
    "club": "Paris Saint-Germain"
   }
  ],
  "faitMarquant": "Latéral parmi les plus rapides du monde, champion d'Europe avec le PSG"
 },
 "ldc-paris-saint-germain-marquinhos": {
  "nomComplet": "Marquinhos",
  "nationalite": "Brésil",
  "poste": "Défenseur central",
  "dateNaissance": "1994-05-14",
  "carriere": [
   {
    "club": "Corinthians",
    "annees": "2012–2013",
    "matchs": 14,
    "buts": 0
   },
   {
    "club": "Roma",
    "annees": "2012–2013",
    "matchs": 26,
    "buts": 0
   },
   {
    "club": "Paris Saint-Germain",
    "annees": "2013–",
    "matchs": 335,
    "buts": 29
   }
  ]
 },
 "ldc-paris-saint-germain-pacho": {
  "nomComplet": "Willian Pacho",
  "nationalite": "Équateur",
  "poste": "Défenseur central",
  "dateNaissance": "2001-10-16",
  "carriere": [
   {
    "club": "Independiente del Valle",
    "annees": "2019–2022"
   },
   {
    "club": "Antwerp",
    "annees": "2022–2023"
   },
   {
    "club": "Eintracht Frankfurt",
    "annees": "2023–2024"
   },
   {
    "club": "Paris Saint-Germain"
   }
  ]
 },
 "ldc-paris-saint-germain-nuno-mendes": {
  "nomComplet": "Nuno Mendes",
  "nationalite": "Portugal",
  "poste": "Défenseur gauche",
  "dateNaissance": "2002-06-19",
  "carriere": [
   {
    "club": "Sporting CP",
    "annees": "2019–2022"
   },
   {
    "club": "Paris SG",
    "annees": "2021–2022"
   },
   {
    "club": "Paris Saint-Germain"
   }
  ]
 },
 "ldc-paris-saint-germain-vitinha": {
  "nomComplet": "Vitinha",
  "nationalite": "Portugal",
  "poste": "Milieu central",
  "dateNaissance": "2000-02-13",
  "carriere": [
   {
    "club": "FC Porto",
    "annees": "2020–2022"
   },
   {
    "club": "Wolves",
    "annees": "2020–2021"
   },
   {
    "club": "Paris Saint-Germain"
   }
  ]
 },
 "ldc-paris-saint-germain-fabian-ruiz": {
  "nomComplet": "Fabián Ruiz",
  "nationalite": "Espagne",
  "poste": "Milieu central",
  "dateNaissance": "1996-04-03",
  "carriere": [
   {
    "club": "Betis",
    "annees": "2014–2018"
   },
   {
    "club": "Elche",
    "annees": "2017–"
   },
   {
    "club": "Napoli",
    "annees": "2018–2022"
   },
   {
    "club": "Paris Saint-Germain"
   }
  ]
 },
 "ldc-paris-saint-germain-joao-neves": {
  "nomComplet": "João Neves",
  "nationalite": "Portugal",
  "poste": "Milieu défensif",
  "dateNaissance": "2004-09-27",
  "carriere": [
   {
    "club": "Benfica",
    "annees": "2022–2024"
   },
   {
    "club": "Paris Saint-Germain"
   }
  ]
 },
 "ldc-paris-saint-germain-dembele": {
  "nomComplet": "Ousmane Dembélé",
  "nationalite": "France",
  "poste": "Ailier droit",
  "dateNaissance": "1997-05-15",
  "carriere": [
   {
    "club": "Rennes",
    "annees": "2015–2016"
   },
   {
    "club": "Dortmund",
    "annees": "2016–2017"
   },
   {
    "club": "Barcelona",
    "annees": "2017–2023"
   },
   {
    "club": "Paris Saint-Germain"
   }
  ],
  "faitMarquant": "Vainqueur de la Ligue des champions avec le PSG en 2025"
 },
 "ldc-paris-saint-germain-kvaratskhelia": {
  "nomComplet": "Khvicha Kvaratskhelia",
  "nationalite": "Géorgie",
  "poste": "Left Wing",
  "dateNaissance": "2001-02-12",
  "carriere": [
   {
    "club": "Dinamo Tbilisi",
    "annees": "2017–2018"
   },
   {
    "club": "Metalurgi Rustavi",
    "annees": "2018–2019"
   },
   {
    "club": "Lok. Moscow",
    "annees": "2019–"
   },
   {
    "club": "FK Rubin Kazan",
    "annees": "2019–2022"
   },
   {
    "club": "Dinamo Batumi",
    "annees": "2022–"
   },
   {
    "club": "Paris Saint-Germain"
   }
  ],
  "faitMarquant": "Surnommé « Kvaradona » à Naples"
 },
 "ldc-paris-saint-germain-doue": {
  "nomComplet": "Désiré Doué",
  "nationalite": "France",
  "poste": "Milieu gauche",
  "dateNaissance": "2005-06-03",
  "carriere": [
   {
    "club": "Rennes",
    "annees": "2022–2024"
   },
   {
    "club": "Paris Saint-Germain"
   }
  ]
 },
 "ldc-paris-saint-germain-barcola": {
  "nomComplet": "Bradley Barcola",
  "nationalite": "France",
  "poste": "Left Wing",
  "dateNaissance": "2002-09-02",
  "carriere": [
   {
    "club": "Lyon",
    "annees": "2021–2023",
    "matchs": 40,
    "buts": 5
   },
   {
    "club": "Paris Saint-Germain",
    "annees": "2023–2026",
    "matchs": 88,
    "buts": 29
   },
   {
    "club": "Liverpool",
    "annees": "2026–",
    "matchs": 0,
    "buts": 0
   }
  ]
 },
 "ldc-real-madrid-courtois": {
  "nomComplet": "Thibaut Courtois",
  "nationalite": "Belgique",
  "poste": "Gardien",
  "dateNaissance": "1992-05-11",
  "carriere": [
   {
    "club": "Genk",
    "annees": "2009–2011",
    "matchs": 41,
    "buts": 0
   },
   {
    "club": "Chelsea",
    "annees": "2011–2018",
    "matchs": 126,
    "buts": 0
   },
   {
    "club": "Atletico Madrid",
    "annees": "2011–2014",
    "matchs": 111,
    "buts": 0
   },
   {
    "club": "Real Madrid",
    "annees": "2018–",
    "matchs": 232,
    "buts": 0
   }
  ],
  "faitMarquant": "Homme du match de la finale de Ligue des champions 2022"
 },
 "ldc-real-madrid-alexander-arnold": {
  "nomComplet": "Trent Alexander-Arnold",
  "nationalite": "Angleterre",
  "poste": "Défenseur droit",
  "dateNaissance": "1998-10-07",
  "carriere": [
   {
    "club": "Liverpool",
    "annees": "2016–2025",
    "matchs": 259,
    "buts": 18
   },
   {
    "club": "Real Madrid",
    "annees": "2025–",
    "matchs": 21,
    "buts": 0
   }
  ],
  "faitMarquant": "Défenseur célèbre pour ses passes décisives"
 },
 "ldc-real-madrid-rudiger": {
  "nomComplet": "Antonio Rüdiger",
  "nationalite": "Allemagne",
  "poste": "Défenseur central",
  "dateNaissance": "1993-03-03",
  "carriere": [
   {
    "club": "Stuttgart",
    "annees": "2012–2016",
    "matchs": 66,
    "buts": 2
   },
   {
    "club": "Roma",
    "annees": "2015–2017",
    "matchs": 56,
    "buts": 2
   },
   {
    "club": "Chelsea",
    "annees": "2017–2022",
    "matchs": 133,
    "buts": 9
   },
   {
    "club": "Real Madrid"
   }
  ]
 },
 "ldc-real-madrid-huijsen": {
  "nomComplet": "Dean Huijsen",
  "nationalite": "Espagne",
  "poste": "Défenseur central",
  "dateNaissance": "2005-04-14",
  "carriere": [
   {
    "club": "Juventus",
    "annees": "2023–2024",
    "matchs": 1,
    "buts": 0
   },
   {
    "club": "Roma",
    "annees": "2024–",
    "matchs": 13,
    "buts": 2
   },
   {
    "club": "Real Madrid"
   }
  ]
 },
 "ldc-real-madrid-valverde": {
  "nomComplet": "Federico Valverde",
  "nationalite": "Uruguay",
  "poste": "Milieu central",
  "dateNaissance": "1998-07-22",
  "carriere": [
   {
    "club": "Peñarol",
    "annees": "2015–2016",
    "matchs": 12,
    "buts": 0
   },
   {
    "club": "La Coruna",
    "annees": "2017–2018"
   },
   {
    "club": "Real Madrid",
    "annees": "2017–",
    "matchs": 244,
    "buts": 25
   }
  ],
  "faitMarquant": "« El Halcón », frappe de balle redoutable"
 },
 "ldc-real-madrid-tchouameni": {
  "nomComplet": "Aurélien Tchouaméni",
  "nationalite": "France",
  "poste": "Milieu défensif",
  "dateNaissance": "2000-01-27",
  "carriere": [
   {
    "club": "Bordeaux",
    "annees": "2017–2020",
    "matchs": 25,
    "buts": 0
   },
   {
    "club": "Monaco",
    "annees": "2020–2022",
    "matchs": 74,
    "buts": 5
   },
   {
    "club": "France",
    "annees": "2021–"
   },
   {
    "club": "Real Madrid"
   }
  ]
 },
 "ldc-real-madrid-bellingham": {
  "nomComplet": "Jude Bellingham",
  "nationalite": "Angleterre",
  "poste": "Milieu offensif",
  "dateNaissance": "2003-06-29",
  "carriere": [
   {
    "club": "Birmingham",
    "annees": "2019–2020",
    "matchs": 41,
    "buts": 4
   },
   {
    "club": "Dortmund",
    "annees": "2020–2023",
    "matchs": 92,
    "buts": 12
   },
   {
    "club": "Real Madrid",
    "annees": "2023–",
    "matchs": 87,
    "buts": 34
   }
  ],
  "faitMarquant": "Golden Boy 2023, numéro 5 au Real Madrid"
 },
 "ldc-real-madrid-arda-guler": {
  "nomComplet": "Arda Güler",
  "nationalite": "Turquie",
  "poste": "Milieu offensif",
  "dateNaissance": "2005-02-25",
  "carriere": [
   {
    "club": "Fenerbahce",
    "annees": "2021–2023",
    "matchs": 32,
    "buts": 7
   },
   {
    "club": "Real Madrid",
    "annees": "2023–",
    "matchs": 71,
    "buts": 13
   }
  ]
 },
 "ldc-real-madrid-vinicius-junior": {
  "nomComplet": "Vinícius Júnior",
  "nationalite": "Brésil",
  "poste": "Left Wing",
  "dateNaissance": "2000-07-12",
  "carriere": [
   {
    "club": "Flamengo",
    "annees": "2017–2018",
    "matchs": 50,
    "buts": 11
   },
   {
    "club": "Real Madrid Castilla",
    "annees": "2018–",
    "matchs": 5,
    "buts": 4
   },
   {
    "club": "Real Madrid",
    "annees": "2018–",
    "matchs": 242,
    "buts": 77
   }
  ],
  "faitMarquant": "But de la victoire en finale de Ligue des champions 2022"
 },
 "ldc-real-madrid-mbappe": {
  "nomComplet": "Kylian Mbappé",
  "nationalite": "France",
  "poste": "Avant-centre",
  "dateNaissance": "1998-12-20",
  "carriere": [
   {
    "club": "Monaco",
    "annees": "2016–2018"
   },
   {
    "club": "Paris SG",
    "annees": "2017–2024",
    "matchs": 205,
    "buts": 175
   },
   {
    "club": "Real Madrid"
   }
  ],
  "faitMarquant": "Triplé en finale de Coupe du Monde 2022"
 },
 "ldc-real-madrid-rodrygo": {
  "nomComplet": "Rodrygo",
  "nationalite": "Brésil",
  "poste": "Ailier droit",
  "dateNaissance": "2001-01-09",
  "carriere": [
   {
    "club": "Santos FC",
    "annees": "2017–2019",
    "matchs": 41,
    "buts": 9
   },
   {
    "club": "Real Madrid Castilla",
    "annees": "2019–",
    "matchs": 3,
    "buts": 2
   },
   {
    "club": "Real Madrid",
    "annees": "2019–",
    "matchs": 191,
    "buts": 33
   }
  ]
 },
 "ldc-fc-barcelone-joan-garcia": {
  "nomComplet": "Joan Garcia",
  "nationalite": "Espagne",
  "poste": "Gardien",
  "dateNaissance": "2001-05-04",
  "carriere": [
   {
    "club": "Espanyol",
    "annees": "2021–2025",
    "matchs": 55,
    "buts": 0
   },
   {
    "club": "FC Barcelone"
   }
  ]
 },
 "ldc-fc-barcelone-kounde": {
  "nomComplet": "Jules Koundé",
  "nationalite": "France",
  "poste": "Défenseur droit",
  "dateNaissance": "1998-11-12",
  "carriere": [
   {
    "club": "Bordeaux",
    "annees": "2016–2019",
    "matchs": 55,
    "buts": 2
   },
   {
    "club": "Sevilla",
    "annees": "2019–2022",
    "matchs": 95,
    "buts": 5
   },
   {
    "club": "Barcelona",
    "annees": "2022–",
    "matchs": 126,
    "buts": 5
   }
  ]
 },
 "ldc-fc-barcelone-cubarsi": {
  "nomComplet": "Pau Cubarsí",
  "nationalite": "Espagne",
  "poste": "Défenseur central",
  "dateNaissance": "2007-01-22",
  "carriere": [
   {
    "club": "Barcelona Atlètic",
    "annees": "2023–2024"
   },
   {
    "club": "Barcelona",
    "annees": "2024–",
    "matchs": 85,
    "buts": 1
   }
  ]
 },
 "ldc-fc-barcelone-pedri": {
  "nomComplet": "Pedri",
  "nationalite": "Espagne",
  "poste": "Milieu",
  "carriere": [
   {
    "club": "Las Palmas"
   },
   {
    "club": "FC Barcelone"
   }
  ],
  "faitMarquant": "Golden Boy 2021"
 },
 "ldc-fc-barcelone-de-jong": {
  "nomComplet": "Frenkie de Jong",
  "nationalite": "The Netherlands",
  "poste": "Milieu central",
  "dateNaissance": "1997-05-12",
  "carriere": [
   {
    "club": "Ajax",
    "annees": "2016–2019",
    "matchs": 57,
    "buts": 4
   },
   {
    "club": "FC Barcelone"
   }
  ],
  "faitMarquant": "Milieu néerlandais formé à l'Ajax, passé au Barça"
 },
 "ldc-fc-barcelone-olmo": {
  "nomComplet": "Dani Olmo",
  "nationalite": "Espagne",
  "poste": "Milieu offensif",
  "dateNaissance": "1998-05-07",
  "carriere": [
   {
    "club": "Dinamo Zagreb",
    "annees": "2015–2020",
    "matchs": 80,
    "buts": 20
   },
   {
    "club": "RB Leipzig",
    "annees": "2020–2024",
    "matchs": 107,
    "buts": 17
   },
   {
    "club": "FC Barcelone"
   }
  ]
 },
 "ldc-fc-barcelone-lamine-yamal": {
  "nomComplet": "Lamine Yamal",
  "nationalite": "Espagne",
  "poste": "Ailier droit",
  "dateNaissance": "2007-07-13",
  "carriere": [
   {
    "club": "Barcelona Atlètic",
    "annees": "2023–2024"
   },
   {
    "club": "Barcelona",
    "annees": "2023–",
    "matchs": 101,
    "buts": 30
   }
  ],
  "faitMarquant": "Champion d'Europe 2024 à 17 ans"
 },
 "ldc-fc-barcelone-lewandowski": {
  "nomComplet": "Robert Lewandowski",
  "nationalite": "Pologne",
  "poste": "Avant-centre",
  "dateNaissance": "1988-08-21",
  "carriere": [
   {
    "club": "Znicz Pruszków",
    "annees": "2006–2008",
    "matchs": 59,
    "buts": 36
   },
   {
    "club": "Lech Poznan",
    "annees": "2008–2010",
    "matchs": 58,
    "buts": 32
   },
   {
    "club": "Dortmund",
    "annees": "2010–2014",
    "matchs": 131,
    "buts": 74
   },
   {
    "club": "FC Barcelone"
   }
  ],
  "faitMarquant": "41 buts en une saison de Bundesliga"
 },
 "ldc-fc-barcelone-raphinha": {
  "nomComplet": "Raphinha",
  "nationalite": "Brésil",
  "poste": "Avant-centre",
  "dateNaissance": "1996-12-14",
  "carriere": [
   {
    "club": "Avai FC",
    "annees": "2015–2016"
   },
   {
    "club": "Vitoria",
    "annees": "2016–2018"
   },
   {
    "club": "Sporting CP",
    "annees": "2018–2019",
    "matchs": 28,
    "buts": 6
   },
   {
    "club": "Rennes",
    "annees": "2019–2020",
    "matchs": 28,
    "buts": 6
   },
   {
    "club": "FC Barcelone"
   }
  ]
 },
 "ldc-fc-barcelone-ferran-torres": {
  "nomComplet": "Ferran Torres",
  "nationalite": "Espagne",
  "poste": "Avant-centre",
  "dateNaissance": "2000-02-29",
  "carriere": [
   {
    "club": "Valencia Mestalla",
    "annees": "2016–2017",
    "matchs": 12,
    "buts": 1
   },
   {
    "club": "Valencia",
    "annees": "2017–2020",
    "matchs": 71,
    "buts": 6
   },
   {
    "club": "Manchester City",
    "annees": "2020–2022",
    "matchs": 28,
    "buts": 9
   },
   {
    "club": "Barcelona",
    "annees": "2022–2026",
    "matchs": 140,
    "buts": 41
   },
   {
    "club": "FC Barcelone"
   }
  ]
 },
 "ldc-bayern-munich-neuer": {
  "nomComplet": "Manuel Neuer",
  "nationalite": "Allemagne",
  "poste": "Gardien",
  "dateNaissance": "1986-03-27",
  "carriere": [
   {
    "club": "Schalke 04",
    "annees": "2005–2011",
    "matchs": 156,
    "buts": 0
   },
   {
    "club": "Germany",
    "annees": "2009–2026"
   },
   {
    "club": "Bayern Munich",
    "annees": "2011–",
    "matchs": 394,
    "buts": 0
   }
  ],
  "faitMarquant": "Gardien-libéro, champion du monde 2014"
 },
 "ldc-bayern-munich-laimer": {
  "nomComplet": "Konrad Laimer",
  "nationalite": "Autriche",
  "poste": "Défenseur droit",
  "dateNaissance": "1997-05-27",
  "carriere": [
   {
    "club": "FC Liefering",
    "annees": "2014–2015"
   },
   {
    "club": "Red Bull Salzburg",
    "annees": "2015–2017"
   },
   {
    "club": "RasenBallsport Leipzig",
    "annees": "2017–2023"
   },
   {
    "club": "Bayern Munich"
   }
  ]
 },
 "ldc-bayern-munich-upamecano": {
  "nomComplet": "Dayot Upamecano",
  "nationalite": "France",
  "poste": "Défenseur central",
  "dateNaissance": "1998-10-27",
  "carriere": [
   {
    "club": "Red Bull Salzburg",
    "annees": "2015–2017"
   },
   {
    "club": "RasenBallsport Leipzig",
    "annees": "2017–2021"
   },
   {
    "club": "Bayern Munich"
   }
  ]
 },
 "ldc-bayern-munich-tah": {
  "nomComplet": "Jonathan Tah",
  "nationalite": "Allemagne",
  "poste": "Défenseur central",
  "dateNaissance": "1996-02-11",
  "carriere": [
   {
    "club": "Hamburg",
    "annees": "2013–2015"
   },
   {
    "club": "Fortuna Düsseldorf",
    "annees": "2014–2015"
   },
   {
    "club": "Bayer Leverkusen",
    "annees": "2015–2025"
   },
   {
    "club": "Bayern Munich"
   }
  ]
 },
 "ldc-bayern-munich-davies": {
  "nomComplet": "Alphonso Davies",
  "nationalite": "Canada",
  "poste": "Défenseur gauche",
  "dateNaissance": "2000-11-02",
  "carriere": [
   {
    "club": "Vancouver Whitecaps",
    "annees": "2016–2018"
   },
   {
    "club": "Bayern Munich"
   }
  ]
 },
 "ldc-bayern-munich-kimmich": {
  "nomComplet": "Joshua Kimmich",
  "nationalite": "Allemagne",
  "poste": "Milieu défensif",
  "dateNaissance": "1995-02-08",
  "carriere": [
   {
    "club": "RasenBallsport Leipzig",
    "annees": "2013–2015"
   },
   {
    "club": "Bayern Munich"
   }
  ]
 },
 "ldc-bayern-munich-olise": {
  "nomComplet": "Michael Olise",
  "nationalite": "France",
  "poste": "Ailier droit",
  "dateNaissance": "2001-12-12",
  "carriere": [
   {
    "club": "Reading",
    "annees": "2019–2021",
    "matchs": 67,
    "buts": 7
   },
   {
    "club": "Crystal Palace",
    "annees": "2021–2024",
    "matchs": 82,
    "buts": 14
   },
   {
    "club": "Bayern Munich"
   }
  ]
 },
 "ldc-bayern-munich-musiala": {
  "nomComplet": "Jamal Musiala",
  "nationalite": "Allemagne",
  "poste": "Milieu offensif",
  "dateNaissance": "2003-02-26",
  "carriere": [
   {
    "club": "Bayern Munich"
   }
  ],
  "faitMarquant": "Dribbleur surnommé « Bambi » au Bayern"
 },
 "ldc-bayern-munich-luis-diaz": {
  "nomComplet": "Luis Díaz",
  "nationalite": "Colombie",
  "poste": "Left Wing",
  "dateNaissance": "1997-01-13",
  "carriere": [
   {
    "club": "Barranquilla FC",
    "annees": "2016–2017"
   },
   {
    "club": "Atlético Junior",
    "annees": "2017–2019"
   },
   {
    "club": "FC Porto",
    "annees": "2019–2022"
   },
   {
    "club": "Liverpool",
    "annees": "2022–2025"
   },
   {
    "club": "Bayern Munich"
   }
  ]
 },
 "ldc-bayern-munich-kane": {
  "nomComplet": "Harry Kane",
  "nationalite": "Angleterre",
  "poste": "Avant-centre",
  "dateNaissance": "1993-07-28",
  "carriere": [
   {
    "club": "Leyton Orient",
    "annees": "2011–",
    "matchs": 18,
    "buts": 5
   },
   {
    "club": "Millwall",
    "annees": "2012–",
    "matchs": 22,
    "buts": 7
   },
   {
    "club": "Norwich",
    "annees": "2012–2013",
    "matchs": 3,
    "buts": 0
   },
   {
    "club": "Leicester",
    "annees": "2013–",
    "matchs": 13,
    "buts": 2
   },
   {
    "club": "Bayern Munich"
   }
  ],
  "faitMarquant": "Meilleur buteur de l'histoire de l'Angleterre et de Tottenham"
 },
 "ldc-bayern-munich-gnabry": {
  "nomComplet": "Serge Gnabry",
  "nationalite": "Allemagne",
  "poste": "Ailier droit",
  "dateNaissance": "1995-07-14",
  "carriere": [
   {
    "club": "Arsenal",
    "annees": "2012–2016"
   },
   {
    "club": "Werder Bremen",
    "annees": "2016–2017"
   },
   {
    "club": "Hoffenheim",
    "annees": "2017–2018"
   },
   {
    "club": "Bayern Munich"
   }
  ]
 },
 "ldc-liverpool-alisson": {
  "nomComplet": "Alisson Becker",
  "nationalite": "Brésil",
  "poste": "Gardien",
  "dateNaissance": "1992-10-02",
  "carriere": [
   {
    "club": "Internacional",
    "annees": "2012–2016",
    "matchs": 80,
    "buts": 0
   },
   {
    "club": "Roma",
    "annees": "2016–2018",
    "matchs": 37,
    "buts": 0
   },
   {
    "club": "Liverpool",
    "annees": "2018–",
    "matchs": 255,
    "buts": 1
   }
  ],
  "faitMarquant": "Gardien buteur d'une tête en 2021"
 },
 "ldc-liverpool-van-dijk": {
  "nomComplet": "Virgil van Dijk",
  "nationalite": "The Netherlands",
  "poste": "Défenseur central",
  "dateNaissance": "1991-07-08",
  "carriere": [
   {
    "club": "FC Groningen",
    "annees": "2011–2013",
    "matchs": 62,
    "buts": 7
   },
   {
    "club": "Celtic",
    "annees": "2013–2015",
    "matchs": 76,
    "buts": 9
   },
   {
    "club": "Southampton",
    "annees": "2015–2017"
   },
   {
    "club": "Liverpool"
   }
  ],
  "faitMarquant": "Capitaine de Liverpool, élu joueur de Premier League en 2019"
 },
 "ldc-liverpool-mac-allister": {
  "nomComplet": "Alexis Mac Allister",
  "nationalite": "Argentine",
  "poste": "Milieu central",
  "dateNaissance": "1998-12-24",
  "carriere": [
   {
    "club": "Argentinos Juniors",
    "annees": "2016–2019",
    "matchs": 56,
    "buts": 8
   },
   {
    "club": "Brighton",
    "annees": "2019–2023"
   },
   {
    "club": "Argentinos Juniors",
    "annees": "2019–",
    "matchs": 10,
    "buts": 2
   },
   {
    "club": "Boca Juniors",
    "annees": "2019–2020",
    "matchs": 13,
    "buts": 1
   },
   {
    "club": "Liverpool",
    "annees": "2023–",
    "matchs": 105,
    "buts": 12
   }
  ]
 },
 "ldc-liverpool-szoboszlai": {
  "nomComplet": "Dominik Szoboszlai",
  "nationalite": "Hongrie",
  "poste": "Milieu central",
  "dateNaissance": "2000-10-25",
  "carriere": [
   {
    "club": "FC Liefering",
    "annees": "2017–2018",
    "matchs": 42,
    "buts": 16
   },
   {
    "club": "Liverpool"
   }
  ]
 },
 "ldc-liverpool-salah": {
  "nomComplet": "Mohamed Salah",
  "nationalite": "Égypte",
  "poste": "Ailier droit",
  "dateNaissance": "1992-06-15",
  "carriere": [
   {
    "club": "Al-Mokawloon al-Arab",
    "annees": "2010–2012"
   },
   {
    "club": "FC Basel",
    "annees": "2012–2014",
    "matchs": 47,
    "buts": 9
   },
   {
    "club": "Chelsea",
    "annees": "2014–2016",
    "matchs": 13,
    "buts": 2
   },
   {
    "club": "Roma",
    "annees": "2016–2017",
    "matchs": 31,
    "buts": 15
   },
   {
    "club": "Liverpool"
   }
  ],
  "faitMarquant": "Meilleur buteur africain de l'histoire de la Premier League"
 },
 "ldc-liverpool-isak": {
  "nomComplet": "Alexander Isak",
  "nationalite": "Suède",
  "poste": "Avant-centre",
  "dateNaissance": "1999-09-21",
  "carriere": [
   {
    "club": "AIK",
    "annees": "2016–2017",
    "matchs": 24,
    "buts": 10
   },
   {
    "club": "Dortmund",
    "annees": "2017–2019",
    "matchs": 5,
    "buts": 0
   },
   {
    "club": "Sociedad",
    "annees": "2019–2022",
    "matchs": 105,
    "buts": 33
   },
   {
    "club": "Liverpool"
   }
  ],
  "faitMarquant": "Attaquant suédois passé par Newcastle puis Liverpool"
 },
 "ldc-liverpool-wirtz": {
  "nomComplet": "Florian Wirtz",
  "nationalite": "Allemagne",
  "poste": "Milieu offensif",
  "dateNaissance": "2003-05-03",
  "carriere": [
   {
    "club": "Bayer Leverkusen",
    "annees": "2020–2025",
    "matchs": 140,
    "buts": 35
   },
   {
    "club": "Liverpool",
    "annees": "2025–",
    "matchs": 33,
    "buts": 5
   }
  ],
  "faitMarquant": "Meneur du Bayer Leverkusen champion invaincu en 2024"
 },
 "ldc-liverpool-gakpo": {
  "nomComplet": "Cody Gakpo",
  "nationalite": "The Netherlands",
  "poste": "Left Wing",
  "dateNaissance": "1999-05-07",
  "carriere": [
   {
    "club": "Jong PSV",
    "annees": "2016–2019",
    "matchs": 26,
    "buts": 17
   },
   {
    "club": "PSV Eindhoven",
    "annees": "2018–2022"
   },
   {
    "club": "Liverpool",
    "annees": "2023–",
    "matchs": 127,
    "buts": 32
   }
  ],
  "faitMarquant": "Trois buts à la Coupe du Monde 2022"
 },
 "ldc-manchester-city-donnarumma": {
  "nomComplet": "Gianluigi Donnarumma",
  "nationalite": "Italie",
  "poste": "Gardien",
  "dateNaissance": "1999-02-25",
  "carriere": [
   {
    "club": "Milan",
    "annees": "2015–2021",
    "matchs": 215,
    "buts": 0
   },
   {
    "club": "Paris SG",
    "annees": "2021–2025",
    "matchs": 104,
    "buts": 0
   },
   {
    "club": "Manchester City",
    "annees": "2025–",
    "matchs": 34,
    "buts": 0
   }
  ],
  "faitMarquant": "Héros de l'Italie à l'Euro 2020 aux tirs au but"
 },
 "ldc-manchester-city-dias": {
  "nomComplet": "Rúben Dias",
  "nationalite": "Portugal",
  "poste": "Défenseur central",
  "dateNaissance": "1997-05-14",
  "carriere": [
   {
    "club": "Benfica",
    "annees": "2017–2020",
    "matchs": 91,
    "buts": 9
   },
   {
    "club": "Manchester City",
    "annees": "2020–",
    "matchs": 170,
    "buts": 5
   }
  ],
  "faitMarquant": "Joueur de Premier League de la saison 2020-2021 en défenseur"
 },
 "ldc-manchester-city-gvardiol": {
  "nomComplet": "Joško Gvardiol",
  "nationalite": "Croatie",
  "poste": "Défenseur central",
  "dateNaissance": "2002-01-23",
  "carriere": [
   {
    "club": "Dinamo Zagreb",
    "annees": "2019–2021",
    "matchs": 13,
    "buts": 1
   },
   {
    "club": "RB Leipzig",
    "annees": "2021–2023"
   },
   {
    "club": "Manchester City"
   }
  ]
 },
 "ldc-manchester-city-rodri": {
  "nomComplet": "Rodri",
  "nationalite": "Espagne",
  "poste": "Milieu défensif",
  "carriere": [
   {
    "club": "Villarreal"
   },
   {
    "club": "Atlético de Madrid"
   },
   {
    "club": "Manchester City"
   }
  ],
  "faitMarquant": "Ballon d'Or 2024"
 },
 "ldc-manchester-city-reijnders": {
  "nomComplet": "Tijjani Reijnders",
  "nationalite": "The Netherlands",
  "poste": "Milieu central",
  "dateNaissance": "1998-07-26",
  "carriere": [
   {
    "club": "PEC Zwolle",
    "annees": "2017–",
    "matchs": 1,
    "buts": 0
   },
   {
    "club": "AZ Alkmaar",
    "annees": "2017–2023"
   },
   {
    "club": "RKC Waalwijk",
    "annees": "2020–"
   },
   {
    "club": "AC Milan",
    "annees": "2023–2025",
    "matchs": 73,
    "buts": 13
   },
   {
    "club": "Manchester City"
   }
  ]
 },
 "ldc-manchester-city-bernardo-silva": {
  "nomComplet": "Bernardo Silva",
  "nationalite": "Portugal",
  "poste": "Milieu offensif",
  "dateNaissance": "1994-08-10",
  "carriere": [
   {
    "club": "Benfica",
    "annees": "2013–2015",
    "matchs": 1,
    "buts": 0
   },
   {
    "club": "Monaco",
    "annees": "2014–2017",
    "matchs": 101,
    "buts": 24
   },
   {
    "club": "Manchester City"
   }
  ],
  "faitMarquant": "Petit gabarit, pièce maîtresse du triplé de Manchester City"
 },
 "ldc-manchester-city-foden": {
  "nomComplet": "Phil Foden",
  "nationalite": "Angleterre",
  "poste": "Milieu offensif",
  "dateNaissance": "2000-05-28",
  "carriere": [
   {
    "club": "Manchester City",
    "annees": "2017–",
    "matchs": 225,
    "buts": 68
   }
  ],
  "faitMarquant": "Joueur de Premier League de la saison 2023-2024"
 },
 "ldc-manchester-city-haaland": {
  "nomComplet": "Erling Haaland",
  "nationalite": "Norvège",
  "poste": "Avant-centre",
  "dateNaissance": "2000-07-21",
  "carriere": [
   {
    "club": "Bryne",
    "annees": "2015–2017"
   },
   {
    "club": "Molde",
    "annees": "2017–2019",
    "matchs": 39,
    "buts": 14
   },
   {
    "club": "SV Salzburg",
    "annees": "2019–2020",
    "matchs": 16,
    "buts": 17
   },
   {
    "club": "Dortmund",
    "annees": "2020–2022",
    "matchs": 67,
    "buts": 62
   },
   {
    "club": "Manchester City"
   }
  ],
  "faitMarquant": "36 buts en une saison de Premier League, un record"
 },
 "ldc-manchester-city-doku": {
  "nomComplet": "Jérémy Doku",
  "nationalite": "Belgique",
  "poste": "Left Wing",
  "dateNaissance": "2002-05-27",
  "carriere": [
   {
    "club": "Anderlecht",
    "annees": "2018–2020",
    "matchs": 34,
    "buts": 5
   },
   {
    "club": "Rennes",
    "annees": "2020–2023",
    "matchs": 75,
    "buts": 10
   },
   {
    "club": "Manchester City",
    "annees": "2023–",
    "matchs": 88,
    "buts": 11
   }
  ]
 },
 "ldc-manchester-city-marmoush": {
  "nomComplet": "Omar Marmoush",
  "nationalite": "Égypte",
  "poste": "Avant-centre",
  "dateNaissance": "1999-02-07",
  "carriere": [
   {
    "club": "Wadi Degla",
    "annees": "2016–2017",
    "matchs": 16,
    "buts": 2
   },
   {
    "club": "Wolfsburg",
    "annees": "2020–2023",
    "matchs": 41,
    "buts": 5
   },
   {
    "club": "St Pauli",
    "annees": "2021–",
    "matchs": 21,
    "buts": 7
   },
   {
    "club": "Stuttgart",
    "annees": "2021–2022",
    "matchs": 21,
    "buts": 3
   },
   {
    "club": "Manchester City"
   }
  ]
 },
 "ldc-arsenal-raya": {
  "nomComplet": "David Raya",
  "nationalite": "Espagne",
  "poste": "Gardien",
  "dateNaissance": "1995-09-15",
  "carriere": [
   {
    "club": "Blackburn",
    "annees": "2014–2019",
    "matchs": 98,
    "buts": 0
   },
   {
    "club": "Southport",
    "annees": "2014–2015",
    "matchs": 16,
    "buts": 0
   },
   {
    "club": "Brentford",
    "annees": "2019–2024",
    "matchs": 150,
    "buts": 0
   },
   {
    "club": "Arsenal",
    "annees": "2023–2024",
    "matchs": 32,
    "buts": 0
   }
  ]
 },
 "ldc-arsenal-timber": {
  "nomComplet": "Jurriën Timber",
  "nationalite": "The Netherlands",
  "poste": "Défenseur droit",
  "dateNaissance": "2001-06-17",
  "carriere": [
   {
    "club": "Jong Ajax",
    "annees": "2018–2020",
    "matchs": 39,
    "buts": 0
   },
   {
    "club": "Ajax",
    "annees": "2019–2023",
    "matchs": 85,
    "buts": 6
   },
   {
    "club": "Arsenal",
    "annees": "2023–",
    "matchs": 62,
    "buts": 4
   }
  ]
 },
 "ldc-arsenal-saliba": {
  "nomComplet": "William Saliba",
  "nationalite": "France",
  "poste": "Défenseur central",
  "dateNaissance": "2001-03-24",
  "carriere": [
   {
    "club": "St Etienne",
    "annees": "2018–2020",
    "matchs": 28,
    "buts": 0
   },
   {
    "club": "Nice",
    "annees": "2021–",
    "matchs": 20,
    "buts": 1
   },
   {
    "club": "Marseille",
    "annees": "2021–2022",
    "matchs": 36,
    "buts": 0
   },
   {
    "club": "Arsenal"
   }
  ],
  "faitMarquant": "Défenseur formé à Saint-Étienne, pilier d'Arsenal"
 },
 "ldc-arsenal-calafiori": {
  "nomComplet": "Riccardo Calafiori",
  "nationalite": "Italie",
  "poste": "Défenseur gauche",
  "dateNaissance": "2002-05-19",
  "carriere": [
   {
    "club": "Roma",
    "annees": "2020–2022",
    "matchs": 10,
    "buts": 0
   },
   {
    "club": "FC Basel",
    "annees": "2022–2023",
    "matchs": 26,
    "buts": 1
   },
   {
    "club": "Genoa",
    "annees": "2022–",
    "matchs": 3,
    "buts": 0
   },
   {
    "club": "Bologna",
    "annees": "2023–2024",
    "matchs": 30,
    "buts": 2
   },
   {
    "club": "Arsenal",
    "annees": "2024–",
    "matchs": 45,
    "buts": 3
   }
  ]
 },
 "ldc-arsenal-zubimendi": {
  "nomComplet": "Martín Zubimendi",
  "nationalite": "Espagne",
  "poste": "Milieu défensif",
  "dateNaissance": "1999-02-02",
  "carriere": [
   {
    "club": "Real Sociedad C",
    "annees": "2016–2018",
    "matchs": 26,
    "buts": 1
   },
   {
    "club": "Real Sociedad",
    "annees": "2018–2025",
    "matchs": 180,
    "buts": 9
   },
   {
    "club": "Arsenal"
   }
  ]
 },
 "ldc-arsenal-rice": {
  "nomComplet": "Declan Rice",
  "nationalite": "Angleterre",
  "poste": "Milieu central",
  "dateNaissance": "1999-01-14",
  "carriere": [
   {
    "club": "West Ham",
    "annees": "2015–2023",
    "matchs": 204,
    "buts": 10
   },
   {
    "club": "Arsenal",
    "annees": "2023–",
    "matchs": 109,
    "buts": 15
   }
  ],
  "faitMarquant": "Deux coups francs directs contre le Real Madrid en 2025"
 },
 "ldc-arsenal-degaard": {
  "nomComplet": "Martin Ødegaard",
  "nationalite": "Norvège",
  "poste": "Milieu offensif",
  "dateNaissance": "1998-12-17",
  "carriere": [
   {
    "club": "Stroemsgodset",
    "annees": "2014–2015",
    "matchs": 23,
    "buts": 5
   },
   {
    "club": "SC Heerenveen",
    "annees": "2017–2018",
    "matchs": 38,
    "buts": 2
   },
   {
    "club": "Vitesse",
    "annees": "2018–2019",
    "matchs": 31,
    "buts": 8
   },
   {
    "club": "Arsenal"
   }
  ]
 },
 "ldc-arsenal-saka": {
  "nomComplet": "Bukayo Saka",
  "nationalite": "Angleterre",
  "poste": "Ailier droit",
  "dateNaissance": "2001-09-05",
  "carriere": [
   {
    "club": "Arsenal",
    "annees": "2018–",
    "matchs": 226,
    "buts": 60
   }
  ],
  "faitMarquant": "Formé à Arsenal, ailier droit de l'Angleterre"
 },
 "ldc-arsenal-gyokeres": {
  "nomComplet": "Viktor Gyökeres",
  "nationalite": "Suède",
  "poste": "Avant-centre",
  "dateNaissance": "1998-06-04",
  "carriere": [
   {
    "club": "Brighton",
    "annees": "2018–2021"
   },
   {
    "club": "St Pauli",
    "annees": "2019–2020"
   },
   {
    "club": "Swansea",
    "annees": "2020–2021",
    "matchs": 11,
    "buts": 0
   },
   {
    "club": "Coventry",
    "annees": "2021–",
    "matchs": 19,
    "buts": 3
   },
   {
    "club": "Arsenal"
   }
  ]
 },
 "ldc-chelsea-cucurella": {
  "nomComplet": "Marc Cucurella",
  "nationalite": "Espagne",
  "poste": "Défenseur gauche",
  "dateNaissance": "1998-07-22",
  "carriere": [
   {
    "club": "Getafe",
    "annees": "2019–2021",
    "matchs": 75,
    "buts": 4
   },
   {
    "club": "Chelsea"
   }
  ]
 },
 "ldc-chelsea-enzo-fernandez": {
  "nomComplet": "Enzo Fernández",
  "nationalite": "Argentine",
  "poste": "Milieu central",
  "dateNaissance": "2001-01-17",
  "carriere": [
   {
    "club": "River Plate",
    "annees": "2019–2022",
    "matchs": 40,
    "buts": 10
   },
   {
    "club": "Defensa y Justicia",
    "annees": "2020–2021",
    "matchs": 14,
    "buts": 0
   },
   {
    "club": "Benfica",
    "annees": "2022–2023",
    "matchs": 17,
    "buts": 1
   },
   {
    "club": "Chelsea"
   }
  ]
 },
 "ldc-chelsea-palmer": {
  "nomComplet": "Cole Palmer",
  "nationalite": "Angleterre",
  "poste": "Milieu offensif",
  "dateNaissance": "2002-05-06",
  "carriere": [
   {
    "club": "Manchester City",
    "annees": "2020–2023",
    "matchs": 19,
    "buts": 0
   },
   {
    "club": "Chelsea",
    "annees": "2023–",
    "matchs": 96,
    "buts": 47
   }
  ],
  "faitMarquant": "Surnommé « Cold Palmer » pour sa célébration"
 },
 "ldc-chelsea-estevao": {
  "nomComplet": "Estêvão",
  "nationalite": "Brésil",
  "poste": "Ailier droit",
  "dateNaissance": "2007-04-24",
  "carriere": [
   {
    "club": "Palmeiras",
    "annees": "2023–2025",
    "matchs": 62,
    "buts": 18
   },
   {
    "club": "Chelsea",
    "annees": "2025–",
    "matchs": 22,
    "buts": 2
   }
  ]
 },
 "ldc-chelsea-garnacho": {
  "nomComplet": "Alejandro Garnacho",
  "nationalite": "Argentine",
  "poste": "Left Wing",
  "dateNaissance": "2004-07-01",
  "carriere": [
   {
    "club": "Manchester United",
    "annees": "2022–2025",
    "matchs": 93,
    "buts": 16
   },
   {
    "club": "Chelsea",
    "annees": "2025–",
    "matchs": 24,
    "buts": 1
   },
   {
    "club": "Aston Villa",
    "annees": "2026–",
    "matchs": 0,
    "buts": 0
   }
  ]
 },
 "ldc-inter-milan-sommer": {
  "nomComplet": "Yann Sommer",
  "nationalite": "Suisse",
  "poste": "Gardien",
  "dateNaissance": "1988-12-17",
  "carriere": [
   {
    "club": "FC Basel",
    "annees": "2005–2014"
   },
   {
    "club": "Vaduz",
    "annees": "2007–2009",
    "matchs": 50,
    "buts": 0
   },
   {
    "club": "Grasshoppers",
    "annees": "2009–2010",
    "matchs": 33,
    "buts": 0
   },
   {
    "club": "Mönchengladbach",
    "annees": "2014–2023",
    "matchs": 272,
    "buts": 0
   },
   {
    "club": "Bayern Munich",
    "annees": "2023–",
    "matchs": 19,
    "buts": 0
   },
   {
    "club": "Inter Milan"
   }
  ]
 },
 "ldc-inter-milan-pavard": {
  "nomComplet": "Benjamin Pavard",
  "nationalite": "France",
  "poste": "Défenseur central",
  "dateNaissance": "1996-03-28",
  "carriere": [
   {
    "club": "Lille",
    "annees": "2015–2016",
    "matchs": 21,
    "buts": 0
   },
   {
    "club": "Stuttgart",
    "annees": "2016–2019",
    "matchs": 84,
    "buts": 2
   },
   {
    "club": "Bayern Munich",
    "annees": "2019–2023",
    "matchs": 111,
    "buts": 8
   },
   {
    "club": "Inter Milan"
   }
  ]
 },
 "ldc-inter-milan-acerbi": {
  "nomComplet": "Francesco Acerbi",
  "nationalite": "Italie",
  "poste": "Défenseur central",
  "dateNaissance": "1988-02-10",
  "carriere": [
   {
    "club": "Pavia",
    "annees": "2006–2010",
    "matchs": 48,
    "buts": 3
   },
   {
    "club": "Genoa",
    "annees": "2011–",
    "matchs": 0,
    "buts": 0
   },
   {
    "club": "Chievo",
    "annees": "2011–2012",
    "matchs": 17,
    "buts": 1
   },
   {
    "club": "Milan",
    "annees": "2012–2013",
    "matchs": 6,
    "buts": 0
   },
   {
    "club": "Genoa",
    "annees": "2013–",
    "matchs": 0,
    "buts": 0
   },
   {
    "club": "Inter Milan"
   }
  ]
 },
 "ldc-inter-milan-bastoni": {
  "nomComplet": "Alessandro Bastoni",
  "nationalite": "Italie",
  "poste": "Défenseur central",
  "dateNaissance": "1999-04-13",
  "carriere": [
   {
    "club": "Atalanta",
    "annees": "2016–2018",
    "matchs": 3,
    "buts": 0
   },
   {
    "club": "Inter Milan",
    "annees": "2017–",
    "matchs": 218,
    "buts": 7
   },
   {
    "club": "Parma Calcio 1913",
    "annees": "2018–2019",
    "matchs": 24,
    "buts": 1
   },
   {
    "club": "Inter Milan"
   }
  ]
 },
 "ldc-inter-milan-dumfries": {
  "nomComplet": "Denzel Dumfries",
  "nationalite": "The Netherlands",
  "poste": "Défenseur droit",
  "dateNaissance": "1996-04-18",
  "carriere": [
   {
    "club": "Sparta",
    "annees": "2014–2017",
    "matchs": 67,
    "buts": 2
   },
   {
    "club": "SC Heerenveen",
    "annees": "2017–2018",
    "matchs": 33,
    "buts": 3
   },
   {
    "club": "PSV Eindhoven",
    "annees": "2018–2021"
   },
   {
    "club": "Inter Milan",
    "annees": "2021–2026",
    "matchs": 147,
    "buts": 20
   }
  ]
 },
 "ldc-inter-milan-barella": {
  "nomComplet": "Nicolo Barella",
  "nationalite": "Italie",
  "poste": "Milieu central",
  "dateNaissance": "1997-02-07",
  "carriere": [
   {
    "club": "Cagliari",
    "annees": "2014–2020"
   },
   {
    "club": "Como",
    "annees": "2016–"
   },
   {
    "club": "Italy",
    "annees": "2017–2024"
   },
   {
    "club": "Inter",
    "annees": "2019–2020"
   },
   {
    "club": "Inter Milan"
   }
  ]
 },
 "ldc-inter-milan-calhanoglu": {
  "nomComplet": "Hakan Çalhanoğlu",
  "nationalite": "Turquie",
  "poste": "Milieu défensif",
  "dateNaissance": "1994-02-08",
  "carriere": [
   {
    "club": "Karlsruhe",
    "annees": "2011–2013",
    "matchs": 50,
    "buts": 17
   },
   {
    "club": "Hamburg",
    "annees": "2013–2014",
    "matchs": 32,
    "buts": 11
   },
   {
    "club": "Leverkusen",
    "annees": "2014–2017",
    "matchs": 79,
    "buts": 17
   },
   {
    "club": "Inter Milan"
   }
  ]
 },
 "ldc-inter-milan-mkhitaryan": {
  "nomComplet": "Henrikh Mkhitaryan",
  "nationalite": "Arménie",
  "poste": "Milieu central",
  "dateNaissance": "1989-01-21",
  "carriere": [
   {
    "club": "Metalurg Donetsk",
    "annees": "2009–2010",
    "matchs": 37,
    "buts": 12
   },
   {
    "club": "Shakhtar Donetsk",
    "annees": "2010–2013",
    "matchs": 72,
    "buts": 38
   },
   {
    "club": "Dortmund",
    "annees": "2013–2016",
    "matchs": 90,
    "buts": 23
   },
   {
    "club": "Roma",
    "annees": "2019–2022",
    "matchs": 87,
    "buts": 27
   },
   {
    "club": "Inter Milan"
   }
  ]
 },
 "ldc-inter-milan-dimarco": {
  "nomComplet": "Federico Dimarco",
  "nationalite": "Italie",
  "poste": "Défenseur gauche",
  "dateNaissance": "1997-11-10",
  "carriere": [
   {
    "club": "Inter",
    "annees": "2014–2017",
    "matchs": 1,
    "buts": 0
   },
   {
    "club": "Ascoli",
    "annees": "2016–",
    "matchs": 15,
    "buts": 0
   },
   {
    "club": "Empoli",
    "annees": "2016–2017",
    "matchs": 12,
    "buts": 0
   },
   {
    "club": "FC Sion",
    "annees": "2017–2018",
    "matchs": 9,
    "buts": 0
   },
   {
    "club": "Inter Milan",
    "annees": "2018–",
    "matchs": 179,
    "buts": 22
   }
  ]
 },
 "ldc-inter-milan-lautaro-martinez": {
  "nomComplet": "Lautaro Martínez",
  "nationalite": "Argentine",
  "poste": "Avant-centre",
  "dateNaissance": "1997-08-22",
  "carriere": [
   {
    "club": "Racing Club",
    "annees": "2015–2018"
   },
   {
    "club": "Inter Milan"
   }
  ],
  "faitMarquant": "Capitaine de l'Inter, champion du monde 2022"
 },
 "ldc-inter-milan-thuram": {
  "nomComplet": "Marcus Thuram",
  "nationalite": "France",
  "poste": "Avant-centre",
  "dateNaissance": "1997-08-06",
  "carriere": [
   {
    "club": "Sochaux",
    "annees": "2014–2017"
   },
   {
    "club": "Guingamp",
    "annees": "2017–2019",
    "matchs": 64,
    "buts": 12
   },
   {
    "club": "Mönchengladbach",
    "annees": "2019–2023",
    "matchs": 111,
    "buts": 34
   },
   {
    "club": "Inter Milan"
   }
  ]
 },
 "ldc-inter-milan-bonny": {
  "nomComplet": "Ange-Yoan Bonny",
  "nationalite": "Côte d'Ivoire",
  "poste": "Avant-centre",
  "dateNaissance": "2003-10-25",
  "carriere": [
   {
    "club": "Chateauroux",
    "annees": "2020–2021"
   },
   {
    "club": "Parma",
    "annees": "2021–2025"
   },
   {
    "club": "Inter Milan"
   }
  ]
 },
 "ldc-borussia-dortmund-kobel": {
  "nomComplet": "Gregor Kobel",
  "nationalite": "Suisse",
  "poste": "Gardien",
  "dateNaissance": "1997-12-06",
  "carriere": [
   {
    "club": "Hoffenheim",
    "annees": "2014–2020"
   },
   {
    "club": "Augsburg",
    "annees": "2019–"
   },
   {
    "club": "Borussia Dortmund"
   }
  ]
 },
 "ldc-borussia-dortmund-ryerson": {
  "nomComplet": "Julian Ryerson",
  "nationalite": "Norvège",
  "poste": "Défenseur droit",
  "dateNaissance": "1997-11-17",
  "carriere": [
   {
    "club": "Viking",
    "annees": "2015–2018"
   },
   {
    "club": "Union Berlin",
    "annees": "2018–2023"
   },
   {
    "club": "Borussia Dortmund"
   }
  ]
 },
 "ldc-borussia-dortmund-schlotterbeck": {
  "nomComplet": "Nico Schlotterbeck",
  "nationalite": "Allemagne",
  "poste": "Défenseur central",
  "dateNaissance": "1999-12-01",
  "carriere": [
   {
    "club": "Freiburg",
    "annees": "2019–"
   },
   {
    "club": "Borussia Dortmund"
   }
  ]
 },
 "ldc-borussia-dortmund-sabitzer": {
  "nomComplet": "Marcel Sabitzer",
  "nationalite": "Autriche",
  "poste": "Milieu central",
  "dateNaissance": "1994-03-17",
  "carriere": [
   {
    "club": "FC Trenkwalder Admira",
    "annees": "2010–2012"
   },
   {
    "club": "Rapid Vienna",
    "annees": "2013–2014"
   },
   {
    "club": "Borussia Dortmund"
   }
  ]
 },
 "ldc-borussia-dortmund-brandt": {
  "nomComplet": "Julian Brandt",
  "nationalite": "Allemagne",
  "poste": "Milieu offensif",
  "dateNaissance": "1996-05-02",
  "carriere": [
   {
    "club": "Leverkusen",
    "annees": "2014–2019",
    "matchs": 165,
    "buts": 34
   },
   {
    "club": "Borussia Dortmund"
   }
  ]
 },
 "ldc-borussia-dortmund-guirassy": {
  "nomComplet": "Serhou Guirassy",
  "nationalite": "Guinée",
  "poste": "Attaquant",
  "dateNaissance": "1996-03-12",
  "carriere": [
   {
    "club": "Laval",
    "annees": "2013–2015",
    "matchs": 33,
    "buts": 6
   },
   {
    "club": "Lille",
    "annees": "2015–2016",
    "matchs": 8,
    "buts": 0
   },
   {
    "club": "Auxerre",
    "annees": "2016–",
    "matchs": 16,
    "buts": 8
   },
   {
    "club": "FC Koln",
    "annees": "2016–2019",
    "matchs": 37,
    "buts": 6
   },
   {
    "club": "Borussia Dortmund"
   }
  ]
 },
 "ldc-borussia-dortmund-beier": {
  "nomComplet": "Maximilian Beier",
  "nationalite": "Allemagne",
  "poste": "Avant-centre",
  "dateNaissance": "2002-10-17",
  "carriere": [
   {
    "club": "Hoffenheim",
    "annees": "2020–"
   },
   {
    "club": "Hannover",
    "annees": "2021–2023"
   },
   {
    "club": "Hoffenheim",
    "annees": "2023–2024"
   },
   {
    "club": "Borussia Dortmund"
   }
  ]
 },
 "ldc-borussia-dortmund-bellingham": {
  "nomComplet": "Jude Bellingham",
  "nationalite": "Angleterre",
  "poste": "Milieu offensif",
  "dateNaissance": "2003-06-29",
  "carriere": [
   {
    "club": "Birmingham",
    "annees": "2019–2020",
    "matchs": 41,
    "buts": 4
   },
   {
    "club": "Dortmund",
    "annees": "2020–2023",
    "matchs": 92,
    "buts": 12
   },
   {
    "club": "Real Madrid",
    "annees": "2023–",
    "matchs": 87,
    "buts": 34
   }
  ],
  "faitMarquant": "Golden Boy 2023, numéro 5 au Real Madrid"
 },
 "ldc-atletico-de-madrid-oblak": {
  "nomComplet": "Jan Oblak",
  "nationalite": "Slovénie",
  "poste": "Gardien",
  "dateNaissance": "1993-01-07",
  "carriere": [
   {
    "club": "Olimpija Ljubljana",
    "annees": "2009–2010",
    "matchs": 34,
    "buts": 0
   },
   {
    "club": "Benfica",
    "annees": "2010–2014",
    "matchs": 16,
    "buts": 0
   },
   {
    "club": "Olhanense",
    "annees": "2011–",
    "matchs": 0,
    "buts": 0
   },
   {
    "club": "União de Leiria",
    "annees": "2011–2012",
    "matchs": 16,
    "buts": 0
   },
   {
    "club": "Rio Ave",
    "annees": "2012–2013",
    "matchs": 28,
    "buts": 0
   },
   {
    "club": "Atlético de Madrid"
   }
  ]
 },
 "ldc-atletico-de-madrid-llorente": {
  "nomComplet": "Marcos Llorente",
  "nationalite": "Espagne",
  "poste": "Milieu défensif",
  "dateNaissance": "1995-01-30",
  "carriere": [
   {
    "club": "Real Madrid",
    "annees": "2015–2019",
    "matchs": 22,
    "buts": 0
   },
   {
    "club": "Alaves",
    "annees": "2016–2017",
    "matchs": 32,
    "buts": 0
   },
   {
    "club": "Atlético Madrid",
    "annees": "2019–",
    "matchs": 216,
    "buts": 24
   }
  ]
 },
 "ldc-atletico-de-madrid-le-normand": {
  "nomComplet": "Robin Le Normand",
  "nationalite": "Espagne",
  "poste": "Défenseur central",
  "dateNaissance": "1996-11-11",
  "carriere": [
   {
    "club": "Brest",
    "annees": "2013–2016",
    "matchs": 1,
    "buts": 0
   },
   {
    "club": "Real Sociedad",
    "annees": "2018–2024",
    "matchs": 167,
    "buts": 4
   },
   {
    "club": "Atlético de Madrid"
   }
  ]
 },
 "ldc-atletico-de-madrid-hancko": {
  "nomComplet": "Dávid Hancko",
  "nationalite": "Slovaquie",
  "poste": "Défenseur central",
  "dateNaissance": "1997-12-13",
  "carriere": [
   {
    "club": "MSK Zilina",
    "annees": "2016–2018",
    "matchs": 35,
    "buts": 3
   },
   {
    "club": "Fiorentina",
    "annees": "2018–2021",
    "matchs": 5,
    "buts": 0
   },
   {
    "club": "Sparta Prague",
    "annees": "2019–2022",
    "matchs": 76,
    "buts": 14
   },
   {
    "club": "Atlético de Madrid"
   }
  ]
 },
 "ldc-atletico-de-madrid-ruggeri": {
  "nomComplet": "Matteo Ruggeri",
  "nationalite": "Italie",
  "poste": "Milieu gauche",
  "dateNaissance": "2002-07-11",
  "carriere": [
   {
    "club": "Atalanta",
    "annees": "2020–2025",
    "matchs": 85,
    "buts": 0
   },
   {
    "club": "Salernitana",
    "annees": "2021–2022",
    "matchs": 14,
    "buts": 0
   },
   {
    "club": "Atlético Madrid",
    "annees": "2025–",
    "matchs": 26,
    "buts": 0
   },
   {
    "club": "Atlético de Madrid"
   }
  ]
 },
 "ldc-atletico-de-madrid-koke": {
  "nomComplet": "Koke",
  "nationalite": "Espagne",
  "poste": "Milieu central",
  "dateNaissance": "1992-01-08",
  "carriere": [
   {
    "club": "Atlético Madrileño",
    "annees": "2008–2010",
    "matchs": 66,
    "buts": 7
   },
   {
    "club": "Atlético Madrid",
    "annees": "2009–",
    "matchs": 519,
    "buts": 40
   }
  ]
 },
 "ldc-atletico-de-madrid-giuliano-simeone": {
  "nomComplet": "Giuliano Simeone",
  "nationalite": "Argentine",
  "poste": "Avant-centre",
  "dateNaissance": "2002-12-18",
  "carriere": [
   {
    "club": "Atlético Madrid",
    "annees": "2022–",
    "matchs": 65,
    "buts": 6
   },
   {
    "club": "Alaves",
    "annees": "2023–2024",
    "matchs": 14,
    "buts": 1
   },
   {
    "club": "Atlético de Madrid"
   }
  ]
 },
 "ldc-atletico-de-madrid-baena": {
  "nomComplet": "Álex Baena",
  "nationalite": "Espagne",
  "poste": "Milieu gauche",
  "dateNaissance": "2001-07-20",
  "carriere": [
   {
    "club": "Villarreal C",
    "annees": "2018–2019",
    "matchs": 1,
    "buts": 0
   },
   {
    "club": "Villarreal",
    "annees": "2020–2025",
    "matchs": 108,
    "buts": 15
   },
   {
    "club": "Girona",
    "annees": "2021–2022",
    "matchs": 38,
    "buts": 5
   },
   {
    "club": "Atlético de Madrid"
   }
  ]
 },
 "ldc-atletico-de-madrid-julian-alvarez": {
  "nomComplet": "Julián Álvarez",
  "nationalite": "Argentine",
  "poste": "Avant-centre",
  "dateNaissance": "2000-01-31",
  "carriere": [
   {
    "club": "River Plate",
    "annees": "2018–2022",
    "matchs": 57,
    "buts": 23
   },
   {
    "club": "Manchester City",
    "annees": "2022–2024",
    "matchs": 67,
    "buts": 20
   },
   {
    "club": "River Plate",
    "annees": "2022–",
    "matchs": 17,
    "buts": 11
   },
   {
    "club": "Atlético de Madrid"
   }
  ],
  "faitMarquant": "Coupe du Monde, Ligue des champions et Premier League en un an"
 },
 "ldc-atletico-de-madrid-srloth": {
  "nomComplet": "Alexander Sørloth",
  "nationalite": "Norvège",
  "poste": "Avant-centre",
  "dateNaissance": "1995-12-05",
  "carriere": [
   {
    "club": "Rosenborg",
    "annees": "2013–2015",
    "matchs": 6,
    "buts": 0
   },
   {
    "club": "Bodoe/Glimt",
    "annees": "2015–",
    "matchs": 26,
    "buts": 13
   },
   {
    "club": "FC Groningen",
    "annees": "2016–2017",
    "matchs": 38,
    "buts": 5
   },
   {
    "club": "FC Midtjylland",
    "annees": "2017–2018",
    "matchs": 19,
    "buts": 10
   },
   {
    "club": "Atlético de Madrid"
   }
  ]
 },
 "ldc-atletico-de-madrid-griezmann": {
  "nomComplet": "Antoine Griezmann",
  "nationalite": "France",
  "poste": "Attaquant",
  "dateNaissance": "1991-03-21",
  "carriere": [
   {
    "club": "Sociedad",
    "annees": "2009–2014",
    "matchs": 180,
    "buts": 46
   },
   {
    "club": "Ath Madrid",
    "annees": "2014–2019",
    "matchs": 180,
    "buts": 94
   },
   {
    "club": "Barcelona",
    "annees": "2019–2022",
    "matchs": 74,
    "buts": 22
   },
   {
    "club": "Atlético de Madrid"
   }
  ],
  "faitMarquant": "Champion du monde 2018, célébration « téléphone »"
 },
 "ldc-bayer-leverkusen-flekken": {
  "nomComplet": "Mark Flekken",
  "nationalite": "The Netherlands",
  "poste": "Gardien",
  "dateNaissance": "1993-06-13",
  "carriere": [
   {
    "club": "Aachen",
    "annees": "2012–2013"
   },
   {
    "club": "SPVGG Greuther Fürth",
    "annees": "2013–2016"
   },
   {
    "club": "Duisburg",
    "annees": "2016–2018"
   },
   {
    "club": "Freiburg",
    "annees": "2018–2023"
   },
   {
    "club": "Brentford",
    "annees": "2023–2025"
   },
   {
    "club": "Bayer Leverkusen"
   }
  ]
 },
 "ldc-bayer-leverkusen-quansah": {
  "nomComplet": "Jarell Quansah",
  "nationalite": "Angleterre",
  "poste": "Défenseur central",
  "dateNaissance": "2003-01-29"
 },
 "ldc-bayer-leverkusen-tapsoba": {
  "nomComplet": "Edmond Tapsoba",
  "nationalite": "Burkina Faso",
  "poste": "Défenseur central",
  "dateNaissance": "1999-02-02",
  "carriere": [
   {
    "club": "Leixoes",
    "annees": "2017–2018"
   },
   {
    "club": "Guimaraes",
    "annees": "2018–2020"
   },
   {
    "club": "Bayer Leverkusen"
   }
  ]
 },
 "ldc-bayer-leverkusen-grimaldo": {
  "nomComplet": "Álex Grimaldo",
  "nationalite": "Espagne",
  "poste": "Défenseur gauche",
  "dateNaissance": "1995-09-20",
  "carriere": [
   {
    "club": "Barcelona Atlètic",
    "annees": "2011–2016",
    "matchs": 92,
    "buts": 6
   },
   {
    "club": "Benfica",
    "annees": "2016–2023",
    "matchs": 197,
    "buts": 19
   },
   {
    "club": "Bayer Leverkusen",
    "annees": "2023–2026",
    "matchs": 94,
    "buts": 20
   },
   {
    "club": "Atlético Madrid",
    "annees": "2026–",
    "matchs": 0,
    "buts": 0
   }
  ]
 },
 "ldc-bayer-leverkusen-andrich": {
  "nomComplet": "Robert Andrich",
  "nationalite": "Allemagne",
  "poste": "Milieu défensif",
  "dateNaissance": "1994-09-22",
  "carriere": [
   {
    "club": "Hertha",
    "annees": "2012–2015"
   },
   {
    "club": "Dynamo Dresden",
    "annees": "2015–2016"
   },
   {
    "club": "FC Heidenheim",
    "annees": "2018–2019"
   },
   {
    "club": "Union Berlin",
    "annees": "2019–2021"
   },
   {
    "club": "Bayer Leverkusen"
   }
  ]
 },
 "ldc-bayer-leverkusen-aleix-garcia": {
  "nomComplet": "Aleix García",
  "nationalite": "Espagne",
  "poste": "Milieu central",
  "dateNaissance": "1997-06-28",
  "carriere": [
   {
    "club": "Villarreal",
    "annees": "2015–"
   },
   {
    "club": "Manchester City",
    "annees": "2015–2020"
   },
   {
    "club": "Girona",
    "annees": "2017–2019"
   },
   {
    "club": "Mouscron-Peruwelz",
    "annees": "2019–2020"
   },
   {
    "club": "Bayer Leverkusen"
   }
  ]
 },
 "ldc-bayer-leverkusen-schick": {
  "nomComplet": "Patrik Schick",
  "nationalite": "Czechia",
  "poste": "Avant-centre",
  "dateNaissance": "1996-01-24",
  "carriere": [
   {
    "club": "Sparta Prague",
    "annees": "2014–2016"
   },
   {
    "club": "Bohemians",
    "annees": "2015–2016"
   },
   {
    "club": "Sampdoria",
    "annees": "2016–2018"
   },
   {
    "club": "Roma",
    "annees": "2017–2018"
   },
   {
    "club": "RasenBallsport Leipzig",
    "annees": "2019–2020"
   },
   {
    "club": "Bayer Leverkusen"
   }
  ]
 },
 "ldc-bayer-leverkusen-kofane": {
  "nomComplet": "Christian Kofane",
  "nationalite": "Cameroun",
  "poste": "Attaquant",
  "dateNaissance": "2006-07-26"
 },
 "ldc-bayer-leverkusen-tella": {
  "nomComplet": "Nathan Tella",
  "nationalite": "Nigéria",
  "poste": "Attaquant",
  "dateNaissance": "1999-07-05",
  "carriere": [
   {
    "club": "Southampton",
    "annees": "2020–2023",
    "matchs": 36,
    "buts": 2
   },
   {
    "club": "Burnley",
    "annees": "2022–2023",
    "matchs": 39,
    "buts": 17
   },
   {
    "club": "Bayer Leverkusen",
    "annees": "2023–",
    "matchs": 71,
    "buts": 8
   }
  ]
 },
 "ldc-atalanta-carnesecchi": {
  "nomComplet": "Marco Carnesecchi",
  "nationalite": "Italie",
  "poste": "Gardien",
  "dateNaissance": "2000-07-01",
  "carriere": [
   {
    "club": "Trapani 1905",
    "annees": "2019–2020"
   },
   {
    "club": "Atalanta",
    "annees": "2020–2021"
   },
   {
    "club": "Cremonese",
    "annees": "2021–2023",
    "matchs": 83,
    "buts": 0
   },
   {
    "club": "Atalanta"
   }
  ]
 },
 "ldc-atalanta-scalvini": {
  "nomComplet": "Giorgio Scalvini",
  "nationalite": "Italie",
  "poste": "Défenseur central",
  "dateNaissance": "2003-12-11",
  "carriere": [
   {
    "club": "Atalanta",
    "annees": "2021–",
    "matchs": 113,
    "buts": 7
   }
  ]
 },
 "ldc-atalanta-hien": {
  "nomComplet": "Isak Hien",
  "nationalite": "Suède",
  "poste": "Défenseur",
  "dateNaissance": "1999-01-13",
  "carriere": [
   {
    "club": "Vasalunds",
    "annees": "2017–2020"
   },
   {
    "club": "Djurgaarden",
    "annees": "2021–2022",
    "matchs": 22,
    "buts": 2
   },
   {
    "club": "Vasalunds",
    "annees": "2021–"
   },
   {
    "club": "Hellas Verona",
    "annees": "2022–2024",
    "matchs": 43,
    "buts": 0
   },
   {
    "club": "Atalanta"
   }
  ]
 },
 "ldc-atalanta-djimsiti": {
  "nomComplet": "Berat Djimsiti",
  "nationalite": "Albanie",
  "poste": "Défenseur central",
  "dateNaissance": "1993-02-19",
  "carriere": [
   {
    "club": "Zurich",
    "annees": "2009–2016"
   },
   {
    "club": "Atalanta"
   }
  ]
 },
 "ldc-atalanta-bellanova": {
  "nomComplet": "Raoul Bellanova",
  "nationalite": "Italie",
  "poste": "Défenseur",
  "dateNaissance": "2000-05-17",
  "carriere": [
   {
    "club": "Bordeaux",
    "annees": "2019–2020"
   },
   {
    "club": "Atalanta",
    "annees": "2020–",
    "matchs": 1,
    "buts": 0
   },
   {
    "club": "Pescara",
    "annees": "2020–2021",
    "matchs": 30,
    "buts": 0
   },
   {
    "club": "Cagliari",
    "annees": "2021–2022",
    "matchs": 31,
    "buts": 1
   },
   {
    "club": "Atalanta"
   }
  ]
 },
 "ldc-atalanta-zalewski": {
  "nomComplet": "Nicola Zalewski",
  "nationalite": "Pologne",
  "poste": "Milieu gauche",
  "dateNaissance": "2002-01-23",
  "carriere": [
   {
    "club": "Roma",
    "annees": "2021–2025",
    "matchs": 84,
    "buts": 2
   },
   {
    "club": "Inter Milan",
    "annees": "2025–",
    "matchs": 11,
    "buts": 1
   },
   {
    "club": "Atalanta",
    "annees": "2025–",
    "matchs": 43,
    "buts": 3
   }
  ]
 },
 "ldc-atalanta-de-ketelaere": {
  "nomComplet": "Charles De Ketelaere",
  "nationalite": "Belgique",
  "poste": "Milieu offensif",
  "dateNaissance": "2001-03-10",
  "carriere": [
   {
    "club": "Club Brugge",
    "annees": "2019–2022",
    "matchs": 90,
    "buts": 19
   },
   {
    "club": "AC Milan",
    "annees": "2022–2024",
    "matchs": 32,
    "buts": 0
   },
   {
    "club": "Atalanta",
    "annees": "2023–2024",
    "matchs": 114,
    "buts": 23
   }
  ]
 },
 "ldc-atalanta-lookman": {
  "nomComplet": "Ademola Lookman",
  "nationalite": "Nigéria",
  "poste": "Avant-centre",
  "dateNaissance": "1997-10-20",
  "carriere": [
   {
    "club": "Charlton",
    "annees": "2014–2017"
   },
   {
    "club": "Everton",
    "annees": "2017–2019",
    "matchs": 36,
    "buts": 1
   },
   {
    "club": "RasenBallsport Leipzig",
    "annees": "2018–",
    "matchs": 11,
    "buts": 5
   },
   {
    "club": "Fulham",
    "annees": "2020–2021",
    "matchs": 34,
    "buts": 4
   },
   {
    "club": "Atalanta"
   }
  ]
 },
 "ldc-atalanta-scamacca": {
  "nomComplet": "Gianluca Scamacca",
  "nationalite": "Italie",
  "poste": "Avant-centre",
  "dateNaissance": "1999-01-01",
  "carriere": [
   {
    "club": "Jong PSV",
    "annees": "2016–2017",
    "matchs": 3,
    "buts": 0
   },
   {
    "club": "Sassuolo",
    "annees": "2017–2022",
    "matchs": 39,
    "buts": 16
   },
   {
    "club": "Atalanta"
   }
  ]
 },
 "ldc-atalanta-krstovic": {
  "nomComplet": "Nikola Krstović",
  "nationalite": "Monténégro",
  "poste": "Attaquant",
  "dateNaissance": "2000-04-05",
  "carriere": [
   {
    "club": "Zeta",
    "annees": "2016–2019",
    "matchs": 92,
    "buts": 37
   },
   {
    "club": "Crvena Zvezda",
    "annees": "2019–2021",
    "matchs": 21,
    "buts": 2
   },
   {
    "club": "Grafičar",
    "annees": "2020–",
    "matchs": 6,
    "buts": 2
   },
   {
    "club": "DAC 1904 Dunajská Streda",
    "annees": "2021–2023"
   },
   {
    "club": "Atalanta"
   }
  ]
 },
 "ldc-juventus-di-gregorio": {
  "nomComplet": "Michele Di Gregorio",
  "nationalite": "Italie",
  "poste": "Gardien",
  "dateNaissance": "1997-07-27",
  "carriere": [
   {
    "club": "Inter Milan",
    "annees": "2017–2022",
    "matchs": 0,
    "buts": 0
   },
   {
    "club": "Renate",
    "annees": "2017–2018",
    "matchs": 33,
    "buts": 0
   },
   {
    "club": "Novara",
    "annees": "2018–2019",
    "matchs": 30,
    "buts": 0
   },
   {
    "club": "Pordenone Calcio",
    "annees": "2019–2020",
    "matchs": 33,
    "buts": 0
   },
   {
    "club": "Monza",
    "annees": "2020–2022",
    "matchs": 64,
    "buts": 0
   },
   {
    "club": "Juventus"
   }
  ]
 },
 "ldc-juventus-kalulu": {
  "nomComplet": "Pierre Kalulu",
  "nationalite": "France",
  "poste": "Défenseur",
  "dateNaissance": "2000-06-05",
  "carriere": [
   {
    "club": "AC Milan",
    "annees": "2020–2025",
    "matchs": 84,
    "buts": 3
   },
   {
    "club": "Juventus",
    "annees": "2024–2025",
    "matchs": 78,
    "buts": 3
   }
  ]
 },
 "ldc-juventus-bremer": {
  "nomComplet": "Gleison Bremer",
  "nationalite": "Brésil",
  "poste": "Défenseur central",
  "dateNaissance": "1997-03-18",
  "carriere": [
   {
    "club": "Atletico MG",
    "annees": "2017–2018",
    "matchs": 25,
    "buts": 1
   },
   {
    "club": "Torino",
    "annees": "2018–2022",
    "matchs": 98,
    "buts": 11
   },
   {
    "club": "Juventus",
    "annees": "2022–",
    "matchs": 111,
    "buts": 14
   }
  ]
 },
 "ldc-juventus-cambiaso": {
  "nomComplet": "Andrea Cambiaso",
  "nationalite": "Italie",
  "poste": "Défenseur",
  "dateNaissance": "2000-02-20",
  "carriere": [
   {
    "club": "Genoa",
    "annees": "2017–2022",
    "matchs": 26,
    "buts": 1
   },
   {
    "club": "Savona",
    "annees": "2018–2019",
    "matchs": 32,
    "buts": 2
   },
   {
    "club": "Alessandria",
    "annees": "2019–2020",
    "matchs": 17,
    "buts": 0
   },
   {
    "club": "Empoli",
    "annees": "2020–2021",
    "matchs": 7,
    "buts": 0
   },
   {
    "club": "Juventus"
   }
  ]
 },
 "ldc-juventus-locatelli": {
  "nomComplet": "Manuel Locatelli",
  "nationalite": "Italie",
  "poste": "Milieu",
  "dateNaissance": "1998-01-08",
  "carriere": [
   {
    "club": "Milan",
    "annees": "2016–2019",
    "matchs": 48,
    "buts": 2
   },
   {
    "club": "Sassuolo",
    "annees": "2018–2023",
    "matchs": 96,
    "buts": 6
   },
   {
    "club": "Juventus",
    "annees": "2021–2023",
    "matchs": 63,
    "buts": 3
   }
  ]
 },
 "ldc-juventus-vlahovic": {
  "nomComplet": "Dušan Vlahović",
  "nationalite": "Serbie",
  "poste": "Avant-centre",
  "dateNaissance": "2000-01-28",
  "carriere": [
   {
    "club": "Partizan Belgrade",
    "annees": "2016–2018",
    "matchs": 21,
    "buts": 1
   },
   {
    "club": "Fiorentina",
    "annees": "2018–2022",
    "matchs": 98,
    "buts": 44
   },
   {
    "club": "Juventus",
    "annees": "2022–2026",
    "matchs": 123,
    "buts": 50
   },
   {
    "club": "Beşiktaş",
    "annees": "2026–",
    "matchs": 0,
    "buts": 0
   }
  ]
 },
 "ldc-juventus-openda": {
  "nomComplet": "Loïs Openda",
  "nationalite": "Belgique",
  "poste": "Attaquant",
  "dateNaissance": "2000-02-16",
  "carriere": [
   {
    "club": "Club Brugge",
    "annees": "2018–2022"
   },
   {
    "club": "Vitesse",
    "annees": "2020–2022"
   },
   {
    "club": "Lens",
    "annees": "2022–2023"
   },
   {
    "club": "Juventus"
   }
  ]
 },
 "ldc-naples-rrahmani": {
  "nomComplet": "Amir Rrahmani",
  "nationalite": "Kosovo",
  "poste": "Défenseur",
  "dateNaissance": "1994-02-24",
  "carriere": [
   {
    "club": "Drenica",
    "annees": "2011–2013",
    "matchs": 40,
    "buts": 1
   },
   {
    "club": "Partizani",
    "annees": "2013–2015"
   },
   {
    "club": "RNK Split",
    "annees": "2015–2016",
    "matchs": 41,
    "buts": 1
   },
   {
    "club": "Dinamo Zagreb",
    "annees": "2016–2019",
    "matchs": 40,
    "buts": 4
   },
   {
    "club": "Verona",
    "annees": "2019–2020",
    "matchs": 36,
    "buts": 0
   },
   {
    "club": "Naples"
   }
  ]
 },
 "ldc-naples-buongiorno": {
  "nomComplet": "Alessandro Buongiorno",
  "nationalite": "Italie",
  "poste": "Défenseur central",
  "dateNaissance": "1999-06-06",
  "carriere": [
   {
    "club": "Torino",
    "annees": "2018–2024",
    "matchs": 99,
    "buts": 4
   },
   {
    "club": "Carpi",
    "annees": "2018–2019",
    "matchs": 18,
    "buts": 0
   },
   {
    "club": "Trapani 1905",
    "annees": "2020–",
    "matchs": 13,
    "buts": 0
   },
   {
    "club": "Naples"
   }
  ]
 },
 "ldc-naples-politano": {
  "nomComplet": "Matteo Politano",
  "nationalite": "Italie",
  "poste": "Ailier droit",
  "dateNaissance": "1993-08-03",
  "carriere": [
   {
    "club": "Roma",
    "annees": "2012–2013",
    "matchs": 0,
    "buts": 0
   },
   {
    "club": "Perugia",
    "annees": "2012–2013",
    "matchs": 28,
    "buts": 8
   },
   {
    "club": "Pescara",
    "annees": "2013–2015",
    "matchs": 72,
    "buts": 11
   },
   {
    "club": "Sassuolo",
    "annees": "2015–2019",
    "matchs": 96,
    "buts": 20
   },
   {
    "club": "Naples"
   }
  ]
 },
 "ldc-naples-lobotka": {
  "nomComplet": "Stanislav Lobotka",
  "nationalite": "Slovaquie",
  "poste": "Milieu défensif",
  "dateNaissance": "1994-11-25",
  "carriere": [
   {
    "club": "Trencin",
    "annees": "2011–2015",
    "matchs": 76,
    "buts": 3
   },
   {
    "club": "Jong Ajax",
    "annees": "2013–2014",
    "matchs": 30,
    "buts": 3
   },
   {
    "club": "FC Nordsjælland",
    "annees": "2015–2017",
    "matchs": 61,
    "buts": 0
   },
   {
    "club": "Celta Vigo",
    "annees": "2017–2020",
    "matchs": 86,
    "buts": 0
   },
   {
    "club": "Napoli",
    "annees": "2020–",
    "matchs": 201,
    "buts": 4
   }
  ]
 },
 "ldc-naples-mctominay": {
  "nomComplet": "Scott McTominay",
  "nationalite": "Écosse",
  "poste": "Milieu défensif",
  "dateNaissance": "1996-12-08",
  "carriere": [
   {
    "club": "Manchester United",
    "annees": "2017–2024",
    "matchs": 178,
    "buts": 19
   },
   {
    "club": "Napoli",
    "annees": "2024–",
    "matchs": 77,
    "buts": 25
   }
  ]
 },
 "ldc-naples-de-bruyne": {
  "nomComplet": "Kevin De Bruyne",
  "nationalite": "Belgique",
  "poste": "Milieu offensif",
  "dateNaissance": "1991-06-28",
  "carriere": [
   {
    "club": "Genk",
    "annees": "2008–2012",
    "matchs": 97,
    "buts": 16
   },
   {
    "club": "Chelsea",
    "annees": "2012–2014",
    "matchs": 3,
    "buts": 0
   },
   {
    "club": "Wolfsburg",
    "annees": "2014–2015",
    "matchs": 52,
    "buts": 13
   },
   {
    "club": "Naples"
   }
  ],
  "faitMarquant": "Meneur du triplé de Manchester City en 2023"
 },
 "ldc-naples-spinazzola": {
  "nomComplet": "Leonardo Spinazzola",
  "nationalite": "Italie",
  "poste": "Défenseur gauche",
  "dateNaissance": "1993-03-25",
  "carriere": [
   {
    "club": "Juventus",
    "annees": "2010–2019",
    "matchs": 10,
    "buts": 0
   },
   {
    "club": "Empoli",
    "annees": "2012–2013",
    "matchs": 7,
    "buts": 1
   },
   {
    "club": "Lanciano",
    "annees": "2013–",
    "matchs": 3,
    "buts": 0
   },
   {
    "club": "Naples"
   }
  ]
 },
 "ldc-naples-hjlund": {
  "nomComplet": "Rasmus Højlund",
  "nationalite": "Danemark",
  "poste": "Avant-centre",
  "dateNaissance": "2003-02-04",
  "carriere": [
   {
    "club": "FC Copenhagen",
    "annees": "2020–2022",
    "matchs": 19,
    "buts": 0
   },
   {
    "club": "Sturm Graz",
    "annees": "2022–",
    "matchs": 18,
    "buts": 9
   },
   {
    "club": "Naples"
   }
  ]
 },
 "ldc-naples-neres": {
  "nomComplet": "David Neres",
  "nationalite": "Brésil",
  "poste": "Attaquant",
  "dateNaissance": "1997-03-03",
  "carriere": [
   {
    "club": "Sao Paulo",
    "annees": "2016–",
    "matchs": 8,
    "buts": 3
   },
   {
    "club": "Ajax",
    "annees": "2017–2022",
    "matchs": 121,
    "buts": 37
   },
   {
    "club": "Jong Ajax",
    "annees": "2017–",
    "matchs": 5,
    "buts": 3
   },
   {
    "club": "Shakhtar Donetsk",
    "annees": "2022–",
    "matchs": 0,
    "buts": 0
   },
   {
    "club": "Benfica",
    "annees": "2022–2024",
    "matchs": 55,
    "buts": 11
   },
   {
    "club": "Naples"
   }
  ]
 },
 "ldc-tottenham-porro": {
  "nomComplet": "Pedro Porro",
  "nationalite": "Espagne",
  "poste": "Défenseur droit",
  "dateNaissance": "1999-09-13",
  "carriere": [
   {
    "club": "Manchester City",
    "annees": "2019–2022",
    "matchs": 0,
    "buts": 0
   },
   {
    "club": "Valladolid",
    "annees": "2019–2020",
    "matchs": 14,
    "buts": 0
   },
   {
    "club": "Sporting CP",
    "annees": "2020–2023",
    "matchs": 67,
    "buts": 9
   },
   {
    "club": "Tottenham",
    "annees": "2023–",
    "matchs": 15,
    "buts": 3
   }
  ]
 },
 "ldc-tottenham-palhinha": {
  "nomComplet": "João Palhinha",
  "nationalite": "Portugal",
  "poste": "Milieu défensif",
  "dateNaissance": "1995-07-09",
  "carriere": [
   {
    "club": "Moreirense",
    "annees": "2015–2016",
    "matchs": 29,
    "buts": 0
   },
   {
    "club": "Sporting CP",
    "annees": "2016–2022",
    "matchs": 72,
    "buts": 4
   },
   {
    "club": "Belenenses",
    "annees": "2016–2017",
    "matchs": 13,
    "buts": 1
   },
   {
    "club": "Tottenham"
   }
  ]
 },
 "ldc-tottenham-bentancur": {
  "nomComplet": "Rodrigo Bentancur",
  "nationalite": "Uruguay",
  "poste": "Milieu défensif",
  "dateNaissance": "1997-06-05",
  "carriere": [
   {
    "club": "Boca Juniors",
    "annees": "2015–2017",
    "matchs": 51,
    "buts": 1
   },
   {
    "club": "Juventus",
    "annees": "2017–2022",
    "matchs": 133,
    "buts": 2
   },
   {
    "club": "Tottenham Hotspur",
    "annees": "2022–",
    "matchs": 110,
    "buts": 9
   }
  ]
 },
 "ldc-tottenham-bergvall": {
  "nomComplet": "Lucas Bergvall",
  "nationalite": "Suède",
  "poste": "Milieu central",
  "dateNaissance": "2006-02-02",
  "carriere": [
   {
    "club": "Brommapojkarna",
    "annees": "2021–2022",
    "matchs": 12,
    "buts": 1
   },
   {
    "club": "Djurgaarden",
    "annees": "2023–2024",
    "matchs": 37,
    "buts": 5
   },
   {
    "club": "Tottenham Hotspur",
    "annees": "2024–",
    "matchs": 50,
    "buts": 1
   }
  ]
 },
 "ldc-tottenham-kudus": {
  "nomComplet": "Mohammed Kudus",
  "nationalite": "Ghana",
  "poste": "Milieu offensif",
  "dateNaissance": "2000-08-02",
  "carriere": [
   {
    "club": "FC Nordsjælland",
    "annees": "2018–2020",
    "matchs": 51,
    "buts": 14
   },
   {
    "club": "Ajax",
    "annees": "2020–2023",
    "matchs": 65,
    "buts": 17
   },
   {
    "club": "West Ham United",
    "annees": "2023–2025",
    "matchs": 65,
    "buts": 13
   },
   {
    "club": "Tottenham Hotspur",
    "annees": "2025–",
    "matchs": 19,
    "buts": 2
   }
  ]
 },
 "ldc-tottenham-richarlison": {
  "nomComplet": "Richarlison",
  "nationalite": "Brésil",
  "poste": "Avant-centre",
  "dateNaissance": "1997-05-10",
  "carriere": [
   {
    "club": "America MG",
    "annees": "2015–2016",
    "matchs": 24,
    "buts": 9
   },
   {
    "club": "Fluminense",
    "annees": "2016–2017",
    "matchs": 54,
    "buts": 17
   },
   {
    "club": "Watford",
    "annees": "2017–2018",
    "matchs": 38,
    "buts": 5
   },
   {
    "club": "Everton",
    "annees": "2018–2022",
    "matchs": 135,
    "buts": 43
   },
   {
    "club": "Tottenham"
   }
  ]
 },
 "ldc-newcastle-trippier": {
  "nomComplet": "Kieran Trippier",
  "nationalite": "Angleterre",
  "poste": "Défenseur droit",
  "dateNaissance": "1990-09-19",
  "carriere": [
   {
    "club": "Manchester City",
    "annees": "2007–2012"
   },
   {
    "club": "Barnsley",
    "annees": "2010–"
   },
   {
    "club": "Burnley",
    "annees": "2012–2015",
    "matchs": 145,
    "buts": 4
   },
   {
    "club": "Tottenham",
    "annees": "2015–2019",
    "matchs": 69,
    "buts": 2
   },
   {
    "club": "Newcastle"
   }
  ]
 },
 "ldc-newcastle-thiaw": {
  "nomComplet": "Malick Thiaw",
  "nationalite": "Allemagne",
  "poste": "Défenseur central",
  "dateNaissance": "2001-08-08",
  "carriere": [
   {
    "club": "Schalke 04",
    "annees": "2020–2022",
    "matchs": 57,
    "buts": 4
   },
   {
    "club": "Newcastle"
   }
  ]
 },
 "ldc-newcastle-botman": {
  "nomComplet": "Sven Botman",
  "nationalite": "The Netherlands",
  "poste": "Défenseur central",
  "dateNaissance": "2000-01-12",
  "carriere": [
   {
    "club": "Jong Ajax",
    "annees": "2018–2020",
    "matchs": 28,
    "buts": 2
   },
   {
    "club": "SC Heerenveen",
    "annees": "2019–2020",
    "matchs": 26,
    "buts": 2
   },
   {
    "club": "Lille",
    "annees": "2020–2022",
    "matchs": 62,
    "buts": 3
   },
   {
    "club": "Newcastle United",
    "annees": "2022–",
    "matchs": 86,
    "buts": 3
   }
  ]
 },
 "ldc-newcastle-tonali": {
  "nomComplet": "Sandro Tonali",
  "nationalite": "Italie",
  "poste": "Milieu défensif",
  "dateNaissance": "2000-05-18",
  "carriere": [
   {
    "club": "Brescia",
    "annees": "2017–2021",
    "matchs": 88,
    "buts": 6
   },
   {
    "club": "Milan",
    "annees": "2020–2023",
    "matchs": 95,
    "buts": 7
   },
   {
    "club": "Newcastle"
   }
  ]
 },
 "ldc-newcastle-guimaraes": {
  "nomComplet": "Bruno Guimarães",
  "nationalite": "Brésil",
  "poste": "Milieu défensif",
  "dateNaissance": "1997-11-16",
  "carriere": [
   {
    "club": "Athletico Paranaense",
    "annees": "2017–2020",
    "matchs": 73,
    "buts": 5
   },
   {
    "club": "Lyon",
    "annees": "2020–2022",
    "matchs": 56,
    "buts": 3
   },
   {
    "club": "Newcastle United",
    "annees": "2022–2026",
    "matchs": 153,
    "buts": 30
   },
   {
    "club": "Newcastle"
   }
  ]
 },
 "ldc-newcastle-joelinton": {
  "nomComplet": "Joelinton",
  "nationalite": "Brésil",
  "poste": "Milieu central",
  "dateNaissance": "1996-08-14",
  "carriere": [
   {
    "club": "Sport Club do Recife",
    "annees": "2014–2015",
    "matchs": 23,
    "buts": 5
   },
   {
    "club": "Hoffenheim",
    "annees": "2015–2019",
    "matchs": 29,
    "buts": 7
   },
   {
    "club": "Newcastle United",
    "annees": "2019–",
    "matchs": 212,
    "buts": 24
   }
  ]
 },
 "ldc-newcastle-elanga": {
  "nomComplet": "Anthony Elanga",
  "nationalite": "Suède",
  "poste": "Left Wing",
  "dateNaissance": "2002-04-27",
  "carriere": [
   {
    "club": "Manchester United",
    "annees": "2021–2023",
    "matchs": 39,
    "buts": 3
   },
   {
    "club": "Nottingham Forest",
    "annees": "2023–2025",
    "matchs": 74,
    "buts": 11
   },
   {
    "club": "Newcastle United",
    "annees": "2025–",
    "matchs": 32,
    "buts": 0
   }
  ]
 },
 "ldc-newcastle-woltemade": {
  "nomComplet": "Nick Woltemade",
  "nationalite": "Allemagne",
  "poste": "Avant-centre",
  "dateNaissance": "2002-02-14",
  "carriere": [
   {
    "club": "Werder Bremen",
    "annees": "2020–2024",
    "matchs": 48,
    "buts": 2
   },
   {
    "club": "Elversberg",
    "annees": "2022–2023",
    "matchs": 31,
    "buts": 10
   },
   {
    "club": "Stuttgart",
    "annees": "2024–2025",
    "matchs": 29,
    "buts": 12
   },
   {
    "club": "Newcastle"
   }
  ]
 },
 "ldc-sporting-cp-rui-silva": {
  "nomComplet": "Rui Silva",
  "nationalite": "Portugal",
  "poste": "Gardien",
  "dateNaissance": "1994-02-07",
  "carriere": [
   {
    "club": "CD Nacional de Madeira",
    "annees": "2013–2017"
   },
   {
    "club": "Nacional Montevideo",
    "annees": "2013–",
    "matchs": 50,
    "buts": 0
   },
   {
    "club": "Granada",
    "annees": "2017–",
    "matchs": 111,
    "buts": 0
   },
   {
    "club": "Real Betis",
    "annees": "2021–2025",
    "matchs": 91,
    "buts": 0
   },
   {
    "club": "Sporting CP"
   }
  ]
 },
 "ldc-sporting-cp-fresneda": {
  "nomComplet": "Iván Fresneda",
  "nationalite": "Espagne",
  "poste": "Défenseur droit",
  "dateNaissance": "2004-09-28",
  "carriere": [
   {
    "club": "Valladolid Promesas",
    "annees": "2021–2022"
   },
   {
    "club": "Valladolid",
    "annees": "2022–2023"
   },
   {
    "club": "Sporting CP"
   }
  ]
 },
 "ldc-sporting-cp-hjulmand": {
  "nomComplet": "Morten Hjulmand",
  "nationalite": "Danemark",
  "poste": "Milieu défensif",
  "dateNaissance": "1999-06-25",
  "carriere": [
   {
    "club": "FC Trenkwalder Admira",
    "annees": "2018–2021"
   },
   {
    "club": "Sporting CP"
   }
  ]
 },
 "ldc-sporting-cp-morita": {
  "nomComplet": "Hidemasa Morita",
  "nationalite": "Japon",
  "poste": "Milieu",
  "dateNaissance": "1995-05-10",
  "carriere": [
   {
    "club": "Kawasaki Frontale",
    "annees": "2018–2020",
    "matchs": 81,
    "buts": 1
   },
   {
    "club": "Santa Clara",
    "annees": "2021–2022",
    "matchs": 48,
    "buts": 3
   },
   {
    "club": "Sporting CP",
    "annees": "2022–2026",
    "matchs": 112,
    "buts": 11
   },
   {
    "club": "Hull City",
    "annees": "2026–",
    "matchs": 2,
    "buts": 0
   }
  ]
 },
 "ldc-sporting-cp-quenda": {
  "nomComplet": "Geovany Quenda",
  "nationalite": "Portugal",
  "poste": "Attacker",
  "dateNaissance": "2007-04-30",
  "carriere": [
   {
    "club": "Sporting CP",
    "annees": "2024–2026",
    "matchs": 54,
    "buts": 4
   },
   {
    "club": "Chelsea",
    "annees": "2026–",
    "matchs": 0,
    "buts": 0
   }
  ]
 },
 "ldc-sporting-cp-trincao": {
  "nomComplet": "Francisco Trincão",
  "nationalite": "Portugal",
  "poste": "Milieu offensif",
  "dateNaissance": "1999-12-29",
  "carriere": [
   {
    "club": "Braga",
    "annees": "2016–2020"
   },
   {
    "club": "Wolves",
    "annees": "2021–2022"
   },
   {
    "club": "Sporting CP"
   }
  ]
 },
 "ldc-sporting-cp-suarez": {
  "nomComplet": "Luis Suárez",
  "nationalite": "Uruguay",
  "poste": "Attaquant",
  "carriere": [
   {
    "club": "Nacional"
   },
   {
    "club": "Groningen"
   },
   {
    "club": "Ajax"
   },
   {
    "club": "Liverpool"
   },
   {
    "club": "FC Barcelone"
   },
   {
    "club": "Atlético de Madrid"
   },
   {
    "club": "Nacional"
   },
   {
    "club": "Grêmio"
   },
   {
    "club": "Inter Miami"
   }
  ],
  "faitMarquant": "« El Pistolero », membre du trio MSN au Barça"
 },
 "ldc-sporting-cp-catamo": {
  "nomComplet": "Geny Catamo",
  "nationalite": "Mozambique",
  "poste": "Attacker",
  "dateNaissance": "2001-01-26",
  "carriere": [
   {
    "club": "Amora",
    "annees": "2018–2019",
    "matchs": 4,
    "buts": 1
   },
   {
    "club": "Sporting CP",
    "annees": "2021–",
    "matchs": 97,
    "buts": 17
   },
   {
    "club": "Vitória de Guimarães",
    "annees": "2022–",
    "matchs": 10,
    "buts": 0
   },
   {
    "club": "Marítimo",
    "annees": "2022–2023",
    "matchs": 9,
    "buts": 1
   },
   {
    "club": "Sporting CP"
   }
  ]
 },
 "ldc-benfica-trubin": {
  "nomComplet": "Anatoliy Trubin",
  "nationalite": "Ukraine",
  "poste": "Gardien",
  "dateNaissance": "2001-08-01"
 },
 "ldc-benfica-otamendi": {
  "nomComplet": "Nicolás Otamendi",
  "nationalite": "Argentine",
  "poste": "Défenseur central",
  "dateNaissance": "1988-02-12",
  "carriere": [
   {
    "club": "Velez Sarsfield",
    "annees": "2007–2010"
   },
   {
    "club": "FC Porto",
    "annees": "2010–2014"
   },
   {
    "club": "Valencia",
    "annees": "2014–2015"
   },
   {
    "club": "Atletico MG",
    "annees": "2014–"
   },
   {
    "club": "Benfica"
   }
  ]
 },
 "ldc-benfica-barrenechea": {
  "nomComplet": "Enzo Barrenechea",
  "nationalite": "Argentine",
  "poste": "Milieu défensif",
  "dateNaissance": "2001-05-11",
  "carriere": [
   {
    "club": "Juventus",
    "annees": "2022–2024"
   },
   {
    "club": "Frosinone",
    "annees": "2023–2024"
   },
   {
    "club": "Benfica"
   }
  ]
 },
 "ldc-benfica-aursnes": {
  "nomComplet": "Fredrik Aursnes",
  "nationalite": "Norvège",
  "poste": "Milieu central",
  "dateNaissance": "1995-12-10",
  "carriere": [
   {
    "club": "Hoedd",
    "annees": "2012–2015"
   },
   {
    "club": "Molde",
    "annees": "2016–2021"
   },
   {
    "club": "Feyenoord",
    "annees": "2021–2022"
   },
   {
    "club": "Benfica"
   }
  ]
 },
 "ldc-benfica-sudakov": {
  "nomComplet": "Georgiy Sudakov",
  "nationalite": "Ukraine",
  "poste": "Milieu offensif",
  "dateNaissance": "2002-09-01"
 },
 "ldc-benfica-pavlidis": {
  "nomComplet": "Vangelis Pavlidis",
  "nationalite": "Grèce",
  "poste": "Avant-centre",
  "dateNaissance": "1998-11-21",
  "carriere": [
   {
    "club": "Bochum",
    "annees": "2016–2019"
   },
   {
    "club": "Benfica"
   }
  ]
 },
 "ldc-benfica-lukebakio": {
  "nomComplet": "Dodi Lukébakio",
  "nationalite": "Belgique",
  "poste": "Ailier droit",
  "dateNaissance": "1997-09-24",
  "carriere": [
   {
    "club": "Anderlecht",
    "annees": "2015–2018"
   },
   {
    "club": "Toulouse",
    "annees": "2016–2017"
   },
   {
    "club": "Charleroi",
    "annees": "2017–2018"
   },
   {
    "club": "Watford",
    "annees": "2018–2019"
   },
   {
    "club": "Benfica"
   }
  ]
 },
 "ldc-marseille-rulli": {
  "nomComplet": "Gerónimo Rulli",
  "nationalite": "Argentine",
  "poste": "Gardien",
  "dateNaissance": "1992-05-20",
  "carriere": [
   {
    "club": "Estudiantes de la Plata",
    "annees": "2011–2014"
   },
   {
    "club": "Deportivo Maldonado",
    "annees": "2014–2016"
   },
   {
    "club": "Sociedad",
    "annees": "2014–2016"
   },
   {
    "club": "Manchester City",
    "annees": "2016–2017"
   }
  ]
 },
 "ldc-marseille-pavard": {
  "nomComplet": "Benjamin Pavard",
  "nationalite": "France",
  "poste": "Défenseur central",
  "dateNaissance": "1996-03-28",
  "carriere": [
   {
    "club": "Lille",
    "annees": "2015–2016",
    "matchs": 21,
    "buts": 0
   },
   {
    "club": "Stuttgart",
    "annees": "2016–2019",
    "matchs": 84,
    "buts": 2
   },
   {
    "club": "Bayern Munich",
    "annees": "2019–2023",
    "matchs": 111,
    "buts": 8
   },
   {
    "club": "Marseille"
   }
  ]
 },
 "ldc-marseille-balerdi": {
  "nomComplet": "Leonardo Balerdi",
  "nationalite": "Argentine",
  "poste": "Défenseur central",
  "dateNaissance": "1999-01-26",
  "carriere": [
   {
    "club": "Boca Juniors",
    "annees": "2018–2019",
    "matchs": 5,
    "buts": 0
   },
   {
    "club": "Dortmund",
    "annees": "2019–2021",
    "matchs": 7,
    "buts": 0
   },
   {
    "club": "Marseille",
    "annees": "2020–2021",
    "matchs": 153,
    "buts": 4
   }
  ]
 },
 "ldc-marseille-aguerd": {
  "nomComplet": "Nayef Aguerd",
  "nationalite": "Maroc",
  "poste": "Défenseur central",
  "dateNaissance": "1996-03-30",
  "carriere": [
   {
    "club": "FUS Rabat",
    "annees": "2013–2018"
   },
   {
    "club": "Dijon",
    "annees": "2018–2020"
   },
   {
    "club": "Rennes",
    "annees": "2020–2022"
   },
   {
    "club": "Marseille"
   }
  ]
 },
 "ldc-marseille-kondogbia": {
  "nomComplet": "Geoffrey Kondogbia",
  "nationalite": "Central African Republic",
  "poste": "Milieu défensif",
  "dateNaissance": "1993-02-15",
  "carriere": [
   {
    "club": "Lens",
    "annees": "2010–2012"
   },
   {
    "club": "Sevilla",
    "annees": "2012–2013"
   },
   {
    "club": "Monaco",
    "annees": "2013–2015"
   },
   {
    "club": "Inter",
    "annees": "2015–2018"
   },
   {
    "club": "Valencia",
    "annees": "2017–2018"
   },
   {
    "club": "Marseille"
   }
  ]
 },
 "ldc-marseille-aubameyang": {
  "nomComplet": "Pierre-Emerick Aubameyang",
  "nationalite": "Gabon",
  "poste": "Avant-centre",
  "dateNaissance": "1989-06-18",
  "carriere": [
   {
    "club": "Dijon",
    "annees": "2008–2009",
    "matchs": 34,
    "buts": 8
   },
   {
    "club": "Lille",
    "annees": "2009–2010",
    "matchs": 14,
    "buts": 2
   },
   {
    "club": "Monaco",
    "annees": "2010–2011",
    "matchs": 19,
    "buts": 2
   },
   {
    "club": "St Etienne",
    "annees": "2011–"
   },
   {
    "club": "Dortmund",
    "annees": "2013–2018",
    "matchs": 144,
    "buts": 98
   },
   {
    "club": "Marseille"
   }
  ],
  "faitMarquant": "Célébrations avec masques, Soulier d'or de Premier League 2018-2019"
 },
 "ldc-marseille-gouiri": {
  "nomComplet": "Amine Gouiri",
  "nationalite": "Algérie",
  "poste": "Avant-centre",
  "dateNaissance": "2000-02-16",
  "carriere": [
   {
    "club": "Lyon",
    "annees": "2017–2020"
   },
   {
    "club": "Nice",
    "annees": "2020–2022"
   },
   {
    "club": "Rennes",
    "annees": "2022–2025"
   },
   {
    "club": "Marseille"
   }
  ]
 },
 "ldc-monaco-hradecky": {
  "nomComplet": "Lukas Hradecky",
  "nationalite": "Finlande",
  "poste": "Gardien",
  "dateNaissance": "1989-11-24",
  "carriere": [
   {
    "club": "TPS",
    "annees": "2008–"
   },
   {
    "club": "Esbjerg",
    "annees": "2009–2013"
   },
   {
    "club": "Brøndby",
    "annees": "2013–2015"
   },
   {
    "club": "Ein Frankfurt",
    "annees": "2015–2018"
   },
   {
    "club": "Monaco"
   }
  ]
 },
 "ldc-monaco-vanderson": {
  "nomComplet": "Vanderson",
  "nationalite": "Brésil",
  "poste": "Défenseur droit",
  "dateNaissance": "2001-06-21",
  "carriere": [
   {
    "club": "Gremio",
    "annees": "2021–2022"
   },
   {
    "club": "Monaco"
   }
  ]
 },
 "ldc-monaco-kehrer": {
  "nomComplet": "Thilo Kehrer",
  "nationalite": "Allemagne",
  "poste": "Défenseur central",
  "dateNaissance": "1996-09-21",
  "carriere": [
   {
    "club": "Schalke 04",
    "annees": "2016–2018",
    "matchs": 45,
    "buts": 4
   },
   {
    "club": "Paris SG",
    "annees": "2018–2022",
    "matchs": 85,
    "buts": 4
   },
   {
    "club": "Monaco"
   }
  ]
 },
 "ldc-monaco-dier": {
  "nomComplet": "Eric Dier",
  "nationalite": "Angleterre",
  "poste": "Défenseur central",
  "dateNaissance": "1994-01-15",
  "carriere": [
   {
    "club": "Everton",
    "annees": "2011–2012"
   },
   {
    "club": "Sporting CP",
    "annees": "2012–2014"
   },
   {
    "club": "Tottenham",
    "annees": "2014–2024"
   },
   {
    "club": "Bayern Munich",
    "annees": "2024–"
   },
   {
    "club": "Monaco"
   }
  ]
 },
 "ldc-monaco-akliouche": {
  "nomComplet": "Maghnes Akliouche",
  "nationalite": "France",
  "poste": "Ailier droit",
  "dateNaissance": "2002-02-25",
  "carriere": [
   {
    "club": "Monaco",
    "annees": "2021–2026",
    "matchs": 109,
    "buts": 18
   },
   {
    "club": "Paris Saint-Germain",
    "annees": "2026–",
    "matchs": 0,
    "buts": 0
   }
  ]
 },
 "ldc-monaco-minamino": {
  "nomComplet": "Takumi Minamino",
  "nationalite": "Japon",
  "poste": "Left Wing",
  "dateNaissance": "1995-01-16",
  "carriere": [
   {
    "club": "Cerezo Osaka",
    "annees": "2012–2014"
   },
   {
    "club": "SV Salzburg",
    "annees": "2015–2019"
   },
   {
    "club": "Liverpool",
    "annees": "2020–2022"
   },
   {
    "club": "Southampton",
    "annees": "2021–"
   },
   {
    "club": "Monaco"
   }
  ]
 },
 "ldc-monaco-balogun": {
  "nomComplet": "Folarin Balogun",
  "nationalite": "United States",
  "poste": "Avant-centre",
  "dateNaissance": "2001-07-03",
  "carriere": [
   {
    "club": "Arsenal",
    "annees": "2020–2023"
   },
   {
    "club": "Middlesbrough",
    "annees": "2022–"
   },
   {
    "club": "Stade de Reims",
    "annees": "2022–2023"
   },
   {
    "club": "Monaco"
   }
  ]
 },
 "ldc-monaco-biereth": {
  "nomComplet": "Mika Biereth",
  "nationalite": "Danemark",
  "poste": "Avant-centre",
  "dateNaissance": "2003-02-08",
  "carriere": [
   {
    "club": "Arsenal",
    "annees": "2022–2024"
   },
   {
    "club": "RKC Waalwijk",
    "annees": "2022–2023"
   },
   {
    "club": "Motherwell",
    "annees": "2023–2024"
   },
   {
    "club": "Sturm Graz",
    "annees": "2024–"
   },
   {
    "club": "Monaco"
   }
  ]
 },
 "ldc-psv-eindhoven-flamingo": {
  "nomComplet": "Ryan Flamingo",
  "nationalite": "The Netherlands",
  "poste": "Défenseur central",
  "dateNaissance": "2002-12-31",
  "carriere": [
   {
    "club": "Almere City FC",
    "annees": "2020–2021"
   },
   {
    "club": "FC Utrecht",
    "annees": "2023–2024"
   },
   {
    "club": "PSV Eindhoven"
   }
  ]
 },
 "ldc-psv-eindhoven-gasiorowski": {
  "nomComplet": "Yarek Gasiorowski",
  "nationalite": "Espagne",
  "poste": "Défenseur central",
  "dateNaissance": "2005-01-12",
  "carriere": [
   {
    "club": "Valencia Mestalla",
    "annees": "2022–2024",
    "matchs": 11,
    "buts": 0
   },
   {
    "club": "Valencia",
    "annees": "2023–2025",
    "matchs": 29,
    "buts": 0
   },
   {
    "club": "PSV Eindhoven",
    "annees": "2025–",
    "matchs": 32,
    "buts": 3
   }
  ]
 },
 "ldc-psv-eindhoven-salah-eddine": {
  "nomComplet": "Anass Salah-Eddine",
  "nationalite": "Maroc",
  "poste": "Défenseur gauche",
  "dateNaissance": "2002-01-18",
  "carriere": [
   {
    "club": "Jong Ajax",
    "annees": "2020–2024"
   },
   {
    "club": "Ajax",
    "annees": "2022–2024"
   },
   {
    "club": "FC Twente",
    "annees": "2022–2023"
   },
   {
    "club": "PSV Eindhoven"
   }
  ]
 },
 "ldc-psv-eindhoven-schouten": {
  "nomComplet": "Jerdy Schouten",
  "nationalite": "The Netherlands",
  "poste": "Milieu défensif",
  "dateNaissance": "1997-01-12",
  "carriere": [
   {
    "club": "ADO Den Haag",
    "annees": "2016–2017"
   },
   {
    "club": "SC Telstar",
    "annees": "2017–2018"
   },
   {
    "club": "Excelsior",
    "annees": "2018–2019"
   },
   {
    "club": "Bologna",
    "annees": "2019–2023"
   },
   {
    "club": "PSV Eindhoven"
   }
  ]
 },
 "ldc-psv-eindhoven-veerman": {
  "nomComplet": "Joey Veerman",
  "nationalite": "The Netherlands",
  "poste": "Milieu central",
  "dateNaissance": "1998-11-19",
  "carriere": [
   {
    "club": "FC Volendam",
    "annees": "2016–2019",
    "matchs": 73,
    "buts": 12
   },
   {
    "club": "Jong Volendam",
    "annees": "2016–2019",
    "matchs": 14,
    "buts": 5
   },
   {
    "club": "SC Heerenveen",
    "annees": "2019–2022",
    "matchs": 71,
    "buts": 14
   },
   {
    "club": "PSV Eindhoven",
    "annees": "2022–2026",
    "matchs": 135,
    "buts": 22
   },
   {
    "club": "Borussia Dortmund",
    "annees": "2026–",
    "matchs": 7,
    "buts": 0
   }
  ]
 },
 "ldc-psv-eindhoven-saibari": {
  "nomComplet": "Ismael Saibari",
  "nationalite": "Maroc",
  "poste": "Milieu offensif",
  "dateNaissance": "2001-01-28",
  "carriere": [
   {
    "club": "Genk",
    "annees": "2018–2020"
   },
   {
    "club": "PSV Eindhoven"
   }
  ]
 },
 "ldc-psv-eindhoven-pepi": {
  "nomComplet": "Ricardo Pepi",
  "nationalite": "United States",
  "poste": "Avant-centre",
  "dateNaissance": "2003-01-09",
  "carriere": [
   {
    "club": "North Texas SC",
    "annees": "2018–2019"
   },
   {
    "club": "FC Dallas",
    "annees": "2019–2022"
   },
   {
    "club": "Augsburg",
    "annees": "2022–2023"
   },
   {
    "club": "PSV Eindhoven"
   }
  ]
 },
 "ldc-psv-eindhoven-perisic": {
  "nomComplet": "Ivan Perišić",
  "nationalite": "Croatie",
  "poste": "Milieu gauche",
  "dateNaissance": "1989-02-02",
  "carriere": [
   {
    "club": "Club Brugge",
    "annees": "2009–2011"
   },
   {
    "club": "Dortmund",
    "annees": "2011–2013"
   },
   {
    "club": "Wolfsburg",
    "annees": "2013–2015"
   },
   {
    "club": "PSV Eindhoven"
   }
  ]
 },
 "ldc-ajax-gaaei": {
  "nomComplet": "Anton Gaaei",
  "nationalite": "Danemark",
  "poste": "Défenseur droit",
  "dateNaissance": "2002-11-19",
  "carriere": [
   {
    "club": "Viborg",
    "annees": "2020–2023",
    "matchs": 38,
    "buts": 0
   },
   {
    "club": "Ajax",
    "annees": "2023–",
    "matchs": 80,
    "buts": 5
   },
   {
    "club": "Jong Ajax",
    "annees": "2023–",
    "matchs": 8,
    "buts": 0
   },
   {
    "club": "Ajax"
   }
  ]
 },
 "ldc-ajax-itakura": {
  "nomComplet": "Kō Itakura",
  "nationalite": "Japon",
  "poste": "Défenseur central",
  "dateNaissance": "1997-01-27",
  "carriere": [
   {
    "club": "Kawasaki Frontale",
    "annees": "2015–2018",
    "matchs": 7,
    "buts": 0
   },
   {
    "club": "Vegalta Sendai",
    "annees": "2018–",
    "matchs": 24,
    "buts": 3
   },
   {
    "club": "Manchester City",
    "annees": "2019–2022",
    "matchs": 0,
    "buts": 0
   },
   {
    "club": "FC Groningen",
    "annees": "2019–2021",
    "matchs": 56,
    "buts": 1
   },
   {
    "club": "Ajax"
   }
  ]
 },
 "ldc-ajax-wijndal": {
  "nomComplet": "Owen Wijndal",
  "nationalite": "The Netherlands",
  "poste": "Défenseur gauche",
  "dateNaissance": "1999-11-28",
  "carriere": [
   {
    "club": "Jong AZ",
    "annees": "2016–2019",
    "matchs": 59,
    "buts": 2
   },
   {
    "club": "AZ Alkmaar",
    "annees": "2017–2022",
    "matchs": 105,
    "buts": 3
   },
   {
    "club": "Ajax",
    "annees": "2022–",
    "matchs": 56,
    "buts": 1
   },
   {
    "club": "Antwerp",
    "annees": "2023–2024",
    "matchs": 29,
    "buts": 1
   },
   {
    "club": "Ajax"
   }
  ]
 },
 "ldc-ajax-gloukh": {
  "nomComplet": "Oscar Gloukh",
  "nationalite": "Israël",
  "poste": "Milieu offensif",
  "dateNaissance": "2004-04-01",
  "carriere": [
   {
    "club": "Maccabi Tel Aviv",
    "annees": "2022–2023",
    "matchs": 25,
    "buts": 7
   },
   {
    "club": "Red Bull Salzburg",
    "annees": "2023–2025",
    "matchs": 70,
    "buts": 19
   },
   {
    "club": "Ajax",
    "annees": "2025–",
    "matchs": 44,
    "buts": 7
   }
  ]
 },
 "ldc-ajax-berghuis": {
  "nomComplet": "Steven Berghuis",
  "nationalite": "The Netherlands",
  "poste": "Milieu offensif",
  "dateNaissance": "1991-12-19",
  "carriere": [
   {
    "club": "FC Twente",
    "annees": "2011–2012",
    "matchs": 8,
    "buts": 1
   },
   {
    "club": "AZ Alkmaar",
    "annees": "2012–2015",
    "matchs": 74,
    "buts": 20
   },
   {
    "club": "VVV-Venlo",
    "annees": "2012–",
    "matchs": 16,
    "buts": 2
   },
   {
    "club": "Ajax"
   }
  ]
 },
 "ldc-ajax-weghorst": {
  "nomComplet": "Wout Weghorst",
  "nationalite": "The Netherlands",
  "poste": "Avant-centre",
  "dateNaissance": "1992-08-07",
  "carriere": [
   {
    "club": "FC Emmen",
    "annees": "2012–2014"
   },
   {
    "club": "SC Heracles Almelo",
    "annees": "2014–2016"
   },
   {
    "club": "AZ Alkmaar",
    "annees": "2016–2018"
   },
   {
    "club": "Wolfsburg",
    "annees": "2018–2022"
   },
   {
    "club": "Burnley",
    "annees": "2022–"
   },
   {
    "club": "Ajax"
   }
  ]
 },
 "ldc-ajax-godts": {
  "nomComplet": "Mika Godts",
  "nationalite": "Belgique",
  "poste": "Ailier gauche",
  "dateNaissance": "2005-06-07",
  "carriere": [
   {
    "club": "Jong Genk",
    "annees": "2022–2023",
    "matchs": 19,
    "buts": 7
   },
   {
    "club": "Jong Ajax",
    "annees": "2023–2024",
    "matchs": 29,
    "buts": 9
   },
   {
    "club": "Ajax",
    "annees": "2023–2026",
    "matchs": 78,
    "buts": 21
   },
   {
    "club": "Paris Saint-Germain",
    "annees": "2026–",
    "matchs": 0,
    "buts": 0
   }
  ]
 },
 "ldc-club-bruges-mignolet": {
  "nomComplet": "Simon Mignolet",
  "nationalite": "Belgique",
  "poste": "Gardien",
  "dateNaissance": "1988-03-06",
  "carriere": [
   {
    "club": "St.Truiden",
    "annees": "2006–2010",
    "matchs": 100,
    "buts": 1
   },
   {
    "club": "Sunderland",
    "annees": "2010–2013",
    "matchs": 90,
    "buts": 0
   },
   {
    "club": "Liverpool",
    "annees": "2013–2019",
    "matchs": 155,
    "buts": 0
   },
   {
    "club": "Club Brugge",
    "annees": "2019–2026",
    "matchs": 223,
    "buts": 0
   },
   {
    "club": "Club Bruges"
   }
  ]
 },
 "ldc-club-bruges-mechele": {
  "nomComplet": "Brandon Mechele",
  "nationalite": "Belgique",
  "poste": "Défenseur central",
  "dateNaissance": "1993-01-28",
  "carriere": [
   {
    "club": "Club Brugge",
    "annees": "2013–",
    "matchs": 410,
    "buts": 24
   },
   {
    "club": "St.Truiden",
    "annees": "2017–"
   },
   {
    "club": "Club Bruges"
   }
  ]
 },
 "ldc-club-bruges-onyedika": {
  "nomComplet": "Raphael Onyedika",
  "nationalite": "Nigéria",
  "poste": "Milieu défensif",
  "dateNaissance": "2001-04-19",
  "carriere": [
   {
    "club": "FC Midtjylland",
    "annees": "2020–2022",
    "matchs": 37,
    "buts": 2
   },
   {
    "club": "Fredericia",
    "annees": "2020–2021",
    "matchs": 28,
    "buts": 3
   },
   {
    "club": "Club Brugge",
    "annees": "2022–2026",
    "matchs": 125,
    "buts": 5
   },
   {
    "club": "Club Bruges"
   }
  ]
 },
 "ldc-club-bruges-vanaken": {
  "nomComplet": "Hans Vanaken",
  "nationalite": "Belgique",
  "poste": "Milieu offensif",
  "dateNaissance": "1992-08-24",
  "carriere": [
   {
    "club": "Lommel",
    "annees": "2010–2013"
   },
   {
    "club": "Lokeren",
    "annees": "2013–2015"
   },
   {
    "club": "Club Bruges"
   }
  ]
 },
 "ldc-club-bruges-forbs": {
  "nomComplet": "Carlos Forbs",
  "nationalite": "Portugal",
  "poste": "Left Wing",
  "dateNaissance": "2004-03-19",
  "carriere": [
   {
    "club": "Manchester City",
    "annees": "2022–2023"
   },
   {
    "club": "Ajax",
    "annees": "2023–2025",
    "matchs": 22,
    "buts": 2
   },
   {
    "club": "Jong Ajax",
    "annees": "2024–",
    "matchs": 2,
    "buts": 1
   },
   {
    "club": "Wolverhampton Wanderers",
    "annees": "2024–2025",
    "matchs": 10,
    "buts": 0
   },
   {
    "club": "Club Brugge",
    "annees": "2025–",
    "matchs": 44,
    "buts": 10
   }
  ]
 },
 "ldc-club-bruges-tresoldi": {
  "nomComplet": "Nicolò Tresoldi",
  "nationalite": "Italie",
  "poste": "Attacker",
  "dateNaissance": "2004-08-20",
  "carriere": [
   {
    "club": "Hannover 96",
    "annees": "2022–2025",
    "matchs": 77,
    "buts": 14
   },
   {
    "club": "Club Brugge",
    "annees": "2025–",
    "matchs": 53,
    "buts": 29
   }
  ]
 },
 "ldc-club-bruges-tzolis": {
  "nomComplet": "Christos Tzolis",
  "nationalite": "Grèce",
  "poste": "Left Wing",
  "dateNaissance": "2002-01-30",
  "carriere": [
   {
    "club": "PAOK",
    "annees": "2019–2021",
    "matchs": 42,
    "buts": 7
   },
   {
    "club": "Norwich",
    "annees": "2021–2024",
    "matchs": 27,
    "buts": 1
   },
   {
    "club": "FC Twente",
    "annees": "2022–2023",
    "matchs": 10,
    "buts": 1
   },
   {
    "club": "Club Bruges"
   }
  ]
 },
 "ldc-club-bruges-vetlesen": {
  "nomComplet": "Hugo Vetlesen",
  "nationalite": "Belgique",
  "poste": "Milieu",
  "dateNaissance": "2000-02-29",
  "carriere": [
   {
    "club": "Stabæk",
    "annees": "2017–2020",
    "matchs": 93,
    "buts": 5
   },
   {
    "club": "Bodø/Glimt",
    "annees": "2020–2023",
    "matchs": 75,
    "buts": 25
   },
   {
    "club": "Club Brugge",
    "annees": "2023–",
    "matchs": 101,
    "buts": 15
   }
  ]
 },
 "ldc-galatasaray-ugurcan-cakr": {
  "nomComplet": "Uğurcan Çakır",
  "nationalite": "Turquie",
  "poste": "Gardien",
  "dateNaissance": "1996-04-05",
  "carriere": [
   {
    "club": "Trabzonspor",
    "annees": "2014–2025",
    "matchs": 235,
    "buts": 0
   },
   {
    "club": "1461 Trabzon",
    "annees": "2016–",
    "matchs": 8,
    "buts": 0
   },
   {
    "club": "Galatasaray",
    "annees": "2025–",
    "matchs": 25,
    "buts": 0
   }
  ]
 },
 "ldc-galatasaray-sallai": {
  "nomComplet": "Roland Sallai",
  "nationalite": "Hongrie",
  "poste": "Ailier droit",
  "dateNaissance": "1997-05-22",
  "carriere": [
   {
    "club": "Puskás Akadémia FC",
    "annees": "2014–2017"
   },
   {
    "club": "Palermo",
    "annees": "2016–2017"
   },
   {
    "club": "Apoel Nicosia",
    "annees": "2017–2018"
   },
   {
    "club": "Freiburg",
    "annees": "2018–2024"
   },
   {
    "club": "Galatasaray"
   }
  ]
 },
 "ldc-galatasaray-bardakc": {
  "nomComplet": "Abdülkerim Bardakcı",
  "nationalite": "Turquie",
  "poste": "Défenseur central",
  "dateNaissance": "1994-09-07",
  "carriere": [
   {
    "club": "Konyaspor",
    "annees": "2011–2022",
    "matchs": 104,
    "buts": 8
   },
   {
    "club": "Adana Demirspor",
    "annees": "2014–2015",
    "matchs": 33,
    "buts": 3
   },
   {
    "club": "Samsunspor",
    "annees": "2017–2018",
    "matchs": 32,
    "buts": 1
   },
   {
    "club": "Giresunspor",
    "annees": "2018–",
    "matchs": 13,
    "buts": 0
   },
   {
    "club": "Turkey",
    "annees": "2021–2024"
   },
   {
    "club": "Galatasaray"
   }
  ]
 },
 "ldc-galatasaray-torreira": {
  "nomComplet": "Lucas Torreira",
  "nationalite": "Uruguay",
  "poste": "Milieu défensif",
  "dateNaissance": "1996-02-11",
  "carriere": [
   {
    "club": "Sampdoria",
    "annees": "2015–2018",
    "matchs": 71,
    "buts": 4
   },
   {
    "club": "Pescara",
    "annees": "2015–2016",
    "matchs": 29,
    "buts": 4
   },
   {
    "club": "Ath Madrid",
    "annees": "2020–2021",
    "matchs": 19,
    "buts": 1
   },
   {
    "club": "Galatasaray"
   }
  ]
 },
 "ldc-galatasaray-lemina": {
  "nomComplet": "Mario Lemina",
  "nationalite": "Gabon",
  "poste": "Milieu défensif",
  "dateNaissance": "1993-09-01",
  "carriere": [
   {
    "club": "Lorient",
    "annees": "2012–2013"
   },
   {
    "club": "Marseille",
    "annees": "2013–2016"
   },
   {
    "club": "Southampton",
    "annees": "2017–2021"
   },
   {
    "club": "Galatasaray",
    "annees": "2019–2020"
   },
   {
    "club": "Fulham",
    "annees": "2020–2021"
   },
   {
    "club": "Galatasaray"
   }
  ]
 },
 "ldc-galatasaray-gundogan": {
  "nomComplet": "İlkay Gündoğan",
  "nationalite": "Allemagne",
  "poste": "Milieu central",
  "dateNaissance": "1990-10-24",
  "carriere": [
   {
    "club": "Nurnberg",
    "annees": "2009–2011"
   },
   {
    "club": "Dortmund",
    "annees": "2011–2016"
   },
   {
    "club": "Manchester City",
    "annees": "2016–2023"
   },
   {
    "club": "Galatasaray"
   }
  ]
 },
 "ldc-galatasaray-osimhen": {
  "nomComplet": "Victor Osimhen",
  "nationalite": "Nigéria",
  "poste": "Attaquant",
  "dateNaissance": "1998-12-29",
  "carriere": [
   {
    "club": "Wolfsburg",
    "annees": "2017–2019"
   },
   {
    "club": "Charleroi",
    "annees": "2018–2019"
   },
   {
    "club": "Lille",
    "annees": "2019–2020"
   },
   {
    "club": "Galatasaray"
   }
  ],
  "faitMarquant": "Masque de protection, champion d'Italie avec Naples en 2023"
 },
 "ldc-galatasaray-icardi": {
  "nomComplet": "Mauro Icardi",
  "nationalite": "Argentine",
  "poste": "Avant-centre",
  "dateNaissance": "1993-02-19",
  "carriere": [
   {
    "club": "Sampdoria",
    "annees": "2011–2013",
    "matchs": 33,
    "buts": 11
   },
   {
    "club": "Inter",
    "annees": "2013–2020",
    "matchs": 188,
    "buts": 111
   },
   {
    "club": "Paris SG",
    "annees": "2019–2020",
    "matchs": 20,
    "buts": 12
   },
   {
    "club": "Galatasaray",
    "annees": "2022–2023",
    "matchs": 24,
    "buts": 22
   }
  ]
 },
 "ldc-slavia-prague-stanek": {
  "nomComplet": "Jindřich Staněk",
  "nationalite": "Czechia",
  "poste": "Gardien",
  "dateNaissance": "1996-04-27",
  "carriere": [
   {
    "club": "Sparta Prague",
    "annees": "2013–2014"
   },
   {
    "club": "Everton",
    "annees": "2014–2016"
   },
   {
    "club": "Hyde United",
    "annees": "2015–"
   },
   {
    "club": "Dynamo České Budějovice",
    "annees": "2016–2020"
   },
   {
    "club": "Slavia Prague"
   }
  ]
 },
 "ldc-slavia-prague-zima": {
  "nomComplet": "Lukáš Zima",
  "nationalite": "Czechia",
  "poste": "Gardien",
  "dateNaissance": "1994-01-09"
 },
 "ldc-slavia-prague-holes": {
  "nomComplet": "Tomáš Holeš",
  "nationalite": "Czechia",
  "poste": "Défenseur central",
  "dateNaissance": "1993-03-31",
  "carriere": [
   {
    "club": "Hradec Králové",
    "annees": "2011–2018",
    "matchs": 121,
    "buts": 4
   },
   {
    "club": "Jablonec",
    "annees": "2017–2019",
    "matchs": 18,
    "buts": 1
   },
   {
    "club": "Slavia Prague"
   }
  ]
 },
 "ldc-slavia-prague-boril": {
  "nomComplet": "Jan Bořil",
  "nationalite": "Czechia",
  "poste": "Défenseur",
  "dateNaissance": "1991-01-11",
  "carriere": [
   {
    "club": "Mlada Boleslav",
    "annees": "2011–2016"
   },
   {
    "club": "Slavia Prague"
   }
  ]
 },
 "ldc-slavia-prague-sadilek": {
  "nomComplet": "Michal Sadílek",
  "nationalite": "Czechia",
  "poste": "Left Wing",
  "dateNaissance": "1999-05-31",
  "carriere": [
   {
    "club": "Jong PSV",
    "annees": "2016–2019",
    "matchs": 10,
    "buts": 0
   },
   {
    "club": "PSV Eindhoven",
    "annees": "2018–2022",
    "matchs": 27,
    "buts": 2
   },
   {
    "club": "Slovan Liberec",
    "annees": "2020–2021",
    "matchs": 8,
    "buts": 0
   },
   {
    "club": "Slavia Prague"
   }
  ]
 },
 "ldc-slavia-prague-zafeiris": {
  "nomComplet": "Christos Zafeiris",
  "nationalite": "Grèce",
  "poste": "Milieu central",
  "dateNaissance": "2003-02-23",
  "carriere": [
   {
    "club": "Grorud",
    "annees": "2020–2021"
   },
   {
    "club": "Haugesund",
    "annees": "2021–2023"
   },
   {
    "club": "Grorud",
    "annees": "2021–"
   },
   {
    "club": "Slavia Prague"
   }
  ]
 },
 "ldc-slavia-prague-provod": {
  "nomComplet": "Lukáš Provod",
  "nationalite": "Czechia",
  "poste": "Left Wing",
  "dateNaissance": "1996-10-23",
  "carriere": [
   {
    "club": "Viktoria Plzeň",
    "annees": "2016–2019",
    "matchs": 0,
    "buts": 0
   },
   {
    "club": "Slavia Prague",
    "annees": "2019–",
    "matchs": 6,
    "buts": 1
   },
   {
    "club": "Dynamo České Budějovice",
    "annees": "2019–",
    "matchs": 20,
    "buts": 4
   },
   {
    "club": "Slavia Prague",
    "annees": "2020–",
    "matchs": 174,
    "buts": 24
   }
  ]
 },
 "ldc-slavia-prague-chory": {
  "nomComplet": "Tomáš Chorý",
  "nationalite": "Czechia",
  "poste": "Avant-centre",
  "dateNaissance": "1995-01-26",
  "carriere": [
   {
    "club": "Sigma Olomouc",
    "annees": "2014–2018",
    "matchs": 80,
    "buts": 24
   },
   {
    "club": "Viktoria Plzen",
    "annees": "2018–2024",
    "matchs": 170,
    "buts": 44
   },
   {
    "club": "Waregem",
    "annees": "2020–2024"
   },
   {
    "club": "Zulte Waregem",
    "annees": "2020–2021",
    "matchs": 16,
    "buts": 4
   },
   {
    "club": "Slavia Prague",
    "annees": "2024–",
    "matchs": 64,
    "buts": 36
   }
  ]
 },
 "ldc-slavia-prague-schranz": {
  "nomComplet": "Ivan Schranz",
  "nationalite": "Slovaquie",
  "poste": "Left Wing",
  "dateNaissance": "1993-09-13",
  "carriere": [
   {
    "club": "Petržalka",
    "annees": "2010–2011",
    "matchs": 31,
    "buts": 6
   },
   {
    "club": "Spartak Trnava",
    "annees": "2012–2017",
    "matchs": 97,
    "buts": 21
   },
   {
    "club": "Sparta Prague",
    "annees": "2015–",
    "matchs": 0,
    "buts": 0
   },
   {
    "club": "FK Dukla Praha",
    "annees": "2017–2019",
    "matchs": 40,
    "buts": 8
   },
   {
    "club": "AEL Limassol",
    "annees": "2019–",
    "matchs": 7,
    "buts": 0
   },
   {
    "club": "Slavia Prague"
   }
  ]
 },
 "ldc-olympiacos-tzolakis": {
  "nomComplet": "Konstantinos Tzolakis",
  "nationalite": "Grèce",
  "poste": "Gardien",
  "dateNaissance": "2002-11-08",
  "carriere": [
   {
    "club": "Olympiacos",
    "annees": "2019–2026",
    "matchs": 89,
    "buts": 0
   },
   {
    "club": "Hull City",
    "annees": "2026–",
    "matchs": 0,
    "buts": 0
   }
  ]
 },
 "ldc-olympiacos-costinha": {
  "nomComplet": "Costinha",
  "nationalite": "Portugal",
  "poste": "Défenseur droit",
  "dateNaissance": "2000-03-26",
  "carriere": [
   {
    "club": "Rio Ave",
    "annees": "2020–2024",
    "matchs": 107,
    "buts": 7
   },
   {
    "club": "Olympiacos",
    "annees": "2024–2026",
    "matchs": 49,
    "buts": 0
   },
   {
    "club": "Brighton and Hove Albion",
    "annees": "2026–",
    "matchs": 0,
    "buts": 0
   }
  ]
 },
 "ldc-olympiacos-retsos": {
  "nomComplet": "Panagiotis Retsos",
  "nationalite": "Grèce",
  "poste": "Défenseur central",
  "dateNaissance": "1998-08-09",
  "carriere": [
   {
    "club": "Olympiakos",
    "annees": "2015–2017"
   },
   {
    "club": "Leverkusen",
    "annees": "2017–2020"
   },
   {
    "club": "Sheffield United",
    "annees": "2020–"
   },
   {
    "club": "St Etienne",
    "annees": "2020–2021"
   },
   {
    "club": "Olympiacos"
   }
  ]
 },
 "ldc-olympiacos-pirola": {
  "nomComplet": "Lorenzo Pirola",
  "nationalite": "Italie",
  "poste": "Défenseur central",
  "dateNaissance": "2002-02-20",
  "carriere": [
   {
    "club": "Monza",
    "annees": "2020–2022"
   },
   {
    "club": "Inter Milan",
    "annees": "2020–2023"
   },
   {
    "club": "Salernitana",
    "annees": "2022–2024"
   },
   {
    "club": "Olympiacos"
   }
  ]
 },
 "ldc-olympiacos-ortega": {
  "nomComplet": "Stefan Ortega",
  "nationalite": "Allemagne",
  "poste": "Gardien",
  "dateNaissance": "1992-11-06",
  "carriere": [
   {
    "club": "Bielefeld",
    "annees": "2011–2014",
    "matchs": 36,
    "buts": 0
   },
   {
    "club": "Munich 1860",
    "annees": "2014–2017",
    "matchs": 56,
    "buts": 0
   },
   {
    "club": "Bielefeld",
    "annees": "2017–2022",
    "matchs": 166,
    "buts": 0
   },
   {
    "club": "Olympiacos"
   }
  ]
 },
 "ldc-olympiacos-hezze": {
  "nomComplet": "Santiago Hezze",
  "nationalite": "Argentine",
  "poste": "Milieu",
  "dateNaissance": "2001-10-22"
 },
 "ldc-olympiacos-rodinei": {
  "nomComplet": "Rodinei de Almeida",
  "nationalite": "Brésil",
  "poste": "Défenseur",
  "dateNaissance": "1992-01-29"
 },
 "ldc-olympiacos-chiquinho": {
  "nomComplet": "Chiquinho",
  "nationalite": "Portugal",
  "poste": "Milieu offensif",
  "dateNaissance": "1995-07-19",
  "carriere": [
   {
    "club": "Leixoes",
    "annees": "2014–2017"
   },
   {
    "club": "NK Lokomotiva",
    "annees": "2017–2018"
   },
   {
    "club": "Associação Académica de Coimbra",
    "annees": "2017–2018"
   },
   {
    "club": "Olympiacos"
   }
  ]
 },
 "ldc-olympiacos-el-kaabi": {
  "nomComplet": "Ayoub El Kaabi",
  "nationalite": "Maroc",
  "poste": "Avant-centre",
  "dateNaissance": "1993-06-25"
 },
 "ldc-olympiacos-podence": {
  "nomComplet": "Daniel Podence",
  "nationalite": "Portugal",
  "poste": "Ailier",
  "dateNaissance": "1995-10-21",
  "carriere": [
   {
    "club": "Sporting CP",
    "annees": "2014–2018"
   },
   {
    "club": "Moreirense",
    "annees": "2016–2017"
   },
   {
    "club": "Olympiakos",
    "annees": "2018–2020"
   },
   {
    "club": "Olympiacos"
   }
  ]
 },
 "ldc-olympiacos-taremi": {
  "nomComplet": "Mehdi Taremi",
  "nationalite": "Iran",
  "poste": "Left Wing",
  "dateNaissance": "1992-07-18",
  "carriere": [
   {
    "club": "Shahin Bushehr",
    "annees": "2010–2012",
    "matchs": 8,
    "buts": 1
   },
   {
    "club": "FC Iranjavan",
    "annees": "2012–2014",
    "matchs": 22,
    "buts": 12
   },
   {
    "club": "Persepolis",
    "annees": "2014–2018",
    "matchs": 87,
    "buts": 45
   },
   {
    "club": "Iran",
    "annees": "2015–"
   },
   {
    "club": "Al-Gharafa",
    "annees": "2018–2019",
    "matchs": 30,
    "buts": 13
   },
   {
    "club": "Olympiacos"
   }
  ]
 },
 "ldc-fc-copenhague-kotarski": {
  "nomComplet": "Dominik Kotarski",
  "nationalite": "Croatie",
  "poste": "Gardien",
  "dateNaissance": "2000-02-10",
  "carriere": [
   {
    "club": "Jong Ajax",
    "annees": "2018–2021"
   },
   {
    "club": "Ajax",
    "annees": "2019–2022"
   },
   {
    "club": "Gorica",
    "annees": "2021–2022"
   },
   {
    "club": "PAOK",
    "annees": "2022–2025"
   },
   {
    "club": "FC Copenhague"
   }
  ]
 },
 "ldc-fc-copenhague-huescas": {
  "nomComplet": "Rodrigo Huescas",
  "nationalite": "Mexique",
  "poste": "Défenseur droit",
  "dateNaissance": "2003-09-18",
  "carriere": [
   {
    "club": "Cruz Azul",
    "annees": "2021–2024"
   },
   {
    "club": "FC Copenhague"
   }
  ]
 },
 "ldc-fc-copenhague-gabriel-pereira": {
  "nomComplet": "Gabriel Pereira",
  "nationalite": "Brésil",
  "poste": "Milieu",
  "dateNaissance": "2001-08-01"
 },
 "ldc-fc-copenhague-lerager": {
  "nomComplet": "Lukas Lerager",
  "nationalite": "Danemark",
  "poste": "Milieu central",
  "dateNaissance": "1993-07-12",
  "carriere": [
   {
    "club": "AB Gladsaxe",
    "annees": "2011–2013"
   },
   {
    "club": "Viborg",
    "annees": "2013–2016"
   },
   {
    "club": "Waregem",
    "annees": "2016–2017"
   },
   {
    "club": "Bordeaux",
    "annees": "2017–2019"
   },
   {
    "club": "Genoa",
    "annees": "2019–2022"
   },
   {
    "club": "FC Copenhague"
   }
  ]
 },
 "ldc-fc-copenhague-falk": {
  "nomComplet": "Rasmus Falk",
  "nationalite": "Danemark",
  "poste": "Milieu central",
  "dateNaissance": "1992-01-15"
 },
 "ldc-fc-copenhague-elyounoussi": {
  "nomComplet": "Tarik Elyounoussi",
  "nationalite": "Norvège",
  "poste": "Attaquant",
  "dateNaissance": "1988-02-23"
 },
 "ldc-fc-copenhague-claesson": {
  "nomComplet": "Viktor Claesson",
  "nationalite": "Suède",
  "poste": "Avant-centre",
  "dateNaissance": "1992-01-02",
  "carriere": [
   {
    "club": "IFK Varnamo",
    "annees": "2009–2012"
   },
   {
    "club": "Elfsborg",
    "annees": "2012–2017"
   },
   {
    "club": "FC Krasnodar",
    "annees": "2017–2022"
   },
   {
    "club": "FC Copenhague"
   }
  ]
 },
 "ldc-fc-copenhague-cornelius": {
  "nomComplet": "Andreas Cornelius",
  "nationalite": "Danemark",
  "poste": "Avant-centre",
  "dateNaissance": "1993-03-16",
  "carriere": [
   {
    "club": "FC Copenhagen",
    "annees": "2012–2013"
   },
   {
    "club": "Cardiff",
    "annees": "2013–2014"
   },
   {
    "club": "FC Copenhagen",
    "annees": "2014–2017"
   },
   {
    "club": "Atalanta",
    "annees": "2017–2021"
   },
   {
    "club": "Bordeaux",
    "annees": "2018–2019"
   },
   {
    "club": "FC Copenhague"
   }
  ]
 },
 "ldc-fc-copenhague-achouri": {
  "nomComplet": "Elias Achouri",
  "nationalite": "Tunisie",
  "poste": "Left Wing",
  "dateNaissance": "1999-02-10",
  "carriere": [
   {
    "club": "Guimaraes",
    "annees": "2018–2020"
   },
   {
    "club": "Estoril-Praia",
    "annees": "2020–2022"
   },
   {
    "club": "Trofense",
    "annees": "2021–2022"
   },
   {
    "club": "Viborg",
    "annees": "2022–2023"
   },
   {
    "club": "FC Copenhague"
   }
  ]
 },
 "ldc-fc-copenhague-moukoko": {
  "nomComplet": "Youssoufa Moukoko",
  "nationalite": "Allemagne",
  "poste": "Attaquant",
  "dateNaissance": "2004-11-20"
 },
 "ldc-bod-glimt-haikin": {
  "nomComplet": "Nikita Haikin",
  "nationalite": "Russia",
  "poste": "Gardien",
  "dateNaissance": "1995-07-11"
 },
 "ldc-bod-glimt-sjvold": {
  "nomComplet": "Fredrik Sjøvold",
  "nationalite": "Norvège",
  "poste": "Défenseur droit",
  "dateNaissance": "2003-08-17"
 },
 "ldc-bod-glimt-bjrtuft": {
  "nomComplet": "Odin Bjørtuft",
  "nationalite": "Norvège",
  "poste": "Défenseur central",
  "dateNaissance": "1998-12-19"
 },
 "ldc-bod-glimt-gundersen": {
  "nomComplet": "Jostein Gundersen",
  "nationalite": "Norvège",
  "poste": "Défenseur central",
  "dateNaissance": "1996-04-02"
 },
 "ldc-bod-glimt-bjrkan": {
  "nomComplet": "Fredrik Bjørkan",
  "nationalite": "Norvège",
  "poste": "Défenseur gauche",
  "dateNaissance": "1998-08-21"
 },
 "ldc-bod-glimt-evjen": {
  "nomComplet": "Håkon Evjen",
  "nationalite": "Norvège",
  "poste": "Milieu central",
  "dateNaissance": "2000-02-14",
  "carriere": [
   {
    "club": "Bodoe/Glimt",
    "annees": "2017–2019"
   },
   {
    "club": "AZ Alkmaar",
    "annees": "2020–2023"
   },
   {
    "club": "Bodø/Glimt"
   }
  ]
 },
 "ldc-bod-glimt-blomberg": {
  "nomComplet": "Johan Blomberg",
  "nationalite": "Suède",
  "poste": "Milieu",
  "dateNaissance": "1987-06-14"
 },
 "ldc-bod-glimt-hgh": {
  "nomComplet": "Kasper Høgh",
  "nationalite": "Danemark",
  "poste": "Avant-centre",
  "dateNaissance": "2000-12-06",
  "carriere": [
   {
    "club": "Randers FC",
    "annees": "2018–2021",
    "matchs": 16,
    "buts": 0
   },
   {
    "club": "Valur",
    "annees": "2020–",
    "matchs": 5,
    "buts": 0
   },
   {
    "club": "Hobro",
    "annees": "2021–2022",
    "matchs": 12,
    "buts": 4
   },
   {
    "club": "AaB",
    "annees": "2022–2023",
    "matchs": 20,
    "buts": 3
   },
   {
    "club": "Stabæk",
    "annees": "2023–",
    "matchs": 14,
    "buts": 5
   },
   {
    "club": "Bodø/Glimt"
   }
  ]
 },
 "ldc-bod-glimt-helmersen": {
  "nomComplet": "Andreas Helmersen",
  "nationalite": "Norvège",
  "poste": "Avant-centre",
  "dateNaissance": "1998-03-15"
 },
 "ldc-union-saint-gilloise-scherpen": {
  "nomComplet": "Kjell Scherpen",
  "nationalite": "The Netherlands",
  "poste": "Gardien",
  "dateNaissance": "2000-01-23",
  "carriere": [
   {
    "club": "FC Emmen",
    "annees": "2016–2019",
    "matchs": 35,
    "buts": 0
   },
   {
    "club": "Jong Ajax",
    "annees": "2019–2021",
    "matchs": 29,
    "buts": 0
   },
   {
    "club": "Ajax",
    "annees": "2019–2021",
    "matchs": 2,
    "buts": 0
   },
   {
    "club": "KV Oostende",
    "annees": "2022–",
    "matchs": 7,
    "buts": 0
   },
   {
    "club": "Union Saint-Gilloise"
   }
  ]
 },
 "ldc-union-saint-gilloise-burgess": {
  "nomComplet": "Cameron Burgess",
  "nationalite": "Australie",
  "poste": "Défenseur central",
  "dateNaissance": "1995-10-21",
  "carriere": [
   {
    "club": "Fulham",
    "annees": "2014–2017",
    "matchs": 4,
    "buts": 0
   },
   {
    "club": "Cheltenham",
    "annees": "2015–2016"
   },
   {
    "club": "Oldham",
    "annees": "2016–2017",
    "matchs": 23,
    "buts": 1
   },
   {
    "club": "Bury",
    "annees": "2017–",
    "matchs": 18,
    "buts": 0
   },
   {
    "club": "Scunthorpe",
    "annees": "2017–2020",
    "matchs": 61,
    "buts": 3
   },
   {
    "club": "Union Saint-Gilloise"
   }
  ]
 },
 "ldc-union-saint-gilloise-leysen": {
  "nomComplet": "Tobe Leysen",
  "nationalite": "Belgique",
  "poste": "Gardien",
  "dateNaissance": "2002-03-09"
 },
 "ldc-union-saint-gilloise-khalaili": {
  "nomComplet": "Anan Khalaili",
  "nationalite": "Israël",
  "poste": "Attacker",
  "dateNaissance": "2004-09-03",
  "carriere": [
   {
    "club": "Maccabi Haifa",
    "annees": "2023–2024",
    "matchs": 30,
    "buts": 8
   },
   {
    "club": "Union Saint-Gilloise",
    "annees": "2024–2026",
    "matchs": 72,
    "buts": 5
   },
   {
    "club": "Crystal Palace",
    "annees": "2026–",
    "matchs": 0,
    "buts": 0
   }
  ]
 },
 "ldc-union-saint-gilloise-sadiki": {
  "nomComplet": "Noah Sadiki",
  "nationalite": "RD Congo",
  "poste": "Milieu central",
  "dateNaissance": "2004-12-17",
  "carriere": [
   {
    "club": "Anderlecht",
    "annees": "2022–2023",
    "matchs": 13,
    "buts": 0
   },
   {
    "club": "RSCA Futures",
    "annees": "2022–2023",
    "matchs": 14,
    "buts": 0
   },
   {
    "club": "Sunderland",
    "annees": "2025–",
    "matchs": 33,
    "buts": 0
   }
  ]
 },
 "ldc-union-saint-gilloise-van-de-perre": {
  "nomComplet": "Kamiel Van de Perre",
  "nationalite": "Belgique",
  "poste": "Milieu",
  "dateNaissance": "2004-02-12",
  "carriere": [
   {
    "club": "Jong Genk",
    "annees": "2022–2024",
    "matchs": 51,
    "buts": 0
   },
   {
    "club": "Union Saint-Gilloise",
    "annees": "2024–",
    "matchs": 62,
    "buts": 2
   }
  ]
 },
 "ldc-union-saint-gilloise-florucz": {
  "nomComplet": "Raul Florucz",
  "nationalite": "Autriche",
  "poste": "Attacker",
  "dateNaissance": "2001-06-10",
  "carriere": [
   {
    "club": "Lokomotiva Zagreb",
    "annees": "2020–2023",
    "matchs": 8,
    "buts": 0
   },
   {
    "club": "Sesvete",
    "annees": "2020–2021",
    "matchs": 12,
    "buts": 0
   },
   {
    "club": "Hrvatski Dragovoljac",
    "annees": "2021–",
    "matchs": 13,
    "buts": 2
   },
   {
    "club": "Jarun",
    "annees": "2022–2023",
    "matchs": 37,
    "buts": 18
   },
   {
    "club": "Union Saint-Gilloise"
   }
  ]
 },
 "ldc-qarabag-kochalski": {
  "nomComplet": "Mateusz Kochalski",
  "nationalite": "Pologne",
  "poste": "Gardien",
  "dateNaissance": "2000-07-25"
 },
 "ldc-qarabag-silva": {
  "nomComplet": "Bernardo Silva",
  "nationalite": "Portugal",
  "poste": "Milieu offensif",
  "carriere": [
   {
    "club": "Benfica"
   },
   {
    "club": "Monaco"
   },
   {
    "club": "Manchester City"
   }
  ],
  "faitMarquant": "Petit gabarit, pièce maîtresse du triplé de Manchester City"
 },
 "ldc-qarabag-mustafazad": {
  "nomComplet": "Bəhlul Mustafazadə",
  "nationalite": "Azerbaïdjan",
  "poste": "Défenseur central",
  "dateNaissance": "1997-02-27"
 },
 "ldc-qarabag-cfrquliyev": {
  "nomComplet": "Elvin Cəfərquliyev",
  "nationalite": "Azerbaïdjan",
  "poste": "Défenseur gauche",
  "dateNaissance": "2000-10-26"
 },
 "ldc-qarabag-bicalho": {
  "nomComplet": "Pedro Bicalho",
  "nationalite": "Brésil",
  "poste": "Milieu défensif",
  "dateNaissance": "2001-04-23",
  "carriere": [
   {
    "club": "Cruzeiro",
    "annees": "2020–"
   },
   {
    "club": "Palmeiras",
    "annees": "2021–2025"
   },
   {
    "club": "Santa Clara",
    "annees": "2022–2023"
   },
   {
    "club": "Vitória",
    "annees": "2023–"
   },
   {
    "club": "Alverca",
    "annees": "2023–2025"
   },
   {
    "club": "Qarabağ"
   }
  ]
 },
 "ldc-qarabag-zoubir": {
  "nomComplet": "Abdellah Zoubir",
  "nationalite": "France",
  "poste": "Left Wing",
  "dateNaissance": "1991-12-05"
 },
 "ldc-qarabag-axundzad": {
  "nomComplet": "Nəriman Axundzadə",
  "nationalite": "Azerbaïdjan",
  "poste": "Ailier droit",
  "dateNaissance": "2004-04-23"
 },
 "ldc-kairat-almaty-martynovich": {
  "nomComplet": "Aleksandr Martynovich",
  "nationalite": "Belarus",
  "poste": "Défenseur central",
  "dateNaissance": "1987-08-26",
  "carriere": [
   {
    "club": "Dinamo Minsk",
    "annees": "2006–2010"
   },
   {
    "club": "FC Krasnodar",
    "annees": "2010–2022"
   },
   {
    "club": "Ural S.R",
    "annees": "2015–2016"
   },
   {
    "club": "Kairat Almaty"
   }
  ]
 },
 "ldc-kairat-almaty-sorokin": {
  "nomComplet": "Egor Sorokin",
  "nationalite": "Russia",
  "poste": "Défenseur central",
  "dateNaissance": "1995-11-04",
  "carriere": [
   {
    "club": "FK Rubin Kazan",
    "annees": "2014–2019"
   },
   {
    "club": "Neftekhimik Nizhnekamsk",
    "annees": "2017–"
   },
   {
    "club": "FK Rubin Kazan",
    "annees": "2019–"
   },
   {
    "club": "Kairat Almaty"
   }
  ]
 },
 "ldc-kairat-almaty-tapalov": {
  "nomComplet": "Erkin Tapalov",
  "nationalite": "Kazakhstan",
  "poste": "Milieu",
  "dateNaissance": "1993-09-03"
 },
 "ldc-kairat-almaty-mrynskiy": {
  "nomComplet": "Alexander Mrynskiy",
  "nationalite": "Kazakhstan",
  "poste": "Défenseur",
  "dateNaissance": "2004-07-15"
 },
 "ldc-kairat-almaty-jorginho": {
  "nomComplet": "Jorginho",
  "nationalite": "Italie",
  "poste": "Milieu défensif",
  "dateNaissance": "1991-12-20",
  "carriere": [
   {
    "club": "Verona",
    "annees": "2010–2014"
   },
   {
    "club": "Napoli",
    "annees": "2014–2018"
   },
   {
    "club": "Chelsea",
    "annees": "2018–2023"
   },
   {
    "club": "Kairat Almaty"
   }
  ]
 },
 "ldc-kairat-almaty-gromyko": {
  "nomComplet": "Valeriy Gromyko",
  "nationalite": "Belarus",
  "poste": "Milieu offensif",
  "dateNaissance": "1997-01-23",
  "carriere": [
   {
    "club": "FC Minsk",
    "annees": "2015–2018"
   },
   {
    "club": "Shakhter Soligorsk",
    "annees": "2018–2020"
   },
   {
    "club": "Kairat Almaty"
   }
  ]
 },
 "ldc-pafos-fc-luckassen": {
  "nomComplet": "Derrick Luckassen",
  "nationalite": "Ghana",
  "poste": "Défenseur central",
  "dateNaissance": "1995-07-03",
  "carriere": [
   {
    "club": "AZ Alkmaar",
    "annees": "2014–2017"
   },
   {
    "club": "PSV Eindhoven",
    "annees": "2017–2018"
   },
   {
    "club": "Hertha",
    "annees": "2018–2019"
   },
   {
    "club": "Anderlecht",
    "annees": "2019–2020"
   },
   {
    "club": "Pafos FC"
   }
  ]
 },
 "ldc-pafos-fc-goldar": {
  "nomComplet": "David Goldar",
  "nationalite": "Espagne",
  "poste": "Défenseur central",
  "dateNaissance": "1994-09-15"
 },
 "ldc-pafos-fc-sunjic": {
  "nomComplet": "Toni Šunjić",
  "nationalite": "United States",
  "poste": "Défenseur",
  "dateNaissance": "1988-12-15",
  "carriere": [
   {
    "club": "Zrinjski",
    "annees": "2007–2012"
   },
   {
    "club": "Kortrijk",
    "annees": "2010–2011"
   },
   {
    "club": "Zorya",
    "annees": "2012–2014"
   },
   {
    "club": "Kuban Krasnodar",
    "annees": "2014–2015"
   },
   {
    "club": "Pafos FC"
   }
  ]
 },
 "ldc-pafos-fc-orsic": {
  "nomComplet": "Mislav Oršić",
  "nationalite": "Croatie",
  "poste": "Left Wing",
  "dateNaissance": "1992-12-29"
 },
 "ldc-pafos-fc-dimata": {
  "nomComplet": "Landry Dimata",
  "nationalite": "Belgique",
  "poste": "Attaquant",
  "dateNaissance": "1997-09-01",
  "carriere": [
   {
    "club": "KV Oostende",
    "annees": "2016–2017"
   },
   {
    "club": "Wolfsburg",
    "annees": "2017–2019"
   },
   {
    "club": "Anderlecht",
    "annees": "2018–2021"
   },
   {
    "club": "Pafos FC"
   }
  ]
 },
 "ldc-athletic-bilbao-areso": {
  "nomComplet": "Jesús Areso",
  "nationalite": "Espagne",
  "poste": "Défenseur droit",
  "dateNaissance": "1999-07-02",
  "carriere": [
   {
    "club": "Osasuna",
    "annees": "2021–2025",
    "matchs": 76,
    "buts": 1
   },
   {
    "club": "Burgos",
    "annees": "2022–2023",
    "matchs": 38,
    "buts": 0
   },
   {
    "club": "Athletic Bilbao",
    "annees": "2025–",
    "matchs": 26,
    "buts": 0
   }
  ]
 },
 "ldc-athletic-bilbao-laporte": {
  "nomComplet": "Aymeric Laporte",
  "nationalite": "Espagne",
  "poste": "Défenseur central",
  "dateNaissance": "1994-05-27",
  "carriere": [
   {
    "club": "Basconia",
    "annees": "2011–2012",
    "matchs": 33,
    "buts": 2
   },
   {
    "club": "Ath Bilbao",
    "annees": "2012–2018",
    "matchs": 161,
    "buts": 7
   },
   {
    "club": "Manchester City",
    "annees": "2018–2023",
    "matchs": 121,
    "buts": 8
   },
   {
    "club": "Athletic Bilbao"
   }
  ]
 },
 "ldc-athletic-bilbao-berchiche": {
  "nomComplet": "Yuri Berchiche",
  "nationalite": "Espagne",
  "poste": "Défenseur gauche",
  "dateNaissance": "1990-02-10",
  "carriere": [
   {
    "club": "Tottenham",
    "annees": "2008–2010",
    "matchs": 0,
    "buts": 0
   },
   {
    "club": "Cheltenham",
    "annees": "2009–"
   },
   {
    "club": "Valladolid",
    "annees": "2009–2010"
   },
   {
    "club": "Sociedad",
    "annees": "2012–2017",
    "matchs": 77,
    "buts": 3
   },
   {
    "club": "Eibar",
    "annees": "2012–2014"
   },
   {
    "club": "Athletic Bilbao"
   }
  ]
 },
 "ldc-athletic-bilbao-jauregizar": {
  "nomComplet": "Mikel Jauregizar",
  "nationalite": "Espagne",
  "poste": "Milieu central",
  "dateNaissance": "2003-11-13",
  "carriere": [
   {
    "club": "Basconia",
    "annees": "2022–2023",
    "matchs": 29,
    "buts": 3
   },
   {
    "club": "Athletic Bilbao",
    "annees": "2023–",
    "matchs": 81,
    "buts": 4
   }
  ]
 },
 "ldc-athletic-bilbao-galarreta": {
  "nomComplet": "Iñigo Ruiz de Galarreta",
  "nationalite": "Espagne",
  "poste": "Milieu central",
  "dateNaissance": "1993-08-06",
  "carriere": [
   {
    "club": "Ath Bilbao",
    "annees": "2013–2016"
   },
   {
    "club": "Mirandes",
    "annees": "2013–2014",
    "matchs": 11,
    "buts": 1
   },
   {
    "club": "Zaragoza",
    "annees": "2014–2015"
   },
   {
    "club": "Leganes",
    "annees": "2015–2016",
    "matchs": 20,
    "buts": 1
   },
   {
    "club": "Athletic Bilbao"
   }
  ]
 },
 "ldc-athletic-bilbao-sancet": {
  "nomComplet": "Oihan Sancet",
  "nationalite": "Espagne",
  "poste": "Milieu offensif",
  "dateNaissance": "2000-04-25",
  "carriere": [
   {
    "club": "Athletic Bilbao",
    "annees": "2019–",
    "matchs": 200,
    "buts": 43
   }
  ]
 },
 "ldc-athletic-bilbao-inaki-williams": {
  "nomComplet": "Iñaki Williams",
  "nationalite": "Ghana",
  "poste": "Ailier droit",
  "dateNaissance": "1994-06-15",
  "carriere": [
   {
    "club": "Basconia",
    "annees": "2013–2014",
    "matchs": 18,
    "buts": 7
   },
   {
    "club": "Athletic Bilbao",
    "annees": "2014–",
    "matchs": 407,
    "buts": 85
   }
  ]
 },
 "ldc-athletic-bilbao-guruzeta": {
  "nomComplet": "Gorka Guruzeta",
  "nationalite": "Espagne",
  "poste": "Avant-centre",
  "dateNaissance": "1996-09-12",
  "carriere": [
   {
    "club": "Basconia",
    "annees": "2014–2016",
    "matchs": 47,
    "buts": 16
   },
   {
    "club": "Sabadell",
    "annees": "2020–2021",
    "matchs": 39,
    "buts": 3
   },
   {
    "club": "SD Amorebieta",
    "annees": "2021–2022",
    "matchs": 37,
    "buts": 13
   },
   {
    "club": "Athletic Bilbao"
   }
  ]
 },
 "ldc-athletic-bilbao-nico-williams": {
  "nomComplet": "Nico Williams",
  "nationalite": "Espagne",
  "poste": "Ailier droit",
  "dateNaissance": "2002-07-12",
  "carriere": [
   {
    "club": "Basconia",
    "annees": "2019–2020",
    "matchs": 3,
    "buts": 0
   },
   {
    "club": "Athletic Bilbao",
    "annees": "2021–",
    "matchs": 157,
    "buts": 22
   }
  ]
 },
 "ldc-athletic-bilbao-berenguer": {
  "nomComplet": "Álex Berenguer",
  "nationalite": "Espagne",
  "poste": "Milieu offensif",
  "dateNaissance": "1995-07-04",
  "carriere": [
   {
    "club": "Osasuna",
    "annees": "2014–2017",
    "matchs": 80,
    "buts": 4
   },
   {
    "club": "Torino",
    "annees": "2017–2020",
    "matchs": 84,
    "buts": 9
   },
   {
    "club": "Athletic Bilbao",
    "annees": "2020–",
    "matchs": 208,
    "buts": 30
   }
  ]
 },
 "ldc-villarreal-junior": {
  "nomComplet": "Vinícius Júnior",
  "nationalite": "Brésil",
  "poste": "Ailier",
  "carriere": [
   {
    "club": "Flamengo"
   },
   {
    "club": "Real Madrid"
   }
  ],
  "faitMarquant": "But de la victoire en finale de Ligue des champions 2022"
 },
 "ldc-villarreal-mourino": {
  "nomComplet": "Santiago Mouriño",
  "nationalite": "Uruguay",
  "poste": "Défenseur central",
  "dateNaissance": "2002-02-13",
  "carriere": [
   {
    "club": "Racing Montevideo",
    "annees": "2021–2023",
    "matchs": 29,
    "buts": 0
   },
   {
    "club": "Zaragoza",
    "annees": "2023–2024"
   },
   {
    "club": "Atlético Madrid",
    "annees": "2023–2024",
    "matchs": 0,
    "buts": 0
   },
   {
    "club": "Deportivo Alavés",
    "annees": "2024–2025",
    "matchs": 25,
    "buts": 0
   },
   {
    "club": "Villarreal"
   }
  ]
 },
 "ldc-villarreal-foyth": {
  "nomComplet": "Juan Marcos Foyth",
  "nationalite": "Argentine",
  "poste": "Défenseur",
  "dateNaissance": "1998-01-12",
  "carriere": [
   {
    "club": "Tottenham",
    "annees": "2017–2021",
    "matchs": 16,
    "buts": 1
   },
   {
    "club": "Villarreal",
    "annees": "2020–2021",
    "matchs": 114,
    "buts": 4
   },
   {
    "club": "Estudiantes de la Plata"
   },
   {
    "club": "Villarreal"
   }
  ]
 },
 "ldc-villarreal-veiga": {
  "nomComplet": "Gabri Veiga",
  "nationalite": "Espagne",
  "poste": "Milieu central",
  "dateNaissance": "2002-05-27",
  "carriere": [
   {
    "club": "Celta Vigo",
    "annees": "2021–2023",
    "matchs": 50,
    "buts": 11
   },
   {
    "club": "Al-Ahli",
    "annees": "2023–2025",
    "matchs": 50,
    "buts": 11
   },
   {
    "club": "Porto",
    "annees": "2025–",
    "matchs": 44,
    "buts": 10
   }
  ]
 },
 "ldc-villarreal-parejo": {
  "nomComplet": "Daniel Parejo",
  "nationalite": "Espagne",
  "poste": "Milieu central",
  "dateNaissance": "1989-04-16",
  "carriere": [
   {
    "club": "Real Madrid",
    "annees": "2008–2009",
    "matchs": 5,
    "buts": 0
   },
   {
    "club": "QPR",
    "annees": "2008–",
    "matchs": 14,
    "buts": 0
   },
   {
    "club": "Getafe",
    "annees": "2009–2011",
    "matchs": 64,
    "buts": 9
   },
   {
    "club": "Valencia",
    "annees": "2011–2020",
    "matchs": 282,
    "buts": 54
   },
   {
    "club": "Villarreal"
   }
  ]
 },
 "ldc-villarreal-comesana": {
  "nomComplet": "Santi Comesaña",
  "nationalite": "Espagne",
  "poste": "Milieu",
  "dateNaissance": "1996-10-05",
  "carriere": [
   {
    "club": "Coruxo",
    "annees": "2015–2016",
    "matchs": 37,
    "buts": 8
   },
   {
    "club": "Vallecano",
    "annees": "2016–2023",
    "matchs": 201,
    "buts": 13
   },
   {
    "club": "Villarreal",
    "annees": "2023–",
    "matchs": 102,
    "buts": 9
   }
  ]
 },
 "ldc-villarreal-moleiro": {
  "nomComplet": "Alberto Moleiro",
  "nationalite": "Espagne",
  "poste": "Milieu offensif",
  "dateNaissance": "2003-09-30",
  "carriere": [
   {
    "club": "Las Palmas Atlético",
    "annees": "2019–2021"
   },
   {
    "club": "Las Palmas C",
    "annees": "2021–",
    "matchs": 4,
    "buts": 0
   },
   {
    "club": "Las Palmas",
    "annees": "2021–2025",
    "matchs": 138,
    "buts": 12
   },
   {
    "club": "Villarreal",
    "annees": "2025–",
    "matchs": 50,
    "buts": 12
   }
  ]
 },
 "ldc-villarreal-ayoze-perez": {
  "nomComplet": "Ayoze Pérez",
  "nationalite": "Espagne",
  "poste": "Left Wing",
  "dateNaissance": "1993-07-29",
  "carriere": [
   {
    "club": "Tenerife",
    "annees": "2012–2014",
    "matchs": 50,
    "buts": 17
   },
   {
    "club": "Newcastle",
    "annees": "2014–2019",
    "matchs": 179,
    "buts": 42
   },
   {
    "club": "Leicester",
    "annees": "2019–2023",
    "matchs": 80,
    "buts": 12
   },
   {
    "club": "Real Betis",
    "annees": "2023–",
    "matchs": 19,
    "buts": 3
   },
   {
    "club": "Villarreal"
   }
  ]
 },
 "ldc-eintracht-francfort-zetterer": {
  "nomComplet": "Michael Zetterer",
  "nationalite": "Allemagne",
  "poste": "Gardien",
  "dateNaissance": "1995-07-12",
  "carriere": [
   {
    "club": "Unterhaching",
    "annees": "2013–2015",
    "matchs": 30,
    "buts": 0
   },
   {
    "club": "Werder Bremen",
    "annees": "2015–2025",
    "matchs": 74,
    "buts": 0
   },
   {
    "club": "Austria Klagenfurt",
    "annees": "2019–",
    "matchs": 14,
    "buts": 0
   },
   {
    "club": "PEC Zwolle",
    "annees": "2019–2021",
    "matchs": 32,
    "buts": 0
   },
   {
    "club": "Eintracht Francfort"
   }
  ]
 },
 "ldc-eintracht-francfort-theate": {
  "nomComplet": "Arthur Theate",
  "nationalite": "Belgique",
  "poste": "Défenseur central",
  "dateNaissance": "2000-05-25",
  "carriere": [
   {
    "club": "KV Oostende",
    "annees": "2020–2022",
    "matchs": 38,
    "buts": 5
   },
   {
    "club": "Bologna",
    "annees": "2021–2022",
    "matchs": 31,
    "buts": 2
   },
   {
    "club": "Rennes",
    "annees": "2022–2025",
    "matchs": 63,
    "buts": 6
   },
   {
    "club": "Eintracht Francfort"
   }
  ]
 },
 "ldc-eintracht-francfort-skhiri": {
  "nomComplet": "Ellyes Skhiri",
  "nationalite": "Tunisie",
  "poste": "Milieu défensif",
  "dateNaissance": "1995-05-10",
  "carriere": [
   {
    "club": "Montpellier",
    "annees": "2015–2019",
    "matchs": 123,
    "buts": 10
   },
   {
    "club": "FC Koln",
    "annees": "2019–2023",
    "matchs": 118,
    "buts": 17
   },
   {
    "club": "Ein Frankfurt",
    "annees": "2023–"
   },
   {
    "club": "Eintracht Frankfurt",
    "annees": "2023–2026",
    "matchs": 82,
    "buts": 3
   },
   {
    "club": "Eintracht Francfort"
   }
  ]
 },
 "ldc-eintracht-francfort-bahoya": {
  "nomComplet": "Jean-Mattéo Bahoya",
  "nationalite": "France",
  "poste": "Milieu offensif",
  "dateNaissance": "2005-05-07",
  "carriere": [
   {
    "club": "Angers",
    "annees": "2023–2024",
    "matchs": 29,
    "buts": 5
   },
   {
    "club": "Eintracht Frankfurt",
    "annees": "2024–",
    "matchs": 59,
    "buts": 5
   },
   {
    "club": "Leeds United",
    "annees": "2026–",
    "matchs": 3,
    "buts": 0
   }
  ]
 },
 "ldc-eintracht-francfort-burkardt": {
  "nomComplet": "Jonathan Burkardt",
  "nationalite": "Allemagne",
  "poste": "Avant-centre",
  "dateNaissance": "2000-07-11",
  "carriere": [
   {
    "club": "Mainz",
    "annees": "2018–2025"
   },
   {
    "club": "Eintracht Francfort"
   }
  ]
 },
 "ldc-eintracht-francfort-wahi": {
  "nomComplet": "Elye Wahi",
  "nationalite": "Côte d'Ivoire",
  "poste": "Avant-centre",
  "dateNaissance": "2003-01-02",
  "carriere": [
   {
    "club": "Montpellier",
    "annees": "2020–2023"
   },
   {
    "club": "Lens",
    "annees": "2023–2024"
   },
   {
    "club": "Eintracht Francfort"
   }
  ]
 }
};
