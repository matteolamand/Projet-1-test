"use client";

// Icônes au trait (une seule famille, ergonomie 2026-12-29) : remplacent
// les emojis dans les titres, boutons et compteurs. Aucune dépendance :
// chemins SVG simples, trait 1.8, currentColor.
// API : <IconeTrait nom="trophee" taille={20} className="text-primary" />
//       <DetailPacks quotidiens={n} offerts={n} bonus={n} achetes={n}
//                    libelleQuotidiens="quotidiens" />
//       <MonnaiesExplication />  (à placer dans une FeuilleInfo)
const CHEMINS: Record<string, string[]> = {
  trophee: ["M7 4h10v5a5 5 0 0 1-10 0z", "M7 5H4a3 3 0 0 0 3 4", "M17 5h3a3 3 0 0 1-3 4", "M12 14v3", "M8.5 20h7", "M12 17v3"],
  pack: ["M8 3h8l1 18H7z", "M7.6 8h8.8", "M12 11l1.2 2.4L16 14l-2 1.9.5 2.7L12 17.3l-2.5 1.3L10 15.9 8 14l2.8-.6z"],
  cartes: ["M9 7h10v13H9z", "M5 17V5a1 1 0 0 1 1-1h10"],
  coin: ["M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18", "M15.5 9.2a4 4 0 1 0 0 5.6"],
  etoile: ["M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"],
  score: ["M4 20h16", "M7 20v-6", "M12 20V5", "M17 20v-9"],
  boutique: ["M5 8h14l-1 12H6z", "M9 8V6.5a3 3 0 0 1 6 0V8"],
  album: ["M4 6.5A2.5 2.5 0 0 1 6.5 4H20v13.5H6.5A2.5 2.5 0 0 0 4 20z", "M4 17.5V6.5"],
  vitrine: ["M3 10.5L12 4l9 6.5", "M5 20v-7", "M9.7 20v-7", "M14.3 20v-7", "M19 20v-7", "M3.5 20h17"],
  recherche: ["M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14", "M16.2 16.2L21 21"],
  cible: ["M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18", "M12 7.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9", "M12 12h.01"],
  ticket: ["M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v1.5a2.5 2.5 0 0 0 0 5V16a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1.5a2.5 2.5 0 0 0 0-5z", "M14.5 6v2", "M14.5 11v2", "M14.5 16v2", "M8.5 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5"],
  calendrier: ["M4 6h16v14H4z", "M4 10.5h16", "M8 3v4", "M16 3v4"],
  coche: ["M4 12.5l5 5L20 6.5"],
  medaille: ["M12 4a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11", "M8.8 13.8L6.5 21l3.8-2 1.7 2.6 1.7-2.6 3.8 2-2.3-7.2"],
};

export type NomIcone = keyof typeof CHEMINS;

export function IconeTrait({ nom, taille = 20, className = "" }:
  { nom: NomIcone; taille?: number; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width={taille} height={taille} fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden
      className={`shrink-0 ${className}`}>
      {CHEMINS[nom].map(d => <path key={d} d={d} />)}
    </svg>
  );
}

// Total + détail des packs, affiché à l'identique partout (albums, album,
// boutique) : le total est la somme des quatre stocks, jamais un chiffre
// venu d'ailleurs. libelleQuotidiens précise le périmètre des quotidiens
// (« quotidiens tous albums » ou « quotidiens de cet album »).
export function DetailPacks({ quotidiens, offerts, bonus, achetes, libelleQuotidiens = "quotidiens" }:
  { quotidiens: number; offerts: number; bonus: number; achetes: number; libelleQuotidiens?: string }) {
  const total = quotidiens + offerts + bonus + achetes;
  const lignes: { icone: NomIcone; libelle: string; nombre: number }[] = [
    { icone: "calendrier", libelle: libelleQuotidiens, nombre: quotidiens },
    { icone: "ticket", libelle: "offerts", nombre: offerts },
    { icone: "etoile", libelle: "bonus", nombre: bonus },
    { icone: "boutique", libelle: "achetés", nombre: achetes },
  ];
  return (
    <div>
      <p className="flex items-center gap-2 font-display text-lg font-bold">
        <IconeTrait nom="pack" taille={22} className="text-primary-bright" />
        {total} pack{total > 1 ? "s" : ""} au total
      </p>
      <ul className="mt-2 grid grid-cols-2 gap-1.5 text-sm text-muted">
        {lignes.map(l => (
          <li key={l.libelle} className="flex items-center gap-1.5">
            <IconeTrait nom={l.icone} taille={16} className="text-primary" />
            <strong className="text-foreground">{l.nombre}</strong> {l.libelle}
          </li>
        ))}
      </ul>
    </div>
  );
}

// Les trois monnaies, chacune avec son nom, son icône et son usage.
export function MonnaiesExplication() {
  const monnaies: { icone: NomIcone; nom: string; usage: string }[] = [
    { icone: "coin", nom: "Coins", usage: "La monnaie du jeu : gagnés en mini-jeux et duels, dépensés en packs à la boutique." },
    { icone: "etoile", nom: "Points", usage: "Points : doublons, mission du jour et mini-jeux. Ils servent à améliorer tes cartes." },
    { icone: "score", nom: "Score", usage: "Ton total au classement des collectionneurs : cartes, niveaux, albums complétés et meilleurs scores de jeu." },
  ];
  return (
    <ul className="grid gap-3">
      {monnaies.map(m => (
        <li key={m.nom} className="flex gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary-bright">
            <IconeTrait nom={m.icone} taille={22} />
          </span>
          <span><strong>{m.nom}</strong><span className="block text-muted">{m.usage}</span></span>
        </li>
      ))}
    </ul>
  );
}
