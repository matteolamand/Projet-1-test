// Emblèmes de pack dessinés en SVG original (Matteo, 2026-12-30) :
// aucun logo officiel copié, aucune image du web — des emblèmes
// géométriques aux couleurs de chaque compétition (anneau d'étoiles
// européen, couronne et ballon, flamme en L, bouclier rayé, sprint…),
// en métal dégradé sur fond transparent pour s'imprimer dans le foil
// du sachet. La même source sert au sachet DOM (SachetPack) et à la
// texture canvas du sachet 3D (OuverturePackModele) : un seul dessin,
// deux rendus, aucune divergence possible.
import type { DesignPack } from "@/lib/designs-pack";

const r2 = (n: number) => Math.round(n * 100) / 100;

// Étoile à 5 branches centrée (cx, cy), rayon extérieur r.
function etoile(cx: number, cy: number, r: number, attrs: string): string {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 === 0 ? r : r * 0.45;
    pts.push(`${r2(cx + rad * Math.cos(a))},${r2(cy + rad * Math.sin(a))}`);
  }
  return `<polygon points="${pts.join(" ")}" ${attrs}/>`;
}

// Ballon stylisé : sphère métal, pentagone central et coutures.
function ballon(cx: number, cy: number, r: number, metal: string, sombre: string): string {
  const pent: string[] = [];
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
    pent.push(`${r2(cx + r * 0.38 * Math.cos(a))},${r2(cy + r * 0.38 * Math.sin(a))}`);
  }
  let coutures = "";
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
    coutures += `<line x1="${r2(cx + r * 0.38 * Math.cos(a))}" y1="${r2(cy + r * 0.38 * Math.sin(a))}" x2="${r2(cx + r * 0.97 * Math.cos(a))}" y2="${r2(cy + r * 0.97 * Math.sin(a))}" stroke="${sombre}" stroke-width="${r2(r * 0.07)}" opacity="0.65"/>`;
  }
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${metal}" stroke="${sombre}" stroke-width="${r2(r * 0.06)}"/>
    ${coutures}<polygon points="${pent.join(" ")}" fill="${sombre}" opacity="0.85"/>
    <ellipse cx="${r2(cx - r * 0.38)}" cy="${r2(cy - r * 0.45)}" rx="${r2(r * 0.42)}" ry="${r2(r * 0.2)}" transform="rotate(-32 ${r2(cx - r * 0.38)} ${r2(cy - r * 0.45)})" fill="#ffffff" opacity="0.55"/>`;
}

// Coupe générique à anses, pied et socle, centrée sur (cx, cy).
function coupe(cx: number, cy: number, s: number, metal: string, sombre: string): string {
  return `<g transform="translate(${cx} ${cy}) scale(${s})">
    <path d="M-26 -34 h52 c0 24 -10 40 -26 45 c-16 -5 -26 -21 -26 -45 Z" fill="${metal}" stroke="${sombre}" stroke-width="2.4"/>
    <path d="M-26 -28 c-15 -5 -24 4 -20 15 c3 10 14 15 24 12 M26 -28 c15 -5 24 4 20 15 c-3 10 -14 15 -24 12" fill="none" stroke="${metal}" stroke-width="5"/>
    <ellipse cx="0" cy="-34" rx="26" ry="5.5" fill="#fff8d6" stroke="${sombre}" stroke-width="1.8"/>
    <path d="M-6 11 h12 l4 14 h-20 Z" fill="${metal}" stroke="${sombre}" stroke-width="2"/>
    <rect x="-24" y="25" width="48" height="11" rx="3" fill="${metal}" stroke="${sombre}" stroke-width="2"/>
    <path d="M-15 -26 c3 14 9 24 19 30" fill="none" stroke="#ffffff" stroke-opacity="0.75" stroke-width="3.4" stroke-linecap="round"/>
  </g>`;
}

// Couronne de laurier ouverte, centrée (100, 104), rayon ~74.
function laurier(metal: string, sombre: string): string {
  let feuilles = "";
  for (const cote of [-1, 1]) {
    feuilles += `<path d="M${100 + cote * 34} 172 C ${100 + cote * 74} 150, ${100 + cote * 82} 96, ${100 + cote * 58} 52" fill="none" stroke="${metal}" stroke-width="4" stroke-linecap="round"/>`;
    for (let i = 0; i < 6; i++) {
      const t = i / 5;
      const x = 100 + cote * (40 + 38 * Math.sin(t * 1.9));
      const y = 164 - t * 104;
      const rot = cote * (-52 + t * 46);
      feuilles += `<ellipse cx="${r2(x)}" cy="${r2(y)}" rx="15" ry="6" transform="rotate(${r2(rot)} ${r2(x)} ${r2(y)})" fill="${metal}" stroke="${sombre}" stroke-width="1.4"/>`;
    }
  }
  return feuilles;
}

// Contours géographiques repris des emblèmes d'album (dessinés maison,
// DrapeauAlbum) et mis à l'échelle du médaillon pack.
const CONTINENTS: Record<string, { d: string; extra?: string }> = {
  afrique: {
    d: "M8 4 11 3.2 13.5 3.8 16 3l3 .4 2.5-.6L24 4l3 .2 1.5 1.6-.7 2 1.9 2.2 3.3 1.6-1.4 1.8-2.2 1-0.8 2.4-1.4 2-.6 3-2 3-1.8 2.6-1.8-2.6-1.2-3.2-1.8-3.4-2.8-1.2-2.4-2.2-2.8-1-2.8-1.2-2.2-1.8-.8-2.6 1.2-1.8Z",
    extra: "M30.5 17.5l1.7.8-.4 2.7-1.2 3-1-2.6.2-2.8Z",
  },
  amerique: {
    d: "M13 4.8l2.5-1.6 2.7.6 3.3-.6L24 4.8l3 1.2 2.5 2.6 1.5 3-2.2 1.6-3 1-1.6 2.2-1.7 3.4-1.9 5-1.4 3.2-1.4-3.6-.8-4.6-1.5-3.8-2.9-2.2-2.2-3 .6-3.4 1.6-.6Z",
  },
  asie: {
    d: "M3 8.5 6 6l4-1.4 5-1 5-.2 5 .6 4.5-.8 3.5 1.4 2.4 2.8-2.2 1.8 1 2.8-1.8 1.6-2.2-.6-1.6 2.6-1.4 3.4-1.3 3.4-1.2-3.4-1.2-3.3-1.9-1.7-2 1.4-1.7 6-1.7-5.7-3-2.3-2.4 1.4-2.6 5.4-2.7-5-2.5-1.3-1.1-2.9Z",
  },
  oceanie: {
    d: "M5.4 13.8 7.8 10.8l3 .4 2-2.4 2.8 1.4L18 8.6l2.2 2 3.6-2.8.8 3.2 2.4 2.2-1.6 3 1.4 3.2-3.2 2.2-3.8-1.2-4 1.4-4.2-.6-3.4.6-2-3.4 1.4-2.6Z",
    extra: "M24.6 6.2l3.4-1.6 3.8.4 2.6 1.8-2.8 1-3.6.2-2.8.8Z",
  },
};

export function svgEmblemePack(design: DesignPack, uid: string): string {
  const a = design.accent, b = design.accent2;
  const metal = `url(#m${uid})`, or = `url(#o${uid})`, sombre = "rgba(10,6,0,0.72)";
  const defs = `<defs>
    <linearGradient id="m${uid}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ffffff"/><stop offset="0.28" stop-color="${a}"/>
      <stop offset="0.58" stop-color="${b}"/><stop offset="0.82" stop-color="${a}"/>
      <stop offset="1" stop-color="#ffffff"/>
    </linearGradient>
    <linearGradient id="o${uid}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fff3c4"/><stop offset="0.3" stop-color="#e9c766"/>
      <stop offset="0.56" stop-color="#a97e22"/><stop offset="0.8" stop-color="#f6e27a"/>
      <stop offset="1" stop-color="#7c5a12"/>
    </linearGradient>
    <radialGradient id="p${uid}" cx="0.5" cy="0.34" r="0.85">
      <stop offset="0" stop-color="${a}" stop-opacity="0.34"/>
      <stop offset="0.62" stop-color="${a}" stop-opacity="0.1"/>
      <stop offset="1" stop-color="${a}" stop-opacity="0"/>
    </radialGradient>
  </defs>`;
  // Halo de foil derrière l'emblème + ombre au sol (ellipse, pas de filtre :
  // le même SVG doit se dessiner dans un canvas 3D sur tous les navigateurs).
  const halo = `<circle cx="100" cy="98" r="92" fill="url(#p${uid})"/>
    <ellipse cx="100" cy="184" rx="48" ry="6" fill="#000000" opacity="0.3"/>`;
  let corps = "";
  switch (design.embleme) {
    case "premium": {
      // Double C entrelacé (marque Cards Collector) dans un anneau foil
      // aux segments arc-en-ciel discrets, étoile au centre.
      let segments = "";
      const palette = ["#ff8a8a", "#ffc98a", "#fff3a6", "#a8e6a1", "#9fd8ff", "#c9b8ff"];
      for (let i = 0; i < 6; i++) {
        const a0 = (i * Math.PI) / 3 + 0.06, a1 = ((i + 1) * Math.PI) / 3 - 0.06;
        segments += `<path d="M${r2(100 + 84 * Math.cos(a0))} ${r2(100 + 84 * Math.sin(a0))} A84 84 0 0 1 ${r2(100 + 84 * Math.cos(a1))} ${r2(100 + 84 * Math.sin(a1))}" fill="none" stroke="${palette[i]}" stroke-width="5" stroke-linecap="round" opacity="0.85"/>`;
      }
      corps = `${segments}
        <circle cx="100" cy="100" r="72" fill="rgba(5,4,3,0.55)" stroke="${or}" stroke-width="2.4"/>
        <path d="M118 52 A52 52 0 1 0 118 128" fill="none" stroke="${or}" stroke-width="15" stroke-linecap="round"/>
        <path d="M142 76 A52 52 0 1 0 142 152" fill="none" stroke="${or}" stroke-width="15" stroke-linecap="round" opacity="0.92"/>
        ${etoile(100, 100, 15, `fill="#fff3c4" stroke="${sombre}" stroke-width="1.4"`)}`;
      break;
    }
    case "etoiles-europe": {
      // Anneau de 12 étoiles européennes autour d'un ballon métal.
      let anneau = "";
      for (let i = 0; i < 12; i++) {
        const ang = (i * Math.PI) / 6 - Math.PI / 2;
        anneau += etoile(100 + 76 * Math.cos(ang), 100 + 76 * Math.sin(ang), 13,
          `fill="${or}" stroke="${sombre}" stroke-width="1.2"`);
      }
      corps = `<circle cx="100" cy="100" r="76" fill="none" stroke="${a}" stroke-width="2" stroke-dasharray="3 7" opacity="0.7"/>
        ${anneau}${ballon(100, 100, 44, metal, sombre)}`;
      break;
    }
    case "hexagone": {
      // Hexagone de championnat, ballon et chiffre 1 en métal.
      const hex = (r: number) => Array.from({ length: 6 }, (_, i) => {
        const ang = Math.PI / 6 + (i * Math.PI) / 3;
        return `${r2(100 + r * Math.cos(ang))},${r2(100 + r * Math.sin(ang))}`;
      }).join(" ");
      corps = `<polygon points="${hex(86)}" fill="rgba(4,10,24,0.62)" stroke="${metal}" stroke-width="5" stroke-linejoin="round"/>
        <polygon points="${hex(72)}" fill="none" stroke="${a}" stroke-width="1.8" opacity="0.75" stroke-linejoin="round"/>
        ${ballon(100, 74, 30, metal, sombre)}
        <polygon points="90,164 90,130 103,119 113,119 113,164 124,164 124,176 80,176 80,164" fill="${or}" stroke="${sombre}" stroke-width="1.6" stroke-linejoin="round"/>`;
      break;
    }
    case "couronne": {
      // Couronne au-dessus d'un ballon, bouclier ouvert : l'Angleterre.
      corps = `<path d="M34 58 L100 30 L166 58 L166 118 C166 152 138 172 100 186 C62 172 34 152 34 118 Z"
          fill="rgba(18,4,32,0.62)" stroke="${metal}" stroke-width="4.4" stroke-linejoin="round"/>
        <path d="M46 66 L100 44 L154 66 L154 116 C154 144 132 161 100 173 C68 161 46 144 46 116 Z"
          fill="none" stroke="${a}" stroke-width="1.7" opacity="0.8"/>
        <path d="M58 96 L52 58 L80 78 L100 50 L120 78 L148 58 L142 96 Z" fill="${or}" stroke="${sombre}" stroke-width="2" stroke-linejoin="round"/>
        <circle cx="52" cy="52" r="6" fill="${or}" stroke="${sombre}" stroke-width="1.6"/>
        <circle cx="100" cy="44" r="7" fill="${or}" stroke="${sombre}" stroke-width="1.6"/>
        <circle cx="148" cy="52" r="6" fill="${or}" stroke="${sombre}" stroke-width="1.6"/>
        <rect x="58" y="96" width="84" height="9" rx="3" fill="${or}" stroke="${sombre}" stroke-width="1.8"/>
        ${ballon(100, 138, 30, metal, sombre)}`;
      break;
    }
    case "flamme": {
      // L en ruban de flamme rouge/orange, ballon en point.
      corps = `<path d="M66 22 C58 66 58 112 70 148 C74 162 86 170 102 170 L152 170 C164 170 170 158 162 150 C150 138 128 136 108 140 C96 143 90 136 90 122 C90 88 96 52 108 28 C112 18 104 10 94 13 C80 17 69 14 66 22 Z"
          fill="${metal}" stroke="${sombre}" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M80 34 C74 72 74 112 82 142" fill="none" stroke="#ffffff" stroke-opacity="0.65" stroke-width="5" stroke-linecap="round"/>
        ${ballon(140, 62, 30, or, sombre)}`;
      break;
    }
    case "bouclier": {
      // Bouclier rayé bleu/vert, étoile et lettre A.
      corps = `<defs><clipPath id="b${uid}"><path d="M100 16 L164 38 L164 104 C164 146 138 172 100 188 C62 172 36 146 36 104 L36 38 Z"/></clipPath></defs>
        <g clip-path="url(#b${uid})">
          <rect x="36" y="16" width="128" height="172" fill="rgba(4,16,40,0.78)"/>
          <rect x="62" y="16" width="17" height="172" fill="${a}" opacity="0.85"/>
          <rect x="96" y="16" width="17" height="172" fill="#f4f7ff" opacity="0.92"/>
          <rect x="130" y="16" width="17" height="172" fill="${b}" opacity="0.85"/>
          <path d="M36 188 L164 60 L164 188 Z" fill="#000000" opacity="0.3"/>
        </g>
        <path d="M100 16 L164 38 L164 104 C164 146 138 172 100 188 C62 172 36 146 36 104 L36 38 Z"
          fill="none" stroke="${or}" stroke-width="4.4" stroke-linejoin="round"/>
        ${etoile(100, 66, 17, `fill="${or}" stroke="${sombre}" stroke-width="1.6"`)}
        <path d="M74 158 L100 96 L126 158 M85 136 L115 136" fill="none" stroke="#ffffff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M74 158 L100 96 L126 158 M85 136 L115 136" fill="none" stroke="${sombre}" stroke-width="12.5" stroke-linecap="round" stroke-linejoin="round" opacity="0.35" transform="translate(0 3)"/>`;
      break;
    }
    case "sprint": {
      // Joueur en sprint abstrait sur ruban diagonal rouge.
      corps = `<path d="M14 168 L186 44 L186 92 L44 190 Z" fill="${metal}" opacity="0.9"/>
        <path d="M14 168 L186 44" stroke="#ffffff" stroke-opacity="0.7" stroke-width="4"/>
        <circle cx="122" cy="40" r="15" fill="${or}" stroke="${sombre}" stroke-width="2"/>
        <path d="M116 58 C104 78 96 94 84 106 M108 72 C92 70 76 76 64 90 M112 66 C128 74 140 88 146 104
                 M84 106 C74 124 58 136 40 140 M84 106 C96 122 112 130 130 132"
          fill="none" stroke="#ffffff" stroke-width="11" stroke-linecap="round"/>
        <path d="M116 58 C104 78 96 94 84 106 M108 72 C92 70 76 76 64 90 M112 66 C128 74 140 88 146 104
                 M84 106 C74 124 58 136 40 140 M84 106 C96 122 112 130 130 132"
          fill="none" stroke="${sombre}" stroke-width="13" stroke-linecap="round" opacity="0.3" transform="translate(0 4)"/>
        ${ballon(152, 148, 26, or, sombre)}`;
      break;
    }
    case "orbites": {
      // Coupe en orbite : anneaux inclinés et étoiles (jeudis européens).
      corps = `<ellipse cx="100" cy="104" rx="88" ry="34" transform="rotate(-18 100 104)" fill="none" stroke="${a}" stroke-width="4" opacity="0.9"/>
        <ellipse cx="100" cy="104" rx="88" ry="34" transform="rotate(24 100 104)" fill="none" stroke="${b}" stroke-width="2.6" opacity="0.75"/>
        ${coupe(100, 98, 1.25, metal, sombre)}
        ${etoile(28, 52, 11, `fill="${or}" stroke="${sombre}" stroke-width="1.2"`)}
        ${etoile(174, 140, 10, `fill="${or}" stroke="${sombre}" stroke-width="1.2"`)}
        ${etoile(166, 40, 8, `fill="#ffffff" opacity="0.9"`)}`;
      break;
    }
    case "anneaux": {
      // Arcs concentriques verts autour du ballon (Conférence / Euro).
      let arcs = "";
      const rayons = [86, 70, 54];
      rayons.forEach((r, i) => {
        arcs += `<path d="M${100 - r} 128 A${r} ${r} 0 0 1 ${100 + r} 128" fill="none"
          stroke="${i % 2 ? b : a}" stroke-width="${i === 0 ? 7 : 5}" stroke-linecap="round" opacity="${0.95 - i * 0.14}"/>`;
      });
      corps = `${arcs}${ballon(100, 128, 40, metal, sombre)}
        ${etoile(100, 34, 13, `fill="${or}" stroke="${sombre}" stroke-width="1.4"`)}`;
      break;
    }
    case "globe": {
      // Sphère terrestre portée par deux bras, socle (Coupe du Monde).
      corps = `<circle cx="100" cy="76" r="52" fill="${metal}" stroke="${sombre}" stroke-width="2.6"/>
        <ellipse cx="100" cy="76" rx="24" ry="52" fill="none" stroke="${sombre}" stroke-width="2.2" opacity="0.55"/>
        <ellipse cx="100" cy="76" rx="52" ry="19" fill="none" stroke="${sombre}" stroke-width="2.2" opacity="0.55"/>
        <path d="M52 58 C76 44 124 44 148 58 M52 96 C76 110 124 110 148 96" fill="none" stroke="${sombre}" stroke-width="2" opacity="0.45"/>
        <ellipse cx="78" cy="50" rx="20" ry="10" transform="rotate(-30 78 50)" fill="#ffffff" opacity="0.55"/>
        <path d="M56 112 C60 146 78 164 100 170 C82 172 58 156 50 128 C46 114 50 102 58 94 C56 100 55 106 56 112 Z" fill="${or}" stroke="${sombre}" stroke-width="2"/>
        <path d="M144 112 C140 146 122 164 100 170 C118 172 142 156 150 128 C154 114 150 102 142 94 C144 100 145 106 144 112 Z" fill="${or}" stroke="${sombre}" stroke-width="2"/>
        <rect x="76" y="172" width="48" height="12" rx="3" fill="${or}" stroke="${sombre}" stroke-width="2"/>`;
      break;
    }
    case "continent": {
      const c = CONTINENTS[design.continent ?? "afrique"];
      corps = `<g transform="translate(14 8) scale(4.3)">
          <path d="${c.d}" fill="${metal}" stroke="${sombre}" stroke-width="0.7" stroke-linejoin="round"/>
          ${c.extra ? `<path d="${c.extra}" fill="${metal}" stroke="${sombre}" stroke-width="0.7" stroke-linejoin="round"/>` : ""}
        </g>${coupe(100, 118, 0.92, or, sombre)}`;
      break;
    }
    case "laurier-etoile": {
      corps = `${laurier(or, sombre)}
        ${etoile(100, 96, 52, `fill="${metal}" stroke="${sombre}" stroke-width="2.4" stroke-linejoin="round"`)}
        ${etoile(100, 96, 30, `fill="rgba(10,6,0,0.28)"`)}
        <ellipse cx="82" cy="72" rx="16" ry="8" transform="rotate(-32 82 72)" fill="#ffffff" opacity="0.5"/>`;
      break;
    }
    case "carte-signee": {
      corps = `<g transform="rotate(-7 100 100)">
          <rect x="52" y="18" width="96" height="164" rx="12" fill="rgba(8,5,14,0.78)" stroke="${or}" stroke-width="4"/>
          <rect x="63" y="29" width="74" height="142" rx="8" fill="none" stroke="${a}" stroke-width="1.8" opacity="0.8"/>
          ${etoile(100, 76, 30, `fill="${metal}" stroke="${sombre}" stroke-width="2" stroke-linejoin="round"`)}
          <path d="M66 140 c12 -18 20 6 32 -10 c9 -12 16 4 26 -6 c7 -7 12 2 16 -3" fill="none"
            stroke="#f6e27a" stroke-width="4.4" stroke-linecap="round"/>
        </g>
        <path d="M158 128 L128 178 L116 182 L121 170 L150 118 Z" fill="${or}" stroke="${sombre}" stroke-width="2" stroke-linejoin="round"/>`;
      break;
    }
    case "tactique": {
      corps = `<rect x="44" y="30" width="112" height="148" rx="10" fill="rgba(6,14,16,0.8)" stroke="${or}" stroke-width="4"/>
        <rect x="78" y="16" width="44" height="22" rx="7" fill="${or}" stroke="${sombre}" stroke-width="2"/>
        <rect x="58" y="52" width="84" height="108" fill="rgba(18,52,34,0.85)" stroke="#f7ecd2" stroke-opacity="0.8" stroke-width="2.4"/>
        <path d="M58 106 h84 M80 52 v20 h40 v-20 M80 160 v-20 h40 v20" fill="none" stroke="#f7ecd2" stroke-opacity="0.75" stroke-width="2.2"/>
        <circle cx="100" cy="106" r="13" fill="none" stroke="#f7ecd2" stroke-opacity="0.75" stroke-width="2.2"/>
        ${[[74, 72], [100, 64], [126, 72], [82, 132], [118, 132]].map(([x, y]) =>
          `<circle cx="${x}" cy="${y}" r="7" fill="${metal}" stroke="${sombre}" stroke-width="1.6"/>`).join("")}
        <path d="M86 124 C96 112 108 104 122 102" fill="none" stroke="#f6e27a" stroke-width="3.4" stroke-dasharray="7 5" stroke-linecap="round"/>
        <polygon points="122,96 124,108 112,104" fill="#f6e27a"/>`;
      break;
    }
    case "stade": {
      corps = `<path d="M18 84 C44 52 156 52 182 84 C156 100 44 100 18 84 Z" fill="${metal}" stroke="${sombre}" stroke-width="2.4"/>
        <path d="M18 84 L18 132 C44 160 156 160 182 132 L182 84 C156 100 44 100 18 84 Z" fill="rgba(8,10,18,0.82)" stroke="${a}" stroke-width="2.6"/>
        <path d="M18 102 C44 118 156 118 182 102 M18 120 C44 136 156 136 182 120 M18 138 C44 154 156 154 182 138"
          fill="none" stroke="${a}" stroke-width="2.4" opacity="0.75"/>
        <ellipse cx="100" cy="82" rx="58" ry="14" fill="rgba(18,52,34,0.95)" stroke="#f6e27a" stroke-width="2.4"/>
        <ellipse cx="100" cy="82" rx="19" ry="5" fill="none" stroke="#f7ecd2" stroke-width="2"/>
        <path d="M34 30 h26 M140 30 h26 M47 30 v22 M153 30 v22" stroke="#f6e27a" stroke-width="4" stroke-linecap="round"/>
        ${[38, 47, 56, 144, 153, 162].map(x => `<circle cx="${x}" cy="40" r="4" fill="#fff3c4"/>`).join("")}`;
      break;
    }
    case "sphère-or": {
      corps = `${ballon(100, 88, 62, or, sombre)}
        <path d="M64 146 h72 l8 18 h-88 Z" fill="${or}" stroke="${sombre}" stroke-width="2.2" stroke-linejoin="round"/>
        <rect x="52" y="164" width="96" height="13" rx="4" fill="${or}" stroke="${sombre}" stroke-width="2.2"/>
        ${etoile(168, 36, 11, `fill="#fff3c4" stroke="${sombre}" stroke-width="1.2"`)}
        ${etoile(30, 58, 8, `fill="#ffffff" opacity="0.9"`)}`;
      break;
    }
    default:
      corps = `${laurier(or, sombre)}${ballon(100, 98, 44, metal, sombre)}`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 200 200" role="img" aria-label="Emblème ${design.nom}">${defs}${halo}${corps}</svg>`;
}

// Data URI pour la texture canvas du sachet 3D (même dessin que le DOM).
export const emblemePackUrl = (design: DesignPack): string =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgEmblemePack(design, "3d"))}`;
