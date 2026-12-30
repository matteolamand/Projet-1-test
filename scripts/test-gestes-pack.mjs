// Tests gestes d'ouverture de pack (correction Matteo 2026-12-30) :
// glisser sur les pointillés prioritaire, rotation seulement hors
// ligne, progression dans les deux sens, traînée face/dos.
// Lancer : npx jiti scripts/test-gestes-pack.mjs
import assert from "node:assert";
import { angleFaceProche, ancreDecoupe, modeGestePack, progressionDecoupe, SEUIL_DECOUPE,
  surLigneDecoupe } from "../src/lib/gestes-pack.ts";

// Pointillés projetés d'un pack mobile 375 px : x 92..283, y 150.
const ligne = { gauche: 92, droite: 283, y: 150, visible: true };

// Commencer sur les pointillés, même au milieu ou à droite : découpe.
assert.ok(surLigneDecoupe(100, 150, ligne));
assert.ok(surLigneDecoupe(187, 150, ligne));
assert.ok(surLigneDecoupe(275, 150, ligne));
// Bande tactile large pour le doigt, mais pas tout l'écran.
assert.ok(surLigneDecoupe(187, 150 + 64, ligne));
assert.ok(!surLigneDecoupe(187, 150 + 65, ligne));
assert.ok(!surLigneDecoupe(187, 320, ligne)); // corps du pack : rotation
assert.ok(!surLigneDecoupe(20, 150, ligne));
assert.ok(!surLigneDecoupe(187, 150, { ...ligne, visible: false }));

// Progression par distance parcourue, dans un sens ou dans l'autre,
// y compris en partant du milieu des pointillés.
assert.equal(progressionDecoupe(187, 187, ligne), 0);
assert.ok(progressionDecoupe(100, 100 + 191 * 0.58 * SEUIL_DECOUPE, ligne) >= SEUIL_DECOUPE - 1e-9);
assert.ok(progressionDecoupe(275, 275 - 191 * 0.58 * SEUIL_DECOUPE, ligne) >= SEUIL_DECOUPE - 1e-9);
assert.ok(progressionDecoupe(187, 187 + 110, ligne) >= SEUIL_DECOUPE);
assert.ok(progressionDecoupe(187, 187 - 110, ligne) >= SEUIL_DECOUPE);
assert.equal(progressionDecoupe(100, 400, ligne), 1);

// Traînée : suit le doigt à l'écran, face comme dos.
assert.equal(ancreDecoupe(1, true), -1);  // face, gauche -> droite
assert.equal(ancreDecoupe(-1, true), 1);  // face, droite -> gauche
assert.equal(ancreDecoupe(1, false), 1);  // dos, gauche -> droite
assert.equal(ancreDecoupe(-1, false), -1);

// Verrouillage à plat pendant la découpe.
assert.equal(angleFaceProche(0.2), 0);
assert.equal(angleFaceProche(-0.2), 0);
assert.equal(angleFaceProche(Math.PI - 0.3), Math.PI);
assert.equal(angleFaceProche(Math.PI + 0.3), Math.PI);
assert.equal(angleFaceProche(2 * Math.PI - 0.2), 2 * Math.PI);

// Règle iPhone : horizontal = découpe où que commence le doigt.
assert.equal(modeGestePack(40, 5), "cut");
assert.equal(modeGestePack(-40, -12), "cut");
assert.equal(modeGestePack(20, 18), "cut");
assert.equal(modeGestePack(5, 40), "rot");
assert.equal(modeGestePack(4, 4), null);
assert.ok(progressionDecoupe(187, 187 + 105, { gauche: 0, droite: 0, y: 0, visible: false }) >= SEUIL_DECOUPE);

console.log("test-gestes-pack : OK");
