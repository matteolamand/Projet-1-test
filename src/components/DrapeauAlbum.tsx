"use client";

// Drapeau d'album (prompt Matteo, section 3) : remplace l'icône au trait
// sur les tuiles de la page Albums et en haut de chaque page d'album.
// Drapeaux flag-icons (SVG, licence MIT, déjà installé — eu et gb-eng
// vérifiés présents), même taille (40×30, ratio 4:3) et mêmes coins
// arrondis partout, y compris pour le globe et les continents dessinés
// au trait. Album « Bientôt » : drapeau légèrement grisé.
// Albums sans drapeau : emblèmes gravés noir/or détaillés (Matteo 2026-12-30).
// Icônes, Coachs et Stars signées gardent leur icône au trait, dans la
// même boîte, pour que toutes les tuiles restent alignées.
import { useId } from "react";
import fr from "flag-icons/flags/4x3/fr.svg";
import gbEng from "flag-icons/flags/4x3/gb-eng.svg";
import gbSct from "flag-icons/flags/4x3/gb-sct.svg";
import gbWls from "flag-icons/flags/4x3/gb-wls.svg";
import es from "flag-icons/flags/4x3/es.svg";
import it from "flag-icons/flags/4x3/it.svg";
import de from "flag-icons/flags/4x3/de.svg";
import eu from "flag-icons/flags/4x3/eu.svg";
import nl from "flag-icons/flags/4x3/nl.svg";
import pt from "flag-icons/flags/4x3/pt.svg";
import be from "flag-icons/flags/4x3/be.svg";
import tr from "flag-icons/flags/4x3/tr.svg";
import at from "flag-icons/flags/4x3/at.svg";
import ch from "flag-icons/flags/4x3/ch.svg";
import gr from "flag-icons/flags/4x3/gr.svg";
import dk from "flag-icons/flags/4x3/dk.svg";
import se from "flag-icons/flags/4x3/se.svg";
import no from "flag-icons/flags/4x3/no.svg";
import pl from "flag-icons/flags/4x3/pl.svg";
import cz from "flag-icons/flags/4x3/cz.svg";
import hr from "flag-icons/flags/4x3/hr.svg";
import ua from "flag-icons/flags/4x3/ua.svg";
import us from "flag-icons/flags/4x3/us.svg";
import mx from "flag-icons/flags/4x3/mx.svg";
import br from "flag-icons/flags/4x3/br.svg";
import ar from "flag-icons/flags/4x3/ar.svg";

type ImageSvg = { src: string };
const url = (img: ImageSvg | string) => (typeof img === "string" ? img : img.src);

// Table du prompt + autres championnats : drapeau de leur pays.
const DRAPEAUX: Record<string, ImageSvg | string> = {
  "ligue-1": fr, "ligue-2": fr, "national": fr, "coupe-de-france": fr,
  "premier-league": gbEng, "championship": gbEng, "fa-cup": gbEng,
  "premiership-ecosse": gbSct, "ecosse": gbSct, "pays-de-galles": gbWls,
  "liga": es, "la-liga": es, "segunda-division": es, "copa-del-rey": es,
  "serie-a": it, "serie-b": it, "coppa-italia": it,
  "bundesliga": de, "bundesliga-2": de,
  "ligue-des-champions": eu, "ligue-europa": eu, "ligue-conference": eu,
  "euro": eu, "ligue-des-nations": eu,
  "eredivisie": nl, "primeira-liga": pt, "pro-league": be, "jupiler-pro-league": be,
  "super-lig": tr, "autriche": at, "suisse": ch, "super-league-suisse": ch,
  "grece": gr, "danemark": dk, "suede": se, "norvege": no, "pologne": pl,
  "tchequie": cz, "croatie": hr, "ukraine": ua,
  "mls": us, "liga-mx": mx, "brasileirao": br, "argentine": ar,
};

const BOITE = "block h-[30px] w-10 shrink-0 overflow-hidden rounded-md ring-1 ring-white/25";

