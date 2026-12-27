// Collecte du pool Morpion élargi : joueurs actifs ET anciens.
//
// Demande Matteo (2026-12-27 soir) : « élargir le spectre à tous les
// joueurs de football actuellement en activité et même les anciens »,
// exemple : Ligue des champions + Real Madrid doit accepter Zinédine
// Zidane. Le pool historique (albums LDC/Ligue 1 + fiches Qui suis-je,
// 1 399 profils) ne contenait presque que des joueurs actuels.
//
// Source ouverte gratuite, API autorisée, aucun scraping : Wikidata
// (CC0, https://query.wikidata.org). Périmètre collecté, documenté car
// « tous les footballeurs » n'existe dans aucune base ouverte exhaustive :
//  1. tout joueur notable (≥ 10 articles Wikipédia) passé par l'un des
//     21 grands clubs du draft Morpion — actifs et anciens ;
//  2. toute légende notable (≥ 40 articles) quel que soit son club
//     (Pelé, Maradona...) ;
//  3. tout Ballon d'Or.
// Pour chacun : nom (fr sinon en), pays sportif (P1532, sinon citoyenneté
// P27 — P1532 donne Angleterre là où P27 donne Royaume-Uni), poste (P413),
// clubs de carrière datés (P54). Les coéquipiers des 20 ancres du draft
// sont déduits des périodes communes dans un même club OU dans la même
// sélection senior (demande Matteo 2026-12-27 : Harry Kane a joué avec
// Manuel Neuer au Bayern et avec Jude Bellingham en sélection anglaise,
// les deux critères doivent valider Kane). Homonymes de nom
// complet : seul le plus notable est gardé (les autres sont comptés).
// Le palmarès reste géré par scripts/audit-palmares.mjs, relancé après
// cette collecte pour croiser les vainqueurs avec le pool élargi.
//
// Usage : npx -y jiti scripts/collecter-joueurs-morpion.mjs [--refresh]
// Cache reprenable hors dépôt : ../cardcollector.joueurs-morpion-cache.json
// (requêtes espacées, arrêt propre sur 429 ; relancer reprend du cache).
// Génère src/lib/joueurs-morpion.ts. Aucun secret requis.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { POOL_QUI_SUIS_JE } from "../src/lib/qui-suis-je.ts";
import {
  ANCRES_DRAFT_MORPION, clubCanoniqueMorpion, normaliserNomMorpion,
} from "../src/lib/morpion-serveur.ts";

const RACINE = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const CACHE = path.join(RACINE, "..", "cardcollector.joueurs-morpion-cache.json");
const SORTIE = path.join(RACINE, "src/lib/joueurs-morpion.ts");
const REFRESH = process.argv.includes("--refresh");
const UA = "CardCollector-pool-morpion/1.0 (jeu de collection, contact via GitHub matteolamand)";

// Les 21 clubs du draft (mêmes que CLUBS_DRAFT_MORPION), QID vérifiés par
// recherche Wikidata le 2026-12-27.
const CLUBS_DRAFT = {
  "paris saint germain": "Q483020", "real madrid": "Q8682",
  "fc barcelone": "Q7156", "bayern munich": "Q15789",
  liverpool: "Q1130849", "manchester city": "Q50602", arsenal: "Q9617",
  chelsea: "Q9616", "manchester united": "Q18656", "inter milan": "Q631",
  "ac milan": "Q1543", juventus: "Q1422", "borussia dortmund": "Q41420",
  "atletico de madrid": "Q8701", tottenham: "Q18741",
  "bayer leverkusen": "Q104761", naples: "Q2641", ajax: "Q81888",
  benfica: "Q131499", marseille: "Q132885", newcastle: "Q18716",
};
const NATIONS_DRAFT = ["france", "espagne", "angleterre", "allemagne",
  "portugal", "bresil", "italie", "pays bas", "belgique", "argentine",
  "danemark", "maroc", "suede", "croatie", "uruguay", "japon", "suisse",
  "pologne", "senegal", "norvege"];

const norm = normaliserNomMorpion;
const attendre = ms => new Promise(r => setTimeout(r, ms));
let cache = {};
try { cache = JSON.parse(fs.readFileSync(CACHE, "utf8")); } catch { /* premier run */ }
const sauverCache = () => fs.writeFileSync(CACHE, JSON.stringify(cache));

