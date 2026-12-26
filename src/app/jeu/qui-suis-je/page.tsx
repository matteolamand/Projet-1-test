"use client";
import Link from "next/link";
import { useState } from "react";
import Nav from "@/components/Nav";
import { nouvellePartie, repondreJeu, session } from "@/lib/store";

interface Indice { titre: string; texte: string }
interface Manche { indices: Indice[]; totalIndices: number; essaisRestants: number; pointsPotentiels: number }
interface Resultat {
  correct: boolean; mancheFinie: boolean; reponse?: string; points?: number; score?: number;
  terminee?: boolean; packsBonus?: number; coinsGagnes?: number; pointsGagnes?: number;
  meilleurScore?: number; essaisRestants?: number; pointsPotentiels?: number;
  indices?: Indice[]; totalIndices?: number;
}

export default function Jeu() {
  const [partieId, setPartieId] = useState<string | null>(null);
  const [manches, setManches] = useState<Manche[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [index, setIndex] = useState(0);
  const [saisie, setSaisie] = useState("");
  const [message, setMessage] = useState("");
  const [resultat, setResultat] = useState<Resultat | null>(null);
  const [score, setScore] = useState(0);
  const [erreur, setErreur] = useState("");
  const connecte = typeof window !== "undefined" && !!session();

  async function demarrer() {
    setErreur("");
    try {
      const d = await nouvellePartie();
      setPartieId(d.partieId); setManches(d.manches); setSuggestions(d.suggestions ?? []);
      setIndex(0); setSaisie(""); setMessage(""); setResultat(null); setScore(0);
    } catch (e) { setErreur(e instanceof Error ? e.message : "Erreur."); }
  }
  function majManche(r: Resultat) {
    setManches(ms => ms.map((m, i) => i === index ? {
      ...m,
      indices: r.indices ?? m.indices,
      totalIndices: r.totalIndices ?? m.totalIndices,
      essaisRestants: r.essaisRestants ?? m.essaisRestants,
      pointsPotentiels: r.pointsPotentiels ?? m.pointsPotentiels,
    } : m));
  }
  async function indiceSuivant() {
    if (!partieId || resultat) return;
    try { majManche(await repondreJeu(partieId, index, "indice")); }
    catch (e) { setErreur(e instanceof Error ? e.message : "Erreur."); }
  }
  async function repondre(action: "reponse" | "abandon") {
    if (!partieId || resultat || (action === "reponse" && !saisie.trim())) return;
    try {
      const r: Resultat = await repondreJeu(partieId, index, action, saisie.trim());
      if (!r.mancheFinie) {
        majManche(r); setSaisie("");
        setMessage(`❌ Pas lui ! Plus que ${r.essaisRestants} essai${(r.essaisRestants ?? 0) > 1 ? "s" : ""} (−15 points). Un indice de plus ?`);
        return;
      }
      setResultat(r); setScore(r.score ?? score); setMessage("");
    } catch (e) { setErreur(e instanceof Error ? e.message : "Erreur."); }
  }
  function suivante() { setIndex(i => i + 1); setSaisie(""); setMessage(""); setResultat(null); }

  const manche = manches[index];
  const filtrees = saisie.trim().length >= 2
    ? suggestions.filter(n => n.toLowerCase().includes(saisie.trim().toLowerCase())).slice(0, 6)
    : [];

  return (
    <>
      <Nav />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8">
        <Link href="/jeu" className="text-sm text-primary">← Mini-jeux</Link>
        <h1 className="mt-2 font-display text-4xl font-black">🕵️ Qui suis-je ?</h1>
        <p className="mt-2 text-muted">
          Un joueur mystère, des indices variés : club de départ très jeune, poste et époque,
          nationalité, parcours, statistiques, fait marquant… Chaque indice en plus coûte
          12 points, tu as 3 essais par manche (−15 par faux). 300 points = 1 pack bonus,
          450 = 2 packs, plus des Coins et +5 points communs si tu gagnes.
        </p>

        {!partieId ? (
          <div className="mt-8 rounded-[var(--radius-card)] bg-surface p-10 text-center ring-1 ring-white/10">
            <p className="text-5xl">⚽</p>
            <p className="mt-3 font-display text-xl font-bold">5 manches, jusqu&apos;à 100 points par manche</p>
            <p className="mt-2 text-sm text-muted">Joueurs variés, pas que des stars : à toi de doser les indices.</p>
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
            {!!resultat.pointsGagnes && <p className="mt-1 font-semibold text-primary-bright">⭐ +{resultat.pointsGagnes} points communs à tous tes albums !</p>}
            {resultat.packsBonus ? (
              <p className="mt-4 font-semibold text-primary-bright">
                🎴 +{resultat.packsBonus} pack{resultat.packsBonus > 1 ? "s" : ""} bonus !
              </p>
            ) : <p className="mt-4 text-muted">Encore un effort : 300 points pour gagner un pack bonus.</p>}
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button onClick={demarrer} className="rounded-full bg-primary px-6 py-3 font-semibold text-on-primary">Rejouer</button>
              <Link href="/albums" className="rounded-full bg-surface-high px-6 py-3 font-semibold ring-1 ring-white/10">Ouvrir mes packs</Link>
            </div>
          </div>
        ) : manche && (
          <div className="mt-8 rounded-[var(--radius-card)] bg-surface p-6 ring-1 ring-white/10">
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted">
              <span>Manche {index + 1} / {manches.length}</span>
              <span>Essais : {"⚽".repeat(manche.essaisRestants)}{"·".repeat(3 - manche.essaisRestants)}</span>
              <span>Score : <strong className="text-foreground">{score}</strong> · Manche : <strong className="text-primary-bright">{manche.pointsPotentiels} pts</strong></span>
            </div>

            <div className="mt-5 space-y-3">
              {manche.indices.map((ind, i) => (
                <div key={i} className="rounded-2xl bg-background px-4 py-3 ring-1 ring-primary/30">
                  <p className="font-label text-xs uppercase tracking-widest text-primary">{ind.titre}</p>
                  <p className="mt-1 font-semibold">{ind.texte}</p>
                </div>
              ))}
            </div>

            {!resultat && manche.indices.length < manche.totalIndices && (
              <button onClick={indiceSuivant} className="mx-auto mt-4 block text-sm text-primary">
                💡 Indice suivant ({manche.indices.length + 1}/{manche.totalIndices}, −12 points)
              </button>
            )}
            {message && <p className="mt-4 text-center font-semibold text-red-300">{message}</p>}

            {!resultat && (
              <div className="relative mt-6">
                <div className="flex flex-col gap-3 sm:flex-row">
                  <input value={saisie} onChange={e => setSaisie(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && repondre("reponse")}
                    placeholder="Nom du joueur… (nom de famille accepté)"
                    className="min-w-0 flex-1 rounded-full bg-background px-5 py-3 font-semibold ring-1 ring-white/10 outline-none focus:ring-primary/60" />
                  <button onClick={() => repondre("reponse")} disabled={!saisie.trim()}
                    className="rounded-full bg-primary px-6 py-3 font-semibold text-on-primary disabled:opacity-40">
                    Valider
                  </button>
                </div>
                {filtrees.length > 0 && !filtrees.includes(saisie.trim()) && (
                  <div className="absolute inset-x-0 top-full z-10 mt-2 overflow-hidden rounded-2xl bg-surface-high ring-1 ring-white/10">
                    {filtrees.map(n => (
                      <button key={n} onClick={() => setSaisie(n)}
                        className="block w-full px-5 py-2.5 text-left font-semibold hover:bg-background">{n}</button>
                    ))}
                  </div>
                )}
                <button onClick={() => repondre("abandon")} className="mx-auto mt-4 block text-sm text-muted">
                  Je donne ma langue au chat
                </button>
              </div>
            )}

            {resultat && (
              <div className="mt-6 text-center">
                <p className="font-display text-xl font-bold">
                  {resultat.correct ? `✅ Bravo, c'était ${resultat.reponse} ! +${resultat.points} points` : `❌ C'était ${resultat.reponse}`}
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
