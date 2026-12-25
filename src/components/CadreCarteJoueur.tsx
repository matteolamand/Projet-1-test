import { useId } from "react";

/**
 * Cadre de la carte joueur — ÉTAPE 1 du prompt de Matteo (2026-12-25),
 * corrigé selon ses 6 points : double contour or métallique, relief
 * biseauté, encoches, drapeau flag-icons officiel, Outfit/Oswald,
 * traits nets sans grain. Un seul SVG (viewBox 0 0 500 700, ratio 5:7),
 * intérieur volontairement vide : images et effets à l'étape 2, après
 * validation. Couleurs et code pays paramétrables par joueur/club.
 */
export type CadreCarteJoueurProps = {
  numero?: number | string;
  logoClub?: string;
  /** Code pays ISO2 minuscule ou majuscule pour flag-icons (pt, fr…). */
  pays?: string;
  poste?: string;
  prenom?: string;
  nom?: string;
  /** Ton principal des panneaux (bleu nuit PSG par défaut). */
  couleurCadre?: string;
  /** Ton secondaire des panneaux / trapèze du poste. */
  couleurCadre2?: string;
};

/** SVG officiel de la bibliothèque flag-icons, selon le code pays. */
function sourceDrapeau(pays?: string): string | undefined {
  const code = (pays ?? "pt").toLowerCase();
  try {
    // Contexte webpack : le code pays reste une variable par joueur.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mod = require(`flag-icons/flags/4x3/${code}.svg`);
    const img = mod?.default ?? mod;
    return typeof img === "string" ? img : img?.src;
  } catch {
    return undefined;
  }
}

