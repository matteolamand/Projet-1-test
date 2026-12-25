import { useId } from "react";

/**
 * Cadre de la carte joueur — ÉTAPE 1 du prompt de Matteo (2026-12-25).
 * Un seul SVG (viewBox 0 0 500 700, ratio 5:7), intérieur volontairement
 * vide (fond noir #07070A) : les images et effets arrivent à l'étape 2,
 * après validation du cadre. Couleurs paramétrables par club.
 */
export type CadreCarteJoueurProps = {
  numero?: number | string;
  logoClub?: string;
  /** Code pays ISO2 pour le drapeau de l'hexagone (PT, FR…). */
  pays?: string;
  poste?: string;
  prenom?: string;
  nom?: string;
  /** Ton principal des panneaux (bleu nuit PSG par défaut). */
  couleurCadre?: string;
  /** Ton secondaire des panneaux / trapèze du poste. */
  couleurCadre2?: string;
};

function Drapeau({ pays, clipId }: { pays?: string; clipId: string }) {
  // Hexagone haut centre : 40 % → 60 % de la largeur (x 200 → 300).
  const hex = "200,26 300,26 320,47 300,68 200,68 180,47";
  return (
    <g>
      <clipPath id={clipId}>
        <polygon points={hex} />
      </clipPath>
      <g clipPath={`url(#${clipId})`}>
        {pays === "PT" ? (
          <>
            <rect x="180" y="26" width="56" height="42" fill="#046A38" />
            <rect x="236" y="26" width="84" height="42" fill="#DA291C" />
            <circle cx="236" cy="47" r="11" fill="#FFE900" />
            <circle cx="236" cy="47" r="6.5" fill="#DA291C" />
            <rect x="232.5" y="42" width="7" height="10" rx="2" fill="#FFFFFF" />
          </>
        ) : pays === "FR" ? (
          <>
            <rect x="180" y="26" width="47" height="42" fill="#0055A4" />
            <rect x="227" y="26" width="46" height="42" fill="#FFFFFF" />
            <rect x="273" y="26" width="47" height="42" fill="#EF4135" />
          </>
        ) : (
          <rect x="180" y="26" width="140" height="42" fill="#111111" />
        )}
      </g>
      <polygon points={hex} fill="none" stroke="#E8C97A" strokeWidth="2.5" />
    </g>
  );
}

