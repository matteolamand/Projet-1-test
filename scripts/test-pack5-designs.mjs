// Tests designs pack v5 (pour-muse_5.zip, 2026-12-31) : un design par
// album (ALBUMS/orner/art de source/pack.js), Ligue 1 et Premium
// inchangés, correspondances ldc/stars/pl/seriea/bundes, fonds en SVG
// texte embarqué (route fond-or, push GitHub texte seulement).
// Lancer : npx jiti scripts/test-pack5-designs.mjs
import assert from "node:assert";
import { existsSync, readFileSync } from "node:fs";
import { bandePack, fondPack, lignesNomPack, nomPack, packPleinOr }
  from "../src/lib/designs-pack.ts";

// Albums à fond propre et leur métal / ornement (pack.js v5).
const attendu = {
  "ligue-des-champions": { metal: "argent", orne: "etoiles" },
  icones: { metal: "or", orne: "laurier", clair: true },
  coachs: { metal: "or" },
  "stars-signees": { metal: "or" },
  "premier-league": { metal: "argent" },
  liga: { metal: "or" },
  "serie-a": { metal: "argent" },
  bundesliga: { metal: "argent" },
};
for (const [albumId, exp] of Object.entries(attendu)) {
  const fond = fondPack(albumId);
  assert.ok(fond, `${albumId} : fond v5 manquant`);
  assert.equal(fond.metal, exp.metal, `${albumId} : métal`);
  assert.equal(fond.orne, exp.orne, `${albumId} : ornement`);
  assert.equal(Boolean(fond.clair), Boolean(exp.clair), `${albumId} : clair`);
  assert.equal(fond.src, `/pack-modele/fond-${albumId}.svg`);
  const chemin = new URL(`../public${fond.src}`, import.meta.url);
  assert.ok(existsSync(chemin), `${albumId} : fichier fond absent`);
  const svg = readFileSync(chemin, "utf8");
  assert.ok(svg.startsWith("<svg"), `${albumId} : fond pas en SVG texte`);
  assert.ok(svg.includes("data:image/jpeg;base64,"), `${albumId} : JPEG embarqué absent`);
  assert.ok(svg.length < 400_000, `${albumId} : fond trop lourd (${svg.length})`);
}

// Ligue 1 et Premium inchangés : pas de fond v5, poussière d'or.
assert.equal(fondPack("ligue-1"), null);
assert.equal(fondPack("premium"), null);
assert.equal(packPleinOr("premium"), true);
assert.equal(packPleinOr("ligue-1"), false);
assert.deepEqual(bandePack("ligue-1"), ["#2450a8", "#f2f2f2", "#d0313c"]);
assert.deepEqual(bandePack("premium"),
  ["#fff1b8", "#e7c25c", "#a9791f", "#e7c25c", "#fff1b8"]);

// Bandes v5 exactes d'ALBUMS.
assert.deepEqual(bandePack("ligue-des-champions"),
  ["#123a8c", "#2f62c9", "#e7c25c", "#2f62c9", "#123a8c"]);
assert.deepEqual(bandePack("icones"), ["#fff1b8", "#e7c25c", "#fff1b8"]);
assert.deepEqual(bandePack("coachs"), ["#e9efe6", "#e7c25c", "#e9efe6"]);
assert.deepEqual(bandePack("stars-signees"), ["#fff1b8", "#e7c25c", "#fff1b8"]);
assert.deepEqual(bandePack("premier-league"), ["#00c2d1", "#ffffff", "#eb2a8c"]);
assert.deepEqual(bandePack("liga"), ["#c60b1e", "#ffc400", "#c60b1e"]);
assert.deepEqual(bandePack("serie-a"), ["#009246", "#ffffff", "#ce2b37"]);
assert.deepEqual(bandePack("bundesliga"), ["#111111", "#dd0000", "#ffce00"]);

// Nom une fois, deux lignes seulement pour la Ligue des champions.
assert.deepEqual(lignesNomPack("ligue-des-champions"), ["LIGUE DES", "CHAMPIONS"]);
assert.deepEqual(lignesNomPack("premier-league"), ["PREMIER LEAGUE"]);
assert.deepEqual(lignesNomPack("stars-signees"), ["STARS SIGNÉES"]);
assert.equal(nomPack("premium"), "PREMIUM");

console.log("test-pack5-designs : OK");
