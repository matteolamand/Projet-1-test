// Icônes au trait, une seule famille (ergonomie 2026-12-29) : trait 1.8,
// bouts ronds, grille 24 — remplace les emojis de navigation/titres/boutons
// dans l'accueil, les mini-jeux, les duels et la vitrine.
export type NomIconeJeu =
  | "accueil" | "pack" | "coin" | "points" | "score" | "duel" | "jeu"
  | "recherche" | "morpion" | "eclair" | "indices" | "vitrine" | "mission"
  | "horloge" | "flamme" | "coche" | "croix" | "drapeau" | "ampoule"
  | "robot" | "joueurs" | "coupe" | "stade" | "globe" | "boussole"
  | "de" | "cloche" | "sablier" | "rejouer" | "ballon" | "fleche"
  | "lecture" | "question" | "etoile";

const CHEMINS: Record<NomIconeJeu, React.ReactNode> = {
  accueil: <><path d="M4 11 12 4l8 7" /><path d="M6 9.5V20h12V9.5" /><path d="M10 20v-5h4v5" /></>,
  pack: <><rect x="6" y="3" width="12" height="18" rx="2" /><path d="M6 8h12M9.5 15.5l2.5-3 2.5 3" /></>,
  coin: <><circle cx="12" cy="12" r="8.5" /><path d="M15.5 9.2A4.6 4.6 0 1 0 15.5 14.8" /></>,
  points: <path d="M12 3.5l2.2 5.3 5.7.5-4.3 3.8 1.3 5.6L12 15.7l-4.9 3 1.3-5.6-4.3-3.8 5.7-.5z" />,
  etoile: <path d="M12 3.5l2.2 5.3 5.7.5-4.3 3.8 1.3 5.6L12 15.7l-4.9 3 1.3-5.6-4.3-3.8 5.7-.5z" />,
  score: <><path d="M7 4h10v5a5 5 0 0 1-10 0z" /><path d="M7 5H4.5a2.8 2.8 0 0 0 2.9 4.2M17 5h2.5a2.8 2.8 0 0 1-2.9 4.2M12 14v3M8.5 20h7M10 17h4l.7 3H9.3z" /></>,
  coupe: <><path d="M7 4h10v5a5 5 0 0 1-10 0z" /><path d="M7 5H4.5a2.8 2.8 0 0 0 2.9 4.2M17 5h2.5a2.8 2.8 0 0 1-2.9 4.2M12 14v3M8.5 20h7M10 17h4l.7 3H9.3z" /></>,
  duel: <><path d="M4 4l11 11M20 4L9 15" /><path d="M4 4h4M4 4v4M20 4h-4M20 4v4M14 14l6 6M10 14l-6 6M15.5 15.5l3-3M8.5 15.5l-3-3" /></>,
  jeu: <><path d="M7 8h10a5 5 0 0 1 4.9 6.1c-.3 1.9-2.4 3-4.1 2l-1.7-1H8l-1.7 1c-1.7 1-3.8-.1-4.1-2A5 5 0 0 1 7 8z" /><path d="M8 11v4M6 13h4" /><path d="M16.5 11h.01M18.5 14h.01" /></>,
  recherche: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5 21 21" /></>,
  morpion: <><rect x="4" y="4" width="16" height="16" rx="2" /><path d="M9.3 4v16M14.7 4v16M4 9.3h16M4 14.7h16" /><path d="M5.6 5.6l2 2M7.6 5.6l-2 2" /><circle cx="17.3" cy="17.3" r="1.5" /></>,
  eclair: <path d="M13 2.5 4.5 13.5H11L9.8 21.5 18.5 10H12z" />,
  indices: <><rect x="3.5" y="5" width="17" height="14" rx="2" /><circle cx="9" cy="10" r="1.8" /><path d="M4 17l4.5-4 3.5 3 3-2.5L20 17" /></>,
  vitrine: <><path d="M4 20h16M5 20v-9M9.5 20v-9M14.5 20v-9M19 20v-9" /><path d="M3 11l9-6 9 6z" /></>,
  mission: <><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4.5" /><path d="M12 12l5-5M15 7h2V5" /></>,
  horloge: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7v5l3.5 2" /></>,
  flamme: <path d="M12 3c.8 3.2-.7 4.9-2.2 6.4C8.4 10.8 7.5 12 7.5 14a4.8 4.8 0 0 0 9.6 0c0-1.7-.8-3-1.8-4.2-.4 1-1 1.7-2 2.2.5-3-.2-6.2-1.3-9z" />,
  coche: <path d="M4.5 12.5 9.5 17.5 19.5 6.5" />,
  croix: <path d="M6 6l12 12M18 6L6 18" />,
  drapeau: <><path d="M5 21V4" /><path d="M5 4h12l-2.5 4L17 12H5" /></>,
  ampoule: <><path d="M9.5 18h5M10.5 21h3" /><path d="M12 3a6 6 0 0 1 3.6 10.8c-.7.6-1.1 1.2-1.1 2.2h-5c0-1-.4-1.6-1.1-2.2A6 6 0 0 1 12 3z" /></>,
  robot: <><rect x="5" y="9" width="14" height="10" rx="2.5" /><path d="M12 9V5M12 5h.01M9 14h.01M15 14h.01M9.5 17h5" /></>,
  joueurs: <><circle cx="9" cy="8.5" r="3.5" /><path d="M3.5 20c.6-3.2 2.7-5 5.5-5s4.9 1.8 5.5 5" /><path d="M16 5.6a3.5 3.5 0 0 1 0 5.9M17.8 15.4c1.7.7 2.7 2.2 3.1 4.6" /></>,
  stade: <><path d="M4 20V9a8 4.5 0 0 1 16 0v11" /><path d="M4 9a8 4.5 0 0 0 16 0M9 20v-5h6v5" /></>,
  globe: <><circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17M12 3.5c2.4 2.3 3.6 5.2 3.6 8.5s-1.2 6.2-3.6 8.5c-2.4-2.3-3.6-5.2-3.6-8.5s1.2-6.2 3.6-8.5z" /></>,
  boussole: <><circle cx="12" cy="12" r="8.5" /><path d="M15.5 8.5 13.5 13.5 8.5 15.5 10.5 10.5z" /></>,
  de: <><rect x="4" y="4" width="16" height="16" rx="3.5" /><path d="M8.5 8.5h.01M15.5 8.5h.01M12 12h.01M8.5 15.5h.01M15.5 15.5h.01" /></>,
  cloche: <><path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 3h-15z" /><path d="M10 21a2.2 2.2 0 0 0 4 0" /></>,
  sablier: <><path d="M6.5 3.5h11M6.5 20.5h11M8 3.5c0 5 8 5.5 8 8.5s-8 3.5-8 8.5M16 3.5c0 5-8 5.5-8 8.5s8 3.5 8 8.5" /></>,
  rejouer: <><path d="M20 12a8 8 0 1 1-2.3-5.6" /><path d="M20 3.5v4h-4" /></>,
  ballon: <><circle cx="12" cy="12" r="8.5" /><path d="M12 8.2 15.4 10.6 14.1 14.6H9.9L8.6 10.6zM12 3.5v4.7M20.1 9.4l-4.7 1.2M17.4 18.6l-3.3-4M6.6 18.6l3.3-4M3.9 9.4l4.7 1.2" /></>,
  fleche: <><path d="M4 12h15M14 6l6 6-6 6" /></>,
  lecture: <path d="M7 5.5v13l11-6.5z" />,
  question: <><circle cx="12" cy="12" r="8.5" /><path d="M9.8 9.3A2.4 2.4 0 1 1 12 12.2V14M12 17h.01" /></>,
};

export default function IconeJeu({ nom, taille = 22, className = "" }:
  { nom: NomIconeJeu; taille?: number; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width={taille} height={taille} fill="none"
      stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"
      strokeLinejoin="round" aria-hidden className={`shrink-0 ${className}`}>
      {CHEMINS[nom]}
    </svg>
  );
}
