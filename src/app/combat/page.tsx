import Link from "next/link";
import Nav from "@/components/Nav";
import IconeJeu, { type NomIconeJeu } from "@/components/IconesJeu";

// Combat : page d'entrée seulement. Aucune mécanique nouvelle pour
// l'instant — Versus mène aux duels existants, Solo aux mini-jeux,
// et les decks/équipe sont en préparation. Le vrai mode Combat sera
// retravaillé plus tard avec Matteo.
const ENTREES: {
  href: string | null; icone: NomIconeJeu; titre: string;
  texte: string; action: string;
}[] = [
  {
    href: "/duels", icone: "duel", titre: "Versus",
    texte: "Défie un autre collectionneur en duel de quiz : mêmes questions pour les deux, chacun joue quand il veut, récompenses selon le niveau.",
    action: "Aller aux duels",
  },
  {
    href: "/jeu", icone: "jeu", titre: "Solo",
    texte: "Entraîne-toi seul sur les mini-jeux : Qui suis-je ?, Morpion foot, Quiz éclair et 4 indices 1 joueur.",
    action: "Jouer en solo",
  },
  {
    href: null, icone: "vitrine", titre: "Decks / équipe",
    texte: "Compose ton équipe avec tes meilleures cartes pour les futurs combats. En préparation.",
    action: "Bientôt",
  },
];

export default function Combat() {
  return (
    <>
      <Nav />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-28 pt-4 sm:px-6 lg:pb-10">
        <h1 className="flex items-center gap-2.5 font-display text-4xl font-black">
          <span className="text-primary-bright"><IconeJeu nom="duel" taille={32} /></span>
          Combat
        </h1>
        <p className="mt-1.5 text-muted">
          Affronte d&apos;autres collectionneurs ou entraîne-toi en solo.
        </p>

        <div className="verre mt-6 rounded-[var(--radius-card)] p-4 text-sm">
          Le mode Combat complet (équipes, cartes en jeu…) sera retravaillé
          plus tard avec Matteo. En attendant, les duels et les mini-jeux
          sont déjà là, juste en dessous.
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          {ENTREES.map(e => {
            const contenu = (
              <>
                <span className="text-primary-bright"><IconeJeu nom={e.icone} taille={36} /></span>
                <h2 className="mt-2 font-display text-2xl font-bold">{e.titre}</h2>
                <p className="mt-1 flex-1 text-sm text-muted">{e.texte}</p>
                <span className={`mt-4 inline-flex min-h-11 items-center gap-2 self-start rounded-full px-5 font-semibold ${e.href ? "bg-primary text-on-primary" : "ring-1 ring-white/20 text-muted"}`}>
                  {e.action}
                  {e.href && <IconeJeu nom="fleche" taille={16} />}
                </span>
              </>
            );
            const classe = "cc-bloc flex flex-col rounded-[var(--radius-card)] bg-surface p-5 ring-1 ring-white/10";
            return e.href ? (
              <Link key={e.titre} href={e.href} className={classe}>{contenu}</Link>
            ) : (
              <div key={e.titre} className={`${classe} opacity-70`} aria-disabled="true">{contenu}</div>
            );
          })}
        </div>
      </main>
    </>
  );
}
