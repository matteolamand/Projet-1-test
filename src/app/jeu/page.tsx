import Link from "next/link";
import Nav from "@/components/Nav";
import FeuilleInfo from "@/components/FeuilleInfo";
import IconeJeu, { type NomIconeJeu } from "@/components/IconesJeu";

const JEUX: { href: string; icone: NomIconeJeu; nom: string; desc: string }[] = [
  { href: "/jeu/qui-suis-je", icone: "recherche", nom: "Qui suis-je ?", desc: "Joueur mystère, indices à la première personne, 4 réponses, 5 manches." },
  { href: "/jeu/morpion", icone: "morpion", nom: "Morpion foot", desc: "Draft de critères équipe/nation/coupe/coéquipier, puis croisements." },
  { href: "/jeu/quiz-eclair", icone: "eclair", nom: "Quiz éclair", desc: "10 questions en rafale, 20/15/10 s selon le niveau." },
  { href: "/jeu/4-indices", icone: "indices", nom: "4 indices 1 joueur", desc: "4 indices révélés un par un, sans chrono, 4 réponses." },
  { href: "/duels", icone: "duel", nom: "Duels quiz", desc: "Mêmes 10 questions que ton adversaire, score sur 100." },
  { href: "/jeu/coup-denvoi", icone: "ballon", nom: "Coup d'envoi", desc: "Équipe 11+8 de ta collection, collectif, 8 temps, questions et cartes mystère contre l'ordinateur." },
];

export default function MiniJeux() {
  return (
    <>
      <Nav />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 pb-28 pt-4 sm:px-6 lg:pb-10">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-label text-xs uppercase tracking-[0.3em] text-primary">Mode jeu</p>
            <h1 className="mt-1.5 font-display text-4xl font-black">Jouer</h1>
            <p className="mt-1.5 text-muted">Mini-jeux et duels : gagne des Coins et des packs bonus.</p>
          </div>
          <FeuilleInfo titre="Récompenses des mini-jeux" libelle="Récompenses des mini-jeux">
            <p>Chaque partie rapporte des <strong>Coins</strong> (pour acheter des packs), et les bons scores des packs bonus.</p>
            <p>Un mini-jeu gagné rapporte aussi <strong>+5 Points</strong> communs à tous tes albums (3 fois par jour au maximum), à dépenser pour améliorer la carte de ton choix.</p>
            <p>Chaque jeu a trois niveaux — Facile, Intermédiaire, Difficile — avec ses règles et son barème, accessibles par le bouton « i » sur sa page.</p>
          </FeuilleInfo>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {JEUX.map(j => (
            <Link key={j.href} href={j.href}
              className="cc-bloc flex min-h-11 items-center gap-4 rounded-[1.5rem] bg-surface p-5 ring-1 ring-white/10 transition hover:ring-primary/60">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/15 text-primary-bright">
                <IconeJeu nom={j.icone} taille={26} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-display text-lg font-bold">{j.nom}</span>
                <span className="mt-0.5 block text-sm text-muted">{j.desc}</span>
              </span>
              <span className="text-muted"><IconeJeu nom="fleche" taille={18} /></span>
            </Link>
          ))}
        </div>
      </main>
    </>
  );
}
