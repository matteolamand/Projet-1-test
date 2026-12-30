"use client";

// Drapeau d'album (prompt Matteo, section 3) : remplace l'icône au trait
// sur les tuiles de la page Albums et en haut de chaque page d'album.
// Drapeaux flag-icons (SVG, licence MIT, déjà installé — eu et gb-eng
// vérifiés présents), même taille (40×30, ratio 4:3) et mêmes coins
// arrondis partout, y compris pour le globe et les continents dessinés
// au trait. Album « Bientôt » : drapeau légèrement grisé.
// Icônes, Coachs et Stars signées gardent leur icône au trait, dans la
// même boîte, pour que toutes les tuiles restent alignées.
import { IconeTrait, type NomIcone } from "@/components/IconesTrait";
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

// Albums sans drapeau : ils gardent leur icône au trait.
const ICONES_GARDEES: Record<string, NomIcone> = {
  icones: "etoile", coachs: "cible", "stars-signees": "medaille",
  stades: "vitrine", "ballon-dor": "medaille",
};

const BOITE = "block h-[30px] w-10 shrink-0 overflow-hidden rounded-md ring-1 ring-white/25";

// Globe (Coupe du Monde), Afrique (CAN), Amérique du Sud (Copa América) :
// SVG au trait propre, même boîte que les drapeaux.
function IconeGeo({ forme }: { forme: "globe" | "afrique" | "amerique-du-sud" }) {
  return (
    <svg viewBox="0 0 40 30" className={`${BOITE} bg-white/5 text-primary-bright`}
      fill="none" stroke="currentColor" strokeWidth="1.6"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {forme === "globe" ? (
        <>
          <circle cx="20" cy="15" r="10.5" />
          <ellipse cx="20" cy="15" rx="4.8" ry="10.5" />
          <path d="M9.8 10.5h20.4M9.8 19.5h20.4" />
        </>
      ) : forme === "afrique" ? (
        <>
          <path fill="currentColor" fillOpacity="0.14" d="M6 8.2 10 5l7-1.2 7 .4 3.5-1.2 2 3.5 5.5 3.5-5 2.8-3 4.2-2.5 5.5-3 4.5-2.5-4-2.5-5-4.5-1.5-3.5-3-3.5.5.5-4.3z" />
          <path fill="currentColor" fillOpacity="0.14" d="M30.2 19.4l2.2 1.8-1 4.2-2.2-1.6z" />
        </>
      ) : (
        <path fill="currentColor" fillOpacity="0.14" d="M12 5.5 18 3l7 1 6 3.5 3.5 4-4.5 3.5-4 2-2 5-2.5 5.5-2-6.5-1.5-5.5-4.5-3L10 9z" />
      )}
    </svg>
  );
}

export default function DrapeauAlbum({ id, nom, grise = false, className = "" }:
  { id: string; nom?: string; grise?: boolean; className?: string }) {
  const cle = id.toLowerCase();
  const style = grise ? "grayscale-[55%]" : "";
  let contenu;
  if (cle.startsWith("coupe-du-monde") || cle === "cdm") {
    contenu = <span className={style}><IconeGeo forme="globe" /></span>;
  } else if (cle === "can" || cle.startsWith("can-") || cle.startsWith("coupe-d-afrique")) {
    contenu = <span className={style}><IconeGeo forme="afrique" /></span>;
  } else if (cle.startsWith("copa-america")) {
    contenu = <span className={style}><IconeGeo forme="amerique-du-sud" /></span>;
  } else if (DRAPEAUX[cle] || cle.startsWith("euro")) {
    const drapeau = DRAPEAUX[cle] ?? eu;
    contenu = (
      // eslint-disable-next-line @next/next/no-img-element -- SVG flag-icons local, taille fixe
      <img src={url(drapeau)} alt="" aria-hidden width={40} height={30} draggable={false}
        className={`${BOITE} object-cover ${style}`} />
    );
  } else {
    contenu = (
      <span className={`${BOITE} flex items-center justify-center bg-white/5 ${style}`}>
        <IconeTrait nom={ICONES_GARDEES[cle] ?? "album"} taille={24} className="text-primary-bright" />
      </span>
    );
  }
  return (
    <span role="img" aria-label={nom ? `Drapeau de l'album ${nom}` : undefined}
      className={`inline-block shrink-0 ${className}`}>{contenu}</span>
  );
}
