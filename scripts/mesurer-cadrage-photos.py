#!/usr/bin/env python3
"""Mesure le cadrage des photos détourées utilisées dans les albums.

Règle Matteo (prompt pack/photos/drapeaux, section 2) : uniquement des
photos détourées à fond transparent (strCutout, sinon strRender de
TheSportsDB), jamais strThumb / action / décor. Même cadrage en buste
sur les 8 niveaux : bords transparents rognés, têtes à la même taille
(largeur de tête ≈ 34 % de la carte, mesurée sur le haut de la
silhouette), centrée, crâne à ≈ 18 % de la hauteur, bas du buste
derrière le bandeau poste/nom.

Ce script télécharge chaque image /cutout/ ou /render/ réellement
affichée (champ photo des albums actifs), mesure ses dimensions, la
boîte englobante de l'alpha et une estimation de la tête (plus grande
largeur contiguë dans le haut de la silhouette), puis génère
src/lib/cadrage-photos.ts. Cache reprenable HORS dépôt :
../cardcollector.cadrage-cache.json — relancer reprend où ça s'était
arrêté. En cas de 429, arrêt net de la collecte, cache conservé, le
fichier généré couvre ce qui est déjà mesuré (repli documenté dans
cadrage-photos.ts pour les photos sans mesure).

Usage : python3 scripts/mesurer-cadrage-photos.py [--limite N]
"""
import io
import json
import subprocess
import sys
import threading
import time
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from datetime import date
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent
CACHE = RACINE.parent / "cardcollector.cadrage-cache.json"
SORTIE = RACINE / "src/lib/cadrage-photos.ts"
SEUIL_ALPHA = 16


def urls_utilisees() -> list[str]:
    """Photos /cutout/ ou /render/ des albums, via jiti (comme les
    autres scripts de collecte du projet)."""
    code = """
import { createJiti } from "jiti";
const jiti = createJiti(import.meta.url);
const { ALBUMS } = await jiti.import("./src/lib/albums.ts");
const urls = new Set();
for (const a of ALBUMS) for (const c of a.cartes)
  if (c.photo && (c.photo.includes("/cutout/") || c.photo.includes("/render/")))
    urls.add(c.photo);
console.log(JSON.stringify([...urls].sort()));
"""
    r = subprocess.run(["node", "--input-type=module", "-e", code],
                       cwd=RACINE, capture_output=True, text=True, check=True)
    return json.loads(r.stdout.strip().splitlines()[-1])


