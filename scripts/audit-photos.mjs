// Audit photos point 6 (Matteo 2026-12-25) : génère
// public/audit-photos.json — photos douteuses avérées et leur
// correction (photos-audit.ts), cartes sans photo par album
// (silhouette aux couleurs du club), licences « No » avérées et
// licences pas encore collectées (à ne pas confondre : ces dernières
// restent affichées, collecte TheSportsDB limitée par 429).
// Lancer : node scripts/audit-photos.mjs
import { createJiti } from "jiti";
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const racine = join(dirname(fileURLToPath(import.meta.url)), "..");
const jiti = createJiti(import.meta.url);
const { ALBUMS } = await jiti.import(join(racine, "src/lib/albums.ts"));
const { CORRECTIONS_PHOTOS } = await jiti.import(join(racine, "src/lib/photos-audit.ts"));
const { LICENCES_PHOTOS } = await jiti.import(join(racine, "src/lib/licences-photos.ts"));

const actifs = ALBUMS.filter(a => a.actif);
const nom = c => c.info?.nomComplet ?? c.joueur;
const parAlbum = {};
const sansPhoto = [];
let total = 0, avecPhoto = 0;
for (const album of actifs) {
  const sans = album.cartes.filter(c => !c.photo);
  parAlbum[album.id] = {
    nom: album.nom, cartes: album.cartes.length,
    avecPhoto: album.cartes.length - sans.length, sansPhoto: sans.length,
  };
  total += album.cartes.length;
  avecPhoto += album.cartes.length - sans.length;
  for (const c of sans) sansPhoto.push({ album: album.id, id: c.id, club: c.club, joueur: nom(c) });
}
// Douteuses avérées : corrections appliquées, avec le nom/club retrouvés.
const toutes = new Map(actifs.flatMap(a => a.cartes.map(c => [c.id, { album: a.id, ...c }])));
const douteuses = Object.entries(CORRECTIONS_PHOTOS).map(([id, correction]) => {
  const c = toutes.get(id);
  return {
    id, album: c?.album ?? null, club: c?.club ?? null,
    joueur: c ? nom(c) : null, raison: correction.raison,
    statut: correction.photo ? "corrigée (photo au bon maillot)" : "silhouette aux couleurs du club",
  };
});
const licences = Object.values(LICENCES_PHOTOS);
const audit = {
  genereLe: new Date().toISOString().slice(0, 10),
  regle: "Chaque photo doit montrer le maillot du club de la carte. Photo douteuse avérée : corrigée si une photo au bon maillot existe, sinon silhouette aux couleurs du club. Licence pas encore collectée (limite API TheSportsDB) : photo conservée, à distinguer d'une licence « No » avérée qui passe en silhouette.",
  totaux: { cartes: total, avecPhoto, sansPhoto: total - avecPhoto, parAlbum },
  douteusesAvérées: douteuses,
  licences: {
    photosUniques: licences.length,
    verifiees: licences.filter(l => l.verifiee).length,
    nonLibresAvérées: licences.filter(l => l.creativeCommons === "No")
      .map(l => ({ joueur: l.joueur, club: l.club })),
    pasEncoreCollectees: licences.filter(l => l.creativeCommons === null).length,
  },
  sansPhoto,
};
writeFileSync(join(racine, "public/audit-photos.json"), JSON.stringify(audit, null, 1));
console.log(`Audit : ${total} cartes, ${avecPhoto} avec photo, ${total - avecPhoto} silhouettes, ${douteuses.length} douteuses avérées (${douteuses.filter(d => d.statut.startsWith("corrigée")).length} corrigées).`);
for (const [id, a] of Object.entries(parAlbum)) console.log(id, a);