async function sparql(cle, requete) {
  const entree = cache[cle];
  if (!REFRESH && entree && Date.now() - entree.date < 7 * 24 * 3600e3) {
    console.log(`cache  ${cle} (${entree.valeur.length} lignes)`);
    return entree.valeur;
  }
  for (let essai = 0; ; essai++) {
    let reponse;
    try {
      reponse = await fetch(
        "https://query.wikidata.org/sparql?format=json&query="
        + encodeURIComponent(requete),
        { headers: { "User-Agent": UA, Accept: "application/sparql-results+json" } });
    } catch (e) {
      if (essai >= 3) { sauverCache(); throw e; }
      await attendre(8000 * (essai + 1));
      continue;
    }
    if (reponse.status === 429) {
      sauverCache();
      throw new Error(`429 Wikidata sur ${cle} : relancer plus tard, reprise du cache`);
    }
    if (reponse.status >= 500 && essai < 2) { await attendre(8000 * (essai + 1)); continue; }
    if (!reponse.ok) throw new Error(`${cle} : HTTP ${reponse.status}`);
    const json = await reponse.json();
    const valeur = json.results.bindings.map(b =>
      Object.fromEntries(Object.entries(b).map(([k, v]) => [k, v.value])));
    cache[cle] = { date: Date.now(), valeur };
    sauverCache();
    console.log(`fetch  ${cle} (${valeur.length} lignes)`);
    await attendre(2500); // politesse envers l'API publique
    return valeur;
  }
}

const CHAMPS = `
  ?p wikibase:sitelinks ?sitelinks.
  OPTIONAL { ?p wdt:P1532 ?paysSport. }
  OPTIONAL { ?p wdt:P27 ?citoyennete. }
  OPTIONAL { ?p wdt:P413 ?position. }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "fr,en,es,de,it,pt,nl".
    ?p rdfs:label ?nom. ?paysSport rdfs:label ?paysSportLabel.
    ?citoyennete rdfs:label ?citoyenneteLabel. ?position rdfs:label ?positionLabel. }`;
// Repli es/de/it/pt/nl : quelques légendes n'ont pas de libellé fr/en
// (Xavi Q17500) et seraient sinon écartées comme « Q17500 ».

// 1+2+3 : les joueurs, par club du draft puis légendes puis Ballon d'Or.
const lignesJoueurs = [];
for (const [club, qid] of Object.entries(CLUBS_DRAFT)) {
  lignesJoueurs.push(...await sparql(`joueurs:club:${qid}`, `
    SELECT DISTINCT ?p ?nom ?sitelinks ?paysSportLabel ?citoyenneteLabel ?positionLabel WHERE {
      ?p wdt:P54 wd:${qid}; wikibase:sitelinks ?sitelinks.
      FILTER(?sitelinks >= 10)
      { ?p wdt:P106 wd:Q937857 } UNION { FILTER(?sitelinks >= 25) }
      ${CHAMPS.replace("?p wikibase:sitelinks ?sitelinks.", "")}
    }`));
  console.log(`  ${club} : cumul ${lignesJoueurs.length} lignes`);
}
lignesJoueurs.push(...await sparql("joueurs:legendes", `
  SELECT DISTINCT ?p ?nom ?sitelinks ?paysSportLabel ?citoyenneteLabel ?positionLabel WHERE {
    ?p wdt:P106 wd:Q937857; wikibase:sitelinks ?sitelinks.
    FILTER(?sitelinks >= 40)
    ${CHAMPS.replace("?p wikibase:sitelinks ?sitelinks.", "")}
  }`));
lignesJoueurs.push(...await sparql("joueurs:ballon-or", `
  SELECT DISTINCT ?p ?nom ?sitelinks ?paysSportLabel ?citoyenneteLabel ?positionLabel WHERE {
    VALUES ?award { wd:Q166177 wd:Q2291862 }
    ?p wdt:P166 ?award.
    ${CHAMPS}
  }`));