export default function CadreCarteJoueur({
  numero = 25,
  logoClub,
  pays = "pt",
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
  const relief = `relief-${uid}`;
  const reliefD = `reliefd-${uid}`;
  const clipDrapeau = `drapeau-${uid}`;
  const ombreTexte = { filter: "drop-shadow(0 2px 2px rgba(0,0,0,0.65))" } as const;
  const drapeau = sourceDrapeau(pays);

  // Fines rayures verticales or, au-dessus et en dessous des panneaux
  // latéraux (37 % → 61 % de la hauteur = y 259 → 427).
  const rayures = (x0: number) =>
    [0, 7, 14, 21].map((d) => (
      <g key={d} stroke="#C9A24A" strokeWidth="1.6" opacity="0.9">
        <line x1={x0 + d} y1="96" x2={x0 + d} y2="232" />
        <line x1={x0 + d} y1="454" x2={x0 + d} y2="548" />
      </g>
    ));

  // Panneau médian en pointe : double contour or (extérieur 2,5,
  // intérieur 1, espacés de 5 unités), relief biseauté, facettes
  // au-dessus et en dessous qui l'emboîtent dans le cadre.
  const panneauMedian = (cote: "gauche" | "droite") => {
    const g = cote === "gauche";
    const outer = g
      ? "14,259 72,282 94,343 72,404 14,427"
      : "486,259 428,282 406,343 428,404 486,427";
    const inner = g
      ? "19,266 71,287 87,343 71,399 19,420"
      : "481,266 429,287 413,343 429,399 481,420";
    const facetteHaut = g
      ? "14,232 60,244 72,282 14,259"
      : "486,232 440,244 428,282 486,259";
    const facetteBas = g
      ? "14,427 72,404 60,442 14,454"
      : "486,427 428,404 440,442 486,454";
    const areteHaute = g ? "19,266 71,287 87,343" : "481,266 429,287 413,343";
    return (
      <g key={cote}>
        {/* Facettes biseautées d'emboîtement */}
        <polygon points={facetteHaut} fill={couleurCadre} stroke={`url(#${or})`} strokeWidth="1" />
        <polygon points={facetteBas} fill={couleurCadre} stroke={`url(#${or})`} strokeWidth="1" />
        {/* Corps en relief : dégradé clair au centre, ombre vers l'intérieur */}
        <polygon
          points={outer}
          fill={`url(#${g ? relief : reliefD})`}
          stroke={`url(#${or})`}
          strokeWidth="2.5"
          style={{ filter: `drop-shadow(${g ? 5 : -5}px 3px 4px rgba(0,0,0,0.55))` }}
        />
        <polygon points={inner} fill="none" stroke={`url(#${or})`} strokeWidth="1" />
        {/* Fin reflet sur l'arête haute */}
        <polyline points={areteHaute} fill="none" stroke="#FFF6D8" strokeWidth="1.4" opacity="0.75" />
      </g>
    );
  };

  return (
    <svg
      viewBox="0 0 500 700"
      role="img"
      aria-label={`Cadre de carte ${prenom} ${nom}, numéro ${numero}, poste ${poste}`}
      style={{ display: "block", width: "100%", height: "auto" }}
    >
      <defs>
        {/* Dégradé or métallique (point 1 de Matteo) */}
        <linearGradient id={or} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8A6A24" />
          <stop offset="0.28" stopColor="#F6E3A1" />
          <stop offset="0.52" stopColor="#C9A24A" />
          <stop offset="0.76" stopColor="#FFF1BF" />
          <stop offset="1" stopColor="#8A6A24" />
        </linearGradient>
        <linearGradient id={panneau} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={couleurCadre2} />
          <stop offset="1" stopColor={couleurCadre} />
        </linearGradient>
        <linearGradient id={panneau2} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={couleurCadre} />
          <stop offset="1" stopColor={couleurCadre2} />
        </linearGradient>
        {/* Relief biseauté : bleu plus clair au centre du panneau */}
        <linearGradient id={relief} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={couleurCadre} />
          <stop offset="0.55" stopColor={couleurCadre2} />
          <stop offset="1" stopColor={couleurCadre} />
        </linearGradient>
        <linearGradient id={reliefD} x1="1" y1="0" x2="0" y2="0">
          <stop offset="0" stopColor={couleurCadre} />
          <stop offset="0.55" stopColor={couleurCadre2} />
          <stop offset="1" stopColor={couleurCadre} />
        </linearGradient>
        {/* Hexagone intérieur du drapeau (marge bleu nuit autour) */}
        <clipPath id={clipDrapeau}>
          <polygon points="214,37 286,37 296,47 286,57 214,57 204,47" />
        </clipPath>
      </defs>

      {/* Intérieur vide (étape 2 : fond, portrait, explosion, action) */}
      <rect x="0" y="0" width="500" height="700" rx="36" fill="#07070A" />

      {/* Panneaux du cadre, formes anguleuses en biseau */}
      <g stroke={`url(#${or})`} strokeWidth="2">
        {/* Haut, avec encoche autour de l'hexagone du drapeau */}
        <polygon
          points="36,14 464,14 486,36 486,74 452,74 428,52 328,52 316,76 184,76 172,52 72,52 48,74 14,74 14,36"
          fill={`url(#${panneau})`}
        />
        {/* Colonnes latérales */}
        <polygon points="14,74 48,74 60,96 60,590 48,612 14,612" fill={`url(#${panneau2})`} />
        <polygon points="486,74 452,74 440,96 440,590 452,612 486,612" fill={`url(#${panneau2})`} />
        {/* Bas (bandeau du nom) */}
        <polygon points="14,612 48,612 72,590 428,590 452,612 486,612 486,664 464,686 36,686 14,664" fill={`url(#${panneau})`} />
      </g>

      {/* Rayures verticales or au-dessus / en dessous des panneaux */}
      {rayures(26)}
      {rayures(453)}

      {/* Panneaux médians en pointe (37 % → 61 %) : numéro / club */}
      {panneauMedian("gauche")}
      {panneauMedian("droite")}

      {/* Bord extérieur noir + double liseré or, traits nets sans grain */}
      <g fill="none">
        <rect x="5" y="5" width="490" height="690" rx="33" stroke="#000000" strokeWidth="9" />
        <rect x="11" y="11" width="478" height="678" rx="29" stroke={`url(#${or})`} strokeWidth="2.4" />
        <rect x="19" y="19" width="462" height="662" rx="24" stroke={`url(#${or})`} strokeWidth="1.2" opacity="0.85" />
      </g>

      {/* Drapeau : hexagone double contour or, marge bleu nuit, flag-icons */}
      <g>
        <polygon
          points="200,26 300,26 320,47 300,68 200,68 180,47"
          fill={couleurCadre}
          stroke={`url(#${or})`}
          strokeWidth="2.5"
        />
        <polygon
          points="205,31 295,31 311,47 295,63 205,63 189,47"
          fill={couleurCadre}
          stroke={`url(#${or})`}
          strokeWidth="1"
        />
        {drapeau && (
          <image
            href={drapeau}
            x="188"
            y="0.5"
            width="124"
            height="93"
            clipPath={`url(#${clipDrapeau})`}
          />
        )}
      </g>

      {/* Numéro à gauche (Oswald 600), logo du club à droite */}
      <text
        x="50"
        y="362"
        textAnchor="middle"
        fill="#FFFFFF"
        fontFamily="var(--font-oswald), 'Arial Narrow', sans-serif"
        fontSize="52"
        fontWeight="600"
        style={ombreTexte}
      >
        {numero}
      </text>
      {logoClub && <image href={logoClub} x="428" y="318" width="52" height="52" />}

      {/* Poste : encoche du bandeau bas, pans coupés prolongés en or */}
      <g>
        <polyline points="104,598 172,598" fill="none" stroke="#C9A24A" strokeWidth="2" />
        <polyline points="328,598 396,598" fill="none" stroke="#C9A24A" strokeWidth="2" />
        <polygon
          points="196,556 304,556 328,598 172,598"
          fill={`url(#${relief})`}
          stroke={`url(#${or})`}
          strokeWidth="2.5"
          style={{ filter: "drop-shadow(0 4px 4px rgba(0,0,0,0.55))" }}
        />
        <polygon
          points="201,561 299,561 319,593 181,593"
          fill="none"
          stroke={`url(#${or})`}
          strokeWidth="1"
        />
        <polyline points="201,561 299,561" fill="none" stroke="#FFF6D8" strokeWidth="1.4" opacity="0.75" />
        <text
          x="250"
          y="588"
          textAnchor="middle"
          fill="#FFFFFF"
          fontFamily="var(--font-outfit), Arial, sans-serif"
          fontSize="28"
          fontWeight="700"
          letterSpacing="4"
          style={ombreTexte}
        >
          {poste}
        </text>
      </g>

      {/* Nom centré (Outfit 500 / 800), sans ligne club · pays */}
      <text
        x="250"
        y="648"
        textAnchor="middle"
        fill="#FFFFFF"
        fontFamily="var(--font-outfit), Arial, sans-serif"
        fontSize="42"
        style={ombreTexte}
      >
        <tspan fontWeight="500">{prenom} </tspan>
        <tspan fontWeight="800">{nom}</tspan>
      </text>
    </svg>
  );
}
