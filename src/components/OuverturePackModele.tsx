"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import CarteAlbum from "@/components/CarteAlbum";
import type { InfoJoueur } from "@/lib/infos-joueurs";import { logoClub } from "@/lib/logos-clubs";
import { SONS_PACK_B64 } from "@/lib/sons-pack-data";
import { bandePack, designPack, fondPack, lignesNomPack, packPleinOr } from "@/lib/designs-pack";
import { angleFaceProche, ancreDecoupe, modeGestePack, progressionDecoupe, SEUIL_DECOUPE,
  type LigneDecoupe } from "@/lib/gestes-pack";

export interface CarteTiree {
  id: string; club: string; joueur: string; numero: number; poste?: string; photo?: string;
  photoContain?: boolean; photoAction?: string; info?: InfoJoueur;
  exemplaires: number; nouveau: boolean; niveauCarte?: number; palier: string | null;
  palierMonte: boolean; points?: number; categorie?: "joueur" | "icone" | "coach" | "star"; numeroMaillot?: number;
  album?: string; categorieTirage?: string; rare?: boolean; badgesRarete?: string[];
}

// Carte rare (Matteo 2026-12-30) : seule elle a droit à l'animation
// spéciale (face cachée, tension, tremblement, lumières). Le serveur
// peut la marquer (rare), sinon catégorie Icône/Star/Coach ou niveau >= 4.
export const estRare = (c: CarteTiree): boolean =>
  c.rare === true
  || ["icone", "star", "coach"].includes(c.categorieTirage ?? "")
  || ["icone", "star", "coach"].includes(c.categorie ?? "")
  || (c.niveauCarte ?? 1) >= 4;

// Nouveau pack de Matteo (2026-12-31, pour-muse_4.zip,
// prompt-muse-nouveau-pack.md) : code de source/pack.js intégré sans
// réinterprétation — fond noir à poussière d'or, losange CC central
// (or plein Premium), nom de l'album une fois + bande de couleurs,
// aucun écusson/logo de ligue/sponsor/cercle. Ouverture en UN seul
// mouvement fluide : courbes et durées de open/animLights/flash de la
// référence, lumière qui fuit le long de la fente en suivant le doigt,
// éclat blanc-or (#flash), coup de caméra, haut qui s'envole en
// tournant et retombe, rayons blancs/or/noirs en éventail, fins éclats
// qui montent, aucun rond ; pendant l'attente du serveur, attendre() :
// le pack tremble de plus en plus fort, les lumières montent.
// Ajout 2026-12-30 conservé : ouverture x1/x5/x10 (5/25/50
// cartes). Toutes les cartes sortent une par une, triées bas -> haut :
// appui ou glisser pour passer à la suivante, récap seulement après la
// dernière. Animation spéciale réservée aux cartes rares, face cachée
// (tension, tremblement, lumières, retournement lent) ; ouvert par le
// dos = toutes face cachée en retournement simple sans tension pour les
// non-rares, puis récap multi scrollable en grille
// 3 colonnes mobile / 5 desktop avec compteurs. Le pack et les lumières
// sont en Three.js comme le modèle ; les vraies cartes (design validé)
// sont en DOM par-dessus pour garder photos et niveaux exacts.
// POST /api/packs n'est appelé qu'à la découpe (onDecoupe).
type Phase = "home" | "idle" | "opening" | "cards" | "summary";
const SONS = ["touche", "grain", "dechire", "glisse", "tension", "revele", "retourne", "recap"] as const;
const W = 2.2, H = 4.15, CUT = 0.865, SMALL = 0.76;
const sm = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const out = (t: number) => 1 - Math.pow(1 - t, 3);
const over = (t: number) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

function zAt(u: number, v: number) {
  const side = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(2 * u - 1), 3)), 0.55);
  const end = sm(0.085, 0.24, v) * (1 - sm(0.76, 0.915, v));
  let z = 0.015 + 0.165 * side * end;
  const near = Math.max(1 - Math.abs(v - 0.14) / 0.09, 1 - Math.abs(v - 0.86) / 0.09, 0);
  z += near * side * 0.022 * Math.sin(u * 47 + Math.sin(u * 13) * 3);
  z += 0.008 * Math.sin(u * 9 + v * 23) * Math.sin(v * 11 - u * 7) * side * end;
  return z * (u <= 0 || u >= 1 ? 0 : 1) + (v < 0.085 || v > 0.915 ? 0.006 * Math.sin(u * Math.PI * 104) : 0);
}

// Dos de carte du modèle (backCanvas), repris tel quel : cadre or
// biseauté, faisceaux verticaux, écusson losange CC, reflet.
function dosCarteUrl(dust: HTMLImageElement): string {
  const c = document.createElement("canvas"); c.width = 800; c.height = 1120;
  const g = c.getContext("2d")!;
  const goldGrad = (x0: number, y0: number, x1: number, y1: number) => {
    const q = g.createLinearGradient(x0, y0, x1, y1);
    ["#7a5510", "#f3d577", "#a9791f", "#fff1b8", "#8c6415", "#e7c25c", "#6e4c0d"]
      .forEach((col, i, a) => q.addColorStop(i / (a.length - 1), col));
    return q;
  };
  const poly = (p: [number, number][]) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
  const metal = (y0 = 0, y1 = 1120) => goldGrad(0, y0, 800, y1);
  g.beginPath(); g.roundRect(6, 6, 788, 1108, 52); g.clip();
  g.fillStyle = metal(); g.fillRect(0, 0, 800, 1120);
  g.lineWidth = 5; g.strokeStyle = "rgba(255,247,205,.9)";
  g.beginPath(); g.roundRect(12, 12, 776, 1096, 46); g.stroke();
  g.strokeStyle = "rgba(60,38,0,.8)"; g.lineWidth = 4;
  g.beginPath(); g.roundRect(26, 26, 748, 1068, 36); g.stroke();
  const win = (m: number): [number, number][] => [[m + 62, m], [800 - m - 62, m], [800 - m, m + 62],
    [800 - m, 1120 - m - 62], [800 - m - 62, 1120 - m], [m + 62, 1120 - m], [m, 1120 - m - 62], [m, m + 62]];
  poly(win(48)); g.fillStyle = "#070605"; g.fill();
  g.save(); g.clip();
  const k = Math.max(800 / dust.width, 1120 / dust.height);
  g.globalAlpha = 0.38;
  g.drawImage(dust, (800 - dust.width * k) / 2, (1120 - dust.height * k) / 2, dust.width * k, dust.height * k);
  g.globalAlpha = 1;
  let r = ((q: number) => () => (q = (q * 16807) % 2147483647) / 2147483647)(23);
  g.globalCompositeOperation = "lighter";
  for (let i = 0; i < 46; i++) {
    const x = 170 + r() * 460, w = 1 + r() * r() * 9, h = 260 + r() * 520;
    const y = 560 - h / 2 + (r() - 0.5) * 180, q = g.createLinearGradient(0, y, 0, y + h);
    const white = r() < 0.25, al = (0.07 + r() * 0.22) * (1 - Math.abs(x - 400) / 300);
    const col = white ? "255,250,235" : "230,178,70";
    q.addColorStop(0, `rgba(${col},0)`); q.addColorStop(0.5, `rgba(${col},${Math.max(0, al)})`);
    q.addColorStop(1, `rgba(${col},0)`); g.fillStyle = q; g.fillRect(x, y, w, h);
  }
  g.globalCompositeOperation = "source-over";
  const v = g.createLinearGradient(0, 0, 0, 1120);
  v.addColorStop(0, "rgba(0,0,0,.75)"); v.addColorStop(0.28, "rgba(0,0,0,0)");
  v.addColorStop(0.72, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,.75)");
  g.fillStyle = v; g.fillRect(0, 0, 800, 1120);
  g.restore();
  g.strokeStyle = metal(1120, 0); g.lineWidth = 7; poly(win(48)); g.stroke();
  g.strokeStyle = "rgba(231,194,92,.55)"; g.lineWidth = 2; poly(win(72)); g.stroke();
  for (const s of [1, -1]) {
    g.save(); g.translate(400, 560); g.scale(1, s); g.translate(-400, -560);
    poly([[250, 40], [550, 40], [508, 96], [292, 96]]);
    g.fillStyle = metal(30, 110); g.fill();
    g.strokeStyle = "rgba(60,38,0,.8)"; g.lineWidth = 3; g.stroke();
    poly([[400, 56], [414, 68], [400, 80], [386, 68]]); g.fillStyle = "#0b0906"; g.fill(); g.restore();
  }
  const dia = (a: number, b: number): [number, number][] =>
    [[400, 560 - b], [400 + a, 560], [400, 560 + b], [400 - a, 560]];
  g.shadowColor = "rgba(0,0,0,.85)"; g.shadowBlur = 50; g.shadowOffsetY = 18;
  poly(dia(248, 318)); g.fillStyle = metal(240, 880); g.fill(); g.shadowColor = "transparent";
  const q = g.createLinearGradient(200, 260, 600, 860);
  q.addColorStop(0, "#221c10"); q.addColorStop(0.5, "#080706"); q.addColorStop(1, "#1d170c");
  poly(dia(226, 292)); g.fillStyle = q; g.fill();
  g.strokeStyle = metal(880, 240); g.lineWidth = 3; poly(dia(204, 264)); g.stroke();
  g.font = "700 300px Garamond, serif"; g.textAlign = "center"; g.textBaseline = "middle";
  for (const [x, y] of [[357, 527], [453, 611]] as const) {
    g.shadowColor = "rgba(0,0,0,.9)"; g.shadowBlur = 18; g.shadowOffsetY = 10;
    g.fillStyle = metal(y - 120, y + 120); g.fillText("C", x, y);
    g.shadowColor = "transparent"; g.lineWidth = 2.5; g.strokeStyle = "#fff0b8"; g.strokeText("C", x, y);
  }
  return c.toDataURL("image/png");
}

