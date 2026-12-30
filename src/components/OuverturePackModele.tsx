"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import CarteAlbum from "@/components/CarteAlbum";
import { LOGO_CC } from "@/components/Logo";
import type { InfoJoueur } from "@/lib/infos-joueurs";import { logoClub } from "@/lib/logos-clubs";
import { SONS_PACK_B64 } from "@/lib/sons-pack-data";
import { designPack } from "@/lib/designs-pack";
import { emblemePackUrl } from "@/lib/embleme-pack";
import { LOGO_LIGUE_PACK, murClubsPack } from "@/lib/logos-pack";
import { murDrapeauxPack } from "@/lib/drapeaux-pack";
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

// Ouverture de pack modèle de Matteo (2026-12-29, pour-muse_3.zip,
// code et sons autorisés) : déroulé repris du pack.js de référence —
// un seul pack flottant, tap pour avancer, retournement (dos soudure +
// liseré doré), glisse sur les pointillés (traînée, grain, vibration),
// haut qui s'envole, lumières verticales blanches/or/noires (aucun rond,
// aucun confetti). Ajout 2026-12-30 : ouverture x1/x5/x10 (5/25/50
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
  const boite = useRef<HTMLDivElement>(null);
  const etat = useRef({ yaw: 0, pitch: 0, vy: 0, prog: 0, power: 0, powerGoal: 0, baseY: 0, baseZ: 0,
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
  const zoneDecoupeRef = useRef<HTMLDivElement>(null);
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
    const beams = Array.from({ length: 90 }, (_, i) => {
      const k = (i < 34 ? "or" : i < 56 ? "blanc" : i < 72 ? "clair" : "noir") as keyof typeof BEAMS;
      const col = i % 3 === 0;
      const m = new THREE.Mesh(unit, new THREE.MeshBasicMaterial({ map: BEAMS[k], transparent: true,
        opacity: 0, depthWrite: false, toneMapped: false,
        blending: k === "noir" ? THREE.NormalBlending : THREE.AdditiveBlending }));
      m.renderOrder = k === "noir" ? -2 : -1; light.add(m);
      m.userData = { k, col, x: (R2() - 0.5) * (col ? 2 : 2.7),
        w: col ? (k === "noir" ? 0.3 : 0.14 + R2() * 0.32) : 0.025 + R2() * 0.07,
        h: col ? 3 + R2() * 2.8 : 0.5 + R2() * 1.6, v: col ? 0 : 1.8 + R2() * 3.4,
        ph: R2() * 10, a: k === "noir" ? 0.85 : col ? (k === "blanc" ? 0.34 : 0.46) : 0.95 };
      return m;
    });
    // Pointillés de découpe + traînée lumineuse.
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
      const logo = await chargerImg(LOGO_CC).catch(() => null);
      if (annule) return;
      setDosUrl(dosCarteUrl(dust));
      const design = designPack(albumId);
      const embleme = await chargerImg(emblemePackUrl(design)).catch(() => null);
      // Déclinaison A : mur de clubs (proxy même origine, canvas WebGL),
      // ou mur de drapeaux des nations participantes pour les
      // compétitions de sélections (Matteo 2026-12-30), + logo de ligue
      // foil, chargés avant de peindre la texture.
      const drapeauxUrls = murDrapeauxPack(albumId);
      const murImgs = (await Promise.all((drapeauxUrls.length ? drapeauxUrls : murClubsPack(albumId)).map(u =>
        chargerImg(u).catch(() => null))))
        .filter((i): i is HTMLImageElement => !!i);
      const ligueImg = LOGO_LIGUE_PACK[albumId]
        ? await chargerImg(LOGO_LIGUE_PACK[albumId]).catch(() => null) : null;
      if (annule) return;
      // Texture du sachet premium (Matteo 2026-12-30) : mêmes paramètres
      // et même emblème SVG dessiné maison que le sachet DOM — dégradés
      // aux couleurs de la compétition, halo, motif foil, cadre gravé,
      // emblème héros au centre, nom de la ligue en typographie métal.
      // Face : marque CC en haut. Dos : emblème en filigrane, CC central
      // sous la soudure, nom en bas, lisible à l'endroit.
      const art = (front: boolean, kind: string) => {
        const [c, g] = cv(TW, TH); const col = kind === "color";
        g.fillStyle = col ? design.fond2 : kind === "mr" ? "rgb(0,150,88)" : "#808080";
        g.fillRect(0, 0, TW, TH);
        const rnd = ((s: number) => () => (s = (s * 16807) % 2147483647) / 2147483647)(7);
        if (col) {
          const q = g.createLinearGradient(0, 0, TW * 0.4, TH);
          q.addColorStop(0, design.fond1); q.addColorStop(0.52, design.fond2); q.addColorStop(1, design.fond1);
          g.fillStyle = q; g.fillRect(0, 0, TW, TH);
          const halo = g.createRadialGradient(TW / 2, TH * 0.42, 60, TW / 2, TH * 0.42, 660);
          halo.addColorStop(0, design.eclat); halo.addColorStop(1, "rgba(0,0,0,0)");
          g.fillStyle = halo; g.fillRect(0, 0, TW, TH);
          if (design.premium) { const voile = g.createLinearGradient(0, 0, TW, TH);
            ["rgba(255,90,90,.12)", "rgba(255,190,90,.09)", "rgba(255,240,150,.07)",
             "rgba(140,230,160,.09)", "rgba(120,190,255,.12)", "rgba(190,150,255,.12)"]
              .forEach((col2, i, a) => voile.addColorStop(i / (a.length - 1), col2));
            g.fillStyle = voile; g.fillRect(0, 0, TW, TH); }
        }
        if (col && murImgs.length) { // Mur de clubs, léger flou de profondeur
          g.save(); g.globalAlpha = front ? 0.88 : 0.35;
          try { g.filter = "blur(2.5px) saturate(1.02) brightness(.92)"; } catch { /* Safari */ }
          const cell = TW / 4, gap = 44;
          murImgs.forEach((img, i) => { const x = (i % 4) * cell - 30, y = 190 + Math.floor(i / 4) * (cell + gap);
            g.save(); g.shadowColor = "rgba(0,0,0,.65)"; g.shadowBlur = 14; g.shadowOffsetY = 10;
            if (drapeauxUrls.length) { // drapeau rectangulaire 4:3, plein cadre
              const w = cell - 28, h = w * 0.75;
              g.drawImage(img, x + 14, y + (cell - h) / 2, w, h);
              g.shadowColor = "transparent"; g.strokeStyle = "rgba(0,0,0,.55)"; g.lineWidth = 3;
              g.strokeRect(x + 14, y + (cell - h) / 2, w, h);
            } else {
              const k = Math.min((cell - 36) / img.width, (cell - 36) / img.height);
              g.drawImage(img, x + (cell - img.width * k) / 2, y + (cell - img.height * k) / 2, img.width * k, img.height * k);
            }
            g.restore(); });
          g.restore();
          const prof = g.createRadialGradient(TW/2, TH*0.4, 80, TW/2, TH*0.4, 760);
          prof.addColorStop(0, "rgba(0,0,0,.52)"); prof.addColorStop(0.55, "rgba(0,0,0,.28)"); prof.addColorStop(1, "rgba(0,0,0,0)");
          g.fillStyle = prof; g.fillRect(0, 0, TW, TH);
          const bas = g.createLinearGradient(0, 0, 0, TH);
          bas.addColorStop(0, "rgba(0,0,0,.55)"); bas.addColorStop(0.22, "rgba(0,0,0,0)");
          bas.addColorStop(0.62, "rgba(0,0,0,0)"); bas.addColorStop(0.92, "rgba(0,0,0,.82)");
          g.fillStyle = bas; g.fillRect(0, 0, TW, TH); }
        // Brossage foil vertical, teinté aux couleurs de la ligue.
        for (let i = 0; i < 2600; i++) { const x = rnd() * TW, y = rnd() * TH;
          g.strokeStyle = col ? (i % 3 ? `rgba(255,255,255,${rnd() * 0.05})` : `${design.accent}${"14"}`)
            : kind === "mr" ? `rgba(0,${70 + rnd() * 110},150,.5)` : "rgba(255,255,255,.03)";
          g.lineWidth = 1 + rnd(); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2, y + 40 + rnd() * 130); g.stroke(); }
        const gold = col ? goldGrad(g, 0, 200, TW, 1500) : kind === "mr" ? "rgb(0,62,255)" : "#c4c4c4";
        // Poussière d'or du modèle, en voile (les couleurs de la ligue
        // restent dominantes, contrairement à l'ancien fond noir/or).
        if (col) { const k = Math.max(TW / dust.width, TH / dust.height); g.save();
          g.globalAlpha = 0.42;
          if (!front) { g.translate(TW, 0); g.scale(-1, 1); }
          g.drawImage(dust, (TW - dust.width * k) / 2, (TH - dust.height * k) / 2, dust.width * k, dust.height * k);
          g.restore(); }
        else if (kind === "bump") { g.globalAlpha = 0.35; g.filter = "grayscale(1)"; g.drawImage(dust, 0, 0, TW, TH); g.globalAlpha = 1; g.filter = "none"; }
        if (col) { // Motif foil de l'album, face et dos
          g.save(); g.fillStyle = design.accent; g.strokeStyle = design.accent;
          const mr = ((q2: number) => () => (q2 = (q2 * 16807) % 2147483647) / 2147483647)(31);
          if (design.motif === "terrain") {
            g.lineWidth = 4; g.globalAlpha = 0.26;
            g.beginPath(); g.arc(TW / 2, TH * 0.44, 360, 0, Math.PI * 2); g.stroke();
            g.beginPath(); g.moveTo(0, TH * 0.44); g.lineTo(TW, TH * 0.44); g.stroke();
            g.strokeRect(TW / 2 - 190, TH - 330, 380, 330); g.strokeRect(TW / 2 - 190, 0, 380, 260);
          } else if (design.motif === "rayures") {
            for (let i = 0; i < 7; i++) { g.globalAlpha = 0.13;
              g.fillStyle = i % 2 ? design.accent2 : design.accent;
              g.fillRect(70 + i * 140, 0, 58, TH); }
          } else if (design.motif === "diagonale") {
            for (let i = 0; i < 6; i++) { g.globalAlpha = i % 2 ? 0.3 : 0.15;
              g.strokeStyle = i % 2 ? design.accent2 : design.accent; g.lineWidth = i % 2 ? 10 : 64;
              g.beginPath(); g.moveTo(-420 + i * 270, TH); g.lineTo(430 + i * 270, 0); g.stroke(); }
          } else if (design.motif === "arcs") {
            [360, 540, 720, 900].forEach((r, i) => { g.globalAlpha = 0.32 - i * 0.06;
              g.strokeStyle = i % 2 ? design.accent2 : design.accent; g.lineWidth = 14;
              g.beginPath(); g.arc(TW / 2, TH * 0.8, r, Math.PI, 2 * Math.PI); g.stroke(); });
          } else {
            const palette = ["#f3d577", "#ff9d9d", "#ffc98a", "#a8e6a1", "#9fd8ff", "#c9b8ff"];
            for (let i = 0; i < 110; i++) { const x = mr() * TW, y = TH * 0.08 + mr() * TH * 0.84, r = 3 + mr() * 10;
              g.fillStyle = design.premium ? palette[i % palette.length] : i % 3 === 0 ? design.accent2 : design.accent;
              g.globalAlpha = 0.14 + mr() * 0.38; g.beginPath();
              g.moveTo(x, y - r * 2); g.lineTo(x + r * 0.55, y - r * 0.55); g.lineTo(x + r * 2, y);
              g.lineTo(x + r * 0.55, y + r * 0.55); g.lineTo(x, y + r * 2); g.lineTo(x - r * 0.55, y + r * 0.55);
              g.lineTo(x - r * 2, y); g.lineTo(x - r * 0.55, y - r * 0.55); g.closePath(); g.fill(); }
            if (design.motif === "signature") { g.globalAlpha = 0.75; g.strokeStyle = design.accent;
              g.lineWidth = 7; g.lineCap = "round"; g.beginPath();
              g.moveTo(150, TH * 0.7); g.bezierCurveTo(300, TH * 0.62, 380, TH * 0.74, 500, TH * 0.66);
              g.bezierCurveTo(610, TH * 0.59, 680, TH * 0.72, 790, TH * 0.65);
              g.bezierCurveTo(850, TH * 0.61, 880, TH * 0.66, 900, TH * 0.63); g.stroke(); }
          }
          g.restore(); }
        if (col) { // Reflets foil diagonaux + soudures latérales
          for (const [x0, w, al] of [[180, 300, 0.16], [760, 150, 0.1]] as const) {
            const band = g.createLinearGradient(x0, 0, x0 + w, TH * 0.35);
            band.addColorStop(0, "rgba(255,255,255,0)"); band.addColorStop(0.5, `rgba(255,255,255,${al})`);
            band.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = band;
            g.save(); g.translate(x0 + w / 2, TH / 2); g.rotate(0.32);
            g.fillRect(-w / 2, -TH * 0.75, w, TH * 1.5); g.restore(); }
          for (const cote of [0, 1]) { const x0 = cote ? TW - 46 : 0;
            const seal = g.createLinearGradient(x0, 0, x0 + 46, 0);
            seal.addColorStop(0, cote ? "rgba(0,0,0,.28)" : "rgba(0,0,0,.55)");
            seal.addColorStop(0.55, "rgba(255,255,255,.14)");
            seal.addColorStop(1, cote ? "rgba(0,0,0,.55)" : "rgba(0,0,0,.28)");
            g.fillStyle = seal; g.fillRect(x0, 0, 46, TH); }
        }
        // Cadre intérieur gravé double filet + losanges aux coins.
        const cadre = (inset: number, style: string | CanvasGradient, lw: number) => {
          g.strokeStyle = style; g.lineWidth = lw;
          g.beginPath(); g.roundRect(inset, TH * 0.102 + inset * 0.4, TW - inset * 2, TH * 0.796 - inset * 0.8, 0); g.stroke(); };
        if (col) { cadre(58, `${design.accent}8c`, 3); cadre(76, `${design.accent2}59`, 2); }
        else cadre(58, gold, 3);
        // Contenu face et dos : même sens de dessin, le plan dos
        // retourné (rotation Y) se lit à l'endroit une fois le pack
        // tourné — vérifié sur capture, aucun texte en miroir.
        g.save();
        g.textAlign = "center"; g.textBaseline = "middle";
        const espacement = (px: number) => {
          try { (g as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${px}px`; } catch { /* Safari */ } };
        const emblemeTeinte = (couleur: string) => {
          if (!embleme) return null;
          const [tc, tg] = cv(720, 720);
          tg.drawImage(embleme, 0, 0, 720, 720);
          tg.globalCompositeOperation = "source-in"; tg.fillStyle = couleur; tg.fillRect(0, 0, 720, 720);
          return tc; };
        const dessinerEmbleme = (cx: number, cy: number, taille: number, alpha: number) => {
          if (!embleme) return;
          g.save(); g.globalAlpha = alpha;
          if (col) g.drawImage(embleme, cx - taille / 2, cy - taille / 2, taille, taille);
          else { const t = emblemeTeinte(kind === "mr" ? "rgb(0,62,255)" : "#d8d8d8");
            if (t) g.drawImage(t, cx - taille / 2, cy - taille / 2, taille, taille); }
          g.restore(); };
        const nomMetal = (cy: number, tailleMax: number) => {
          const lignes = design.lignes.map(l => l.toUpperCase());
          let taille = tailleMax;
          g.font = `900 ${taille}px Arial, Helvetica, sans-serif`; espacement(3);
          const largeur = Math.max(...lignes.map(l => g.measureText(l).width));
          if (largeur > 840) { taille = Math.floor(taille * 840 / largeur);
            g.font = `900 ${taille}px Arial, Helvetica, sans-serif`; }
          const pas = taille * 1.08, y0 = cy - (pas * (lignes.length - 1)) / 2;
          lignes.forEach((l, i) => {
            const y = y0 + i * pas;
            if (col) { const grad = g.createLinearGradient(0, y - taille / 2, 0, y + taille / 2);
              grad.addColorStop(0, "#ffffff"); grad.addColorStop(0.52, design.accent); grad.addColorStop(0.92, design.accent2);
              g.shadowColor = "rgba(0,0,0,.8)"; g.shadowBlur = 10; g.shadowOffsetY = 5;
              g.fillStyle = grad; } else g.fillStyle = gold;
            g.fillText(l, TW / 2, y); g.shadowColor = "transparent"; g.shadowBlur = 0; g.shadowOffsetY = 0; });
          return taille; };
        const separateur = (y: number) => {
          if (!col) return;
          for (const cote of [-1, 1]) { const grad = g.createLinearGradient(TW / 2, y, TW / 2 + cote * 300, y);
            grad.addColorStop(0, design.accent); grad.addColorStop(1, "rgba(0,0,0,0)");
            g.fillStyle = grad; g.fillRect(cote < 0 ? TW / 2 - 300 : TW / 2, y - 2, 300, 4); }
          g.save(); g.translate(TW / 2, y); g.rotate(Math.PI / 4);
          g.fillStyle = design.accent2; g.fillRect(-11, -11, 22, 22); g.restore(); };
        const pilule = (y: number, texte: string) => {
          g.font = "800 38px Arial, Helvetica, sans-serif"; espacement(6);
          const w = g.measureText(texte).width + 84;
          g.beginPath(); g.roundRect(TW / 2 - w / 2, y - 36, w, 72, 0);
          if (col) { g.fillStyle = "rgba(0,0,0,.55)"; g.fill();
            g.strokeStyle = `${design.accent}b3`; g.lineWidth = 2.5; g.stroke();
            g.fillStyle = "#ffffff"; } else { g.strokeStyle = gold; g.lineWidth = 3; g.stroke(); g.fillStyle = gold; }
          g.fillText(texte, TW / 2, y + 2); espacement(0); };
        if (front) {
          if (kind === "mr") { g.fillStyle = "rgb(0,235,0)"; g.beginPath();
            g.roundRect(TW / 2 - 80, 252, 160, 216, 26); g.fill(); }
          if (col) { g.font = "900 40px Arial, Helvetica, sans-serif"; espacement(14);
            g.fillStyle = "#f7ecd2"; g.shadowColor = "rgba(0,0,0,.9)"; g.shadowBlur = 8;
            g.fillText("CARD COLLECTOR", TW / 2 + 7, 238); espacement(0);
            g.shadowColor = "transparent"; g.shadowBlur = 0; }
          if (col && ligueImg) { // Logo de ligue en foil blanc, sans fond blanc
            const [tc, tg] = cv(820, 820); const k = Math.min(780 / ligueImg.width, 780 / ligueImg.height);
            tg.drawImage(ligueImg, (820 - ligueImg.width * k) / 2, (820 - ligueImg.height * k) / 2, ligueImg.width * k, ligueImg.height * k);
            tg.globalCompositeOperation = "source-in"; tg.fillStyle = "#ffffff"; tg.fillRect(0, 0, 820, 820);
            g.save(); g.globalAlpha = 0.97; g.shadowColor = design.eclat; g.shadowBlur = 46;
            g.drawImage(tc, TW / 2 - 410, 470); g.restore(); }
          else if (col && design.premium) { g.font = "900 330px Georgia, serif";
            const grad = g.createLinearGradient(0, 560, 0, 950);
            grad.addColorStop(0, "#fff3c4"); grad.addColorStop(0.45, "#d4af37");
            grad.addColorStop(0.7, "#8a6414"); grad.addColorStop(1, "#f6e27a");
            g.fillStyle = grad; g.shadowColor = "rgba(0,0,0,.7)"; g.shadowBlur = 18; g.shadowOffsetY = 10;
            g.fillText("CC", TW / 2, 760); g.shadowColor = "transparent"; g.shadowBlur = 0; g.shadowOffsetY = 0; }
          else dessinerEmbleme(TW / 2, 884, 640, 1);
          separateur(1246);
          nomMetal(design.lignes.length > 1 ? 1378 : 1346, 118);
          if (col) { g.font = "600 41px Arial, Helvetica, sans-serif"; espacement(1);
            g.fillStyle = design.accent; g.fillText(design.accroche, TW / 2, 1548); espacement(0); }
          pilule(1664, design.premium ? "TOUTES LES CARTES" : "5 CARTES · BOOSTER");
        } else {
          dessinerEmbleme(TW / 2, 856, 840, col ? 0.2 : 0.5);
          if (kind === "mr") { g.fillStyle = "rgb(0,235,0)"; g.beginPath();
            g.roundRect(TW / 2 - 175, 856 - 270, 350, 540, 52); g.fill(); }
          if (col && logo) { const lh = 540, lw = lh * (logo.width / logo.height);
            g.save(); g.shadowColor = "rgba(0,0,0,.85)"; g.shadowBlur = 42; g.shadowOffsetY = 16;
            g.beginPath(); g.roundRect(TW / 2 - lw / 2, 856 - lh / 2, lw, lh, 0); g.clip();
            g.drawImage(logo, TW / 2 - lw / 2, 856 - lh / 2, lw, lh); g.restore();
            g.strokeStyle = "rgba(212,175,55,.8)"; g.lineWidth = 4;
            g.beginPath(); g.roundRect(TW / 2 - lw / 2, 856 - lh / 2, lw, lh, 0); g.stroke(); }
          separateur(1246);
          nomMetal(design.lignes.length > 1 ? 1378 : 1346, 104);
          pilule(1664, design.premium ? "TOUTES LES CARTES" : "5 CARTES · BOOSTER");
        }
        g.restore();
        if (col && albumId === "stars-signees") {
          // Édition signature distincte : ruban or diagonal, autographes
          // foil et sceau étoile, sans mur de clubs.
          g.save(); g.translate(TW / 2, TH * 0.31); g.rotate(-0.42);
          const ruban = g.createLinearGradient(0, -125, 0, 125);
          ruban.addColorStop(0, "#8a6414"); ruban.addColorStop(0.38, "#f6e27a");
          ruban.addColorStop(0.62, "#d4af37"); ruban.addColorStop(1, "#6e4c0d");
          g.shadowColor = "rgba(0,0,0,.65)"; g.shadowBlur = 34; g.shadowOffsetY = 18;
          g.fillStyle = ruban; g.globalAlpha = 0.94; g.fillRect(-TW * 0.82, -125, TW * 1.64, 250);
          g.restore();
          g.save(); g.strokeStyle = "#f6e27a"; g.lineCap = "round";
          const autographe = (y: number, lw: number, alpha: number) => {
            g.globalAlpha = alpha; g.lineWidth = lw; g.beginPath();
            g.moveTo(90, y); g.bezierCurveTo(300, y - 150, 420, y + 90, 620, y - 70);
            g.bezierCurveTo(760, y - 180, 850, y + 40, 950, y - 90); g.stroke(); };
          autographe(760, 13, 0.9); autographe(900, 9, 0.65); autographe(1320, 11, 0.8);
          g.globalAlpha = 1; g.translate(800, 1080);
          g.beginPath(); g.arc(0, 0, 104, 0, Math.PI * 2);
          g.fillStyle = "rgba(20,10,28,.88)"; g.fill();
          g.strokeStyle = "#d4af37"; g.lineWidth = 9; g.stroke();
          g.beginPath();
          for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5;
            const r = i % 2 ? 30 : 66; const x = Math.cos(a) * r, yy = Math.sin(a) * r;
            i ? g.lineTo(x, yy) : g.moveTo(x, yy); }
          g.closePath(); g.fillStyle = "#f6e27a"; g.fill(); g.restore();
        }
        // Sertissages métal haut/bas, nervures fines, liseré lumineux.
        for (const [y0, y1] of [[0, TH * 0.085], [TH * 0.915, TH]] as const) {
          if (col) { const grad = g.createLinearGradient(0, y0, 0, y1);
            const haut = y0 === 0;
            // Sertissage métal bronze sombre (déclinaison A affinée)
            const stops: [number, string][] = [[0,"#241a08"],[0.32,"#5e4716"],[0.52,"#9a7a34"],[0.8,"#4a380f"],[1,"#1c1406"]];
            (haut ? stops : [...stops].reverse().map(([o,c]) => [1-o,c] as [number,string]))
              .forEach(([o,c]) => grad.addColorStop(o, c));
            g.fillStyle = grad; } else g.fillStyle = gold;
          g.fillRect(0, y0, TW, y1 - y0);
          for (let x = 0; x < TW; x += 18) {
            g.fillStyle = col ? "rgba(0,0,0,.34)" : kind === "bump" ? "#202020" : "rgb(0,110,255)";
            g.fillRect(x, y0, 7, y1 - y0);
            if (col) { g.fillStyle = "rgba(255,255,255,.2)"; g.fillRect(x + 7, y0, 3, y1 - y0); }
            if (kind === "bump") { g.fillStyle = "#fff"; g.fillRect(x + 7, y0, 6, y1 - y0); }
          }
          if (col) { g.fillStyle = "rgba(255,240,190,.5)";
            g.fillRect(0, y0 === 0 ? 0 : y1 - 3, TW, 3); }
        }
        if (col && design.premium) {
          const arc = g.createLinearGradient(0, 0, TW, 0);
          ["#ff8a8a", "#ffc98a", "#fff3a6", "#a8e6a1", "#9fd8ff", "#c9b8ff"]
            .forEach((col2, i, a) => arc.addColorStop(i / (a.length - 1), col2));
          g.fillStyle = arc; g.globalAlpha = 0.85;
          g.fillRect(0, TH * 0.085, TW, 7); g.fillRect(0, TH * 0.915 - 7, TW, 7);
          g.globalAlpha = 1; }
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
      if (e.phase === "home") { pack.position.y = Math.sin(now / 900) * 0.07;
        e.yaw = Math.sin(now / 1500) * 0.2; e.pitch = Math.sin(now / 2100) * 0.05;
        dash.visible = line.visible = dot.visible = false;
        ligneDecoupe.current.visible = false; }
      if (e.phase === "idle") {
        if (!down.current) { e.yaw += e.vy * dt; e.vy *= Math.pow(0.93, dt);
          if (Math.abs(e.vy) < 0.006) { const goal = Math.round(e.yaw / Math.PI) * Math.PI;
            e.yaw += (goal + Math.sin(now / 1500) * 0.16 - e.yaw) * 0.05 * dt;
            e.pitch += (Math.sin(now / 2100) * 0.05 - e.pitch) * 0.04 * dt; } }
        pack.position.y = Math.sin(now / 900) * 0.06;
        const d = Math.sign(Math.cos(e.yaw)), flatOn = Math.abs(Math.cos(e.yaw)) > 0.55, z = d * 0.24;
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
        const zone = zoneDecoupeRef.current;
        if (zone) {
          const gauche = Math.max(8, ligneDecoupe.current.gauche - 8);
          zone.style.display = flatOn ? "block" : "none";
          zone.style.left = `${gauche - rect.left}px`;
          zone.style.top = `${ligneDecoupe.current.y - rect.top - 36}px`;
          zone.style.width = `${Math.min(rect.width - 16, ligneDecoupe.current.droite - ligneDecoupe.current.gauche + 16)}px`;
        }
      }
      if (e.phase === "opening" || e.phase === "cards" || e.phase === "summary") {
        dash.visible = line.visible = dot.visible = false;
        const dir = e.fromBack ? -1 : 1, t = out(Math.min(1, e.topT));
        top.position.set(dir * t * 2.2, t * 1.3, dir * e.topT * 0.6);
        top.rotation.z = -t * 1.1; top.rotation.x = -e.topT * 0.9;
        pack.position.y = e.bodyY;
        pack.visible = e.phase === "opening";
      }
      pack.rotation.set(e.pitch, e.yaw, 0);
      pack.scale.setScalar(e.scale);
      // Lumières montantes (modèle).
      e.power += (e.powerGoal - e.power) * Math.min(1, (e.powerGoal > e.power ? 0.18 : 0.08) * dt);
      const t = now / 1000;
      for (const m of beams) { const u = m.userData; m.visible = e.power > 0.01; if (!m.visible) continue;
        if (u.col) { m.position.set(u.x + Math.sin(t * 0.7 + u.ph) * 0.08, e.baseY, e.baseZ - 0.7);
          m.scale.set(u.w * (1 + Math.max(0, e.power - 1) * 0.15),
            u.h * (0.55 + 0.45 * Math.min(e.power, 1.4)) * (1 + 0.12 * Math.sin(t * 3 + u.ph)), 1);
          (m.material as THREE.MeshBasicMaterial).opacity =
            Math.min(1, e.power * u.a * (0.7 + 0.3 * Math.sin(t * 5 + u.ph * 3))); }
        else { const p = ((t * u.v + u.ph) % 6) / 6;
          m.position.set(u.x, e.baseY - 0.6 + p * 5.2, e.baseZ - 0.55);
          m.scale.set(u.w, u.h, 1);
          (m.material as THREE.MeshBasicMaterial).opacity = Math.min(1, e.power * u.a * Math.sin(Math.PI * p)); } }
      R.render(scene, cam);
    };
    raf = requestAnimationFrame(frame);
    return () => { annule = true; cancelAnimationFrame(raf); ro.disconnect(); R.dispose(); R.domElement.remove(); };
  }, [albumNom, albumId]);

  const changerPhase = (p: Phase) => { etat.current.phase = p; setPhase(p); };
  const lumieres = (on: number, y = etat.current.baseY, z = 0) => {
    etat.current.powerGoal = on; etat.current.baseY = y; etat.current.baseZ = z;
  };

  async function selectionner() {
    if (phase !== "home") return;
    debloquerAudio();
    navigator.vibrate?.(20); jouer("touche");
    const debut = performance.now();
    const anim = (now: number) => { const t = Math.min(1, (now - debut) / 380);
      etat.current.scale = SMALL + (1 - SMALL) * over(t);
      if (t < 1) requestAnimationFrame(anim); };
    requestAnimationFrame(anim);
    await sleep(380); changerPhase("idle");
  }

  async function ouvrir(passer = false) {
    if (decoupeFaite.current) return;
    decoupeFaite.current = true;
    const e = etat.current;
    e.fromBack = Math.cos(e.yaw) < 0;
    e.yaw = angleFaceProche(e.yaw); e.pitch = 0; e.vy = 0;
    changerPhase("opening");
    const debutOuverture = performance.now();
    // API seulement maintenant, à la découpe, mais en parallèle de
    // l'animation : le haut s'envole tout de suite, avec le son de
    // déchirure au même instant, sans attendre le serveur ni les
    // images (c'était la cause du décalage son/image).
    const promesseCartes = cartesDemo ? Promise.resolve(cartesDemo) : onDecoupe();
    arreterSon("grain", 40);
    if (!passer) {
      navigator.vibrate?.([30, 40, 60]); jouer("dechire");
      // Lumière de découpe contenue : les lumières spéciales ne montent
      // qu'une fois les cartes connues, et seulement s'il y a une rare.
      lumieres(0.3, (CUT - 0.5) * H - 0.2, 1.05);
      const anim = (now: number) => { const t = Math.min(1, (now - debutOuverture) / 620);
        e.topT = t; if (t < 1 && etat.current.phase === "opening") requestAnimationFrame(anim); };
      requestAnimationFrame(anim);
    }
    let tirees: CarteTiree[];
    try {
      tirees = await promesseCartes;
    } catch (err) {
      decoupeFaite.current = false; e.prog = 0; e.topT = 0; e.bodyY = 0;
      arreterSon("dechire", 80); lumieres(0);
      setErreur(err instanceof Error ? err.message : "Ouverture impossible.");
      changerPhase("idle"); return;
    }
    // Tri bas -> haut, rares en dernier dans la file une par une.
    const triees = [...tirees].sort((a, b) =>
      Number(estRare(a)) - Number(estRare(b)) || (a.niveauCarte ?? 1) - (b.niveauCarte ?? 1));
    const rares = triees.map((c, i) => estRare(c) ? i : -1).filter(i => i >= 0);
    const aDesRares = rares.length > 0;
    if (!passer && aDesRares) lumieres(1.35, (CUT - 0.5) * H - 0.2, 1.05);
    else lumieres(0);
    // Images chargées avant de faire sortir les cartes (plafonné : x10
    // = 50 cartes, on n'attend pas indéfiniment).
    await Promise.race([
      Promise.allSettled(triees.flatMap(c => [c.photo, logoClub(c.club, c.joueur, c.categorie)])
        .filter(Boolean).map(src => new Promise<void>(res => {
          const i = new Image(); i.onload = () => res(); i.onerror = () => res(); i.src = src as string;
        }))),
      sleep(2500),
    ]);
    setCartes(triees);
    // File une par une : toutes les cartes, dans l'ordre trié. Les
    // non-rares arrivent face visible (appui = suivante), les rares
    // face cachée (appui = révélation, puis appui = suivante) ; ouvert
    // par le dos = toutes face cachée, retournement simple sans
    // tension ni lumières pour les non-rares.
    const fileCartes = triees.map((_, i) => i);
    setFile(fileCartes);
    setMontrees(triees.map(c => !e.fromBack && !estRare(c)));
    setIdx(0);
    // Durée minimale de la déchirure, déjà écoulée pendant l'appel
    // serveur : on ne rajoute que ce qui manque, jamais un temps mort.
    await sleep(Math.max(0, (passer ? 150 : 1050) - (performance.now() - debutOuverture)));
    if (aDesRares && !passer) lumieres(0.85, -2.6);
    const debut2 = performance.now();
    const chute = (now: number) => { const t = Math.min(1, (now - debut2) / 520);
      e.bodyY = -7 * (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
      if (t < 1) requestAnimationFrame(chute); };
    requestAnimationFrame(chute);
    await sleep(passer ? 100 : 560);
    lumieres(0);
    if (passer || fileCartes.length === 0) {
      arreterSon("dechire", 120); jouer("recap"); changerPhase("summary");
    }
    else changerPhase("cards");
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
    : phase === "idle" ? "Glisse horizontalement sur les pointillés pour l'ouvrir"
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
    <div className="fixed inset-0 z-50 overflow-hidden cc-liquid-modal" role="dialog" aria-label="Ouverture de pack">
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
                lumieres(0.15 + 0.35 * p, (CUT - 0.5) * H);
                if (performance.now() - dernierGrain.current > 85) {
                  dernierGrain.current = performance.now();
                  jouer("grain", 0.55, 0.9 + p * 0.25);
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
        {/* Zone de découpe large et visible, alignée sur les pointillés :
            le geste horizontal y est reconnu sans viser au pixel. */}
        {phase === "idle" && (
          <div ref={zoneDecoupeRef} aria-hidden
            className="pointer-events-none absolute z-10 h-[72px] border-y-2 border-dashed border-[#f6e27a]/80 bg-[#f6e27a]/10"
            style={{ display: "none" }} />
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
              {montrees[indexCourant] && (
                <p className="mt-4 text-center font-display text-xl font-black text-white">
                  {carte.info?.nomComplet ?? carte.joueur}
                  {carte.nouveau && <span className="ml-2 rounded-full bg-[#e7c561] px-3 py-0.5 align-middle text-xs font-black uppercase text-[#1c1405]">Nouveau</span>}
                  {rare && <span className="ml-2 rounded-full px-3 py-0.5 align-middle text-xs font-black uppercase text-[#1c1405]" style={{ background: "linear-gradient(90deg,#ff9d9d,#ffc98a,#fff3a6,#a8e6a1,#9fd8ff,#c9b8ff)" }}>Rare</span>}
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
        {/* Titre : pack et quantité ouverte */}
        <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-center px-4 pt-[max(1rem,env(safe-area-inset-top))]">
          <p className="rounded-full bg-black/45 px-4 py-1.5 text-center font-display text-sm font-black uppercase tracking-wide text-white ring-1 ring-white/20">
            {albumNom}{quantite > 1 ? ` ×${quantite}` : ""}
            <span className="ml-2 font-semibold normal-case tracking-normal text-[#f6e27a]">
              {quantite * 5} cartes
            </span>
          </p>
        </div>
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
      <style>{`@keyframes cc-tremble{0%{transform:translateX(-2px)}50%{transform:translateX(2px)}100%{transform:translateX(-2px)}}`}</style>
    </div>
  );
}
