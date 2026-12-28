import Link from "next/link";
import Nav from "@/components/Nav";
const JEUX = [
  { href: "/jeu/qui-suis-je", icone: "🕵️", nom: "Qui suis-je ?", desc: "Joueur mystère en facile, intermédiaire ou difficile : indices variés à la première personne, leurres filtrés anti-ambiguïté, 4 réponses, 5 manches et récompenses selon le niveau." },
  { href: "/jeu/morpion", icone: "❌⭕", nom: "Morpion foot", desc: "Football tic-tac-toe : draftez tour à tour équipes, nations, coupes et « j'ai joué avec », puis nomme le joueur au croisement des critères, timer par tour, facile à difficile, contre l'ordinateur ou à 2 sur le même écran." },
  { href: "/jeu/quiz-eclair", icone: "⚡", nom: "Quiz éclair", desc: "10 questions foot en rafale, 10 000 questions par niveau sans répétition : timer et récompenses selon le niveau, faits mis à jour fin 2026." },
  { href: "/jeu/4-indices", icone: "🖼️", nom: "4 indices 1 joueur", desc: "4 indices variés révélés un par un, sans chrono, en facile, intermédiaire ou difficile : nationalité, poste, club, palmarès, coéquipier, 4 réponses anti-ambiguïté et récompenses selon le niveau." },
];
export default function MiniJeux() {
  return (
    <>
      <Nav />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <p className="font-label text-xs uppercase tracking-[0.3em] text-primary">Mode jeu</p>
        <h1 className="mt-2 font-display text-4xl font-black">Mini-jeux</h1>
        <p className="mt-2 text-muted">Joue, marque des points, gagne des Coins 🪙 et des packs bonus pour tes albums.</p>
        <p className="mt-4 text-sm font-semibold text-muted">⭐ Mini-jeu gagné : +5 points communs à tous tes albums (3 fois par jour au maximum), à dépenser sur la carte de ton choix.</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {JEUX.map(j => j.href === "#" ? (
            <div key={j.nom} className="cc-bloc rounded-[var(--radius-card)] bg-surface p-6 opacity-60 ring-1 ring-white/10">
              <p className="text-4xl">{j.icone}</p>
              <h2 className="mt-3 font-display text-2xl font-bold">{j.nom}</h2>
              <p className="mt-2 text-sm text-muted">{j.desc}</p>
            </div>
          ) : (
            <Link key={j.nom} href={j.href} className="cc-bloc rounded-[var(--radius-card)] bg-surface p-6 ring-1 ring-white/10 transition hover:ring-primary/60">
              <p className="text-4xl">{j.icone}</p>
              <h2 className="mt-3 font-display text-2xl font-bold">{j.nom}</h2>
              <p className="mt-2 text-sm text-muted">{j.desc}</p>
              <p className="mt-4 font-semibold text-primary">Jouer →</p>
            </Link>
          ))}
        </div>
      </main>
    </>
  );
}
