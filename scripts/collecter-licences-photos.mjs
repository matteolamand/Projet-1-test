// Collecte des licences des photos joueurs utilisées (demande Matteo
// 2026-12-25) : pour chaque photo, valeur du champ strCreativeCommons de
// TheSportsDB, source, auteur et licence quand la source les fournit.
// Aucune valeur inventée : champ absent = null, auteur inconnu = absent.
// Génère src/lib/licences-photos.ts. Cache reprenable hors dépôt :
// ../cardcollector.licences-cache.json (relancer le script reprend où il
// s'était arrêté). Appels API espacés pour respecter la source gratuite.
import { createJiti } from "jiti";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const racine = join(dirname(fileURLToPath(import.meta.url)), "..");
const cachePath = join(racine, "..", "cardcollector.licences-cache.json");
const cache = existsSync(cachePath)
  ? JSON.parse(readFileSync(cachePath, "utf8"))
  : { recherches: {}, fiches: {}, wikimedia: {} };
const sauver = () => writeFileSync(cachePath, JSON.stringify(cache));
const pause = ms => new Promise(r => setTimeout(r, ms));
const norm = s => (s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "")
  .toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

// --- Inventaire des photos utilisées dans l'app -------------------------
const jiti = createJiti(import.meta.url);
const { ALBUMS } = await jiti.import(join(racine, "src/lib/albums.ts"));
const { PHOTOS_COMPARAISON } = await jiti.import(join(racine, "src/lib/photos-comparaison.ts"));
/** url -> { joueur, club } (premier usage rencontré) */
const usages = new Map();
const ajouter = (url, joueur, club) => {
  if (url && !usages.has(url)) usages.set(url, { joueur, club });
};
for (const album of ALBUMS) for (const c of album.cartes) {
  const nom = c.info?.nomComplet ?? c.joueur;
  ajouter(c.photo, nom, c.club);
  ajouter(c.photoAction, nom, c.club);
}
for (const p of PHOTOS_COMPARAISON) {
  ajouter(p.sportsdb.thumb, p.joueur, p.club);
  ajouter(p.sportsdb.cutout, p.joueur, p.club);
}
// Renders codés en dur dans la page d'aperçu (Nuno Mendes, Saliba).
ajouter("https://r2.thesportsdb.com/images/media/player/render/30a21v1659776719.png",
  "Nuno Mendes", "Paris Saint-Germain");
ajouter("https://r2.thesportsdb.com/images/media/player/render/h9bd261609697470.png",
  "William Saliba", "Arsenal");
console.log(`Photos uniques utilisées : ${usages.size}`);

// --- TheSportsDB : recherche du joueur puis fiche complète --------------
const API = "https://www.thesportsdb.com/api/v1/json/123";
async function api(chemin) {
  for (let essai = 0; essai < 3; essai++) {
    try {
      const r = await fetch(`${API}/${chemin}`, { signal: AbortSignal.timeout(20000) });
      if (r.status === 429) throw new Error("429 TheSportsDB : arrêt net, relancer plus tard (cache conservé)");
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return await r.json();
    } catch (e) { if (essai === 2) throw e; await pause(3000); }
  }
}
const SANS_TSDB = process.env.LICENCES_SANS_TSDB === "1";
async function recherche(nom) {
  if (SANS_TSDB) return cache.recherches[nom] ?? [];
  if (!(nom in cache.recherches)) {
    const d = await api(`searchplayers.php?p=${encodeURIComponent(nom)}`);
    cache.recherches[nom] = d?.player ?? [];
    sauver(); await pause(2100);
  }
  return cache.recherches[nom];
}
async function fiche(id) {
  if (SANS_TSDB) return cache.fiches[id] ?? null;
  if (!(id in cache.fiches)) {
    const d = await api(`lookupplayer.php?id=${id}`);
    cache.fiches[id] = (d?.players ?? d?.player ?? [null])[0];
    sauver(); await pause(2100);
  }
  return cache.fiches[id];
}
const CHAMPS_IMAGE = ["strThumb", "strCutout", "strRender", "strFanart1",
  "strFanart2", "strFanart3", "strFanart4", "strPoster", "strBanner",
  "strCartoon", "strKit"];
