// Tests designs pack v6 (pour-muse_6_0_7dzn.zip, 2026-12-31) : fonds,
// métal et bande des dix albums « Bientôt » (ALBUMS lignes 19-28 de
// source/pack.js v6, metal "gold" = or), bandes euro/europa/conference
// corrigées (copie LDC en v5), noms du sachet sur une ligne comme
// art() v6. Fonds en SVG texte embarqué (route fond-or, push GitHub
// texte seulement).
// Lancer : npx jiti scripts/test-pack6-designs.mjs
import assert from "node:assert";
import { existsSync, readFileSync } from "node:fs";
import { bandePack, fondPack, lignesNomPack, nomPack, packPleinOr }
  from "../src/lib/designs-pack.ts";

// Albums « Bientôt » à fond propre : métal, bande et nom exacts du
// modèle v6 (correspondances europa/conference/euro/monde/can/copa/
// asie/oceanie/stades/ballon).
const attendu = {
  "ligue-europa": { metal: "or", nom: "LIGUE EUROPA",
    bande: ["#ff7a00", "#ffffff", "#ff7a00"] },
  "ligue-conference": { metal: "argent", nom: "LIGUE CONFÉRENCE",
    bande: ["#00b866", "#ffffff", "#00b866"] },
  euro: { metal: "argent", nom: "EURO",
    bande: ["#eb284b", "#ffcd00", "#00b9eb"] },
  "coupe-du-monde": { metal: "or", nom: "COUPE DU MONDE",
    bande: ["#fff1b8", "#e7c25c", "#fff1b8"] },
  can: { metal: "or", nom: "CAN",
    bande: ["#14783c", "#e8aa28", "#b21e14"] },
  "copa-america": { metal: "argent", nom: "COPA AMÉRICA",
    bande: ["#3ca0dc", "#ffffff", "#ffcd46"] },
  "coupe-asie": { metal: "or", nom: "COUPE D'ASIE",
    bande: ["#e7c25c", "#ffffff", "#e7c25c"] },
  "coupe-oceanie": { metal: "argent", nom: "COUPE D'OCÉANIE",
    bande: ["#00c8c8", "#ffffff", "#00c8c8"] },
  stades: { metal: "argent", nom: "STADES",
    bande: ["#1c8c46", "#ffffff", "#1c8c46"] },
  "ballon-dor": { metal: "or", nom: "BALLON D'OR",
    bande: ["#fff1b8", "#e7c25c", "#fff1b8"] },
};
for (const [albumId, exp] of Object.entries(attendu)) {
  const fond = fondPack(albumId);
  assert.ok(fond, `${albumId} : fond v6 manquant`);
  assert.equal(fond.metal, exp.metal, `${albumId} : métal`);
  assert.equal(fond.orne, undefined, `${albumId} : pas d'ornement v6`);
  assert.equal(Boolean(fond.clair), false, `${albumId} : pas de fond clair v6`);
  assert.equal(fond.src, `/pack-modele/fond-${albumId}.svg`);
  const chemin = new URL(`../public${fond.src}`, import.meta.url);
  assert.ok(existsSync(chemin), `${albumId} : fichier fond absent`);
  const svg = readFileSync(chemin, "utf8");
  assert.ok(svg.startsWith("<svg"), `${albumId} : fond pas en SVG texte`);
  assert.ok(svg.includes("data:image/jpeg;base64,"), `${albumId} : JPEG embarqué absent`);
  assert.ok(svg.length < 400_000, `${albumId} : fond trop lourd (${svg.length})`);
  assert.deepEqual(bandePack(albumId), exp.bande, `${albumId} : bande v6`);
  // Nom une fois, une ligne (art() v6 ne coupe que LIGUE DES CHAMPIONS).
  assert.equal(nomPack(albumId), exp.nom, `${albumId} : nom sachet`);
  assert.deepEqual(lignesNomPack(albumId), [exp.nom], `${albumId} : lignes nom`);
}

// Bandes corrigées : plus aucune copie de la bande LDC hors LDC.
const bandeLdc = ["#123a8c", "#2f62c9", "#e7c25c", "#2f62c9", "#123a8c"];
for (const albumId of ["euro", "ligue-europa", "ligue-conference"])
  assert.notDeepEqual(bandePack(albumId), bandeLdc, `${albumId} : bande encore copie LDC`);
assert.deepEqual(bandePack("ligue-des-champions"), bandeLdc);

// Ligue 1 et Premium inchangés : pas de fond propre, poussière d'or.
assert.equal(fondPack("ligue-1"), null);
assert.equal(fondPack("premium"), null);
assert.equal(packPleinOr("premium"), true);
assert.deepEqual(bandePack("ligue-1"), ["#2450a8", "#f2f2f2", "#d0313c"]);
assert.deepEqual(bandePack("premium"),
  ["#fff1b8", "#e7c25c", "#a9791f", "#e7c25c", "#fff1b8"]);
assert.deepEqual(lignesNomPack("ligue-des-champions"), ["LIGUE DES", "CHAMPIONS"]);

console.log("test-pack6-designs : OK");
