// Audit photos point 6 (Matteo 2026-12-25) : chaque photo doit montrer
// le maillot du club de la carte. Liste des photos douteuses AVÉRÉES
// (identité ou maillot vérifiés visuellement / par la fiche source),
// corrigées quand une photo au bon maillot existe, sinon silhouette
// dorée unique (photo retirée, jamais un mauvais visage).
// Distinction importante : une licence simplement « pas encore
// collectée » (collecte TheSportsDB limitée, 429) n'est PAS une photo
// douteuse — ces photos restent affichées, sinon l'album serait vidé.
// En revanche strCreativeCommons = "No" est une licence non libre
// avérée : silhouette. Liste complète générée : /audit-photos.json
// (scripts/audit-photos.mjs), résumé sur /credits.
export interface CorrectionPhoto {
  /** Nouvelle photo au bon maillot, ou null = silhouette club. */
  photo: string | null;
  raison: string;
}
const S = (raison: string): CorrectionPhoto => ({ photo: null, raison });
export const CORRECTIONS_PHOTOS: Record<string, CorrectionPhoto> = {
  // Exemples cités par Matteo, vérifiés visuellement.
  "ldc-liverpool-calvin-ramsay": S("maillot Preston/St Mirren, pas Liverpool"),
  "ldc-benfica-rafael-obrador": S("maillot Sassuolo, pas Benfica"),
  "ldc-sporting-cp-zeno-debast": S("maillot Anderlecht, pas Sporting CP"),
  // Homonymes / frères : même URL partagée par deux joueurs.
  "ldc-fc-barcelone-araujo": S("photo en maillot Liverpool, ni Ronald ni Maximiliano Araújo au bon club"),
  "ldc-sporting-cp-araujo": { photo: "https://r2.thesportsdb.com/images/media/player/cutout/3u12tv1762290711.png", raison: "corrigée : Maximiliano Araújo en maillot Sporting CP (TheSportsDB)" },
  "ldc-liverpool-mac-allister": { photo: "https://r2.thesportsdb.com/images/media/player/cutout/t0d3bt1788551187.png", raison: "corrigée : Alexis Mac Allister en maillot Liverpool (TheSportsDB), l'ancienne était Kevin Mac Allister" },
  "ldc-chelsea-sanchez": S("photo de Davinson Sánchez, pas Robert Sánchez"),
  "ldc-inter-milan-thuram": { photo: "https://r2.thesportsdb.com/images/media/player/cutout/9oy50n1795434457.png", raison: "corrigée : Marcus Thuram en maillot Inter (TheSportsDB), l'ancienne était Khéphren Thuram" },
  "ldc-juventus-david": S("maillot Atlético Madrid, pas Juventus"),
  "ldc-union-saint-gilloise-david": S("maillot Brighton, pas Union Saint-Gilloise"),
  "ldc-borussia-dortmund-bellingham": S("photo de Jude Bellingham en maillot Real Madrid, pas le Bellingham de Dortmund"),
  "ldc-villarreal-junior": S("photo de Vinícius Júnior en maillot Real Madrid, autre joueur"),
  "ldc-qarabag-silva": S("photo de Bernardo Silva en maillot Real Madrid, autre joueur"),
  // Même joueur, photo au maillot d'un autre club (transfert/prêt).
  "ldc-paris-saint-germain-barcola": S("maillot Liverpool, pas Paris Saint-Germain"),
  "ldc-paris-saint-germain-donnarumma": S("maillot Manchester City, pas Paris Saint-Germain"),
  "ldc-manchester-city-bernardo-silva": S("maillot Real Madrid, pas Manchester City"),
  "ldc-marseille-pavard": S("maillot Inter Milan, pas Marseille"),
  "ldc-olympiacos-ortega": S("maillot Nottingham Forest, pas Olympiacos"),
  "ldc-manchester-city-stefan-ortega": S("maillot Nottingham Forest, pas Manchester City"),
  "ldc-borussia-dortmund-aaron-anselmino": S("maillot Chelsea, pas Borussia Dortmund"),
  "l1-strasbourg-aaron-anselmino": S("maillot Chelsea, pas Strasbourg"),
  "l1-lyon-endrick": S("maillot Real Madrid, pas Lyon"),
  // Repéré sur la capture échantillon du chantier photos (2026-12-29).
  "ldc-pafos-fc-david-luiz": S("maillot Arsenal, pas Pafos FC"),
  // Sélection nationale ou ancien club (Wikimedia, licence libre mais
  // pas le maillot du club de la carte).
  "ldc-fc-barcelone-pedri": S("maillot Espagne, pas FC Barcelone"),
  "ldc-manchester-city-rodri": S("maillot Espagne, pas Manchester City"),
  "ldc-juventus-yldz": S("maillot Turquie, pas Juventus"),
  "ldc-benfica-antonio-silva": S("maillot Portugal, pas Benfica"),
  "ldc-union-saint-gilloise-rodriguez": S("maillot Équateur, pas Union Saint-Gilloise"),
  "ldc-qarabag-zoubir": S("maillot RC Lens, pas Qarabağ"),
  "ldc-marseille-hjbjerg": S("maillot Tottenham, pas Marseille"),
  "ldc-qarabag-kady": S("photo sans maillot de club"),
  // Licence non libre avérée (strCreativeCommons = "No").
  "ldc-paris-saint-germain-dembele": S("licence TheSportsDB « No » (non libre avérée)"),
  "ldc-real-madrid-courtois": S("licence TheSportsDB « No » (non libre avérée)"),
  "ldc-real-madrid-rudiger": S("licence TheSportsDB « No » (non libre avérée)"),
  "ldc-real-madrid-tchouameni": S("licence TheSportsDB « No » (non libre avérée)"),
  // Icônes : photo de cérémonie sans maillot du club de légende.
  "icone-ronaldo": S("photo de cérémonie sans maillot Real Madrid"),
  "icone-raul": S("photo de cérémonie sans maillot Real Madrid"),
  // Coachs : photo prise dans un autre club / une autre sélection.
  "coach-borussia-dortmund": S("photo au Bayern Munich (2019), pas Borussia Dortmund"),
  "coach-chelsea": S("photo à Leicester, pas Chelsea"),
  "coach-monaco": S("photo en sélection Belgique, pas Monaco"),
  "coach-union-saint-gilloise": S("photo à Anderlecht, pas Union Saint-Gilloise"),
  "coach-fc-copenhague": S("photo de 2008, pas l'entraîneur actuel au club"),
};