def mesurer(data: bytes) -> dict:
    from PIL import Image
    im = Image.open(io.BytesIO(data))
    largeur, hauteur = im.size
    if im.mode not in ("RGBA", "LA", "PA") and "transparency" not in im.info:
        return {"erreur": f"sans canal alpha (mode {im.mode})"}
    alpha = im.convert("RGBA").getchannel("A")
    bbox = alpha.getbbox()
    if not bbox:
        return {"erreur": "alpha entièrement transparent"}
    # Une image opaque rectangulaire n'est pas détourée, même servie
    # depuis /cutout/ : coins opaques + bbox plein cadre = décor.
    px = alpha.load()
    coins = [px[0, 0], px[largeur - 1, 0], px[0, hauteur - 1],
             px[largeur - 1, hauteur - 1]]
    if bbox == (0, 0, largeur, hauteur) and min(coins) > 200:
        return {"erreur": "opaque plein cadre (pas détourée)"}
    x0, y0, x1, y1 = bbox
    bh = y1 - y0
    # Estimation tête : dans le haut de la silhouette (3 % à 25 % de sa
    # hauteur), plus grande largeur contiguë par ligne (un bras levé
    # séparé de la tête ne compte pas). Largeur de tête = 92e
    # percentile de ces largeurs ; centre = médiane des centres des
    # lignes presque aussi larges.
    lignes = []
    for y in range(y0 + int(0.03 * bh), y0 + int(0.25 * bh) + 1):
        meilleur = (0, 0, 0)  # largeur, début, fin
        debut = None
        for x in range(x0, x1 + 1):
            opaque = x < x1 and px[x, y] > SEUIL_ALPHA
            if opaque and debut is None:
                debut = x
            if not opaque and debut is not None:
                if x - debut > meilleur[0]:
                    meilleur = (x - debut, debut, x)
                debut = None
        if meilleur[0] > 0:
            lignes.append((meilleur[0], (meilleur[1] + meilleur[2]) / 2, y))
    if not lignes:
        return {"erreur": "haut de silhouette vide"}
    largeurs = sorted(l[0] for l in lignes)
    tete_larg = largeurs[min(len(largeurs) - 1, int(0.90 * len(largeurs)))]
    centres = sorted(c for w, c, _ in lignes if w >= 0.85 * tete_larg)
    tete_cx = centres[len(centres) // 2]
    # Garde-fous : une « tête » invraisemblable (bras collé, plein pied)
    # retombe sur le centre de la silhouette et 34 % de sa largeur.
    if not (0.08 * (x1 - x0) <= tete_larg <= 0.65 * (x1 - x0)):
        tete_larg = 0.34 * (x1 - x0)
        tete_cx = (x0 + x1) / 2
    # Sommet du crâne : première ligne assez large et centrée sur la
    # tête (un bras levé au-dessus ne doit pas fixer le crâne).
    tete_haut = y0
    for w, c, y in lignes:
        if w >= 0.22 * tete_larg and abs(c - tete_cx) <= 0.6 * tete_larg:
            tete_haut = max(y0, y - int(0.02 * bh))
            break
    r4 = lambda v: round(v, 4)
    return {
        "largeur": largeur, "hauteur": hauteur,
        "bbox": [r4(x0 / largeur), r4(y0 / hauteur),
                 r4(x1 / largeur), r4(y1 / hauteur)],
        "teteCx": r4(tete_cx / largeur),
        "teteLargeur": r4(tete_larg / largeur),
        "teteHaut": r4(tete_haut / hauteur),
    }


def main() -> int:
    limite = None
    if "--limite" in sys.argv:
        limite = int(sys.argv[sys.argv.index("--limite") + 1])
    urls = urls_utilisees()
    print(f"Photos détourées utilisées : {len(urls)}")
    cache = json.loads(CACHE.read_text()) if CACHE.exists() else {}
    a_faire = [u for u in urls if u not in cache]
    if limite:
        a_faire = a_faire[:limite]
    print(f"Déjà en cache : {len(urls) - len([u for u in urls if u not in cache])}, "
          f"à mesurer : {len(a_faire)}")
    verrou = threading.Lock()
    arret = threading.Event()
    faits = [0]

    def traiter(url: str):
        if arret.is_set():
            return
        for essai in range(3):
            try:
                req = urllib.request.Request(
                    url, headers={"User-Agent": "CardCollector cadrage photos"})
                with urllib.request.urlopen(req, timeout=30) as rep:
                    data = rep.read()
                resultat = mesurer(data)
                break
            except urllib.error.HTTPError as e:
                if e.code == 429:
                    print("429 : arrêt net, cache conservé, relancer plus tard")
                    arret.set()
                    return
                if e.code in (404, 410):
                    resultat = {"erreur": f"HTTP {e.code}"}
                    break
                if essai == 2:
                    resultat = {"erreur": f"HTTP {e.code}"}
                time.sleep(2 * (essai + 1))
            except Exception as e:  # réseau, image illisible…
                if essai == 2:
                    resultat = {"erreur": f"{type(e).__name__}: {e}"[:120]}
                time.sleep(2 * (essai + 1))
        with verrou:
            cache[url] = resultat
            faits[0] += 1
            if faits[0] % 25 == 0:
                CACHE.write_text(json.dumps(cache))
                print(f"  {faits[0]}/{len(a_faire)} mesurées")

    if a_faire:
        with ThreadPoolExecutor(max_workers=8) as pool:
            list(pool.map(traiter, a_faire))
        CACHE.write_text(json.dumps(cache))

    mesurees = {u: cache[u] for u in urls
                if u in cache and "erreur" not in cache[u]}
    rejetees = {u: cache[u]["erreur"] for u in urls
                if u in cache and "erreur" in cache[u]}
    manquantes = [u for u in urls if u not in cache]
    print(f"Mesurées : {len(mesurees)}/{len(urls)} · rejetées (non "
          f"détourées ou illisibles) : {len(rejetees)} · sans mesure : "
          f"{len(manquantes)}")
    for u, e in list(rejetees.items())[:20]:
        print(f"  rejetée {e} : {u}")

    lignes = []
    for u in sorted(mesurees):
        m = mesurees[u]
        b = m["bbox"]
        lignes.append(
            f'  "{u}": [{m["largeur"]}, {m["hauteur"]}, '
            f'{b[0]}, {b[1]}, {b[2]}, {b[3]}, '
            f'{m["teteCx"]}, {m["teteLargeur"]}, {m["teteHaut"]}],')
    rejetees_ts = "\n".join(f'  "{u}", // {e}' for u, e in sorted(rejetees.items()))
    SORTIE.write_text(f'''// Cadrage des photos détourées — GÉNÉRÉ par
// scripts/mesurer-cadrage-photos.py le {date.today().isoformat()}, ne pas
// éditer à la main (relancer le script, cache reprenable hors dépôt).
// Couverture : {len(mesurees)}/{len(urls)} photos /cutout/ ou /render/
// utilisées mesurées (dimensions + boîte alpha + tête estimée sur le
// haut de la silhouette), {len(rejetees)} rejetées car non détourées ou
// illisibles (silhouette dorée), {len(manquantes)} sans mesure (repli :
// ancien placement 416x416 ancré en bas, voir placementPhoto).
//
// Règle Matteo (section 2) : buste identique sur les 8 niveaux, bords
// transparents rognés, largeur de tête ≈ 34 % de la carte (170/500),
// centrée, crâne à ≈ 18 % de la hauteur (126/700), bas du buste
// derrière le bandeau poste/nom (fenêtre du gabarit : y 54..608).
// [largeur, hauteur, bboxX0, bboxY0, bboxX1, bboxY1, têteCx, têteLargeur, têteHaut]
// coordonnées normalisées 0..1 dans l'image source.
export type MesurePhoto = readonly [
  number, number, number, number, number, number, number, number, number,
];
export const CADRAGE_PHOTOS: Record<string, MesurePhoto> = {{
{chr(10).join(lignes)}
}};
/** URLs /cutout/ ou /render/ avérées non détourées ou illisibles à la
 *  mesure : silhouette dorée, jamais affichées. */
export const PHOTOS_NON_DETOUREES: ReadonlySet<string> = new Set([
{rejetees_ts}
]);
/** Seules les photos détourées transparentes sont affichées :
 *  strCutout, sinon strRender. Jamais strThumb, action ou décor. */
export const estPhotoDetouree = (url?: string): url is string =>
  !!url && (url.includes("/cutout/") || url.includes("/render/")) &&
  !PHOTOS_NON_DETOUREES.has(url);

const CARTE_L = 500, CARTE_H = 700;
const TETE_CIBLE = 0.34 * CARTE_L; // 170
const CRANE_Y = 0.18 * CARTE_H; // 126
const BAS_BUSTE = 612; // derrière le bandeau poste (fenêtre ..608)
/** Placement SVG de la photo dans la carte 500x700, ou null si la
 *  photo n'a pas de mesure (repli ancien cadrage dans CarteNiveau). */
export function placementPhoto(url: string):
  {{ x: number; y: number; width: number; height: number }} | null {{
  const m = CADRAGE_PHOTOS[url];
  if (!m) return null;
  const [l, h, , , , y1, teteCx, teteLargeur, teteHaut] = m;
  // Échelle : tête à 34 % de la carte, et au minimum assez grande pour
  // que le bas du buste passe derrière le bandeau sans vide. Sources
  // très serrées (tête déjà énorme, buste court : 14 photos) : plafond
  // tête à 46 % et buste abaissé jusqu'au bandeau plutôt qu'un vide
  // sous le maillot — le crâne descend alors sous les 18 %.
  const echelleTete = TETE_CIBLE / (teteLargeur * l);
  const echelleBas = (BAS_BUSTE - CRANE_Y) / Math.max(1, (y1 - teteHaut) * h);
  const echelle = Math.min(
    Math.max(echelleTete, echelleBas), (0.46 * CARTE_L) / (teteLargeur * l));
  const yCrane = CRANE_Y - teteHaut * h * echelle;
  const yBas = BAS_BUSTE - y1 * h * echelle;
  return {{
    x: CARTE_L / 2 - teteCx * l * echelle,
    y: Math.max(yCrane, yBas),
    width: l * echelle,
    height: h * echelle,
  }};
}}
''')
    print(f"Écrit {SORTIE} ({SORTIE.stat().st_size // 1024} Ko)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
