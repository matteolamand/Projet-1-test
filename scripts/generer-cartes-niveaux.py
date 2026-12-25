#!/usr/bin/env python3
"""Génère les gabarits SVG des 8 niveaux depuis le zip de Matteo.
Image de fond extraite en fichier partagé, police retirée (Kanit via
next/font), motif paillettes réduit en tuile répétée (même palette)."""
import base64, glob, os, re, sys, zipfile
src = sys.argv[1] if len(sys.argv) > 1 else os.path.expanduser("~/workspace/user/files/pour-muse.zip")
os.makedirs("/tmp/niveaux8", exist_ok=True)
with zipfile.ZipFile(src) as z: z.extractall("/tmp/niveaux8")
os.makedirs("public/cartes-niveaux", exist_ok=True)
templates = []
for f in sorted(glob.glob("/tmp/niveaux8/**/niveau-*.svg", recursive=True)):
    s = open(f, encoding="utf-8").read()
    assert "<script" not in s.lower()
    assert "--club-" not in s, "cadre fixe par niveau, jamais variables club"
    # image de fond partagée (identique dans les 8 fichiers)
    m = re.search(r'data:image/jpeg;base64,([A-Za-z0-9+/=]+)', s)
    open("public/cartes-niveaux/fond.svg", "w").write('<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1364" viewBox="0 0 1024 1364"><image width="1024" height="1364" href="data:image/jpeg;base64,' + m.group(1) + '"/></svg>')
    s = re.sub(r'<style>.*?</style>', '', s, flags=re.S)  # police partagée next/font
    s = s.replace(m.group(0), "/cartes-niveaux/fond.svg")
    s = re.sub(r'data:image/svg\+xml;base64,[A-Za-z0-9+/=]+', "__DRAPEAU__", s)
    # paillettes : tuile 120x120, 1 cercle sur 4 (même densité visuelle)
    pm = re.search(r'<pattern id="paillettes"[^>]*>(.*?)</pattern>', s, re.S)
    circles = [c for c in re.findall(r'<circle[^>]*/>', pm.group(1))
               if float(re.search(r'cx="([\d.]+)"', c).group(1)) < 120
               and float(re.search(r'cy="([\d.]+)"', c).group(1)) < 120][::4]
    tile = '<pattern id="paillettes" patternUnits="userSpaceOnUse" x="0" y="0" width="120" height="120"><rect width="120" height="120" fill="url(#gold)"/>' + "".join(circles) + "</pattern>"
    s = s[:pm.start()] + tile + s[pm.end():]
    templates.append(s)
    print(os.path.basename(f), len(s))
out = "// Gabarits SVG des 8 niveaux (fichiers de Matteo, réutilisés tels quels ;\n// image de fond et police partagées, paillettes en tuile répétée).\n// Régénérer : python3 scripts/generer-cartes-niveaux.py [zip]\nexport const GABARITS_NIVEAUX: string[] = [\n"
for t in templates: out += "  " + repr(t).replace("'", "`").replace("\\`", "'") + ",\n"
out += "];\n"
open("src/components/cartes-niveaux-templates.ts", "w", encoding="utf-8").write(out)
print("fond.svg", os.path.getsize("public/cartes-niveaux/fond.svg"))