/** Choisit le bon homonyme : URL d'image identique d'abord, sinon nom
 *  exact + club compatible. Ambigu = null (jamais de devinette). */
function choisir(candidats, joueur, club, urls) {
  let meilleur = null, meilleurScore = 0;
  for (const c of candidats) {
    let score = 0;
    if (urls.includes(c.strThumb) || urls.includes(c.strCutout)) score += 100;
    if (norm(c.strPlayer) === norm(joueur)) score += 50;
    else if (norm(joueur).split(" ").every(m => norm(c.strPlayer).includes(m))) score += 25;
    const equipe = norm(c.strTeam), clubN = norm(club);
    if (equipe && clubN && (equipe.includes(clubN.split(" ")[0]) || clubN.includes(equipe.split(" ")[0]))) score += 20;
    if (score > meilleurScore) { meilleur = c; meilleurScore = score; }
  }
  return meilleurScore >= 70 || (meilleurScore >= 50 && candidats.length === 1)
    ? meilleur : null;
}
function analyserAttribution(attribution) {
  if (!attribution) return {};
  const auteur = attribution.match(/^By\s+(.+?)\s+[-–—]\s/)?.[1]?.trim();
  const licence = attribution.match(/CC\s+BY(?:-(?:SA|NC|ND|NC-SA|NC-ND))?(?:\s+\d\.\d)?|CC0|Public domain/i)?.[0];
  return { ...(auteur ? { auteur } : {}),
    ...(licence ? { licence: licence.replace(/\s+/g, " ").toUpperCase() } : {}) };
}

// Regrouper les URLs par joueur pour limiter les appels.
const parJoueur = new Map();
for (const [url, u] of usages) {
  const cle = `${u.joueur}|${u.club}`;
  if (!parJoueur.has(cle)) parJoueur.set(cle, { ...u, urls: [] });
  parJoueur.get(cle).urls.push(url);
}
const licences = {};
let faits = 0;
for (const { joueur, club, urls } of parJoueur.values()) {
  faits++;
  if (faits % 50 === 0) console.log(`${faits}/${parJoueur.size} joueurs…`);
  const urlsTsdb = urls.filter(u => u.includes("thesportsdb.com"));
  const urlsWiki = urls.filter(u => u.includes("wikimedia.org"));
  const autres = urls.filter(u => !urlsTsdb.includes(u) && !urlsWiki.includes(u));
  for (const url of autres) licences[url] = { joueur, club,
    source: new URL(url).hostname, creativeCommons: null, verifiee: false };
  if (urlsTsdb.length) {
    let candidats = await recherche(joueur);
    let choix = choisir(candidats, joueur, club, urlsTsdb);
    if (!choix) { // repli : nom de famille seul
      const famille = joueur.split(/\s+/).at(-1);
      if (famille && famille !== joueur) {
        candidats = await recherche(famille);
        choix = choisir(candidats, joueur, club, urlsTsdb);
      }
    }
    const f = choix ? await fiche(choix.idPlayer) : null;
    for (const url of urlsTsdb) {
      if (!f) { licences[url] = { joueur, club, source: "TheSportsDB",
        creativeCommons: null, verifiee: false,
        note: "licence pas encore collectée (limite API), relancer le script" }; continue; }
      const cc = f.strCreativeCommons ?? null;
      const attribution = (f.strCreativeCommonsAttribution ?? "").trim();
      const surFiche = CHAMPS_IMAGE.some(champ => f[champ] === url);
      licences[url] = { joueur, club, source: "TheSportsDB",
        creativeCommons: cc,
        ...analyserAttribution(attribution),
        ...(attribution ? { attribution } : {}),
        ...(cc === "Yes" && !attribution
          ? { licence: "Creative Commons (variante non précisée par TheSportsDB)" } : {}),
        fiche: `https://www.thesportsdb.com/player/${f.idPlayer}`,
        // Vérifiée seulement si la source dit Creative Commons ET que
        // cette URL précise figure encore sur la fiche du joueur.
        verifiee: cc === "Yes" && surFiche,
        ...(surFiche ? {} : { note: "URL absente de la fiche actuelle du joueur" }) };
    }
  }
  for (const url of urlsWiki) {
    // Wikimedia Commons : licence et auteur via l'API officielle.
    const propre = url.split("?")[0];
    const fichier = decodeURIComponent(propre.includes("/thumb/")
      ? propre.split("/thumb/")[1].split("/")[2]
      : propre.split("/").at(-1));
    if (!(fichier in cache.wikimedia)) {
      const q = new URLSearchParams({ action: "query", format: "json",
        titles: `File:${fichier}`, prop: "imageinfo",
        iiprop: "extmetadata|url" });
      const r = await fetch(`https://commons.wikimedia.org/w/api.php?${q}`,
        { signal: AbortSignal.timeout(20000),
          headers: { "User-Agent": "CardCollector/0.1 (credits photos; contact via thesportsdb.com)" } });
      const d = r.ok ? await r.json().catch(() => null) : null;
      const page = Object.values(d?.query?.pages ?? {})[0];
      cache.wikimedia[fichier] = page?.imageinfo?.[0] ?? null;
      sauver(); await pause(2100);
    }
    const info = cache.wikimedia[fichier];
    const meta = info?.extmetadata ?? {};
    const texte = v => (v?.value ?? "").replace(/<[^>]+>/g, "").trim();
    const licence = texte(meta.LicenseShortName);
    const auteur = texte(meta.Artist);
    licences[url] = { joueur, club, source: "Wikimedia Commons",
      creativeCommons: /CC|Creative Commons/i.test(licence) ? "Yes" : null,
      ...(auteur ? { auteur } : {}),
      ...(licence ? { licence } : {}),
      fiche: info?.descriptionurl ?? `https://commons.wikimedia.org/wiki/File:${fichier}`,
      verifiee: /^(CC|Public domain|PD)/i.test(licence) };
  }
}

