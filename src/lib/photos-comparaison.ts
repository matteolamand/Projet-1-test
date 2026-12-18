// Cache des photos joueurs pour la page /comparaison-photos (choix de source en attente).
// TheSportsDB : URLs récupérées via l'API gratuite (searchplayers, clé publique 123)
// le 2026-12-18, mises en cache ici pour ne pas appeler l'API à chaque affichage.
// API-Football : IDs vérifiés visuellement un par un (image téléchargée et identité
// confirmée) le 2026-12-18, sans clé API. Ne jamais associer un ID non vérifié.
export interface PhotoComparaison {
  joueur: string; club: string; numero: number; poste: string;
  sportsdb: { thumb: string; cutout: string };
  apiFootballId: number;
}
export const PHOTOS_COMPARAISON: PhotoComparaison[] = [
  { joueur: "Mbappé", club: "Real Madrid", numero: 23, poste: "Attaquant",
    sportsdb: { thumb: "https://r2.thesportsdb.com/images/media/player/thumb/v08cj31778816426.jpg",
                cutout: "https://r2.thesportsdb.com/images/media/player/cutout/cxrmkm1788114306.png" },
    apiFootballId: 278 },
  { joueur: "Haaland", club: "Manchester City", numero: 70, poste: "Attaquant",
    sportsdb: { thumb: "https://r2.thesportsdb.com/images/media/player/thumb/bb1agj1727415216.jpg",
                cutout: "https://r2.thesportsdb.com/images/media/player/cutout/e8cart1789115621.png" },
    apiFootballId: 1100 },
  { joueur: "Lamine Yamal", club: "FC Barcelone", numero: 33, poste: "Ailier droit",
    sportsdb: { thumb: "https://r2.thesportsdb.com/images/media/player/thumb/cdjnqt1786385175.jpg",
                cutout: "https://r2.thesportsdb.com/images/media/player/cutout/m9n4ja1761512633.png" },
    apiFootballId: 386828 },
  { joueur: "Bellingham", club: "Real Madrid", numero: 20, poste: "Milieu",
    sportsdb: { thumb: "https://r2.thesportsdb.com/images/media/player/thumb/rfg8xd1771263826.jpg",
                cutout: "https://r2.thesportsdb.com/images/media/player/cutout/7idg7x1788113677.png" },
    apiFootballId: 129718 },
  { joueur: "Vinícius Júnior", club: "Real Madrid", numero: 22, poste: "Ailier gauche",
    sportsdb: { thumb: "https://r2.thesportsdb.com/images/media/player/thumb/lxf1he1771264845.jpg",
                cutout: "https://r2.thesportsdb.com/images/media/player/cutout/z5o9zt1788114155.png" },
    apiFootballId: 762 },
  { joueur: "Salah", club: "Liverpool", numero: 57, poste: "Ailier droit",
    sportsdb: { thumb: "https://r2.thesportsdb.com/images/media/player/thumb/o7y57t1718438615.jpg",
                cutout: "https://r2.thesportsdb.com/images/media/player/cutout/3blc581757088735.png" },
    apiFootballId: 306 },
];
export const photoApiFootball = (id: number) => `https://media.api-sports.io/football/players/${id}.png`;