export default function OuverturePackModele({ albumNom, albumId = "ligue-des-champions", quantite = 1, onDecoupe, onFermer, onAutrePack, cartesDemo }: {
  albumNom: string;
  albumId?: string;
  quantite?: number; // packs ouverts d'un coup : 1, 5 ou 10 (5 cartes chacun)
  onDecoupe: () => Promise<CarteTiree[]>;
  onFermer: () => void;
  onAutrePack?: () => void;
  cartesDemo?: CarteTiree[];
}) {
  const [phase, setPhase] = useState<Phase>("home");
  const [cartes, setCartes] = useState<CarteTiree[]>([]);
  // File des cartes montrées une par une (indices dans cartes) :
  // toutes les cartes, triées bas -> haut, rares en dernier.
  const [file, setFile] = useState<number[]>([]);
  const [idx, setIdx] = useState(0);
  const [montrees, setMontrees] = useState<boolean[]>([]);
  const [son, setSon] = useState(() => {
    try { return localStorage.getItem("cc-son-pack") !== "0"; } catch { return true; }
  });
  const [erreur, setErreur] = useState("");
  const [dosUrl, setDosUrl] = useState("");
  const [sortie, setSortie] = useState<{ x: number; y: number } | null>(null);
  const [dragCarte, setDragCarte] = useState({ x: 0, y: 0 });
  const [tremble, setTremble] = useState(false);
  const [montee, setMontee] = useState(false);
  const boite = useRef<HTMLDivElement>(null);
  const etat = useRef({ yaw: 0, pitch: 0, vy: 0, prog: 0, power: 0, powerGoal: 0, baseY: 0, baseZ: 0,
    span: 1, spanGoal: 1, waitFrom: 0, camZoom: 1, shakeX: 0, packY: 0,
    scale: SMALL, topT: 0, bodyY: 0, phase: "home" as Phase, fromBack: false, ancreDecoupe: -1 });
  // Position écran réelle des pointillés, projetée depuis la scène 3D
  // à chaque image : la zone tactile suit le pack, pas une estimation.
  const ligneDecoupe = useRef<LigneDecoupe>({ gauche: 0, droite: 0, y: 0, visible: false });
  const down = useRef<{ x: number; y: number; lx: number; ly: number; mode: string; moved: number;
    yawDepart: number; pitchDepart: number; xDecoupe: number } | null>(null);
  const audioRef = useRef<{ ac: AudioContext; master: GainNode;
    sources: Partial<Record<string, AudioBufferSourceNode>> } | null>(null);
  const buffersRef = useRef<Record<string, AudioBuffer>>({});
  const decodeRef = useRef<Promise<void> | null>(null);
  const flashRef = useRef<HTMLDivElement>(null);
  const sonRef = useRef(true); sonRef.current = son;
  const dernierGrain = useRef(0);
  const decoupeFaite = useRef(false);
  const retournementEnCours = useRef(false);

  // Sons du modèle : décodés hors ligne dès le montage (aucun contexte
  // audio créé sans geste, ce que Safari iPhone laisse suspendu), puis
  // contexte réel créé et débloqué de façon synchrone dans le geste du
  // doigt, avec un buffer silencieux — la recette qui déverrouille
  // l'audio sur iPhone. Ensuite chaque son part immédiatement.
  const decoderSons = useCallback(() => {
    if (!decodeRef.current) {
      decodeRef.current = (async () => {
        const HorsLigne = window.OfflineAudioContext
          ?? (window as unknown as { webkitOfflineAudioContext?: typeof OfflineAudioContext }).webkitOfflineAudioContext;
        if (!HorsLigne) return;
        const decodeur = new HorsLigne(1, 1, 44100);
        await Promise.all(SONS.map(async nom => {
          try {
            const bin = atob(SONS_PACK_B64[nom]);
            const bytes = new Uint8Array(bin.length);
            for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
            buffersRef.current[nom] = await decodeur.decodeAudioData(bytes.buffer);
          } catch { /* son absent */ }
        }));
      })();
    }
    return decodeRef.current;
  }, []);
  useEffect(() => { void decoderSons(); }, [decoderSons]);

  const debloquerAudio = useCallback(() => {
    void decoderSons();
    if (!audioRef.current) {
      const Contexte = window.AudioContext
        ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Contexte) return null;
      const ac = new Contexte();
      const master = ac.createGain(); master.gain.value = 0.95; master.connect(ac.destination);
      audioRef.current = { ac, master, sources: {} };
    }
    const a = audioRef.current;
    if (a.ac.state !== "running") void a.ac.resume().catch(() => undefined);
    try { // buffer silencieux dans le geste : déverrouille Safari iPhone
      const silence = a.ac.createBufferSource();
      silence.buffer = a.ac.createBuffer(1, 1, a.ac.sampleRate);
      silence.connect(a.ac.destination); silence.start(0);
    } catch { /* déjà débloqué */ }
    return a;
  }, [decoderSons]);

  const arreterSon = useCallback((nom: typeof SONS[number], fonduMs = 90) => {
    const a = audioRef.current; const src = a?.sources[nom];
    if (!a || !src) return;
    delete a.sources[nom];
    try {
      const g = (src as AudioBufferSourceNode & { __gain?: GainNode }).__gain;
      if (g && fonduMs > 0) {
        g.gain.cancelScheduledValues(a.ac.currentTime);
        g.gain.setValueAtTime(g.gain.value, a.ac.currentTime);
        g.gain.linearRampToValueAtTime(0, a.ac.currentTime + fonduMs / 1000);
        src.stop(a.ac.currentTime + fonduMs / 1000 + 0.02);
      } else src.stop();
    } catch { /* déjà arrêté */ }
  }, []);

  const jouer = useCallback((nom: typeof SONS[number], vol = 1, rate = 1) => {
    if (!sonRef.current) return;
    const lancer = () => {
      const a = debloquerAudio(); if (!a || !sonRef.current) return;
      const buf = buffersRef.current[nom]; if (!buf) return;
      arreterSon(nom, 30); // jamais deux fois le même son empilé
      const src = a.ac.createBufferSource(), g = a.ac.createGain();
      (src as AudioBufferSourceNode & { __gain?: GainNode }).__gain = g;
      src.buffer = buf; src.playbackRate.value = rate; g.gain.value = vol;
      src.connect(g).connect(a.master);
      a.sources[nom] = src;
      src.onended = () => { if (a.sources[nom] === src) delete a.sources[nom]; };
      // Démarrage immédiat même si resume() est encore en cours : le son
      // part dès que le contexte tourne, aligné sur le geste.
      src.start(0);
    };
    if (buffersRef.current[nom]) lancer();
    else void decoderSons().then(lancer);
  }, [debloquerAudio, decoderSons, arreterSon]);

  // Scène Three.js : pack (corps + haut découpable) et lumières verticales.
  useEffect(() => {
    const el = boite.current; if (!el) return;
    const R = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    R.setPixelRatio(Math.min(devicePixelRatio, 2));
    R.toneMapping = THREE.ACESFilmicToneMapping;
    R.domElement.style.cssText = "position:absolute;inset:0;width:100%;height:100%";
    el.prepend(R.domElement);
    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    const pmrem = new THREE.PMREMGenerator(R);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.75;
    const key = new THREE.DirectionalLight(0xfff0cc, 1.6); key.position.set(-3, 4, 5); scene.add(key);
    const rim = new THREE.DirectionalLight(0xffc766, 2.2); rim.position.set(4, 1, -3); scene.add(rim);
    const resize = () => {
      const w = el.clientWidth, h = el.clientHeight;
      R.setSize(w, h); cam.aspect = w / h;
      const t = Math.tan(THREE.MathUtils.degToRad(15));
      cam.position.z = Math.max(H * 1.42 / (2 * t), W * 1.45 / (2 * t * cam.aspect));
      cam.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize); ro.observe(el);

    const TW = 1024, TH = 1932;
    const cv = (w: number, h: number) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")!] as const; };
    const goldGrad = (g: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number) => {
      const q = g.createLinearGradient(x0, y0, x1, y1);
      ["#7a5510", "#f3d577", "#a9791f", "#fff1b8", "#8c6415", "#e7c25c", "#6e4c0d"]
        .forEach((col, i, a) => q.addColorStop(i / (a.length - 1), col));
      return q;
    };
    // Métal argent (v5 : Ligue des champions, Premier League, Serie A,
    // Bundesliga) — argentGrad/metalGrad de source/pack.js.
    const argentGrad = (g: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number) => {
      const q = g.createLinearGradient(x0, y0, x1, y1);
      ["#5d6674", "#f4f7fb", "#8a93a3", "#ffffff", "#6f7888", "#dfe5ee", "#4d5563"]
        .forEach((col, i, a) => q.addColorStop(i / (a.length - 1), col));
      return q;
    };
    const metalGrad = (g: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number) =>
      (fondPack(albumId)?.metal === "argent" ? argentGrad : goldGrad)(g, x0, y0, x1, y1);
    let annule = false;
    const pack = new THREE.Group(), body = new THREE.Group(), top = new THREE.Group();
    scene.add(pack); pack.add(body, top);
    // Lumières : traits verticaux uniquement (modèle), aucun rond.
    const beamTex = (rgb: number[], core: boolean) => {
      const [c, g] = cv(64, 512); const im = g.createImageData(64, 512);
      for (let y = 0; y < 512; y++) { const t = y / 511, v = sm(0, 0.6, t) * (1 - sm(0.9, 1, t));
        for (let x = 0; x < 64; x++) { const d = (x - 31.5) / 31.5;
          const h = Math.exp(-d * d * (core ? 14 : 5)) * (1 - d * d); const i = (y * 64 + x) * 4;
          im.data[i] = rgb[0]; im.data[i + 1] = rgb[1]; im.data[i + 2] = rgb[2]; im.data[i + 3] = 255 * v * h; } }
      g.putImageData(im, 0, 0);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
    };
    const BEAMS = { blanc: beamTex([255, 255, 255], true), or: beamTex([255, 190, 60], false),
      clair: beamTex([255, 232, 160], true), noir: beamTex([0, 0, 0], false) };
    const light = new THREE.Group(); scene.add(light);
    const unit = new THREE.PlaneGeometry(1, 1); unit.translate(0, 0.5, 0);
    const R2 = ((s: number) => () => (s = (s * 16807) % 2147483647) / 2147483647)(11);
    const beams = Array.from({ length: 96 }, (_, i) => {
      const k = (i < 36 ? "or" : i < 60 ? "blanc" : i < 80 ? "clair" : "noir") as keyof typeof BEAMS;
      const col = i % 3 === 0;
      const m = new THREE.Mesh(unit, new THREE.MeshBasicMaterial({ map: BEAMS[k], transparent: true,
        opacity: 0, depthWrite: false, toneMapped: false,
        blending: k === "noir" ? THREE.NormalBlending : THREE.AdditiveBlending }));
      m.renderOrder = k === "noir" ? -2 : -1; light.add(m);
      m.userData = { k, col, f: R2(),
        w: col ? (k === "noir" ? 0.26 : 0.12 + R2() * 0.3) : 0.018 + R2() * 0.06,
        h: col ? 2.8 + R2() * 3 : 0.4 + R2() * 1.5, v: col ? 0 : 1.4 + R2() * 3.6,
        ph: R2() * 20, a: k === "noir" ? 0.8 : col ? (k === "blanc" ? 0.32 : 0.44) : 0.9 };
      return m;
    });
    // Fins éclats qui montent (glints de la référence), aucun rond.
    const glints = Array.from({ length: 70 }, (_, i) => {
      const m = new THREE.Mesh(unit, new THREE.MeshBasicMaterial({
        map: i % 2 ? BEAMS.blanc : BEAMS.clair, transparent: true, opacity: 0,
        depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending }));
      m.userData = { f: R2(), v: 0.5 + R2() * 1.5, ph: R2() * 30,
        w: 0.022 + R2() * 0.03, h: 0.08 + R2() * 0.2, drift: R2() - 0.5 };
      light.add(m); return m;
    });
    // Lumière qui fuit le long de la fente (slit de la référence).
    const slit = (() => {
      const [c, g] = cv(512, 128); const im = g.createImageData(512, 128);
      for (let y = 0; y < 128; y++) for (let x = 0; x < 512; x++) {
        const dy = (y - 63.5) / 63.5, u = x / 511, i = (y * 512 + x) * 4;
        const v = (Math.exp(-dy * dy * 60) + 0.55 * Math.exp(-dy * dy * 7) * (1 - dy * dy))
          * sm(0, 0.12, u) * (1 - sm(0.88, 1, u));
        im.data[i] = 255; im.data[i + 1] = 240 - 70 * Math.abs(dy);
        im.data[i + 2] = 200 - 160 * Math.abs(dy); im.data[i + 3] = 255 * Math.min(1, v);
      }
      g.putImageData(im, 0, 0);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1),
        new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0,
          depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending }));
      m.renderOrder = 4; scene.add(m); return m;
    })();
    // UNE seule ligne de pointillés + traînée lumineuse (référence).
    const yCut = (CUT - 0.5) * H;
    const dashTex = (() => { const [c, g] = cv(512, 16); g.fillStyle = "#fff3c0";
      for (let x = 4; x < 512; x += 32) g.fillRect(x, 5, 18, 6);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
    const flat = (map: THREE.Texture | null) => new THREE.MeshBasicMaterial({ map: map ?? undefined,
      color: 0xffffff, transparent: true, depthTest: false, toneMapped: false,
      side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
    const dash = new THREE.Mesh(new THREE.PlaneGeometry(W * 0.94, 0.04), flat(dashTex));
    const line = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.05), flat(null));
    const dot = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.7),
      new THREE.MeshBasicMaterial({ map: BEAMS.clair, transparent: true, depthTest: false,
        depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending }));
    pack.add(dash, line, dot);
    dash.renderOrder = line.renderOrder = dot.renderOrder = 5;

    const chargerImg = (src: string) => new Promise<HTMLImageElement>((res, rej) => {
      const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src;
    });
    void (async () => {
      const dust = await chargerImg("/pack-modele/fond-or.svg");
      // Fond propre à l'album (v5, fonds-albums) ; Ligue 1 et Premium
      // gardent la poussière d'or. En cas d'échec de chargement, repli
      // sur la poussière d'or plutôt qu'un pack vide.
      const fond = fondPack(albumId);
      const bg = fond ? await chargerImg(fond.src).catch(() => null) : null;
      if (annule) return;
      setDosUrl(dosCarteUrl(dust));
      // art() de source/pack.js v5, intégré tel quel : fond de l'album
      // (ou poussière d'or), losange CC central au métal de l'album,
      // ornement étoiles/laurier, nom de l'album UNE fois (face
      // seulement) + fine bande de couleurs, sertissages crantés au
      // même métal. Dos : même fond et soudure, aucun nom répété.
      const lignes = lignesNomPack(albumId), bande = bandePack(albumId), plein = packPleinOr(albumId);
      // orner() de source/pack.js : arc d'étoiles ou couronne de laurier.
      const orner = (g: CanvasRenderingContext2D, cx: number, cy: number,
        metal: string | CanvasGradient, col: boolean) => {
        g.save(); g.fillStyle = metal; g.strokeStyle = metal;
        if (col) { g.shadowColor = "rgba(0,0,0,.55)"; g.shadowBlur = 18; g.shadowOffsetY = 8; }
        const etoile = (x: number, y: number, r: number) => { g.beginPath();
          for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * 0.42 : r;
            if (i) g.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k);
            else g.moveTo(x + Math.cos(a) * k, y + Math.sin(a) * k); }
          g.closePath(); g.fill(); };
        if (fond?.orne === "etoiles")
          for (let i = -3; i <= 3; i++) etoile(cx + i * 105, cy - 590 + i * i * 17, 44 - Math.abs(i) * 5);
        if (fond?.orne === "laurier") for (const sd of [-1, 1]) {
          const P = (a: number): [number, number] => [cx + sd * Math.sin(a) * 430, cy + Math.cos(a) * 510];
          g.lineWidth = 8; g.beginPath();
          for (let i = 0; i <= 40; i++) { const [x, y] = P(0.22 + i / 40 * 2.35);
            if (i) g.lineTo(x, y); else g.moveTo(x, y); }
          g.stroke();
          for (let i = 0; i < 14; i++) { const a = 0.3 + i * 0.155, [x, y] = P(a), [x2, y2] = P(a + 0.05);
            const t = Math.atan2(y2 - y, x2 - x);
            for (const d of [-1, 1]) { const r = t + d * 0.62, L = 46 - i * 1.2;
              g.beginPath(); g.ellipse(x + Math.cos(r) * L, y + Math.sin(r) * L, L, L * 0.34, r, 0, 7); g.fill(); } }
        }
        g.restore();
      };
      const art = (front: boolean, kind: string) => {
        const [c, g] = cv(TW, TH); const col = kind === "color";
        g.fillStyle = col ? "#0d0c0a" : kind === "mr" ? "rgb(0,120,150)" : "#808080";
        g.fillRect(0, 0, TW, TH);
        const rnd = ((sd: number) => () => (sd = (sd * 16807) % 2147483647) / 2147483647)(7);
        if (col) { const q = g.createLinearGradient(0, 0, TW, TH);
          q.addColorStop(0, "#1d1a13"); q.addColorStop(0.5, "#0b0a08"); q.addColorStop(1, "#1a160d");
          g.fillStyle = q; g.fillRect(0, 0, TW, TH); }
        for (let i = 0; i < 2600; i++) { const x = rnd() * TW, y = rnd() * TH;
          g.strokeStyle = col ? `rgba(212,175,85,${rnd() * 0.07})`
            : `rgba(${rnd() < 0.5 ? 0 : 255},${rnd() < 0.5 ? 0 : 255},255,.03)`;
          if (kind === "mr") g.strokeStyle = `rgba(0,${70 + rnd() * 110},150,.5)`;
          g.lineWidth = 1 + rnd(); g.beginPath(); g.moveTo(x, y);
          g.lineTo(x + 2, y + 40 + rnd() * 130); g.stroke(); }
        const gold = col ? metalGrad(g, 0, 200, TW, 1500) : kind === "mr" ? "rgb(0,62,255)" : "#c4c4c4";
        if (fond?.clair && kind === "mr") { g.fillStyle = "rgb(0,135,45)"; g.fillRect(0, 0, TW, TH); }
        // motif : fond de l'album plein cadre (v5, dos en miroir),
        // sinon poussière d'or
        if (bg) {
          if (col) { g.save(); if (!front) { g.translate(TW, 0); g.scale(-1, 1); }
            g.drawImage(bg, 0, 0, TW, TH); g.restore(); }
          else if (kind === "bump") { g.globalAlpha = fond?.clair ? 0.08 : 0.3;
            try { g.filter = "grayscale(1)"; } catch { /* Safari */ }
            g.drawImage(bg, 0, 0, TW, TH); g.globalAlpha = 1; g.filter = "none"; }
        } else if (col) { const k = Math.max(TW / dust.width, TH / dust.height); g.save();
          if (!front) { g.translate(TW, 0); g.scale(-1, 1); }
          g.drawImage(dust, (TW - dust.width * k) / 2, (TH - dust.height * k) / 2,
            dust.width * k, dust.height * k); g.restore(); }
        else if (kind === "bump") { g.globalAlpha = 0.35;
          try { g.filter = "grayscale(1)"; } catch { /* Safari */ }
          g.drawImage(dust, 0, 0, TW, TH); g.globalAlpha = 1; g.filter = "none"; }
        // voile sombre pour détacher l'emblème, sauf fond clair (Icônes)
        if (col && !fond?.clair) { const q = g.createLinearGradient(0, TH * 0.2, 0, TH * 0.75);
          q.addColorStop(0, "rgba(5,4,3,0)"); q.addColorStop(0.5, "rgba(5,4,3,.55)");
          q.addColorStop(1, "rgba(5,4,3,0)"); g.fillStyle = q; g.fillRect(0, 0, TW, TH); }
        if (front) {
          const cx = TW / 2, cy = TH * 0.43;
          const dia = (a: number, b: number) => { g.beginPath(); g.moveTo(cx, cy - b);
            g.lineTo(cx + a, cy); g.lineTo(cx, cy + b); g.lineTo(cx - a, cy); g.closePath(); };
          const creux = col ? "#0a0806" : kind === "mr" ? "rgb(0,95,200)" : "#6a6a6a";
          if (fond?.orne) orner(g, cx, cy, gold, col);
          if (col) { g.shadowColor = "rgba(0,0,0,.9)"; g.shadowBlur = 60; g.shadowOffsetY = 24; }
          dia(355, 455); g.fillStyle = gold; g.fill(); g.shadowColor = "transparent";
          dia(322, 416); g.fillStyle = plein ? gold : creux; g.fill();
          g.lineWidth = 6; g.strokeStyle = plein ? (col ? "#2a1d04" : creux) : gold;
          dia(290, 376); g.stroke();
          g.textAlign = "center"; g.textBaseline = "middle";
          g.font = "700 430px Garamond, 'Times New Roman', serif";
          for (const [x, y] of [[-66, -48], [72, 70]] as const) {
            if (col) { g.shadowColor = "rgba(0,0,0,.85)"; g.shadowBlur = 22; g.shadowOffsetY = 12; }
            g.fillStyle = plein ? creux : gold; g.fillText("C", cx + x, cy + y);
            g.shadowColor = "transparent"; g.lineWidth = 4;
            g.strokeStyle = col ? (fond?.metal === "argent" ? "#ffffff" : "#fff0b8")
              : kind === "bump" ? "#fff" : "rgb(0,60,255)";
            g.strokeText("C", cx + x, cy + y);
          }
          const y = TH * 0.77;
          // Fond clair (Icônes) : plaque sombre bordée du métal ;
          // sinon dégradé sombre, plus haut pour les deux lignes LDC.
          if (col && fond?.clair) { g.fillStyle = "rgba(14,11,6,.94)"; g.beginPath();
            g.roundRect(70, y - 82, TW - 140, 184, 26); g.fill();
            g.strokeStyle = gold; g.lineWidth = 6; g.stroke(); }
          else if (col) { const haut = lignes.length > 1 ? 205 : 100;
            const q = g.createLinearGradient(0, y - haut, 0, y + 120);
            q.addColorStop(0, "rgba(5,4,3,0)"); q.addColorStop(0.25, "rgba(5,4,3,.92)");
            q.addColorStop(0.75, "rgba(5,4,3,.92)"); q.addColorStop(1, "rgba(5,4,3,0)");
            g.fillStyle = q; g.fillRect(0, y - haut, TW, haut + 120); }
          let px = 96;
          try { (g as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = "10px"; } catch { /* Safari */ }
          do { g.font = `700 ${px}px "Times New Roman", "Liberation Serif", serif`; px -= 2; }
          while (lignes.some(l => g.measureText(l).width > TW * 0.8) && px > 20);
          g.fillStyle = gold;
          lignes.forEach((l, i) => g.fillText(l, cx + 5, y - (lignes.length - 1 - i) * 104));
          try { (g as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = "0px"; } catch { /* Safari */ }
          const bw = 360, n = bande.length;
          bande.forEach((k2, i) => {
            g.fillStyle = col ? k2 : kind === "mr" ? "rgb(0,90,120)" : "#a0a0a0";
            g.fillRect(cx - bw / 2 + i * bw / n, y + 68, bw / n, 14);
          });
        }
        for (const [y0, y1] of [[0, TH * 0.085], [TH * 0.915, TH]] as const) {
          g.fillStyle = col ? metalGrad(g, 0, y0, TW, y1) : gold; g.fillRect(0, y0, TW, y1 - y0);
          for (let x = 0; x < TW; x += 20) {
            g.fillStyle = col ? "rgba(40,25,0,.45)" : kind === "bump" ? "#202020" : "rgb(0,110,255)";
            g.fillRect(x, y0, 9, y1 - y0);
            if (kind === "bump") { g.fillStyle = "#fff"; g.fillRect(x + 9, y0, 7, y1 - y0); }
          }
        }
        return c;
      };
      const alphaTeeth = () => { const [c, g] = cv(TW, TH); g.fillStyle = "#000"; g.fillRect(0, 0, TW, TH);
        g.fillStyle = "#fff"; g.beginPath(); const n = 34, d = TW / n, a = 20; g.moveTo(0, a);
        for (let i = 0; i < n; i++) { g.lineTo(i * d + d / 2, 0); g.lineTo((i + 1) * d, a); }
        g.lineTo(TW, TH - a);
        for (let i = n; i > 0; i--) { g.lineTo(i * d - d / 2, TH); g.lineTo((i - 1) * d, TH - a); }
        g.fill(); return c; };
      const tex = (c: HTMLCanvasElement, srgb = false) => { const t = new THREE.CanvasTexture(c);
        t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
      const alpha = tex(alphaTeeth());
      const mats = [true, false].map(f => { const mr = tex(art(f, "mr"));
        return new THREE.MeshPhysicalMaterial({ map: tex(art(f, "color"), true), metalnessMap: mr,
          roughnessMap: mr, metalness: 1, roughness: 1, bumpMap: tex(art(f, "bump")), bumpScale: 2.2,
          clearcoat: 0.6, clearcoatRoughness: 0.18, alphaMap: alpha, alphaTest: 0.5, transparent: true }); });
      const skins: THREE.Mesh[] = [];
      const seam = (parent: THREE.Mesh, v0: number, v1: number) => {
        const sw = 0.24, ny = Math.ceil(150 * (v1 - v0));
        const strip = (x0: number, x1: number, lift: (a: number, v: number) => number,
          mat: THREE.Material, flatStrip = false) => {
          const geo = new THREE.PlaneGeometry(x1 - x0, (v1 - v0) * H, 10, ny);
          const p = geo.attributes.position, uv = geo.attributes.uv;
          for (let i = 0; i < p.count; i++) { const a = uv.getX(i), v = v0 + uv.getY(i) * (v1 - v0);
            const x = x0 + a * (x1 - x0), u = 0.5 + x / W;
            uv.setXY(i, flatStrip ? u : u - 0.035, v); p.setXYZ(i, x, (v - 0.5) * H, zAt(0.5 + x / W, v) + lift(a, v)); }
          geo.computeVertexNormals();
          const m = new THREE.Mesh(geo, mat);
          if (!flatStrip) skins.push(m);
          parent.add(m);
        };
        strip(-sw / 2, sw / 2, a => 0.006 + 0.034 * sm(0, 0.85, a) - 0.012 * sm(0.9, 1, a), mats[1]);
        strip(sw / 2 - 0.022, sw / 2 + 0.004, () => 0.036,
          new THREE.MeshStandardMaterial({ color: 0xd9ae4a, metalness: 1, roughness: 0.28, alphaMap: alpha, alphaTest: 0.5 }), true);
        strip(sw / 2 + 0.004, sw / 2 + 0.045, () => 0.008,
          new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.55, alphaMap: alpha, depthWrite: false }), true);
      };
      const half = (front: boolean, v0: number, v1: number) => {
        const geo = new THREE.PlaneGeometry(W, (v1 - v0) * H, 90, Math.ceil(150 * (v1 - v0)));
        const p = geo.attributes.position, uv = geo.attributes.uv;
        for (let i = 0; i < p.count; i++) { const u = uv.getX(i), v = v0 + uv.getY(i) * (v1 - v0);
          uv.setXY(i, u, v); p.setXYZ(i, (u - 0.5) * W, (v - 0.5) * H, zAt(u, v)); }
        geo.computeVertexNormals();
        const m = new THREE.Mesh(geo, mats[front ? 0 : 1]); skins.push(m);
        if (!front) { m.rotation.y = Math.PI; seam(m, v0, v1); }
        return m;
      };
      body.add(half(true, 0, CUT), half(false, 0, CUT));
      top.add(half(true, CUT, 1), half(false, CUT, 1));
    })();

    let raf = 0, last = performance.now();
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(50, now - last) / 16.7; last = now;
      const e = etat.current;
      if (e.phase === "home") { pack.position.y = 0.22 + Math.sin(now / 900) * 0.07;
        e.yaw = Math.sin(now / 1500) * 0.2; e.pitch = Math.sin(now / 2100) * 0.05;
        dash.visible = line.visible = dot.visible = false;
        ligneDecoupe.current.visible = false; }
      if (e.phase === "idle") {
        if (!down.current) { e.yaw += e.vy * dt; e.vy *= Math.pow(0.93, dt);
          if (Math.abs(e.vy) < 0.006) { const goal = Math.round(e.yaw / Math.PI) * Math.PI;
            e.yaw += (goal + Math.sin(now / 1500) * 0.16 - e.yaw) * 0.05 * dt;
            e.pitch += (Math.sin(now / 2100) * 0.05 - e.pitch) * 0.04 * dt; } }
        pack.position.y = 0.34 + Math.sin(now / 900) * 0.06;
        const d = Math.sign(Math.cos(e.yaw)), flatOn = Math.abs(Math.cos(e.yaw)) > 0.9, z = d * 0.24;
        const p = (now % 1500) / 1500;
        dash.visible = flatOn; line.visible = flatOn && e.prog > 0; dot.visible = flatOn;
        dash.position.set(0, yCut, z);
        (dash.material as THREE.MeshBasicMaterial).opacity = 0.55 + 0.25 * Math.sin(now / 250);
        line.scale.x = Math.max(0.001, W * 0.94 * e.prog);
        line.position.set(e.ancreDecoupe * (W * 0.47 - line.scale.x / 2), yCut, z);
        dot.position.set(e.prog
          ? e.ancreDecoupe * (W * 0.47 - W * 0.94 * e.prog)
          : d * (-W * 0.47 + W * 0.94 * p), yCut, z);
        (dot.material as THREE.MeshBasicMaterial).opacity = e.prog ? 1 : 0.7 * Math.sin(Math.PI * p);
        // Projection écran des pointillés : zone tactile exacte.
        pack.rotation.set(e.pitch, e.yaw, 0); pack.scale.setScalar(e.scale);
        pack.updateMatrixWorld(true);
        const rect = el.getBoundingClientRect();
        const projeter = (x: number) => {
          const v = new THREE.Vector3(x, yCut, z).applyMatrix4(pack.matrixWorld).project(cam);
          return { x: rect.left + (v.x * 0.5 + 0.5) * rect.width,
            y: rect.top + (-v.y * 0.5 + 0.5) * rect.height };
        };
        const pa = projeter(-W * 0.47), pb = projeter(W * 0.47);
        ligneDecoupe.current = { gauche: Math.min(pa.x, pb.x), droite: Math.max(pa.x, pb.x),
          y: (pa.y + pb.y) / 2, visible: flatOn };
      }
      if (e.phase === "opening" || e.phase === "cards" || e.phase === "summary") {
        dash.visible = line.visible = dot.visible = false;
        // Haut qui s'envole en tournant et retombe : formule exacte de
        // open() dans la référence (1300 ms, s = t*1.3).
        const dir = e.fromBack ? -1 : 1, t = Math.min(1, e.topT), sc = t * 1.3;
        top.position.set(dir * (1.1 * sc + 0.7 * sc * sc), 2.4 * sc - 2.1 * sc * sc,
          dir * 0.9 * Math.sin(Math.PI * t * 0.5));
        top.rotation.set(-1.9 * sc * sc, dir * 0.5 * sc, -dir * (0.5 * sc + 0.9 * sc * sc));
        pack.position.y = 0.34 + e.bodyY + e.packY;
        pack.position.x = e.shakeX;
        pack.visible = e.phase === "opening";
      }
      // attendre() de la référence : pendant la réponse du serveur, le
      // pack tremble de plus en plus fort et les lumières montent.
      if (e.waitFrom) {
        const w = Math.min(1, (now - e.waitFrom) / 3000), a = 0.004 + 0.03 * w * w;
        e.shakeX = (Math.sin(now * 0.061) + Math.sin(now * 0.097)) * a * 0.6;
        e.packY = Math.sin(now / 260) * 0.03 * w;
        e.powerGoal = 1.5 + 0.6 * w + 0.12 * Math.sin(now / 190);
        e.baseY = yCut - 0.2; e.baseZ = 1.05;
      } else { e.shakeX = 0; e.packY = 0; }
      pack.rotation.set(e.pitch, e.yaw, e.phase === "opening" ? (e.fromBack ? -1 : 1) * 0.12 * Math.min(1, Math.max(0, -e.bodyY / 7.5)) : 0);
      pack.scale.setScalar(e.scale);
      if (cam.zoom !== e.camZoom) { cam.zoom = e.camZoom; cam.updateProjectionMatrix(); }
      // animLights() de la référence : rayons en éventail + éclats.
      e.power += (e.powerGoal - e.power) * Math.min(1, (e.powerGoal > e.power ? 0.12 : 0.055) * dt);
      e.span += (e.spanGoal - e.span) * Math.min(1, 0.18 * dt);
      const t = now / 1000;
      const noise1 = (tt: number, ph: number) => 0.5 + 0.3 * Math.sin(tt * 2.3 + ph) + 0.2 * Math.sin(tt * 5.9 + ph * 2.7);
      const X = (f: number) => -W * 0.47 + f * W * 0.94 * e.span;
      const spread = Math.max(0, e.power - 0.9) * 0.35;
      for (const m of beams) { const u = m.userData; m.visible = e.power > 0.01; if (!m.visible) continue;
        const x = X(u.f), n = noise1(t, u.ph);
        m.rotation.z = -x * (0.05 + spread * 0.09) + Math.sin(t * 0.9 + u.ph) * 0.015;
        if (u.col) { m.position.set(x + Math.sin(t * 0.8 + u.ph) * 0.07, e.baseY, e.baseZ - 0.7);
          m.scale.set(u.w * (0.7 + 0.5 * n), u.h * (0.35 + 0.65 * Math.min(e.power, 1.5)) * (0.8 + 0.35 * n), 1);
          (m.material as THREE.MeshBasicMaterial).opacity = Math.min(1, e.power * u.a * (0.45 + 0.75 * n)); }
        else { const pp = ((t * u.v * (0.7 + 0.3 * e.power) + u.ph) % 6) / 6;
          m.position.set(x * (1 + pp * spread), e.baseY - 0.5 + pp * 5.4, e.baseZ - 0.55);
          m.scale.set(u.w, u.h * (1 + pp), 1);
          (m.material as THREE.MeshBasicMaterial).opacity = Math.min(1, e.power * u.a * Math.sin(Math.PI * pp)); } }
      for (const m of glints) { const u = m.userData; m.visible = e.power > 0.25; if (!m.visible) continue;
        const pp = ((t * u.v * 0.55 + u.ph) % 3) / 3, x = X(u.f);
        m.position.set(x + u.drift * pp * 1.6 + Math.sin(t * 3 + u.ph) * 0.08,
          e.baseY + pp * (1.6 + u.v), e.baseZ + 0.15);
        m.rotation.z = -u.drift * 0.6; m.scale.set(u.w, u.h, 1);
        (m.material as THREE.MeshBasicMaterial).opacity =
          Math.min(1, e.power) * Math.sin(Math.PI * pp) * Math.max(0, Math.sin(t * 9 + u.ph * 3)); }
      // Fente lumineuse : suit le doigt pendant la découpe, éclat à l'ouverture.
      { const cutting = e.phase === "idle" && e.prog > 0;
        const op = e.phase === "opening" ? Math.max(0, e.power - 0.9) : 0;
        const wd = cutting ? W * 0.94 * e.prog : W * (0.95 + op * 0.3);
        const mat = slit.material as THREE.MeshBasicMaterial;
        mat.opacity = cutting ? 0.95 : Math.min(1, op * 1.1);
        slit.visible = mat.opacity > 0.01;
        slit.position.set(cutting ? -W * 0.47 + wd / 2 : 0,
          yCut - (cutting ? 0 : 0.2) + 0.34 + e.bodyY, 0.24);
        slit.scale.set(wd * 1.08, cutting ? 0.34 + 0.3 * e.prog : 0.5 + op * 0.75 + 0.08 * Math.sin(now / 70), 1); }
      R.render(scene, cam);
    };
    raf = requestAnimationFrame(frame);
    return () => { annule = true; cancelAnimationFrame(raf); ro.disconnect(); R.dispose(); R.domElement.remove(); };
  }, [albumNom, albumId]);

  const changerPhase = (p: Phase) => { etat.current.phase = p; setPhase(p); };
  const lumieres = (on: number, y = etat.current.baseY, z = 0, w = 1) => {
    const e = etat.current;
    e.powerGoal = on; e.baseY = y; e.baseZ = z;
    e.spanGoal = on ? w : e.span;
  };
  // flash() de la référence : bloc #flash, éclat blanc-or.
  const flash = (o: number, ms = 700) => {
    const el = flashRef.current; if (!el) return;
    el.style.transition = "none"; el.style.opacity = String(o);
    void el.offsetWidth;
    el.style.transition = `opacity ${ms}ms cubic-bezier(.2,.6,.3,1)`;
    el.style.opacity = "0";
  };
  // attendre() de la référence : tremblement et lumières montantes
  // pendant que la promesse (serveur + images) se résout.
  async function attendre<T>(promesse: Promise<T>): Promise<T> {
    etat.current.waitFrom = performance.now();
    try { return await promesse; }
    finally { etat.current.waitFrom = 0; }
  }

  async function selectionner() {
    if (phase !== "home") return;
    debloquerAudio();
    navigator.vibrate?.(20); jouer("touche");
    const debut = performance.now();
    const anim = (now: number) => { const t = Math.min(1, (now - debut) / 380);
      etat.current.scale = SMALL + (0.92 - SMALL) * over(t);
      if (t < 1) requestAnimationFrame(anim); };
    requestAnimationFrame(anim);
    await sleep(380); changerPhase("idle");
  }

  async function ouvrir(passer = false) {
    if (decoupeFaite.current) return;
    decoupeFaite.current = true;
    setErreur("");
    const e = etat.current;
    e.fromBack = Math.cos(e.yaw) < 0;
    const y0 = e.yaw, y1 = angleFaceProche(e.yaw), p0 = e.pitch;
    e.vy = 0; e.span = e.spanGoal = 1;
    changerPhase("opening");
    const debutOuverture = performance.now();
    arreterSon("grain", 40);
    if (!passer) {
      navigator.vibrate?.([30, 40, 60]); jouer("dechire");
      // open() référence : lumières 1.7, éclat blanc-or, haut qui
      // s'envole (1300 ms), petit coup de caméra (900 ms).
      lumieres(1.7, (CUT - 0.5) * H - 0.2, 1.05);
      flash(0.85, 900);
      const animTop = (now: number) => { const t = Math.min(1, (now - debutOuverture) / 1300);
        e.topT = t; if (t < 1 && etat.current.phase === "opening") requestAnimationFrame(animTop); };
      requestAnimationFrame(animTop);
      const animCam = (now: number) => { const t = Math.min(1, (now - debutOuverture) / 900);
        const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
        const k = Math.exp(-4.5 * t) * Math.sin(Math.PI * clamp01(t * 3));
        e.camZoom = 1 + 0.09 * Math.sin(Math.PI * clamp01(t * 1.6)) * (1 - t * 0.5);
        e.shakeX = Math.sin(t * 55) * 0.05 * k;
        if (t < 1) requestAnimationFrame(animCam);
        else { e.camZoom = 1; e.shakeX = 0; } };
      requestAnimationFrame(animCam);
      const animYaw = (now: number) => { const t = Math.min(1, (now - debutOuverture) / 280);
        e.yaw = y0 + (y1 - y0) * out(t); e.pitch = p0 * (1 - out(t));
        if (t < 1) requestAnimationFrame(animYaw); };
      requestAnimationFrame(animYaw);
    }
    // Vrai appel serveur à la place de tirage() de la maquette, sous
    // attendre() : tremblement croissant + lumières pendant l'attente,
    // images des cartes chargées pendant cette même attente.
    let triees: CarteTiree[];
    try {
      triees = await attendre((async () => {
        const tirees = cartesDemo ? cartesDemo : await onDecoupe();
        const triees2 = [...tirees].sort((a, b) =>
          Number(estRare(a)) - Number(estRare(b)) || (a.niveauCarte ?? 1) - (b.niveauCarte ?? 1));
        await Promise.race([
          Promise.allSettled(triees2.flatMap(c => [c.photo, logoClub(c.club, c.joueur, c.categorie)])
            .filter(Boolean).map(src => new Promise<void>(res => {
              const i = new Image(); i.onload = () => res(); i.onerror = () => res();
              i.src = src as string;
            }))),
          sleep(2500),
        ]);
        return triees2;
      })());
    } catch (err) {
      // Erreur serveur : retour au pack fermé, booster non perdu
      // (claim libéré / remboursement côté serveur).
      decoupeFaite.current = false;
      e.prog = 0; e.topT = 0; e.bodyY = 0; e.camZoom = 1; e.shakeX = 0;
      arreterSon("dechire", 80); lumieres(0);
      const msg = err instanceof Error ? err.message : "Ouverture impossible.";
      setErreur(`${msg} Ton booster n'est pas perdu : réessaie.`);
      changerPhase("idle"); return;
    }
    setCartes(triees);
    const fileCartes = triees.map((_, i) => i);
    setFile(fileCartes);
    setMontrees(triees.map(c => !e.fromBack && !estRare(c)));
    setIdx(0);
    if (passer || fileCartes.length === 0) {
      arreterSon("dechire", 120); jouer("recap"); lumieres(0);
      changerPhase("summary"); return;
    }
    // Cartes qui montent en paquet pendant que le pack glisse vers le
    // bas, sans temps d'arrêt : anim 1700 ms de la référence, courbes
    // expo, chute du pack en d³ à partir de t=0.28.
    jouer("glisse"); flash(0.6, 800);
    lumieres(1.9, (CUT - 0.5) * H - 0.2, 1.05);
    setMontee(true);
    const debut2 = performance.now();
    await new Promise<void>(res => {
      const chute = (now: number) => {
        const t = Math.min(1, (now - debut2) / 1700);
        const d = Math.min(1, Math.max(0, (t - 0.28) / 0.72));
        e.bodyY = -7.5 * d * d * d;
        if (t > 0.3 && e.powerGoal > 1) lumieres(0.9, -2.5, 0);
        if (t > 0.72) lumieres(0);
        if (t < 1) requestAnimationFrame(chute); else res();
      };
      requestAnimationFrame(chute);
    });
    e.camZoom = 1; e.shakeX = 0; lumieres(0);
    setMontee(false);
    changerPhase("cards");
  }

  const indexCourant = file[idx];
  async function retourner() {
    const c = cartes[indexCourant];
    if (!c || montrees[indexCourant] || retournementEnCours.current) return;
    retournementEnCours.current = true;
    try {
      // Animation spéciale uniquement pour une rare ; une non-rare
      // (pack ouvert par le dos) se retourne simplement, sans tension.
      const rare = estRare(c);
      if (rare) {
        arreterSon("dechire", 100);
        jouer("tension"); lumieres(1, -2.4); setTremble(true); await sleep(1000);
        setTremble(false); arreterSon("tension", 70);
        navigator.vibrate?.([40, 30, 90]);
        // Son et retournement dans la même image : aucun décalage.
        requestAnimationFrame(() => {
          jouer("revele");
          setMontrees(m => m.map((v, i) => i === indexCourant ? true : v));
        });
        lumieres(1.3, -2.4); setTimeout(() => lumieres(0), 900);
      } else {
        requestAnimationFrame(() => {
          jouer("retourne");
          setMontrees(m => m.map((v, i) => i === indexCourant ? true : v));
        });
      }
    } finally {
      retournementEnCours.current = false;
    }
  }

  async function suivante(dx: number, dy: number) {
    if (sortie) return;
    arreterSon("revele", 80); arreterSon("dechire", 80);
    jouer("glisse", 0.8, 0.92 + Math.random() * 0.16); navigator.vibrate?.(10);
    setSortie({ x: dx, y: dy });
    await sleep(260);
    setSortie(null); setDragCarte({ x: 0, y: 0 }); lumieres(0);
    if (idx + 1 >= file.length) { arreterSon("glisse", 60); jouer("recap"); changerPhase("summary"); }
    else setIdx(idx + 1);
  }

  function passer() {
    if (phase === "home" || phase === "idle") void ouvrir(true);
    else if (phase === "cards") {
      arreterSon("tension", 60); arreterSon("revele", 60); arreterSon("dechire", 60);
      jouer("recap"); changerPhase("summary");
    }
  }

  const carte = cartes[indexCourant];
  const rare = carte ? estRare(carte) : false;
  const nbRares = cartes.filter(estRare).length;
  const nbNouveaux = cartes.filter(c => c.nouveau).length;
  const pointsTotal = cartes.reduce((s, c) => s + (c.points ?? 0), 0);
  const parAlbum = [...cartes.reduce((m, c) => {
    const cle = c.album ?? albumId;
    return m.set(cle, (m.get(cle) ?? 0) + 1);
  }, new Map<string, number>())].sort((a, b) => b[1] - a[1]);
  const hint = erreur || (phase === "home" ? "Touche le pack"
    : phase === "idle" ? "Glisse sur les pointillés"
    : phase === "opening" ? ""
    : phase === "summary" ? `${cartes.length} cartes${nbRares ? ` · ${nbRares} rare${nbRares > 1 ? "s" : ""}` : ""}`
    : carte && !montrees[indexCourant] ? (rare ? `Carte ${idx + 1} / ${file.length} · une rare brille… touche-la` : `Carte ${idx + 1} / ${file.length} · touche pour la retourner`)
    : `Carte ${idx + 1} / ${file.length} · touche pour la suivante`);

  const rendreCarte = (c: CarteTiree, grand = true) => (
    <CarteAlbum grand={grand} numero={c.numero} joueur={c.joueur} club={c.club} poste={c.poste}
      photo={c.photo} photoAction={c.photoAction} photoContain={c.photoContain}
      exemplaires={c.exemplaires} mention="" info={c.info} categorie={c.categorie}
      numeroMaillot={c.numeroMaillot} niveauForce={c.niveauCarte} />
  );

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" role="dialog" aria-label="Ouverture de pack"
      style={{ background: "radial-gradient(ellipse 90% 70% at 50% 38%, #171208 0%, #070605 62%, #030202 100%)" }}>
      {/* Bloc #flash de la maquette, style repris tel quel */}
      <div ref={flashRef} id="flash" aria-hidden
        style={{ position: "fixed", inset: 0, pointerEvents: "none", opacity: 0, mixBlendMode: "screen", background: "linear-gradient(to bottom,rgba(255,236,180,.35),rgba(255,250,230,.95) 27%,rgba(255,205,95,.5) 48%,rgba(255,190,60,0) 80%)", zIndex: 5 }} />
      <div ref={boite} className="absolute inset-0 touch-none select-none" style={{ touchAction: "none", WebkitTouchCallout: "none", WebkitUserSelect: "none" }} onContextMenu={ev => ev.preventDefault()}
        onPointerDown={ev => {
          try { ev.currentTarget.setPointerCapture(ev.pointerId); } catch { /* Safari */ }
          debloquerAudio();
          const e = etat.current;
          down.current = { x: ev.clientX, y: ev.clientY, lx: ev.clientX, ly: ev.clientY,
            mode: "attente", moved: 0,
            yawDepart: e.yaw, pitchDepart: e.pitch, xDecoupe: ev.clientX };
          e.vy = 0;
        }}
        onPointerMove={ev => {
          const d = down.current; if (!d) return;
          const dx = ev.clientX - d.lx, dy = ev.clientY - d.ly;
          d.lx = ev.clientX; d.ly = ev.clientY; d.moved += Math.hypot(dx, dy);
          const e = etat.current;
          if (phase === "idle") {
            // Règle simple et robuste : glisser horizontal = découpe,
            // où que le doigt ait commencé sur le pack. Aucune zone
            // projetée à viser, aucune rotation en concurrence.
            if (d.mode === "attente") {
              const mode = modeGestePack(ev.clientX - d.x, ev.clientY - d.y);
              if (mode) {
                d.mode = mode; d.xDecoupe = d.x;
                if (mode === "cut") { e.yaw = angleFaceProche(e.yaw); e.pitch = 0; e.vy = 0; e.prog = 0; }
              }
            }
            if (d.mode === "cut") {
              e.yaw = angleFaceProche(e.yaw); e.pitch = 0; e.vy = 0;
              const p = progressionDecoupe(d.xDecoupe, ev.clientX, ligneDecoupe.current);
              if (p > e.prog) {
                e.prog = p;
                e.ancreDecoupe = ancreDecoupe(ev.clientX - d.xDecoupe, Math.cos(e.yaw) > 0);
                lumieres(0.45 + 0.55 * p, (CUT - 0.5) * H, 0.5, Math.max(0.06, p));
                if (performance.now() - dernierGrain.current > 55) {
                  dernierGrain.current = performance.now();
                  jouer("grain", 0.6, 0.85 + Math.random() * 0.35);
                }
                navigator.vibrate?.(5);
              }
              if (e.prog >= SEUIL_DECOUPE) { down.current = null; void ouvrir(); }
            } else if (d.mode === "rot") {
              e.pitch = Math.max(-0.55, Math.min(0.55, d.pitchDepart + (ev.clientY - d.y) * 0.006));
            }
          } else if (phase === "cards") setDragCarte({ x: ev.clientX - d.x, y: ev.clientY - d.y });
        }}
        onPointerUp={ev => {
          const d = down.current; down.current = null; if (!d) return;
          const dx = ev.clientX - d.x, dy = ev.clientY - d.y, tap = d.moved < 9;
          if (phase === "home" && tap) void selectionner();
          if (phase === "cards" && carte) {
            setDragCarte({ x: 0, y: 0 });
            if (!montrees[indexCourant]) { if (tap || Math.hypot(dx, dy) > 45) void retourner(); }
            else if (tap) void suivante(0, 1);
            else if (Math.hypot(dx, dy) > 90 || dy < -55) void suivante(dx, -dy);
          }
          if (phase === "idle" && d.mode === "cut" && etat.current.prog < SEUIL_DECOUPE) {
            etat.current.prog = 0; etat.current.vy = 0;
            arreterSon("grain", 50); lumieres(0);
          }
        }}
        onPointerCancel={() => {
          const d = down.current; down.current = null;
          if (phase === "idle" && d?.mode === "cut") {
            etat.current.prog = 0; etat.current.vy = 0;
            arreterSon("grain", 50); lumieres(0);
          }
          if (phase === "cards") setDragCarte({ x: 0, y: 0 });
        }}>
        {/* Cartes qui montent en paquet pendant que le pack glisse */}
        {phase === "opening" && montee && cartes[0] && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center" aria-hidden>
            <div className="relative w-[min(72vw,300px)] cc-montee-cartes">
              <div className="absolute inset-0" style={{ transform: "translateY(14px) scale(.96)", opacity: 0.75 }}>
                {dosUrl && <img src={dosUrl} alt="" className="w-full rounded-[1.1rem]" draggable={false} />}
              </div>
              <div className="relative">
                {montrees[0] ? rendreCarte(cartes[0])
                  : dosUrl && <img src={dosUrl} alt="" className="w-full rounded-[1.1rem]" draggable={false} />}
              </div>
            </div>
          </div>
        )}
        {/* Cartes une par une */}
        {phase === "cards" && carte && (
          <div className="absolute inset-0 flex items-center justify-center" aria-live="polite">
            {cartes[file[idx + 1]] && (
              <div className="absolute w-[min(68vw,285px)] opacity-70" style={{ transform: "scale(.94) translateY(10px)" }}>
                {dosUrl && <img src={dosUrl} alt="" className="w-full rounded-[1.1rem]" draggable={false} />}
              </div>
            )}
            <div className="relative w-[min(72vw,300px)]"
              style={{
                transform: sortie
                  ? `translate(${sortie.x * 60}px, ${-Math.abs(sortie.y) * 120 - 60}vh) rotate(${-sortie.x * 0.1}deg)`
                  : `translate(${dragCarte.x * 0.6}px, ${dragCarte.y * 0.6}px) rotateY(${montrees[indexCourant] ? dragCarte.x * 0.08 : 0}deg)`,
                transition: sortie ? "transform .26s ease-in" : dragCarte.x || dragCarte.y ? "none" : "transform .3s",
                animation: tremble ? "cc-tremble .08s infinite" : undefined,
                perspective: 900,
              }}>
              <div className="relative" style={{
                transformStyle: "preserve-3d",
                transform: `rotateY(${montrees[indexCourant] ? 0 : 180}deg)`,
                transition: `transform ${rare ? 800 : 380}ms cubic-bezier(.3,1.2,.5,1)`,
              }}>
                <div style={{ backfaceVisibility: "hidden" }}>{rendreCarte(carte)}</div>
                <div className="absolute inset-0" style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}>
                  {dosUrl && <img src={dosUrl} alt="Dos de la carte" className="h-full w-full rounded-[1.1rem]" draggable={false} />}
                </div>
                {rare && montrees[indexCourant] && (
                  <div aria-hidden className="pointer-events-none absolute inset-0 rounded-[1.1rem] mix-blend-screen"
                    style={{ background: `linear-gradient(${115 + dragCarte.x * 0.4}deg, transparent 30%, rgba(255,170,90,.35) 42%, rgba(255,250,215,.75) 50%, rgba(150,200,255,.3) 58%, transparent 70%)` }} />
                )}
              </div>
              {montrees[indexCourant] && (carte.nouveau || rare) && (
                <p className="mt-4 flex justify-center gap-2 text-center">
                  {carte.nouveau && <span className="rounded-full bg-[#e7c561] px-3 py-0.5 text-xs font-black uppercase text-[#1c1405]">Nouveau</span>}
                  {rare && <span className="rounded-full px-3 py-0.5 text-xs font-black uppercase text-[#1c1405]" style={{ background: "linear-gradient(90deg,#ff9d9d,#ffc98a,#fff3a6,#a8e6a1,#9fd8ff,#c9b8ff)" }}>Rare</span>}
                </p>
              )}
            </div>
          </div>
        )}
        {/* Récap multi scrollable : grille 3 colonnes mobile, 5 desktop
            (5/25/50 cartes), compteurs nouveau/rare/points/albums. */}
        {phase === "summary" && (
          <div className="absolute inset-0 overflow-y-auto overscroll-contain px-4 pb-36 pt-16"
            style={{ touchAction: "pan-y" }}
            onPointerDown={ev => { ev.stopPropagation(); debloquerAudio(); }}>
            <div className="mx-auto w-full max-w-3xl">
              <div className="flex flex-wrap justify-center gap-2 text-center" aria-live="polite">
                {[
                  [`${cartes.length}`, `carte${cartes.length > 1 ? "s" : ""}`],
                  [`${nbNouveaux}`, `nouvelle${nbNouveaux > 1 ? "s" : ""}`],
                  [`${nbRares}`, `rare${nbRares > 1 ? "s" : ""}`],
                  [`+${pointsTotal}`, "Points"],
                ].map(([valeur, libelle]) => (
                  <span key={libelle} className="rounded-full bg-black/45 px-3.5 py-1.5 text-sm font-bold text-white ring-1 ring-white/20">
                    <span className="text-[#f6e27a]">{valeur}</span> {libelle}
                  </span>
                ))}
              </div>
              {parAlbum.length > 1 && (
                <p className="mt-2.5 text-center text-[12px] font-semibold text-white/85">
                  {parAlbum.map(([id, n]) => `${designPack(id).nom} ×${n}`).join(" · ")}
                </p>
              )}
              <div className="mt-4 grid grid-cols-3 gap-2.5 sm:grid-cols-5 sm:gap-3">
                {cartes.map((c, i) => (
                  <div key={`${c.id}-${i}`} className="cc-apparition" style={{ animationDelay: `${Math.min(i, 14) * 60}ms` }}>
                    {rendreCarte(c, false)}
                    <span className="mt-1.5 flex flex-wrap justify-center gap-1">
                      {c.nouveau && <span className="rounded-full bg-[#e7c561] px-2 py-0.5 text-[10px] font-black uppercase text-[#1c1405]">Nouveau</span>}
                      {estRare(c) && <span className="rounded-full px-2 py-0.5 text-[10px] font-black uppercase text-[#1c1405]" style={{ background: "linear-gradient(90deg,#ff9d9d,#ffc98a,#fff3a6,#a8e6a1,#9fd8ff,#c9b8ff)" }}>Rare</span>}
                      {(c.badgesRarete ?? []).map(badge => (
                        <span key={badge} className="rounded-full bg-[#3a2c07] px-2 py-0.5 text-center text-[10px] font-black uppercase text-[#f6e27a] ring-1 ring-[#d4af37]/60">{badge}</span>
                      ))}
                    </span>
                    {parAlbum.length > 1 && (
                      <span className="mt-0.5 block text-center text-[10px] font-semibold text-white/70">
                        {designPack(c.album ?? albumId).nom}
                      </span>
                    )}
                  </div>
                ))}
              </div>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                {onAutrePack && (
                  <button onClick={ev => { ev.stopPropagation(); onAutrePack(); }}
                    className="cc-bouton min-h-11 rounded-full bg-primary px-7 py-3 font-semibold text-on-primary">
                    Ouvrir un autre pack
                  </button>
                )}
                <button onClick={ev => { ev.stopPropagation(); onFermer(); }}
                  className="cc-bouton min-h-11 rounded-full bg-white/10 px-7 py-3 font-semibold text-white ring-1 ring-white/25">
                  Retour
                </button>
              </div>
            </div>
          </div>
        )}
        {/* Barre basse : hint, Passer, Son */}
        <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <p className="px-4 text-center font-display text-lg font-bold text-white" aria-live="polite">{hint}</p>
          <div className="flex max-w-full flex-wrap justify-center gap-2 px-3">
            {phase !== "summary" && (
              <button onClick={ev => { ev.stopPropagation(); passer(); }}
                onPointerDown={ev => { ev.stopPropagation(); debloquerAudio(); }}
                className="cc-bouton min-h-11 rounded-full bg-white/10 px-6 py-2.5 font-semibold text-white ring-1 ring-white/25">
                Passer
              </button>
            )}
            <button onClick={ev => { ev.stopPropagation(); const actif = !son; sonRef.current = actif;
                setSon(actif); try { localStorage.setItem("cc-son-pack", actif ? "1" : "0"); } catch { /* privé */ }
                if (actif) jouer("touche"); }}
              onPointerDown={ev => { ev.stopPropagation(); debloquerAudio(); }}
              className="cc-bouton min-h-11 rounded-full bg-white/10 px-6 py-2.5 font-semibold text-white ring-1 ring-white/25"
              aria-pressed={son}>
              {son ? "Son activé" : "Son coupé"}
            </button>
            {phase === "idle" && (
              <button onClick={ev => { ev.stopPropagation(); debloquerAudio(); jouer("touche", 0.7);
                  etat.current.vy = 0.34; }}
                onPointerDown={ev => { ev.stopPropagation(); debloquerAudio(); }}
                className="cc-bouton min-h-11 rounded-full bg-white/10 px-4 py-2.5 font-semibold text-white ring-1 ring-white/25">
                Retourner
              </button>
            )}
            {phase === "home" && (
              <button onClick={ev => { ev.stopPropagation(); onFermer(); }}
                onPointerDown={ev => { ev.stopPropagation(); debloquerAudio(); }}
                className="cc-bouton min-h-11 rounded-full bg-white/10 px-6 py-2.5 font-semibold text-white ring-1 ring-white/25">
                Fermer
              </button>
            )}
          </div>
        </div>
      </div>
      <style>{`@keyframes cc-tremble{0%{transform:translateX(-2px)}50%{transform:translateX(2px)}100%{transform:translateX(-2px)}}
        @keyframes cc-montee{0%{transform:translateY(58vh) scale(.9) rotateX(-16deg);opacity:.4}55%{opacity:1}100%{transform:translateY(0) scale(1.04) rotateX(0deg);opacity:1}}
        .cc-montee-cartes{animation:cc-montee 1.7s cubic-bezier(.16,1,.3,1) both;perspective:900px}`}</style>
    </div>
  );
}
