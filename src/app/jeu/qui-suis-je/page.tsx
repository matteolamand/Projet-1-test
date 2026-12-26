"use client";
import Link from "next/link";
import { useState } from "react";
import Nav from "@/components/Nav";
import ChoixAlbumPoints from "@/components/ChoixAlbumPoints";
import { nouvellePartie, repondreJeu, session } from "@/lib/store";

interface Manche { clubs: string[]; poste: string; nationalite: string; choix: string[] }
interface Resultat { correct: boolean; reponse: string; points: number; score: number; terminee: boolean; packsBonus: number; coinsGagnes?: number; meilleurScore: number }

export default function Jeu() {
  const [partieId, setPartieId] = useState<string | null>(null);
  const [manches, setManches] = useState<Manche[]>([]);
  const [index, setIndex] = useState(0);
  const [indices, setIndices] = useState(1);
  const [resultat, setResultat] = useState<Resultat | null>(null);
  const [score, setScore] = useState(0);
  const [erreur, setErreur] = useState("");
  const connecte = typeof window !== "undefined" && !!session();

  async function demarrer() {
    setErreur("");
    try {
      const d = await nouvellePartie();
      setPartieId(d.partieId); setManches(d.manches); setIndex(0);
      setIndices(1); setResultat(null); setScore(0);
    } catch (e) { setErreur(e instanceof Error ? e.message : "Erreur."); }
  }
  async function repondre(choix: string) {
    if (!partieId || resultat) return;
    try {
      const r = await repondreJeu(partieId, index, choix, indices);
      setResultat(r); setScore(r.score);
    } catch (e) { setErreur(e instanceof Error ? e.message : "Erreur."); }
  }
  function suivante() { setIndex(i => i + 1); setIndices(1); setResultat(null); }

  const manche = manches[index];
  const maxIndices = manche ? manche.clubs.length + 2 : 1;
  const clubsVisibles = manche ? manche.clubs.slice(0, Math.min(indices, manche.clubs.length)) : [];
  const posteVisible = manche && indices > manche.clubs.length;
  const nationaliteVisible = manche && indices > manche.clubs.length + 1;

  return (
    <>
      <Nav />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8">
        <Link href="/jeu" className="text-sm text-primary">← Mini-jeux</Link>
        <h1 className="mt-2 font-display text-4xl font-black">🕵️ Qui suis-je ?</h1>
        <ChoixAlbumPoints />
        <p className="mt-2 text-muted">
          Retrouve le joueur à partir des clubs de sa carrière, dans l'ordre.
          Moins tu utilises d'indices, plus tu marques de points. 300 points = 1 pack bonus, 450 = 2 packs !
        </p>

        {!partieId ? (
          <div className="mt-8 rounded-[var(--radius-card)] bg-surface p-10 text-center ring-1 ring-white/10">
            <p className="text-5xl">⚽</p>
            <p className="mt-3 font-display text-xl font-bold">5 manches, 100 points par manche</p>
            {connecte ? (
              <button onClick={demarrer} className="mt-5 rounded-full bg-primary px-8 py-3 font-semibold text-on-primary">Commencer la partie</button>
            ) : (
              <Link href="/inscription" className="mt-5 inline-block rounded-full bg-primary px-8 py-3 font-semibold text-on-primary">Créer un compte pour jouer</Link>
            )}
            {erreur && <p className="mt-3 text-sm text-red-400">{erreur}</p>}
          </div>
        ) : resultat?.terminee ? (
          <div className="mt-8 rounded-[var(--radius-card)] bg-surface p-10 text-center ring-1 ring-primary/40">
            <p className="text-5xl">🏁</p>
            <h2 className="mt-3 font-display text-3xl font-black">{resultat.score} / 500 points</h2>
            <p className="mt-2 text-muted">Meilleur score : {resultat.meilleurScore}</p>
            {!!resultat.coinsGagnes && <p className="mt-2 font-semibold text-primary-bright">🪙 +{resultat.coinsGagnes} Coins gagnés !</p>}
            {resultat.packsBonus > 0 ? (
              <p className="mt-4 font-semibold text-primary-bright">
                🎴 +{resultat.packsBonus} pack{resultat.packsBonus > 1 ? "s" : ""} bonus Ligue des champions !
              </p>
            ) : <p className="mt-4 text-muted">Encore un effort : 300 points pour gagner un pack bonus.</p>}
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button onClick={demarrer} className="rounded-full bg-primary px-6 py-3 font-semibold text-on-primary">Rejouer</button>
              <Link href="/albums/ligue-des-champions" className="rounded-full bg-surface-high px-6 py-3 font-semibold ring-1 ring-white/10">Ouvrir mes packs</Link>
            </div>
          </div>
        ) : manche && (
          <div className="mt-8 rounded-[var(--radius-card)] bg-surface p-6 ring-1 ring-white/10">
            <div className="flex items-center justify-between text-sm text-muted">
              <span>Manche {index + 1} / {manches.length}</span>
              <span>Score : <strong className="text-foreground">{score}</strong></span>
            </div>
            <p className="mt-5 text-center font-label text-xs uppercase tracking-widest text-muted">Mon parcours</p>
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
              {clubsVisibles.map((club, i) => (
                <span key={i} className="flex items-center gap-2">
                  {i > 0 && <span className="text-primary">→</span>}
                  <span className="rounded-full bg-background px-4 py-2 font-semibold ring-1 ring-primary/40">{club}</span>
                </span>
              ))}
              {indices < manche.clubs.length && <span className="text-muted">→ …</span>}
            </div>
            {posteVisible && <p className="mt-3 text-center text-sm text-muted">Poste : {manche.poste}</p>}
            {nationaliteVisible && <p className="mt-1 text-center text-sm text-muted">Nationalité : {manche.nationalite}</p>}

            {!resultat && indices < maxIndices && (
              <button onClick={() => setIndices(i => i + 1)} className="mx-auto mt-5 block text-sm text-primary">
                💡 Indice suivant (−20 points)
              </button>
            )}

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {manche.choix.map(choix => {
                const estReponse = resultat && choix === resultat.reponse;
                const estFaux = resultat && !resultat.correct && choix !== resultat.reponse;
                return (
                  <button key={choix} onClick={() => repondre(choix)} disabled={!!resultat}
                    className={`rounded-full px-5 py-3 font-semibold ring-1 transition ${
                      estReponse ? "bg-primary text-on-primary ring-primary"
                      : estFaux ? "bg-background text-muted opacity-50 ring-white/10"
                      : "bg-background ring-white/10 hover:ring-primary/60"}`}>
                    {choix}
                  </button>
                );
              })}
            </div>

            {resultat && (
              <div className="mt-6 text-center">
                <p className="font-display text-xl font-bold">
                  {resultat.correct ? `✅ Bravo ! +${resultat.points} points` : `❌ C'était ${resultat.reponse}`}
                </p>
                <button onClick={suivante} className="mt-4 rounded-full bg-primary px-6 py-3 font-semibold text-on-primary">
                  Manche suivante →
                </button>
              </div>
            )}
            {erreur && <p className="mt-3 text-center text-sm text-red-400">{erreur}</p>}
          </div>
        )}
      </main>
    </>
  );
}
