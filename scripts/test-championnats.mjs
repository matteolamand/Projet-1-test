// Albums championnats 2026-12-31 : clubs complets, catégories, photos.
import { ALBUMS } from "../src/lib/albums.ts";
import { ALBUMS_BOOSTERS } from "../src/lib/config-jeu.ts";
import { preparerCartesAlbum, tirerCartes } from "../src/lib/tirage.ts";
let ok = true;
const attendu = { "premier-league": 20, "liga": 20, "serie-a": 20, "bundesliga": 18 };
for (const [id, clubs] of Object.entries(attendu)) {
  const a = ALBUMS.find(x => x.id === id);
  const parClub = {};
  for (const c of a.cartes) parClub[c.club] = (parClub[c.club] ?? 0) + 1;
  const cats = {};
  for (const c of a.cartes) cats[c.categorieTirage] = (cats[c.categorieTirage] ?? 0) + 1;
  const photos = a.cartes.filter(c => c.photo).length;
  const numeros = a.cartes.filter(c => c.numeroMaillot !== undefined).length;
  const ids = new Set(a.cartes.map(c => c.id));
  console.log(id, "actif", a.actif, "boosters", a.boosters, "saison", a.saison,
    "clubs", Object.keys(parClub).length + "/" + clubs, "cartes", a.cartes.length,
    "min/club", Math.min(...Object.values(parClub)), "cats", cats,
    "photos", photos, "silhouettes", a.cartes.length - photos,
    "numéros", numeros + "/" + a.cartes.length);
  if (!a.actif || !a.boosters || Object.keys(parClub).length !== clubs) ok = false;
  if (ids.size !== a.cartes.length) ok = false;
  if (!ALBUMS_BOOSTERS.includes(id)) ok = false;
  if ((cats.icone ?? 0) < 5 || (cats.star ?? 0) < 30 || (cats.confirme ?? 0) < 60) ok = false;
  // Tirage : 200 packs, seulement des cartes de l'album, jamais 2 fois la même.
  const pool = preparerCartesAlbum(id, a.cartes);
  for (let i = 0; i < 200; i++) {
    const t = tirerCartes(pool, 5);
    if (t.length !== 5 || new Set(t.map(c => c.id)).size !== 5) ok = false;
    if (t.some(c => c.album !== id)) ok = false;
  }
}
const bientot = ALBUMS.filter(a => !a.actif).map(a => a.id);
console.log("Bientôt:", bientot.join(", "));
if (!ok) { console.error("ÉCHEC test-championnats"); process.exit(1); }
console.log("OK test-championnats");
