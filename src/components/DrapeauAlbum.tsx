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

type Embleme = "coupe-du-monde" | "can" | "copa-america" | "coupe-asie" | "coupe-oceanie" | "stades" | "ballon-dor" | "icones" | "coachs" | "stars-signees" | "album";

// Emblème premium gravé : plaque noire profonde, métal doré en dégradés,
// reflets et ombres portées — aucun trait enfantin, aucun emoji.
function EmblemePremium({ forme }: { forme: Embleme }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const or = `or${uid}`, orClair = `orc${uid}`, plaque = `pl${uid}`, ombre = `om${uid}`, clip = `cl${uid}`;
  // Contours géographiques détaillés (côtes reconnaissables à taille de tuile).
  const afrique = "M8 4 11 3.2 13.5 3.8 16 3l3 .4 2.5-.6L24 4l3 .2 1.5 1.6-.7 2 1.9 2.2 3.3 1.6-1.4 1.8-2.2 1-0.8 2.4-1.4 2-.6 3-2 3-1.8 2.6-1.8-2.6-1.2-3.2-1.8-3.4-2.8-1.2-2.4-2.2-2.8-1-2.8-1.2-2.2-1.8-.8-2.6 1.2-1.8Z";
  const madagascar = "M30.5 17.5l1.7.8-.4 2.7-1.2 3-1-2.6.2-2.8Z";
  const ameriqueSud = "M13 4.8l2.5-1.6 2.7.6 3.3-.6L24 4.8l3 1.2 2.5 2.6 1.5 3-2.2 1.6-3 1-1.6 2.2-1.7 3.4-1.9 5-1.4 3.2-1.4-3.6-.8-4.6-1.5-3.8-2.9-2.2-2.2-3 .6-3.4 1.6-.6Z";
  // Asie : Sibérie au nord, Arabie, triangle indien, péninsule
  // indochinoise et péninsule malaise au sud, Corée à l'est.
  const asie = "M3 8.5 6 6l4-1.4 5-1 5-.2 5 .6 4.5-.8 3.5 1.4 2.4 2.8-2.2 1.8 1 2.8-1.8 1.6-2.2-.6-1.6 2.6-1.4 3.4-1.3 3.4-1.2-3.4-1.2-3.3-1.9-1.7-2 1.4-1.7 6-1.7-5.7-3-2.3-2.4 1.4-2.6 5.4-2.7-5-2.5-1.3-1.1-2.9Z";
  // Océanie : Australie (cap York au nord-est), Tasmanie, Papouasie au nord.
  const australie = "M5.4 13.8 7.8 10.8l3 .4 2-2.4 2.8 1.4L18 8.6l2.2 2 3.6-2.8.8 3.2 2.4 2.2-1.6 3 1.4 3.2-3.2 2.2-3.8-1.2-4 1.4-4.2-.6-3.4.6-2-3.4 1.4-2.6Z";
  const papouasie = "M24.6 6.2l3.4-1.6 3.8.4 2.6 1.8-2.8 1-3.6.2-2.8.8Z";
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
          {/* Afrique + Madagascar : relief métal gravé, frontières sobres,
              trophée CAN intégré au premier plan */}
          <clipPath id={clip}><path d={afrique} /><path d={madagascar} /></clipPath>
          <g transform="translate(.55 .7)" fill="#2a1e05"><path d={afrique} /><path d={madagascar} /></g>
          <path d={afrique} {...metal} /><path d={madagascar} {...metal} />
          <g clipPath={`url(#${clip})`}>
            <path d="M4 9.2c8 2 17 2 26-.6M5 14.4c7.5 1.8 15.5 1.7 23-.4M8 20c6 1.3 12 1.2 18-.3" fill="none" stroke="#4a3608" strokeOpacity=".38" strokeWidth=".45" />
            <path d="M13.5 3v10l2 5M20 3.4l-.5 7 2.5 5 1 6M25.5 5l-1 6-3 4M8 10l5 2 4-1 5 2M11 15l5 1 6-1" fill="none" stroke="#3d2c07" strokeOpacity=".55" strokeWidth=".42" />
            <ellipse cx="14" cy="5.6" rx="7" ry="2.4" transform="rotate(-16 14 5.6)" {...reflet} opacity=".42" />
            <path d="M6 24c7-7 15-13 25-18v24H6Z" fill="#5c430d" opacity=".28" />
          </g>
          <path d={afrique} fill="none" stroke="#fff3c4" strokeOpacity=".65" strokeWidth=".45" />
          {/* trophée : coupe à anses, pied et socle */}
          <g transform="translate(11 8) scale(.62)">
            <path d="M16.7 17.2h6.6c0 3-1.4 5-3.3 5.6-1.9-.6-3.3-2.6-3.3-5.6Z" fill={`url(#${or})`} stroke="#3d2c07" strokeWidth=".55" />
            <path d="M16.7 18c-2-.7-3.2.5-2.7 2 .4 1.3 1.8 2 3.2 1.7M23.3 18c2-.7 3.2.5 2.7 2-.4 1.3-1.8 2-3.2 1.7" fill="none" stroke="#e9c766" strokeWidth=".85" />
            <ellipse cx="20" cy="17.2" rx="3.3" ry=".75" fill="#fff3c4" stroke="#7c5a12" strokeWidth=".4" />
            <path d="M19.2 22.8h1.6l.5 2h-2.6Z" {...metal} />
            <rect x="16.9" y="24.8" width="6.2" height="1.5" rx=".45" {...metal} />
            <path d="M18.2 18.2c.5 1.8 1.4 3 2.8 3.7" fill="none" stroke="#fff8d6" strokeOpacity=".8" strokeWidth=".55" strokeLinecap="round" />
          </g>
        </>)}
        {forme === "copa-america" && (<>
          {/* Amérique du Sud : relief métal gravé, Andes et frontières sobres,
              trophée Copa América élancé au premier plan */}
          <clipPath id={clip}><path d={ameriqueSud} /></clipPath>
          <g transform="translate(.55 .7)" fill="#2a1e05"><path d={ameriqueSud} /></g>
          <path d={ameriqueSud} {...metal} />
          <g clipPath={`url(#${clip})`}>
            <path d="M10 8.4c6 1.6 13 1.6 20-.4M11 13.6c5.5 1.4 11.5 1.3 17-.3M13 19c4 .9 8 .8 12-.2" fill="none" stroke="#4a3608" strokeOpacity=".38" strokeWidth=".45" />
            <path d="M15 4.5c-.8 4-.4 8 1.2 12l2 8M18.5 5l1 5 4 3 1 5M13 9l5 1 6-1M16 15l5 .5 4-1" fill="none" stroke="#3d2c07" strokeOpacity=".55" strokeWidth=".42" />
            <path d="M14.2 6.2l1 2 1.2 2.4.8 3 1.3 3.2 1 3.4" fill="none" stroke="#fff3c4" strokeOpacity=".55" strokeWidth=".6" strokeLinecap="round" />
            <ellipse cx="17" cy="5" rx="6" ry="2.1" transform="rotate(-14 17 5)" {...reflet} opacity=".42" />
            <path d="M11 26c6-7 13-14 21-20v22H11Z" fill="#5c430d" opacity=".28" />
          </g>
          <path d={ameriqueSud} fill="none" stroke="#fff3c4" strokeOpacity=".65" strokeWidth=".45" />
          {/* trophée élancé à couvercle, anses et socle */}
          <g transform="translate(11 6.8) scale(.62)">
            <circle cx="20" cy="13.7" r=".85" {...metal} />
            <path d="M16.9 15.4c2-.9 4.2-.9 6.2 0l-.5 1.1h-5.2Z" {...metal} />
            <path d="M17.4 16.5h5.2c.2 3.2-.8 5.5-2.6 6.6-1.8-1.1-2.8-3.4-2.6-6.6Z" fill={`url(#${or})`} stroke="#3d2c07" strokeWidth=".55" />
            <path d="M17.4 17.5c-1.8-.5-2.8.7-2.3 2 .4 1.1 1.6 1.7 2.8 1.4M22.6 17.5c1.8-.5 2.8.7 2.3 2-.4 1.1-1.6 1.7-2.8 1.4" fill="none" stroke="#e9c766" strokeWidth=".8" />
            <path d="M19.3 23.1h1.4l.5 1.8h-2.4Z" {...metal} />
            <rect x="17" y="24.9" width="6" height="1.5" rx=".45" {...metal} />
            <path d="M18.6 17.6c.3 2 1 3.5 2.1 4.5" fill="none" stroke="#fff8d6" strokeOpacity=".8" strokeWidth=".55" strokeLinecap="round" />
          </g>
        </>)}
        {forme === "coupe-asie" && (<>
          {/* Asie : relief métal gravé, frontières sobres, Japon et
              Indonésie en îles, trophée Coupe d'Asie au premier plan */}
          <clipPath id={clip}><path d={asie} /></clipPath>
          <g transform="translate(.55 .7)" fill="#2a1e05"><path d={asie} /></g>
          <path d={asie} {...metal} />
          <g clipPath={`url(#${clip})`}>
            <path d="M3 9.6c9 1.8 19 1.7 29-.6M5 14.6c8 1.6 16.5 1.5 24.5-.4M9 19.6c6 1.2 12.5 1.1 18.5-.3" fill="none" stroke="#4a3608" strokeOpacity=".38" strokeWidth=".45" />
            <path d="M11 4.4l.6 5.6-2 4M17 3.8l.4 6.4 2.4 4.4M23.4 4.4l-.8 5.6-3 3.6M6.5 11l5.5 1 6-.8 6 .6M13 16.4l5 .6 5.4-.8" fill="none" stroke="#3d2c07" strokeOpacity=".55" strokeWidth=".42" />
            <ellipse cx="13" cy="5.4" rx="7" ry="2.2" transform="rotate(-14 13 5.4)" {...reflet} opacity=".42" />
            <path d="M4 26c8-7.5 17-14.5 28-20v22H4Z" fill="#5c430d" opacity=".28" />
          </g>
          <path d={asie} fill="none" stroke="#fff3c4" strokeOpacity=".65" strokeWidth=".45" />
          {/* Japon en arc d'îles, Indonésie et Sri Lanka */}
          <g {...metal}>
            <ellipse cx="36.6" cy="6.8" rx="1.15" ry=".55" transform="rotate(-38 36.6 6.8)" />
            <ellipse cx="35.7" cy="9.5" rx="1.3" ry=".6" transform="rotate(-42 35.7 9.5)" />
            <ellipse cx="34.7" cy="12.1" rx=".95" ry=".5" transform="rotate(-35 34.7 12.1)" />
            <ellipse cx="21.6" cy="25.2" rx="1.7" ry=".55" transform="rotate(14 21.6 25.2)" />
            <ellipse cx="25.6" cy="24.4" rx="1.5" ry=".6" transform="rotate(-10 25.6 24.4)" />
            <ellipse cx="14.8" cy="24.6" rx=".55" ry=".8" />
          </g>
          {/* trophée élancé à couvercle, anses et socle */}
          <g transform="translate(11 6.8) scale(.62)">
            <circle cx="20" cy="13.7" r=".85" {...metal} />
            <path d="M16.9 15.4c2-.9 4.2-.9 6.2 0l-.5 1.1h-5.2Z" {...metal} />
            <path d="M17.4 16.5h5.2c.2 3.2-.8 5.5-2.6 6.6-1.8-1.1-2.8-3.4-2.6-6.6Z" fill={`url(#${or})`} stroke="#3d2c07" strokeWidth=".55" />
            <path d="M17.4 17.5c-1.8-.5-2.8.7-2.3 2 .4 1.1 1.6 1.7 2.8 1.4M22.6 17.5c1.8-.5 2.8.7 2.3 2-.4 1.1-1.6 1.7-2.8 1.4" fill="none" stroke="#e9c766" strokeWidth=".8" />
            <path d="M19.3 23.1h1.4l.5 1.8h-2.4Z" {...metal} />
            <rect x="17" y="24.9" width="6" height="1.5" rx=".45" {...metal} />
            <path d="M18.6 17.6c.3 2 1 3.5 2.1 4.5" fill="none" stroke="#fff8d6" strokeOpacity=".8" strokeWidth=".55" strokeLinecap="round" />
          </g>
        </>)}
        {forme === "coupe-oceanie" && (<>
          {/* Océanie : Australie, Papouasie, Tasmanie et Nouvelle-Zélande
              en relief métal gravé, trophée Coupe d'Océanie au premier plan */}
          <clipPath id={clip}><path d={australie} /><path d={papouasie} /></clipPath>
          <g transform="translate(.55 .7)" fill="#2a1e05"><path d={australie} /><path d={papouasie} /></g>
          <path d={australie} {...metal} /><path d={papouasie} {...metal} />
          <g clipPath={`url(#${clip})`}>
            <path d="M5 13.8c7 1.5 15 1.4 22.5-.4M6 18.4c6.5 1.3 13.5 1.2 20-.3" fill="none" stroke="#4a3608" strokeOpacity=".38" strokeWidth=".45" />
            <path d="M11.4 9.8l.4 5-1.4 5.4M16.2 9.2l.6 5.6 2.6 3.4M8 14.8l6 .6 6.4-.6" fill="none" stroke="#3d2c07" strokeOpacity=".55" strokeWidth=".42" />
            <ellipse cx="12" cy="10.6" rx="5.6" ry="2" transform="rotate(-14 12 10.6)" {...reflet} opacity=".42" />
            <path d="M5 24c7-6 14.5-11.5 23-16v18H5Z" fill="#5c430d" opacity=".28" />
          </g>
          <path d={australie} fill="none" stroke="#fff3c4" strokeOpacity=".65" strokeWidth=".45" />
          <path d={papouasie} fill="none" stroke="#fff3c4" strokeOpacity=".65" strokeWidth=".45" />
          {/* Tasmanie, Nouvelle-Zélande (deux îles en diagonale), îles du Pacifique */}
          <g {...metal}>
            <ellipse cx="22.6" cy="24.6" rx="1.15" ry=".7" />
            <ellipse cx="33" cy="16.8" rx="3" ry=".85" transform="rotate(38 33 16.8)" />
            <ellipse cx="30.6" cy="21.2" rx="3.2" ry=".9" transform="rotate(38 30.6 21.2)" />
            <circle cx="34.6" cy="10.6" r=".55" /><circle cx="36.4" cy="13.4" r=".45" />
            <circle cx="30.8" cy="4.4" r=".45" />
          </g>
          {/* trophée : coupe à anses, pied et socle */}
          <g transform="translate(-1 8) scale(.62)">
            <path d="M16.7 17.2h6.6c0 3-1.4 5-3.3 5.6-1.9-.6-3.3-2.6-3.3-5.6Z" fill={`url(#${or})`} stroke="#3d2c07" strokeWidth=".55" />
            <path d="M16.7 18c-2-.7-3.2.5-2.7 2 .4 1.3 1.8 2 3.2 1.7M23.3 18c2-.7 3.2.5 2.7 2-.4 1.3-1.8 2-3.2 1.7" fill="none" stroke="#e9c766" strokeWidth=".85" />
            <ellipse cx="20" cy="17.2" rx="3.3" ry=".75" fill="#fff3c4" stroke="#7c5a12" strokeWidth=".4" />
            <path d="M19.2 22.8h1.6l.5 2h-2.6Z" {...metal} />
            <rect x="16.9" y="24.8" width="6.2" height="1.5" rx=".45" {...metal} />
            <path d="M18.2 18.2c.5 1.8 1.4 3 2.8 3.7" fill="none" stroke="#fff8d6" strokeOpacity=".8" strokeWidth=".55" strokeLinecap="round" />
          </g>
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
  } else if (cle.startsWith("coupe-asie") || cle.startsWith("coupe-d-asie")) {
    contenu = <span className={styleEmbleme}><EmblemePremium forme="coupe-asie" /></span>;
  } else if (cle.startsWith("coupe-oceanie") || cle.startsWith("coupe-d-oceanie")) {
    contenu = <span className={styleEmbleme}><EmblemePremium forme="coupe-oceanie" /></span>;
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