export default function CadreCarteJoueur({
  numero = 25,
  logoClub,
  pays = "PT",
  poste = "LB",
  prenom = "Nuno",
  nom = "MENDES",
  couleurCadre = "#0E2244",
  couleurCadre2 = "#123A66",
}: CadreCarteJoueurProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const or = `or-${uid}`;
  const panneau = `panneau-${uid}`;
  const panneau2 = `panneau2-${uid}`;
  const grain = `grain-${uid}`;
  const clipDrapeau = `drapeau-${uid}`;

  // Fines rayures verticales or, au-dessus et en dessous des panneaux
  // latéraux (37 % → 61 % de la hauteur = y 259 → 427).
  const rayures = (x0: number) =>
    [0, 7, 14, 21].map((d) => (
      <g key={d} stroke="#C9A24A" strokeWidth="1.6" opacity="0.85">
        <line x1={x0 + d} y1="96" x2={x0 + d} y2="238" />
        <line x1={x0 + d} y1="448" x2={x0 + d} y2="548" />
      </g>
    ));

  return (
    <svg
      viewBox="0 0 500 700"
      role="img"
      aria-label={`Cadre de carte ${prenom} ${nom}, numéro ${numero}, poste ${poste}`}
      style={{ display: "block", width: "100%", height: "auto" }}
    >
      <defs>
        <linearGradient id={or} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#C9A24A" />
          <stop offset="0.5" stopColor="#F1D78A" />
          <stop offset="1" stopColor="#C9A24A" />
        </linearGradient>
        <linearGradient id={panneau} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={couleurCadre2} />
          <stop offset="1" stopColor={couleurCadre} />
        </linearGradient>
        <linearGradient id={panneau2} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={couleurCadre} />
          <stop offset="1" stopColor={couleurCadre2} />
        </linearGradient>
        {/* Liseré or légèrement granuleux */}
        <filter id={grain} x="-2%" y="-2%" width="104%" height="104%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="bruit" />
          <feDisplacementMap in="SourceGraphic" in2="bruit" scale="1.6" />
        </filter>
      </defs>

      {/* Intérieur vide (étape 2 : fond, portrait, explosion, action) */}
      <rect x="0" y="0" width="500" height="700" rx="36" fill="#07070A" />

      {/* Panneaux du cadre, formes anguleuses en biseau */}
      <g stroke={`url(#${or})`} strokeWidth="2">
        {/* Haut */}
        <polygon points="36,14 464,14 486,36 486,74 452,74 428,52 72,52 48,74 14,74 14,36" fill={`url(#${panneau})`} />
        {/* Colonnes latérales */}
        <polygon points="14,74 48,74 60,96 60,590 48,612 14,612" fill={`url(#${panneau2})`} />
        <polygon points="486,74 452,74 440,96 440,590 452,612 486,612" fill={`url(#${panneau2})`} />
        {/* Bas (bandeau du nom) */}
        <polygon points="14,612 48,612 72,590 428,590 452,612 486,612 486,664 464,686 36,686 14,664" fill={`url(#${panneau})`} />
        {/* Panneaux médians en pointe vers l'intérieur (37 % → 61 %) */}
        <polygon points="14,259 72,282 94,343 72,404 14,427" fill={`url(#${panneau})`} />
        <polygon points="486,259 428,282 406,343 428,404 486,427" fill={`url(#${panneau})`} />
      </g>

      {/* Rayures verticales or au-dessus / en dessous des panneaux */}
      {rayures(26)}
      {rayures(453)}

      {/* Bord extérieur noir + double liseré or fin granuleux */}
      <g filter={`url(#${grain})`} fill="none">
        <rect x="5" y="5" width="490" height="690" rx="33" stroke="#000000" strokeWidth="9" />
        <rect x="11" y="11" width="478" height="678" rx="29" stroke={`url(#${or})`} strokeWidth="2.4" />
        <rect x="19" y="19" width="462" height="662" rx="24" stroke={`url(#${or})`} strokeWidth="1.2" opacity="0.8" />
      </g>

      {/* Drapeau, hexagone haut centre */}
      <Drapeau pays={pays} clipId={clipDrapeau} />

      {/* Numéro à gauche, logo du club à droite */}
      <text
        x="50"
        y="362"
        textAnchor="middle"
        fill="#FFFFFF"
        fontFamily="'Arial Narrow', 'Helvetica Neue Condensed', Arial, sans-serif"
        fontSize="52"
        fontWeight="800"
        letterSpacing="-1"
      >
        {numero}
      </text>
      {logoClub && <image href={logoClub} x="428" y="318" width="52" height="52" />}

      {/* Poste en trapèze bleu foncé, juste au-dessus du nom */}
      <polygon points="196,556 304,556 328,598 172,598" fill={couleurCadre} stroke={`url(#${or})`} strokeWidth="2" />
      <text
        x="250"
        y="588"
        textAnchor="middle"
        fill="#FFFFFF"
        fontFamily="'Arial Narrow', Arial, sans-serif"
        fontSize="30"
        fontWeight="800"
        letterSpacing="3"
      >
        {poste}
      </text>

      {/* Nom centré, sans ligne club · pays */}
      <text
        x="250"
        y="648"
        textAnchor="middle"
        fill="#FFFFFF"
        fontFamily="Arial, Helvetica, sans-serif"
        fontSize="42"
      >
        <tspan fontWeight="600">{prenom} </tspan>
        <tspan fontWeight="900">{nom}</tspan>
      </text>
    </svg>
  );
}