// Agrégation par QID : pays sportif prioritaire, nation du draft préférée
// si plusieurs citoyennetés, poste le plus fréquent.
const famillePoste = label => {
  const p = norm(label ?? "");
  if (p.includes("goalkeeper") || p.includes("gardien")) return "Gardien";
  if (p.includes("back") || p.includes("defender") || p.includes("defenseur")) return "Défenseur";
  if (p.includes("midfielder") || p.includes("milieu")) return "Milieu";
  if (p.includes("forward") || p.includes("winger") || p.includes("striker")
    || p.includes("attaquant") || p.includes("ailier")) return "Attaquant";
  return "";
};
const parQid = new Map();
for (const l of lignesJoueurs) {
  const qid = l.p.split("/").pop();
  if (!l.nom || /^Q\d+$/.test(l.nom)) continue;
  const e = parQid.get(qid) ?? {
    qid, nom: l.nom, sitelinks: Number(l.sitelinks) || 0,
    paysSport: new Set(), citoyennetes: new Set(), postes: new Map(),
  };
  e.sitelinks = Math.max(e.sitelinks, Number(l.sitelinks) || 0);
  if (l.paysSportLabel && !/^Q\d+$/.test(l.paysSportLabel)) e.paysSport.add(l.paysSportLabel);
  if (l.citoyenneteLabel && !/^Q\d+$/.test(l.citoyenneteLabel)) e.citoyennetes.add(l.citoyenneteLabel);
  const poste = famillePoste(l.positionLabel);
  if (poste) e.postes.set(poste, (e.postes.get(poste) ?? 0) + 1);
  parQid.set(qid, e);
}
const choisirNation = e => {
  const candidates = [...e.paysSport, ...e.citoyennetes];
  return candidates.find(c => NATIONS_DRAFT.includes(norm(c)))
    ?? candidates[0] ?? "";
};
const joueurs = [...parQid.values()]
  .map(e => ({
    ...e,
    nationalite: choisirNation(e),
    poste: [...e.postes.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "",
  }))
  .filter(e => e.nationalite && e.poste);
console.log(`Joueurs collectés (nation + poste connus) : ${joueurs.length}`);

// Homonymes de nom complet : seul le plus notable est gardé.
const parNom = new Map();
let homonymesEcartes = 0;
for (const j of [...joueurs].sort((a, b) => b.sitelinks - a.sitelinks)) {
  if (parNom.has(norm(j.nom))) { homonymesEcartes++; continue; }
  parNom.set(norm(j.nom), j);
}
const retenus = [...parNom.values()];
console.log(`Après homonymes écartés (${homonymesEcartes}) : ${retenus.length}`);

// Carrières datées (P54) par lots de 350 QID. Les sélections seniors sont
// gardées à part : elles ne sont pas des clubs de la carte, mais elles
// prouvent « j'ai joué avec » quand les périodes se chevauchent.
const periodesParQid = new Map();
const selectionsParQid = new Map();
const selectionSenior = label => {
  const l = label.toLowerCase();
  if (/under-\d|\bu\d{2}\b|youth|olympic|women|amateur|beach|futsal|national .* b team|reserve/.test(l))
    return "";
  if (!/national (association )?(football|soccer) team/.test(l)) return "";
  // Clé = pays de la sélection (« England men's national association
  // football team » -> « england »). Les libellés historiques distincts
  // (West Germany, Soviet Union...) restent distincts : pas de fusion
  // devinée entre sélections d'époques différentes.
  return norm(label)
    .replace(/\b(men s|national|association|football|soccer|team)\b/g, " ")
    .replace(/\s+/g, " ").trim();
};
for (let i = 0; i < retenus.length; i += 350) {
  const lot = retenus.slice(i, i + 350);
  const valeurs = lot.map(j => `wd:${j.qid}`).join(" ");
  // Clé de cache = empreinte du lot (un simple index décalerait si la
  // liste des joueurs change entre deux collectes).
  let empreinte = 0;
  for (const j of lot) for (const c of j.qid)
    empreinte = (empreinte * 31 + c.charCodeAt(0)) >>> 0;
  const lignes = await sparql(`carrieres:${empreinte.toString(36)}`, `
    SELECT ?p ?equipeLabel ?debut ?fin WHERE {
      VALUES ?p { ${valeurs} }
      ?p p:P54 ?st. ?st ps:P54 ?equipe.
      OPTIONAL { ?st pq:P580 ?debut }
      OPTIONAL { ?st pq:P582 ?fin }
      SERVICE wikibase:label { bd:serviceParam wikibase:language "en".
        ?equipe rdfs:label ?equipeLabel. }
    }`);
  for (const l of lignes) {
    const qid = l.p.split("/").pop();
    if (!l.equipeLabel || /^Q\d+$/.test(l.equipeLabel)) continue;
    const periode = {
      debut: l.debut ? Number(l.debut.slice(0, 4)) : null,
      fin: l.fin ? Number(l.fin.slice(0, 4)) : null,
    };
    const selection = selectionSenior(l.equipeLabel);
    if (selection && periode.debut >= 1900 && periode.debut <= 2026) {
      const liste = selectionsParQid.get(qid) ?? [];
      liste.push({ selection, ...periode });
      selectionsParQid.set(qid, liste);
      continue;
    }
    if (/national|under-\d|u\d{2}\b|youth|reserve|olympic/i.test(l.equipeLabel)) continue;
    const liste = periodesParQid.get(qid) ?? [];
    liste.push({ club: clubCanoniqueMorpion(l.equipeLabel), ...periode });
    periodesParQid.set(qid, liste);
  }
}

// Coéquipiers des ancres du draft : période commune dans un même club ou
// dans la même sélection senior. Les périodes club des ancres viennent des
// fiches Qui suis-je (datées), leurs périodes en sélection de Wikidata.
const periodesAncre = new Map();
for (const nomAncre of ANCRES_DRAFT_MORPION) {
  const fiche = POOL_QUI_SUIS_JE.find(j => norm(j.nom) === norm(nomAncre));
  const periodes = (fiche?.etapes ?? []).map(e => {
    const annees = e.annees?.match(/\d{4}/g)?.map(Number) ?? [];
    return {
      club: clubCanoniqueMorpion(e.club),
      debut: annees[0] ?? null,
      fin: annees[1] ?? (/[–-]\s*$/.test((e.annees ?? "").trim()) || !annees.length
        ? 2026 : annees[0]),
    };
  }).filter(p => p.debut);
  periodesAncre.set(norm(nomAncre), periodes);
}
// Une période de sélection ouverte (sans fin Wikidata) ne vaut « encore
// en sélection » que si le joueur est encore actif en club : sinon c'est
// une fin inconnue (Maldini, sélection depuis 1988 sans fin renseignée)
// et la borner au début évite de relier des générations différentes.
// À l'inverse Kane (Angleterre depuis 2015, Bayern actuel) doit rester
// relié à Bellingham (Angleterre depuis 2020).
const actifParQid = qid => (periodesParQid.get(qid) ?? [])
  .some(p => (p.fin ?? 0) >= 2025 || (!p.fin && p.debut >= 2020));
const finSelection = (p, qid) =>
  p.fin ?? (p.debut >= 2020 || actifParQid(qid) ? 2026 : p.debut);
const selectionsAncre = new Map();
const qidAncre = new Map();
for (const nomAncre of ANCRES_DRAFT_MORPION) {
  const motsAncre = norm(nomAncre).split(" ");
  const ligne = lignesJoueurs.find(l => norm(l.nom) === norm(nomAncre))
    // Variante Wikidata du nom (Erling Braut Haaland) : mots de l'ancre
    // inclus dans le nom collecté, candidat le plus notable.
    ?? lignesJoueurs.filter(l => motsAncre.every(m => norm(l.nom).split(" ").includes(m)))
      .sort((a, b) => Number(b.sitelinks) - Number(a.sitelinks))[0];
  const qid = ligne?.p.split("/").pop();
  if (qid) qidAncre.set(norm(nomAncre), qid);
  selectionsAncre.set(norm(nomAncre),
    (qid ? selectionsParQid.get(qid) ?? [] : [])
      .filter(p => p.debut)
      .map(p => ({ ...p, fin: finSelection(p, qid) })));
}
// Certaines ancres sont absentes des lots carrières (poste non reconnu par
// le collecteur : Nuno Mendes « arrière latéral », Aubameyang
// « avant-centre ») : une requête ciblée récupère leurs sélections.
{
  const valeurs = [...new Set(qidAncre.values())].map(q => `wd:${q}`).join(" ");
  const lignes = await sparql("selections:ancres", `
    SELECT ?p ?equipeLabel ?debut ?fin WHERE {
      VALUES ?p { ${valeurs} }
      ?p p:P54 ?st. ?st ps:P54 ?equipe.
      OPTIONAL { ?st pq:P580 ?debut }
      OPTIONAL { ?st pq:P582 ?fin }
      SERVICE wikibase:label { bd:serviceParam wikibase:language "en".
        ?equipe rdfs:label ?equipeLabel. }
    }`);
  for (const [nomAncre, qid] of qidAncre) {
    const connues = selectionsAncre.get(nomAncre) ?? [];
    for (const l of lignes.filter(x => x.p.endsWith("/" + qid))) {
      const selection = selectionSenior(l.equipeLabel ?? "");
      const debut = l.debut ? Number(l.debut.slice(0, 4)) : null;
      if (!selection || !debut || debut < 1900 || debut > 2026) continue;
      const periode = { selection, debut,
        fin: l.fin ? Number(l.fin.slice(0, 4)) : null };
      periode.fin = finSelection(periode, qid);
      if (!connues.some(p => p.selection === selection && p.debut === debut))
        connues.push(periode);
    }
    selectionsAncre.set(nomAncre, connues);
  }
}
const chevauche = (p, a) => p.debut && a.debut
  && p.debut <= a.fin
  // Période club ouverte ancienne = fin inconnue, pas « jusqu'à aujourd'hui ».
  && (p.fin ?? (p.debut >= 2020 ? 2026 : p.debut)) >= a.debut;
const chevaucheSelection = (p, qid, a) => p.debut && a.debut
  && p.debut <= a.fin && finSelection(p, qid) >= a.debut;
const ancresCoequipiers = joueur => {
  const periodes = periodesParQid.get(joueur.qid) ?? [];
  const selections = selectionsParQid.get(joueur.qid) ?? [];
  const ancres = [];
  for (const [nomAncre, periodesA] of periodesAncre) {
    if (nomAncre === norm(joueur.nom)) continue;
    const communClub = periodes.some(p => periodesA.some(a =>
      p.club === a.club && chevauche(p, a)));
    // Même sélection senior + périodes qui se chevauchent : deux joueurs
    // de la même nationalité mais de générations différentes (Zidane et
    // Mbappé en équipe de France) ne sont jamais reliés.
    const communSelection = selections.some(p =>
      (selectionsAncre.get(nomAncre) ?? []).some(a =>
        p.selection === a.selection && chevaucheSelection(p, joueur.qid, a)));
    if (communClub || communSelection) ancres.push(nomAncre);
  }
  return ancres;
};

const date = new Date().toISOString().slice(0, 10);
const tuples = retenus
  .map(j => {
    const clubs = [...new Set((periodesParQid.get(j.qid) ?? []).map(p => p.club))];
    return [j.nom, j.nationalite, j.poste, clubs, ancresCoequipiers(j)];
  })
  .filter(t => t[3].length > 0)
  .sort((a, b) => a[0].localeCompare(b[0], "fr"));
console.log(`Joueurs avec carrière connue : ${tuples.length}`);
console.log(`Avec coéquipier ancre connu : ${tuples.filter(t => t[4].length).length}`);
console.log(`Avec sélection senior datée : ${tuples.filter(t => {
  const j = parNom.get(norm(t[0]));
  return j && (selectionsParQid.get(j.qid) ?? []).some(p => p.debut);
}).length}`);

let sortie = `// Pool Morpion élargi — GÉNÉRÉ par scripts/collecter-joueurs-morpion.mjs
// le ${date}. Ne pas éditer à la main : relancer le script (voir son en-tête).
// Source ouverte : Wikidata (CC0). Périmètre : joueurs notables (≥ 10
// articles Wikipédia) passés par l'un des 21 clubs du draft, légendes
// (≥ 40 articles) tous clubs, Ballon d'Or — actifs et anciens. Aucune base
// ouverte n'est exhaustive : un joueur peu notable peut manquer.
// Tuple : [nom, nationalité, poste (famille), clubs canoniques de carrière,
// ancres du draft dont il a été coéquipier (période commune datée dans un
// même club ou dans la même sélection senior)].

export const JOUEURS_MORPION_ETENDUS: [string, string, string, string[], string[]][] = [
`;
for (const t of tuples) sortie += `  ${JSON.stringify(t)},\n`;
sortie += "];\n";
fs.writeFileSync(SORTIE, sortie);
console.log(`Écrit ${path.relative(RACINE, SORTIE)} (${(sortie.length / 1024).toFixed(0)} Ko)`);
