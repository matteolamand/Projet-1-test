"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { LOGO_CC } from "@/components/Logo";

// Sachet 3D adapté du modèle fourni par Matteo (pack.js, Three.js) :
// long et fin, poussière d'or, rotation au doigt, dos avec soudure
// verticale et liseré doré au milieu, découpe en glissant sur la ligne.
// Adaptations app : vrai logo CC, nom de l'album ouvert, aucun cadre
// ovale, aucun texte du milieu, aucun rayon, aucun confetti.
const W = 2.2, H = 4.15, CUT = 0.865, TW = 384, TH = 724;
const sm = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
function zAt(u: number, v: number) {
  const side = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(2 * u - 1), 3)), 0.55);
  const end = sm(0.085, 0.24, v) * (1 - sm(0.76, 0.915, v));
  let z = 0.015 + 0.165 * side * end;
  const near = Math.max(1 - Math.abs(v - 0.14) / 0.09, 1 - Math.abs(v - 0.86) / 0.09, 0);
  z += near * side * 0.022 * Math.sin(u * 47 + Math.sin(u * 13) * 3);
  z += 0.008 * Math.sin(u * 9 + v * 23) * Math.sin(v * 11 - u * 7) * side * end;
  return z * (u <= 0 || u >= 1 ? 0 : 1) + (v < 0.085 || v > 0.915 ? 0.006 * Math.sin(u * Math.PI * 104) : 0);
}
function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const i = new Image(); i.onload = () => resolve(i); i.onerror = reject; i.src = src;
  });
}
function goldGrad(g: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number) {
  const q = g.createLinearGradient(x0, y0, x1, y1);
  ["#7a5510", "#f3d577", "#a9791f", "#fff1b8", "#8c6415", "#e7c25c", "#6e4c0d"]
    .forEach((c, i, a) => q.addColorStop(i / (a.length - 1), c));
  return q;
}
function art(front: boolean, kind: "color" | "mr" | "bump", dust: HTMLImageElement,
  logo: HTMLImageElement, albumNom: string) {
  const c = document.createElement("canvas"); c.width = TW; c.height = TH;
  const g = c.getContext("2d")!; const col = kind === "color";
  g.fillStyle = col ? "#0d0c0a" : kind === "mr" ? "rgb(0,120,150)" : "#808080";
  g.fillRect(0, 0, TW, TH);
  if (col) {
    const q = g.createLinearGradient(0, 0, TW, TH);
    q.addColorStop(0, "#1d1a13"); q.addColorStop(0.5, "#0b0a08"); q.addColorStop(1, "#1a160d");
    g.fillStyle = q; g.fillRect(0, 0, TW, TH);
    const k = Math.max(TW / dust.width, TH / dust.height);
    g.save(); if (!front) { g.translate(TW, 0); g.scale(-1, 1); }
    g.drawImage(dust, (TW - dust.width * k) / 2, (TH - dust.height * k) / 2, dust.width * k, dust.height * k);
    g.restore();
    const halo = g.createRadialGradient(TW / 2, TH * 0.47, 60, TW / 2, TH * 0.47, 430);
    halo.addColorStop(0, "rgba(5,4,3,.72)"); halo.addColorStop(0.6, "rgba(5,4,3,.5)");
    halo.addColorStop(1, "rgba(5,4,3,0)"); g.fillStyle = halo; g.fillRect(0, 0, TW, TH);
  } else if (kind === "bump") {
    g.globalAlpha = 0.35; g.filter = "grayscale(1)"; g.drawImage(dust, 0, 0, TW, TH);
    g.globalAlpha = 1; g.filter = "none";
  }
  const gold = col ? goldGrad(g, 0, 150, TW, 1125) : kind === "mr" ? "rgb(0,62,255)" : "#c4c4c4";
  if (front) {
    // Vrai logo CC de l'app, fondu dans la matière (fond noir en screen).
    if (col) {
      const lw = 430, lh = lw * (logo.height / logo.width);
      g.save(); g.globalCompositeOperation = "screen";
      g.filter = "contrast(1.12) brightness(1.08) saturate(1.1)";
      g.drawImage(logo, (TW - lw) / 2, TH * 0.47 - lh / 2, lw, lh); g.restore();
    } else {
      g.fillStyle = gold; g.beginPath(); g.ellipse(TW / 2, TH * 0.47, 150, 250, 0, 0, Math.PI * 2); g.fill();
    }
    if (col) {
      const y = TH * 0.83;
      const h = g.createLinearGradient(0, y - 56, 0, y + 56);
      h.addColorStop(0, "rgba(6,5,3,0)"); h.addColorStop(0.3, "rgba(6,5,3,.94)");
      h.addColorStop(0.7, "rgba(6,5,3,.94)"); h.addColorStop(1, "rgba(6,5,3,0)");
      g.fillStyle = h; g.fillRect(0, y - 56, TW, 112);
    }
    g.textAlign = "center"; g.textBaseline = "middle";
    g.font = "700 40px Garamond, Georgia, serif";
    try { (g as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = "8px"; } catch { /* ancien navigateur */ }
    g.fillStyle = gold;
    g.fillText(albumNom.toUpperCase(), TW / 2, TH * 0.83, TW - 90);
  }
  // Soudures crantées haut et bas.
  for (const [y0, y1] of [[0, TH * 0.085], [TH * 0.915, TH]] as const) {
    g.fillStyle = col ? goldGrad(g, 0, y0, TW, y1) : gold; g.fillRect(0, y0, TW, y1 - y0);
    for (let x = 0; x < TW; x += 15) {
      g.fillStyle = col ? "rgba(40,25,0,.45)" : kind === "bump" ? "#202020" : "rgb(0,110,255)";
      g.fillRect(x, y0, 7, y1 - y0);
      if (kind === "bump") { g.fillStyle = "#fff"; g.fillRect(x + 7, y0, 5, y1 - y0); }
    }
  }
  return c;
}
function alphaTeeth() {
  const c = document.createElement("canvas"); c.width = TW; c.height = TH;
  const g = c.getContext("2d")!;
  g.fillStyle = "#000"; g.fillRect(0, 0, TW, TH); g.fillStyle = "#fff"; g.beginPath();
  const n = 34, d = TW / n, a = 15; g.moveTo(0, a);
  for (let i = 0; i < n; i++) { g.lineTo(i * d + d / 2, 0); g.lineTo((i + 1) * d, a); }
  g.lineTo(TW, TH - a);
  for (let i = n; i > 0; i--) { g.lineTo(i * d - d / 2, TH); g.lineTo((i - 1) * d, TH - a); }
  g.fill(); return c;
}

export default function Pack3D({ albumNom, onDecoupe, dosInitial = false, demo = false }: {
  albumNom: string; onDecoupe?: () => void; dosInitial?: boolean; demo?: boolean;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const decoupeRef = useRef(onDecoupe);
  useEffect(() => { decoupeRef.current = onDecoupe; }, [onDecoupe]);

  useEffect(() => {
    const host = hostRef.current; if (!host) return;
    const hostEl: HTMLDivElement = host;
    let disposed = false, raf = 0;
    const reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    // Fluidite telephone moyen : DPR plafonne a 1,25 (le sachet fait
    // 375 px de large, au-dela le gain visuel est nul, le cout GPU double).
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.25));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.domElement.style.cssText = "display:block;width:100%;height:100%;touch-action:none;cursor:grab";
    renderer.domElement.setAttribute("role", "img");
    renderer.domElement.setAttribute("aria-label",
      `Sachet ${albumNom} — glisse pour le tourner, glisse sur la ligne dorée pour le découper`);
    host.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.75;
    const key = new THREE.DirectionalLight(0xfff0cc, 1.6); key.position.set(-3, 4, 5); scene.add(key);
    const rim = new THREE.DirectionalLight(0xffc766, 2.2); rim.position.set(4, 1, -3); scene.add(rim);
    const root = new THREE.Group(), pack = new THREE.Group(),
      body = new THREE.Group(), top = new THREE.Group();
    scene.add(root); root.add(pack); pack.add(body, top);
    const disposables: { dispose: () => void }[] = [pmrem];
    const tex = (c: HTMLCanvasElement, srgb = false) => {
      const t = new THREE.CanvasTexture(c); t.anisotropy = 4;
      if (srgb) t.colorSpace = THREE.SRGBColorSpace; disposables.push(t); return t;
    };
    let alpha: THREE.CanvasTexture;
    let mats: THREE.MeshStandardMaterial[] = [];
    const skins: THREE.Mesh[] = [];
    function seam(parent: THREE.Mesh, v0: number, v1: number) {
      const sw = 0.24, ny = Math.ceil(76 * (v1 - v0));
      const strip = (x0: number, x1: number, lift: (a: number, v: number) => number,
        mat: THREE.Material, flat = false) => {
        const geo = new THREE.PlaneGeometry(x1 - x0, (v1 - v0) * H, 10, ny);
        const p = geo.attributes.position, uv = geo.attributes.uv;
        for (let i = 0; i < p.count; i++) {
          const a = uv.getX(i), v = v0 + uv.getY(i) * (v1 - v0), x = x0 + a * (x1 - x0), u = 0.5 + x / W;
          uv.setXY(i, flat ? u : u - 0.035, v);
          p.setXYZ(i, x, (v - 0.5) * H, zAt(0.5 + x / W, v) + lift(a, v));
        }
        geo.computeVertexNormals(); disposables.push(geo);
        const m = new THREE.Mesh(geo, mat);
        if (!flat) { m.userData.f = 1; skins.push(m); }
        parent.add(m);
      };
      strip(-sw / 2, sw / 2, a => 0.006 + 0.034 * sm(0, 0.85, a) - 0.012 * sm(0.9, 1, a), mats[1]);
      const lisere = new THREE.MeshStandardMaterial({
        color: 0xd9ae4a, metalness: 1, roughness: 0.28, alphaMap: alpha, alphaTest: 0.5 });
      disposables.push(lisere);
      strip(sw / 2 - 0.022, sw / 2 + 0.004, () => 0.036, lisere, true);
      const ombre = new THREE.MeshBasicMaterial({
        color: 0x000000, transparent: true, opacity: 0.55, alphaMap: alpha, depthWrite: false });
      disposables.push(ombre);
      strip(sw / 2 + 0.004, sw / 2 + 0.045, () => 0.008, ombre, true);
    }
    function half(front: boolean, v0: number, v1: number) {
      const geo = new THREE.PlaneGeometry(W, (v1 - v0) * H, 44, Math.ceil(76 * (v1 - v0)));
      const p = geo.attributes.position, uv = geo.attributes.uv;
      for (let i = 0; i < p.count; i++) {
        const u = uv.getX(i), v = v0 + uv.getY(i) * (v1 - v0);
        uv.setXY(i, u, v); p.setXYZ(i, (u - 0.5) * W, (v - 0.5) * H, zAt(u, v));
      }
      geo.computeVertexNormals(); disposables.push(geo);
      const m = new THREE.Mesh(geo, mats[front ? 0 : 1]);
      m.userData.f = front ? 0 : 1; skins.push(m);
      if (!front) { m.rotation.y = Math.PI; seam(m, v0, v1); }
      return m;
    }
    // Lueur douce à la découpe (modèle), sans rayons ni confettis.
    const glowCanvas = document.createElement("canvas"); glowCanvas.width = glowCanvas.height = 256;
    const gg = glowCanvas.getContext("2d")!;
    const grad = gg.createRadialGradient(128, 128, 0, 128, 128, 128);
    grad.addColorStop(0, "rgba(255,240,190,1)"); grad.addColorStop(0.35, "rgba(240,195,90,.45)");
    grad.addColorStop(1, "rgba(240,195,90,0)"); gg.fillStyle = grad; gg.fillRect(0, 0, 256, 256);
    const glowMat = new THREE.SpriteMaterial({
      map: tex(glowCanvas, true), blending: THREE.AdditiveBlending,
      depthWrite: false, depthTest: false, transparent: true, opacity: 0 });
    disposables.push(glowMat);
    const glow = new THREE.Sprite(glowMat); scene.add(glow);
    const yCut = (CUT - 0.5) * H;
    const lineMat = new THREE.MeshBasicMaterial({
      color: 0xfff1b0, transparent: true, depthTest: false,
      toneMapped: false, blending: THREE.AdditiveBlending });
    disposables.push(lineMat);
    const lineGeo = new THREE.PlaneGeometry(1, 0.035); disposables.push(lineGeo);
    const line = new THREE.Mesh(lineGeo, lineMat);
    const dotMat = glowMat.clone(); dotMat.opacity = 0; disposables.push(dotMat);
    const dot = new THREE.Sprite(dotMat); dot.scale.set(0.34, 0.34, 1);
    pack.add(line, dot); line.renderOrder = dot.renderOrder = 5;

    let state: "idle" | "opening" | "done" = "idle";
    let yaw = dosInitial ? Math.PI : -0.3, pitch = 0, vy = dosInitial ? 0 : 0.012, prog = 0;
    let down: { x: number; y: number; lx: number; ly: number; mode: "rot" | "cut"; a: number; b: number } | null = null;
    const tweens: { s: number; ms: number; fn: (t: number) => void; res: () => void }[] = [];
    const anim = (ms: number, fn: (t: number) => void, delay = 0) =>
      new Promise<void>(res => tweens.push({ s: performance.now() + delay, ms, fn, res }));
    const out = (t: number) => 1 - Math.pow(1 - t, 3);
    const inout = (t: number) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    async function open() {
      if (state !== "idle") return;
      state = "opening"; line.visible = dot.visible = false;
      navigator.vibrate?.(35);
      if (reduit) { state = "done"; decoupeRef.current?.(); return; }
      const y0 = yaw, p0 = pitch;
      await anim(160, t => { yaw = y0 * (1 - t); pitch = p0 * (1 - t); });
      glow.position.set(0, yCut, 0.6);
      void anim(650, t => {
        glowMat.opacity = Math.sin(Math.PI * t) * 0.85;
        glow.scale.set(2.4 + 2 * t, 0.5 + 1.1 * t, 1);
      });
      void anim(520, t => {
        top.position.set(out(t) * 1.9, out(t) * 1.1, t * 0.6);
        top.rotation.z = -out(t) * 0.9; top.rotation.x = -t * 0.8;
      });
      await anim(700, t => { pack.position.y = -inout(t) * 7; }, 260);
      state = "done"; decoupeRef.current?.();
    }
    const v3 = new THREE.Vector3();
    function screenOf(x: number, y: number) {
      v3.set(x, y, 0.1); pack.localToWorld(v3); v3.project(cam);
      const r = renderer.domElement.getBoundingClientRect();
      return [r.left + (v3.x + 1) / 2 * r.width, r.top + (1 - v3.y) / 2 * r.height];
    }
    const el = renderer.domElement;
    const onDown = (e: PointerEvent) => {
      try { el.setPointerCapture(e.pointerId); } catch { /* pointeur synthétique */ }
      down = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, mode: "rot", a: 0, b: 0 };
      vy = 0;
      if (state === "idle") {
        const a = screenOf(-W / 2, yCut), b = screenOf(W / 2, yCut);
        const face = Math.abs(((yaw % (2 * Math.PI)) + 3 * Math.PI) % (2 * Math.PI) - Math.PI) < 0.45;
        if (face && Math.abs(e.clientY - a[1]) < 48 && e.clientX < a[0] + (b[0] - a[0]) * 0.45 && e.clientX > a[0] - 40) {
          down.mode = "cut"; down.a = a[0]; down.b = b[0];
        }
      }
    };
    const onMove = (e: PointerEvent) => {
      if (!down || state !== "idle") return;
      const dx = e.clientX - down.lx, dy = e.clientY - down.ly;
      down.lx = e.clientX; down.ly = e.clientY;
      if (down.mode === "cut") {
        prog = Math.max(prog, Math.min(1, (e.clientX - down.a) / (down.b - down.a)));
        if (prog > 0.9) { down = null; void open(); }
      } else {
        vy = dx * 0.009; yaw += vy;
        pitch = Math.max(-0.55, Math.min(0.55, pitch + dy * 0.006));
      }
    };
    const onUp = () => { if (down?.mode === "cut" && prog < 0.9) prog = 0; down = null; };
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    host.tabIndex = 0;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); void open(); }
      if (e.key === "ArrowLeft") yaw -= 0.35;
      if (e.key === "ArrowRight") yaw += 0.35;
    };
    host.addEventListener("keydown", onKey);
    function resize() {
      const w = hostEl.clientWidth, h = hostEl.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h); cam.aspect = w / h;
      const t = Math.tan(THREE.MathUtils.degToRad(15));
      cam.position.z = Math.max(H * 1.42 / (2 * t), W * 1.45 / (2 * t * cam.aspect));
      cam.updateProjectionMatrix();
    }
    const ro = new ResizeObserver(resize); ro.observe(host); resize();
    // Aucun rendu WebGL quand le sachet est hors ecran ou l'onglet cache.
    let visible = true;
    const io = new IntersectionObserver(es => { visible = es[0]?.isIntersecting ?? true; });
    io.observe(host);
    let last = performance.now();
    function frame(now: number) {
      if (disposed) return;
      if (!visible || document.hidden) {
        last = now;
        raf = requestAnimationFrame(frame);
        return;
      }
      const dt = Math.min(50, now - last) / 16.7; last = now;
      for (let i = tweens.length - 1; i >= 0; i--) {
        const a = tweens[i]; if (now < a.s) continue;
        const t = Math.min(1, (now - a.s) / a.ms); a.fn(t);
        if (t >= 1) { tweens.splice(i, 1); a.res(); }
      }
      if (state === "idle") {
        if (!down && !reduit) {
          yaw += vy * dt; vy *= Math.pow(0.94, dt);
          if (Math.abs(vy) < 0.004) {
            const goal = Math.round(yaw / (2 * Math.PI)) * 2 * Math.PI;
            const cible = dosInitial && Math.abs(yaw - Math.PI) < 0.6 ? Math.PI : goal;
            yaw += (cible + (demo || dosInitial ? 0 : Math.sin(now / 1600) * 0.22) - yaw) * 0.03 * dt;
            pitch += (Math.sin(now / 2100) * 0.05 - pitch) * 0.04 * dt;
          }
        }
        pack.position.y = reduit ? 0 : Math.sin(now / 900) * 0.05;
        const front = Math.cos(yaw) > 0.9;
        line.visible = dot.visible = front;
        line.scale.x = Math.max(0.001, W * 0.94 * (prog ? prog : 1));
        line.position.set(-W * 0.47 + line.scale.x / 2, yCut, 0.14);
        lineMat.opacity = prog ? 1 : 0.22;
        dot.position.set(-W * 0.47 + W * 0.94 * (prog ? prog : (now % 1800) / 1800), yCut, 0.16);
        dotMat.opacity = prog ? 1 : 0.9 * Math.sin(Math.PI * (now % 1800) / 1800);
      }
      pack.rotation.set(pitch, yaw, 0);
      renderer.render(scene, cam);
      raf = requestAnimationFrame(frame);
    }
    void (async () => {
      try { await document.fonts.load("700 40px Garamond"); } catch { /* serif de repli */ }
      const [dust, logo] = await Promise.all([loadImage("/pack/fond-or.svg"), loadImage(LOGO_CC)]);
      if (disposed) return;
      alpha = tex(alphaTeeth());
      mats = [true, false].map(f => {
        const mr = tex(art(f, "mr", dust, logo, albumNom));
        // Materiau standard (pas de clearcoat physique, tres couteux
        // sur GPU mobile) : meme rendu metallise a l'oeil.
        const m = new THREE.MeshStandardMaterial({
          map: tex(art(f, "color", dust, logo, albumNom), true),
          metalnessMap: mr, roughnessMap: mr, metalness: 1, roughness: 1,
          bumpMap: tex(art(f, "bump", dust, logo, albumNom)), bumpScale: 0.6,
          alphaMap: alpha, alphaTest: 0.5, side: THREE.FrontSide,
          envMapIntensity: 0.9,
        });
        disposables.push(m); return m;
      });
      body.add(half(true, 0, CUT), half(false, 0, CUT));
      top.add(half(true, CUT, 1), half(false, CUT, 1));
      resize(); raf = requestAnimationFrame(frame);
      hostEl.dataset.packPret = "1";
    })();
    return () => {
      disposed = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
      host.removeEventListener("keydown", onKey);
      disposables.forEach(d => d.dispose());
      renderer.dispose(); el.remove();
    };
  }, [albumNom, dosInitial, demo]);

  return <div ref={hostRef} className="h-[min(64dvh,560px)] w-full max-w-[375px] outline-none focus-visible:ring-2 focus-visible:ring-[#d4af37]" />;
}