// --- Écriture du cache de licences consommé par l'app -------------------
const triees = Object.fromEntries(Object.entries(licences).sort(([a], [b]) => a.localeCompare(b)));
const stats = {
  total: Object.keys(triees).length,
  verifiees: Object.values(triees).filter(l => l.verifiee).length,
  ccYes: Object.values(triees).filter(l => l.creativeCommons === "Yes").length,
  ccNo: Object.values(triees).filter(l => l.creativeCommons === "No").length,
  ccInconnu: Object.values(triees).filter(l => l.creativeCommons === null).length,
  avecAuteur: Object.values(triees).filter(l => l.auteur).length,
};
console.log(stats);
const entete = `// Licences des photos joueurs utilisées — généré par
// scripts/collecter-licences-photos.mjs le ${new Date().toISOString().slice(0, 10)}.
// Pour chaque photo : valeur du champ strCreativeCommons de TheSportsDB
// (null = champ absent ou joueur non retrouvé, jamais inventé), source,
// auteur et licence quand la source les fournit. verifiee = licence libre
// confirmée pour cette URL précise. Couverture : ${stats.verifiees}/${stats.total}
// photos vérifiées, strCreativeCommons Yes ${stats.ccYes}, No ${stats.ccNo},
// inconnu ${stats.ccInconnu}, auteur connu ${stats.avecAuteur}.
import { PHOTOS } from "./config-jeu";
export interface LicencePhoto {
  joueur: string; club?: string; source: string;
  creativeCommons: string | null; auteur?: string; licence?: string;
  attribution?: string; fiche?: string; note?: string; verifiee: boolean;
}
export const LICENCES_PHOTOS: Record<string, LicencePhoto> = `;
writeFileSync(join(racine, "src/lib/licences-photos.ts"),
  entete + JSON.stringify(triees, null, 1) + `;
/** Réglage (config-jeu.ts) : masquer les photos sans licence vérifiée.
 *  Par défaut désactivé (photos visibles) ; passer à true pour ne garder
 *  que les photos dont la licence libre est confirmée. */
export const photoVisible = (url?: string): boolean =>
  !url || !PHOTOS.masquerSansLicenceVerifiee || LICENCES_PHOTOS[url]?.verifiee === true;
export const photoSiVisible = (url?: string): string | undefined =>
  photoVisible(url) ? url : undefined;
`);
// Même données en JSON statique pour la page /credits (chargé à la demande).
writeFileSync(join(racine, "public/licences-photos.json"), JSON.stringify(triees));
console.log("src/lib/licences-photos.ts et public/licences-photos.json écrits.");