type Embleme = "coupe-du-monde" | "can" | "copa-america" | "stades" | "ballon-dor" | "icones" | "coachs" | "stars-signees" | "album";

// Emblème premium gravé : plaque noire profonde, métal doré en dégradés,
// reflets et ombres portées — aucun trait enfantin, aucun emoji.
function EmblemePremium({ forme }: { forme: Embleme }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const or = `or${uid}`, orClair = `orc${uid}`, plaque = `pl${uid}`, ombre = `om${uid}`;
  const metal = { fill: `url(#${or})`, stroke: "#5c430d", strokeWidth: 0.55, strokeLinejoin: "round" as const };
  const grave = { fill: "none", stroke: "#3d2c07", strokeWidth: 0.55, strokeLinecap: "round" as const, opacity: 0.75 };
  const reflet = { fill: `url(#${orClair})`, opacity: 0.85 };
  return (
    <svg viewBox="0 0 40 30" className="block h-[42px] w-14 shrink-0 overflow-hidden rounded-lg ring-1 ring-[#d4af37]/40" aria-hidden>
      <defs>
        <radialGradient id={plaque} cx="50%" cy="32%" r="85%">
          <stop offset="0%" stopColor="#54431d" /><stop offset="55%" stopColor="#211a0d" /><stop offset="100%" stopColor="#060504" />
        </radialGradient>
        <linearGradient id={or} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff3c4" /><stop offset="28%" stopColor="#e9c766" />
          <stop offset="55%" stopColor="#a97e22" /><stop offset="78%" stopColor="#f6e27a" /><stop offset="100%" stopColor="#7c5a12" />
        </linearGradient>
        <linearGradient id={orClair} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" /><stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <filter id={ombre} x="-30%" y="-30%" width="160%" height="170%">
          <feDropShadow dx="0" dy="1.1" stdDeviation="0.9" floodColor="#000" floodOpacity="0.75" />
        </filter>
      </defs>
      <rect width="40" height="30" fill={`url(#${plaque})`} />
      <rect x="1.1" y="1.1" width="37.8" height="27.8" rx="4.6" fill="none" stroke="#d4af37" strokeOpacity="0.5" strokeWidth="0.7" />
      <ellipse cx="20" cy="26.4" rx="11" ry="1.7" fill="#000" opacity="0.55" />
      <g filter={`url(#${ombre})`}>
        {forme === "coupe-du-monde" && (<>
          {/* sphère terrestre portée par deux bras courbes, socle */}
          <circle cx="20" cy="10.6" r="6.4" {...metal} />
          <path d="M15.2 6.8c1.8-1.5 4.4-1.7 6-.6-.6 1.4-2 2-3.5 1.9-1.4-.1-2.4.7-2.9 1.8-1.2-.8-1-2.2.4-3.1Z" fill="#6d5210" opacity="0.85" />
          <path d="M21.8 10.2c1.5-.5 3.2.3 3.7 1.7-.9 1-2.4 1.3-3.6.7-1 .9-1.2 2.2-.6 3.4-1.5-.4-2.2-1.9-1.7-3.3.4-1.2 1.2-2.1 2.2-2.5Z" fill="#6d5210" opacity="0.8" />
          <ellipse cx="17.6" cy="7.4" rx="2.7" ry="1.5" transform="rotate(-28 17.6 7.4)" {...reflet} />
          <path d="M13.4 13.8c.4 4.3 2.7 7 6.6 8.2-4.9.2-8.3-2.7-8.9-7.2-.2-1.8.5-3.4 1.7-4.7-.1 1.4.1 2.7.6 3.7Z" {...metal} />
          <path d="M26.6 13.8c-.4 4.3-2.7 7-6.6 8.2 4.9.2 8.3-2.7 8.9-7.2.2-1.8-.5-3.4-1.7-4.7.1 1.4-.1 2.7-.6 3.7Z" {...metal} />
          <path d="M17.4 22h5.2l.7 2.2H16.7Z" {...metal} />
          <rect x="14.6" y="24.2" width="10.8" height="1.9" rx="0.6" {...metal} />
        </>)}
        {forme === "can" && (<>
          {/* Afrique pleine, gravée, Madagascar */}
          <path d="M8.6 8.2 12.8 4.8l6.4-.6 4.6 1.2 2.2 2.8 5 2.6-3.4 2.6-2 3.4-1.8 4.8-2.6 4.6-2.4-3.4-1.7-4.4-4-1.6-3.2-2.9-2.2.2.9-3.9Z" {...metal} />
          <path d="M29.4 18.6l2 1.7-1 4.4-2-1.8Z" {...metal} />
          <path d="M10.5 9.4c4.5 1.2 9.4 1.1 14-.2M12.8 13.2c3.6.8 7.4.7 11-.3M16.4 17.4c2.4.4 4.8.2 7-.6" {...grave} />
          <ellipse cx="15" cy="6.6" rx="4.4" ry="1.3" transform="rotate(-14 15 6.6)" {...reflet} opacity="0.5" />
        </>)}
        {forme === "copa-america" && (<>
          {/* Amérique du Sud pleine, gravée */}
          <path d="M13.6 5.4 18.8 3.4l5.4 1.4 4.9 3.4 2.2 3.8-4.2 2.6-3 1.8-1.7 4.4-2.2 5.4-2-5.8-1.4-4.8-4-2.8-2.4-3.6 3.2-3.8Z" {...metal} />
          <path d="M14.6 8.2c3.8 1 7.8 1 11.6-.1M16.8 12.2c2.8.6 5.7.5 8.5-.3M18.8 16.6c1.7.3 3.4.2 5-.4" {...grave} />
          <ellipse cx="17.4" cy="5.6" rx="3.8" ry="1.1" transform="rotate(-12 17.4 5.6)" {...reflet} opacity="0.5" />
        </>)}
        {forme === "stades" && (<>
          {/* stade en perspective : gradins, toit, projecteurs, pelouse */}
          <path d="M5.5 12.2C9 8.6 14.2 6.8 20 6.8s11 1.8 14.5 5.4c-3.5 2-8.7 3-14.5 3s-11-1-14.5-3Z" {...metal} />
          <path d="M5.5 12.2v8.2c3.5 3.4 8.7 5.2 14.5 5.2s11-1.8 14.5-5.2v-8.2c-3.5 2-8.7 3-14.5 3s-11-1-14.5-3Z" fill="#241b08" stroke="#a97e22" strokeWidth="0.6" />
          <path d="M5.5 15.4c3.5 2 8.7 3 14.5 3s11-1 14.5-3M5.5 18.6c3.5 2 8.7 3 14.5 3s11-1 14.5-3M5.5 21.6c3.5 2 8.7 3 14.5 3s11-1 14.5-3" fill="none" stroke="#d4af37" strokeOpacity="0.65" strokeWidth="0.6" />
          {[9, 13.5, 18, 22.5, 27, 31].map(x => <path key={x} d={`M${x} 13.4v8.2`} stroke="#d4af37" strokeOpacity="0.4" strokeWidth="0.55" />)}
          <ellipse cx="20" cy="11.9" rx="9.6" ry="2.5" fill="#1d3a22" stroke="#f6e27a" strokeWidth="0.55" />
          <ellipse cx="20" cy="11.9" rx="3.2" ry="0.95" fill="none" stroke="#f7ecd2" strokeWidth="0.5" />
          <path d="M20 9.4v5M7.6 3.4h3.4M29 3.4h3.4M9.3 3.4v4M30.7 3.4v4" stroke="#f6e27a" strokeWidth="0.8" strokeLinecap="round" />
          {[7.9, 9.3, 10.7, 29.3, 30.7, 32.1].map(x => <circle key={x} cx={x} cy="5" r="0.62" fill="#fff3c4" />)}
        </>)}
        {forme === "ballon-dor" && (<>
          {/* sphère dorée à facettes sur socle */}
          <circle cx="20" cy="12.4" r="8.3" {...metal} />
          <path d="M20 7.2l3.4 2.5-1.3 4h-4.2l-1.3-4Z" fill="#6d5210" stroke="#3d2c07" strokeWidth="0.5" />
          <path d="M20 7.2V4.4M23.4 9.7l3.9-1.1M22.1 13.7l2.5 3.3M17.9 13.7l-2.5 3.3M16.6 9.7l-3.9-1.1" {...grave} />
          <path d="M12.2 14.6c1.6 3.4 4.4 5.6 7.8 6.1M27.8 14.6c-1.6 3.4-4.4 5.6-7.8 6.1" {...grave} opacity="0.45" />
          <ellipse cx="16.4" cy="8" rx="3" ry="1.6" transform="rotate(-32 16.4 8)" {...reflet} />
          <path d="M15.8 21.6h8.4l1 2.4H14.8Z" {...metal} />
          <rect x="13.4" y="24" width="13.2" height="2" rx="0.6" {...metal} />
        </>)}
        {forme === "icones" && (<>
          {/* étoile à facettes dans une couronne de laurier */}
          <path d="M20 3.6l2.5 5.5 6 .7-4.4 4.1 1.2 5.9L20 16.9l-5.3 2.9 1.2-5.9-4.4-4.1 6-.7Z" {...metal} />
          <path d="M20 3.6v13.3M20 16.9l-5.3 2.9M20 16.9l5.3 2.9" {...grave} opacity="0.5" />
          <ellipse cx="17.8" cy="7" rx="1.9" ry="1" transform="rotate(-30 17.8 7)" {...reflet} />
          <path d="M10.8 21.5c-2.6-3.4-3.6-7.6-2.8-12M29.2 21.5c2.6-3.4 3.6-7.6 2.8-12" fill="none" stroke="#d4af37" strokeWidth="0.8" strokeLinecap="round" />
          {[0, 1, 2, 3].map(i => (<g key={i} fill={`url(#${or})`} stroke="#5c430d" strokeWidth="0.4">
            <ellipse cx={9.4 - i * 0.35} cy={19.4 - i * 3.1} rx="2.1" ry="0.95" transform={`rotate(${-52 + i * 13} ${9.4 - i * 0.35} ${19.4 - i * 3.1})`} />
            <ellipse cx={30.6 + i * 0.35} cy={19.4 - i * 3.1} rx="2.1" ry="0.95" transform={`rotate(${52 - i * 13} ${30.6 + i * 0.35} ${19.4 - i * 3.1})`} />
          </g>))}
          <path d="M15.4 24.6h9.2" stroke="#d4af37" strokeWidth="1" strokeLinecap="round" />
        </>)}
        {forme === "coachs" && (<>
          {/* tableau tactique : pince, terrain, schéma de jeu */}
          <rect x="10.5" y="5" width="19" height="21" rx="2" fill="#1c1608" stroke="#d4af37" strokeWidth="0.8" />
          <rect x="16.4" y="2.9" width="7.2" height="3.6" rx="1.1" {...metal} />
          <rect x="13.2" y="9" width="13.6" height="14.4" fill="#17301d" stroke="#f7ecd2" strokeOpacity="0.75" strokeWidth="0.55" />
          <path d="M13.2 16.2h13.6M16.6 9v3h6.8V9M16.6 23.4v-3h6.8v3" fill="none" stroke="#f7ecd2" strokeOpacity="0.7" strokeWidth="0.5" />
          <circle cx="20" cy="16.2" r="2.1" fill="none" stroke="#f7ecd2" strokeOpacity="0.7" strokeWidth="0.5" />
          {[[16, 12], [20, 10.8], [24, 12], [17.4, 19.6], [22.6, 19.6]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.05" fill={`url(#${or})`} stroke="#5c430d" strokeWidth="0.4" />)}
          <path d="M17.6 18.4c1.6-1.8 3.4-2.7 5.6-2.8" fill="none" stroke="#f6e27a" strokeWidth="0.7" strokeDasharray="1.4 1.1" strokeLinecap="round" />
          <path d="M23.2 15.6l-.2 2-1.8-.9Z" fill="#f6e27a" />
        </>)}
        {forme === "stars-signees" && (<>
          {/* carte inclinée, étoile et signature dorée, plume */}
          <g transform="rotate(-7 19 15)">
            <rect x="11" y="3.4" width="16" height="23.2" rx="2.2" fill="#14100a" stroke="#d4af37" strokeWidth="0.85" />
            <rect x="12.7" y="5.1" width="12.6" height="19.8" rx="1.5" fill="none" stroke="#d4af37" strokeOpacity="0.45" strokeWidth="0.55" />
            <path d="M19 6.8l1.7 3.7 4 .5-3 2.8.8 4-3.5-2-3.5 2 .8-4-3-2.8 4-.5Z" {...metal} />
            <path d="M13.8 21.6c2-2.6 3.2 1.2 4.8-1.4 1.2-2 2.4.8 3.8-.6 1-.9 2 .2 2.9-.4" fill="none" stroke="#f6e27a" strokeWidth="0.95" strokeLinecap="round" />
          </g>
          <path d="M30.6 17.8 26 25.4l-1.9.6.7-2 5.8-6.2Z" {...metal} />
          <path d="M30.6 17.8l-3.4 4.6" {...grave} />
        </>)}
        {forme === "album" && (<>
          <g transform="rotate(-8 16 15)"><rect x="8.5" y="4.5" width="15" height="21" rx="2" fill="#241b08" stroke="#a97e22" strokeWidth="0.7" /></g>
          <g transform="rotate(5 22 15)">
            <rect x="14.5" y="4" width="15" height="21.5" rx="2" fill="#14100a" stroke="#d4af37" strokeWidth="0.85" />
            <path d="M22 7.4l1.8 3.9 4.2.5-3.1 2.9.8 4.2L22 17l-3.7 1.9.8-4.2-3.1-2.9 4.2-.5Z" {...metal} />
            <path d="M17.6 22.4h8.8" stroke="#d4af37" strokeWidth="0.9" strokeLinecap="round" />
          </g>
        </>)}
      </g>
    </svg>
  );
}

export default function DrapeauAlbum({ id, nom, grise = false, className = "" }:
  { id: string; nom?: string; grise?: boolean; className?: string }) {
  const cle = id.toLowerCase();
  const style = grise ? "grayscale-[55%]" : "";
  const styleEmbleme = grise ? "grayscale-[18%] brightness-[0.92]" : "";
  let contenu;
  if (cle.startsWith("coupe-du-monde") || cle === "cdm") {
    contenu = <span className={styleEmbleme}><EmblemePremium forme="coupe-du-monde" /></span>;
  } else if (cle === "can" || cle.startsWith("can-") || cle.startsWith("coupe-d-afrique")) {
    contenu = <span className={styleEmbleme}><EmblemePremium forme="can" /></span>;
  } else if (cle.startsWith("copa-america")) {
    contenu = <span className={styleEmbleme}><EmblemePremium forme="copa-america" /></span>;
  } else if (DRAPEAUX[cle] || cle.startsWith("euro")) {
    const drapeau = DRAPEAUX[cle] ?? eu;
    contenu = (
      // eslint-disable-next-line @next/next/no-img-element -- SVG flag-icons local, taille fixe
      <img src={url(drapeau)} alt="" aria-hidden width={40} height={30} draggable={false}
        className={`${BOITE} object-cover ${style}`} />
    );
  } else {
    const embleme: Embleme = (["icones", "coachs", "stars-signees", "stades", "ballon-dor"] as const)
      .includes(cle as never) ? (cle as Embleme) : "album";
    contenu = <span className={styleEmbleme}><EmblemePremium forme={embleme} /></span>;
  }
  return (
    <span role="img" aria-label={nom ? `Drapeau de l'album ${nom}` : undefined}
      className={`inline-block shrink-0 ${className}`}>{contenu}</span>
  );
}
