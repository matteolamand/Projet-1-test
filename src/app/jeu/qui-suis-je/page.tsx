"use client";
import Link from "next/link";
import { useState } from "react";
import Nav from "@/components/Nav";
import { nouvellePartie, repondreJeu, session } from "@/lib/store";

interface Indice { titre: string; texte: string }
interface Manche {
  indices: Indice[]; totalIndices: number; essaisRestants: number; pointsPotentiels: number;
  choix: string[]; choixRates: string[];
}
interface Resultat {
  correct: boolean; mancheFinie: boolean; reponse?: string; points?: number; score?: number;
  terminee?: boolean; packsBonus?: number; coinsGagnes?: number; pointsGagnes?: number;
  meilleurScore?: number; essaisRestants?: number; pointsPotentiels?: number;
  indices?: Indice[]; totalIndices?: number; choix?: string[]; choixRates?: string[];
}

export default function Jeu() {
  const [partieId, setPartieId] = useState<string | null>(null);
  const [manches, setManches] = useState<Manche[]>([]);
  const [index, setIndex] = useState(0);
  const [message, setMessage] = useState("");
  const [resultat, setResultat] = useState<Resultat | null>(null);
  const [score, setScore] = useState(0);
  const [erreur, setErreur] = useState("");
  const [enCours, setEnCours] = useState(false);
  const connecte = typeof window !== "undefined" && !!session();

  async function demarrer() {
    if (enCours) return;
    setErreur(""); setEnCours(true);
    try {
      const d = await nouvellePartie();
      setPartieId(d.partieId); setManches(d.manches);
      setIndex(0); setMessage(""); setResultat(null); setScore(0);
    } catch (e) { setErreur(e instanceof Error ? e.message : "Erreur."); }
    finally { setEnCours(false); }
  }
  function majManche(r: Resultat) {
    setManches(ms => ms.map((m, i) => i === index ? {
      ...m,
      indices: r.indices ?? m.indices,
      totalIndices: r.totalIndices ?? m.totalIndices,
      essaisRestants: r.essaisRestants ?? m.essaisRestants,
      pointsPotentiels: r.pointsPotentiels ?? m.pointsPotentiels,
      choix: r.choix ?? m.choix,
      choixRates: r.choixRates ?? m.choixRates,
    } : m));
  }
  async function indiceSuivant() {
    if (!partieId || resultat || enCours) return;
    setEnCours(true);
    try { majManche(await repondreJeu(partieId, index, "indice")); }
    catch (e) { setErreur(e instanceof Error ? e.message : "Erreur."); }
    finally { setEnCours(false); }
  }
  async function repondre(action: "reponse" | "abandon", choix?: string) {
    if (!partieId || resultat || enCours || (action === "reponse" && !choix)) return;
    setEnCours(true);
    try {
      const r: Resultat = await repondreJeu(partieId, index, action, choix);
      majManche(r);
      if (!r.mancheFinie) {
        setMessage(`❌ Pas lui ! −25 points. Il reste ${r.essaisRestants} réponse${(r.essaisRestants ?? 0) > 1 ? "s" : ""} possible${(r.essaisRestants ?? 0) > 1 ? "s" : ""} pour ${r.pointsPotentiels} points.`);
        return;
      }
      setResultat(r); setScore(r.score ?? score); setMessage("");
    } catch (e) { setErreur(e instanceof Error ? e.message : "Erreur."); }
    finally { setEnCours(false); }
  }
  function suivante() { setIndex(i => i + 1); setMessage(""); setResultat(null); }

  const manche = manches[index];

  return (
    <>
      <Nav />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8">
        <Link href="/jeu" className="text-sm text-primary">← Mini-jeux</Link>
        <h1 className="mt-2 font-display text-4xl font-black">🕵️ Qui suis-je ?</h1>
        <p className="mt-2 text-muted">
          Un joueur mystère te parle à la première personne, avec des indices qui changent
          à chaque manche : un club où il a joué, sa nationalité, un moment important,
          un coéquipier, des statistiques… Choisis parmi 4 joueurs.
          Chaque indice en plus coûte 12 points. Une mauvaise réponse coûte 25 points : 100 au départ, 75 après un faux, 50 après deux, 25 après trois (plancher).
          300 points = 1 pack bonus, 450 = 2 packs, plus des Coins et +5 points communs si tu gagnes.
        </p>

        {!partieId ? (
          <div className="mt-8 rounded-[var(--radius-card)] bg-surface p-10 text-center ring-1 ring-white/10">
            <p className="text-5xl">⚽</p>
            <p className="mt-3 font-display text-xl font-bold">5 manches, jusqu&apos;à 100 points par manche</p>
            <p className="mt-2 text-sm text-muted">Joueurs variés, pas que des stars : à toi de doser les indices.</p>
            {connecte ? (
              <button onClick={demarrer} disabled={enCours} className="mt-5 rounded-full bg-primary px-8 py-3 font-semibold text-on-primary disabled:opacity-40">Commencer la partie</button>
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
              <span>Essais : {"⚽".repeat(manche.essaisRestants)}{"·".repeat(4 - manche.essaisRestants)}</span>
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
              <button onClick={indiceSuivant} disabled={enCours} className="mx-auto mt-4 block text-sm text-primary disabled:opacity-40">
                💡 Indice suivant ({manche.indices.length + 1}/{manche.totalIndices}, −12 points)
              </button>
            )}
            {message && <p className="mt-4 text-center font-semibold text-red-300">{message}</p>}

            <div className="mt-6">
              <p className="text-center font-display text-lg font-bold">Qui suis-je ?</p>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {manche.choix.map(nom => {
                  const rate = manche.choixRates.includes(nom);
                  const bonneReponse = resultat?.reponse === nom;
                  return (
                    <button
                      key={nom}
                      onClick={() => repondre("reponse", nom)}
                      disabled={enCours || !!resultat || rate}
                      aria-label={rate ? `${nom}, déjà essayé` : nom}
                      className={`min-h-14 rounded-2xl px-4 py-3 text-left font-semibold ring-1 transition ${
                        bonneReponse
                          ? "bg-primary text-on-primary ring-primary"
                          : rate
                            ? "bg-background text-muted line-through opacity-45 ring-white/10"
                            : "bg-background ring-white/10 hover:ring-primary/60 disabled:opacity-60"
                      }`}
                    >
                      {rate ? "❌ " : bonneReponse ? "✅ " : ""}{nom}
                    </button>
                  );
                })}
              </div>
              {!resultat && (
                <button onClick={() => repondre("abandon")} disabled={enCours} className="mx-auto mt-4 block text-sm text-muted disabled:opacity-40">
                  Je donne ma langue au chat
                </button>
              )}
            </div>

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
