import { CARRIERES } from "./carrieres";
const melanger = <T,>(a: T[]) => [...a].sort(() => Math.random() - 0.5);
export interface Critere { type: "club" | "nationalite"; valeur: string }
export function correspond(joueur: string, a: Critere, b: Critere) {
  const c = CARRIERES.find(x => x.joueur === joueur);
  if (!c) return false;
  const ok = (crit: Critere) => crit.type === "club" ? c.clubs.includes(crit.valeur) : c.nationalite === crit.valeur;
  return ok(a) && ok(b);
}
export function genererGrille() {
  const clubs = [...new Set(CARRIERES.flatMap(c => c.clubs))];
  const nationalites = [...new Set(CARRIERES.map(c => c.nationalite))];
  for (let essai = 0; essai < 500; essai++) {
    const lignes: Critere[] = melanger(clubs).slice(0, 3).map(v => ({ type: "club", valeur: v }));
    const colonnes: Critere[] = melanger(nationalites).slice(0, 3).map(v => ({ type: "nationalite", valeur: v }));
    const cases = lignes.flatMap(l => colonnes.map(col => ({ ligne: l, colonne: col })));
    const reponses = cases.map(({ ligne, colonne }) =>
      CARRIERES.filter(c => correspond(c.joueur, ligne, colonne)).map(c => c.joueur));
    if (reponses.every(r => r.length >= 1)) {
      return {
        lignes, colonnes,
        cases: cases.map(({ ligne, colonne }, i) => {
          const bonne = reponses[i][Math.floor(Math.random() * reponses[i].length)];
          const leurres = melanger(CARRIERES.filter(c => !correspond(c.joueur, ligne, colonne)))
            .slice(0, 3).map(c => c.joueur);
          return { choix: melanger([bonne, ...leurres]), reponses: reponses[i], symbole: null as null | "X" | "O", joueurPlace: null as null | string };
        }),
      };
    }
  }
  throw new Error("Grille impossible");
}
const ALIGNEMENTS = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
export function gagnant(cases: { symbole: string | null }[]): "X" | "O" | "nul" | null {
  for (const [a,b,c] of ALIGNEMENTS)
    if (cases[a].symbole && cases[a].symbole === cases[b].symbole && cases[b].symbole === cases[c].symbole)
      return cases[a].symbole as "X" | "O";
  return cases.every(c => c.symbole) ? "nul" : null;
}
export function coupOrdinateur(cases: { symbole: string | null }[]): number | null {
  const libres = cases.map((c, i) => c.symbole ? -1 : i).filter(i => i >= 0);
  if (!libres.length) return null;
  const cherche = (symbole: string) => {
    for (const al of ALIGNEMENTS) {
      const valeurs = al.map(i => cases[i].symbole);
      if (valeurs.filter(v => v === symbole).length === 2 && valeurs.includes(null))
        return al[valeurs.indexOf(null)];
    }
    return null;
  };
  return cherche("O") ?? cherche("X") ?? (cases[4].symbole ? null : 4) ??
    libres[Math.floor(Math.random() * libres.length)];
}
