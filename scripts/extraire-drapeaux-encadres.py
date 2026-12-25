#!/usr/bin/env python3
"""Extrait les drapeaux encadrés fournis par Matteo (2026-12-25).

Source : ~/workspace/user/files/drapeaux-encadres.svg (254 symboles
`drapeau-<code>`, hexagone doré pailleté, image flag-icons en base64,
aucun script ni lien externe).
Sortie : public/drapeaux-encadres/<code>.svg pour les seuls codes
utilisés par les données (CODES_PAYS de src/lib/couleurs-clubs.ts),
mis en cache par le navigateur, + src/lib/drapeaux-encadres.ts (liste).
La bordure pailletée d'origine (~24 Ko de cercles par fichier) est
allégée en échantillonnant 1 cercle sur 10, même palette et mêmes
rayons : rendu visuel inchangé à la taille d'affichage.
"""
import re
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent
SOURCE = Path.home() / "workspace/user/files/drapeaux-encadres.svg"
SORTIE = RACINE / "public/drapeaux-encadres"

doc = SOURCE.read_text(encoding="utf-8")
assert "<script" not in doc.lower(), "script dans la source"
assert not re.search(r'href="https?://', doc), "lien externe dans la source"

# Codes utilisés par les données de l'app.
couleurs = (RACINE / "src/lib/couleurs-clubs.ts").read_text(encoding="utf-8")
bloc = couleurs[couleurs.find("CODES_PAYS"):couleurs.find("export const codePays")]
codes = sorted(set(re.findall(r': "([a-z]{2}(?:-[a-z]{3})?)"', bloc)))

# Définitions communes : dégradé or + paillettes allégées + clip hexagone.
pre = doc[doc.find("<defs>"):doc.find("<symbol")]
gradient = re.search(r'<linearGradient id="or".*?</linearGradient>', pre, re.S).group(0)
clip = re.search(r'<clipPath id="hexagone">.*?</clipPath>', pre, re.S).group(0)
cercles = re.findall(r'<circle[^>]+/>', pre)
echantillon = "".join(cercles[::10])
pattern = (
    '<pattern id="paillettes-d" patternUnits="userSpaceOnUse" x="208" y="14" '
    'width="84" height="54"><g transform="translate(-208 -14)">'
    '<rect x="208" y="14" width="84" height="54" fill="url(#or)"/>'
    + echantillon + "</g></pattern>"
)
defs = f"<defs>{gradient}{pattern}{clip}</defs>"

SORTIE.mkdir(parents=True, exist_ok=True)
extraits, absents = [], []
for code in codes:
    m = re.search(rf'<symbol id="drapeau-{re.escape(code)}"[^>]*>(.*?)</symbol>', doc, re.S)
    if not m:
        absents.append(code)
        continue
    svg = (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="208 14 84 54">'
        + defs + m.group(1) + "</svg>\n"
    )
    (SORTIE / f"{code}.svg").write_text(svg, encoding="utf-8")
    extraits.append(code)

liste = ", ".join(f'"{c}"' for c in extraits)
(RACINE / "src/lib/drapeaux-encadres.ts").write_text(
    "// Drapeaux encadrés fournis par Matteo (2026-12-25), extraits de\n"
    "// drapeaux-encadres.svg par scripts/extraire-drapeaux-encadres.py :\n"
    "// un fichier public/drapeaux-encadres/<code>.svg par code utilisé\n"
    "// par les données, mis en cache par le navigateur.\n"
    f"export const DRAPEAUX_ENCADRES: ReadonlySet<string> = new Set([{liste}]);\n",
    encoding="utf-8",
)
print(f"{len(extraits)} drapeaux extraits, absents: {absents}")
