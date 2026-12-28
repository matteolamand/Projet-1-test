"use client";
import Link from "next/link";
import { useState } from "react";
import Nav from "@/components/Nav";
import { nouvellePartieIndices, repondreIndices, session } from "@/lib/store";
import {
  MODES_QUATRE_INDICES, type ConfigModeQuatreIndices, type ModeQuatreIndices,
} from "@/lib/quatre-indices-config";

interface Indice { type: string; icone: string; titre: string; texte: string }
interface Manche {
  indices: Indice[]; totalIndices: number; essaisRestants: number;
  pointsPotentiels: number; choix: string[]; choixRates: string[];
}
interface Resultat {
  correct: boolean; mancheFinie: boolean; reponse?: string; points?: number;
  score?: number; terminee?: boolean; packsBonus?: number;
  coinsGagnes?: number; pointsGagnes?: number; meilleurScore?: number;
  essaisRestants?: number; pointsPotentiels?: number;
  indices?: Indice[]; totalIndices?: number;
  choix?: string[]; choixRates?: string[];
}
const MODES: ConfigModeQuatreIndices[] = [
  MODES_QUATRE_INDICES.facile,
  MODES_QUATRE_INDICES.intermediaire,
  MODES_QUATRE_INDICES.difficile,
];

export default function QuatreIndices() {
  const [partieId, setPartieId] = useState<string | null>(null);
  const [manches, setManches] = useState<Manche[]>([]);
  const [index, setIndex] = useState(0);
  const [message, setMessage] = useState("");
  const [resultat, setResultat] = useState<Resultat | null>(null);
  const [score, setScore] = useState(0);
  const [erreur, setErreur] = useState("");
  const [enCours, setEnCours] = useState(false);
  const [mode, setMode] = useState<ModeQuatreIndices>("intermediaire");
  const config = MODES_QUATRE_INDICES[mode];
  const connecte = typeof window !== "undefined" && !!session();

  async function demarrer() {
    if (enCours) return;
    setErreur(""); setEnCours(true);
    try {
      const d = await nouvellePartieIndices(mode);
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
    try { majManche(await repondreIndices(partieId, index, "indice")); }
    catch (e) { setErreur(e instanceof Error ? e.message : "Erreur."); }
    finally { setEnCours(false); }
  }
  async function repondre(action: "reponse" | "abandon", choix?: string) {
    if (!partieId || resultat || enCours || (action === "reponse" && !choix)) return;
    setEnCours(true);
    try {
      const r: Resultat = await repondreIndices(partieId, index, action, choix);
      majManche(r);
      if (!r.mancheFinie) {
        setMessage(`❌ Pas lui ! −${config.penaliteEssai} points. Il reste ${r.essaisRestants} réponse${(r.essaisRestants ?? 0) > 1 ? "s" : ""} possible${(r.essaisRestants ?? 0) > 1 ? "s" : ""} pour ${r.pointsPotentiels} points.`);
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
        <h1 className="mt-2 font-display text-4xl font-black">🖼️ 4 indices 1 joueur</h1>
        <p className="mt-2 text-muted">
          Quatre indices, un joueur à retrouver, sans chrono : prends ton temps.
          Les indices changent à chaque manche — nationalité, poste, club, palmarès,
          coéquipier… Choisis ton niveau, révèle les indices un par un et réponds
          parmi 4 joueurs. Les quatre réponses ont toujours quatre nationalités
          différentes et quatre postes différents, et aucun leurre n&apos;a joué dans
          un club du joueur mystère : un indice ne peut désigner qu&apos;une seule réponse.
        </p>

        {!partieId ? (
          <div className="mt-8 rounded-[var(--radius-card)] bg-surface p-6 text-center ring-1 ring-white/10 sm:p-10">
            <p className="text-5xl">🖼️</p>
            <p className="mt-3 font-display text-xl font-bold">
              5 manches, 4 indices par joueur, jusqu&apos;à {config.pointsManche} points par manche
            </p>
            <div className="mx-auto mt-5 grid max-w-2xl grid-cols-1 gap-3 text-left sm:grid-cols-3" role="radiogroup" aria-label="Niveau de difficulté">
              {MODES.map(m => (
                <button key={m.id} type="button" role="radio" aria-checked={mode === m.id} onClick={() => setMode(m.id)}
                  className={`rounded-2xl p-4 ring-1 transition ${mode === m.id ? "bg-primary text-on-primary ring-primary" : "bg-background ring-white/10 hover:ring-primary/60"}`}>
                  <span className="font-display text-lg font-black">{m.label}</span>
                  <span className={`mt-1 block text-sm ${mode === m.id ? "" : "text-muted"}`}>{m.description}</span>
                  <span className="mt-2 block text-xs font-semibold">
                    {m.pointsManche} pts/manche · indice −{m.coutIndice} · faux −{m.penaliteEssai}
                  </span>
                </button>
              ))}
            </div>
            <p className="mt-4 text-sm text-muted">
              {config.seuilPack1} points = 1 pack bonus{config.seuilPack2 < 9999 ? `, ${config.seuilPack2} = 2 packs` : ""}, Coins selon le score
              {config.pointsCommuns ? ` et +${config.pointsCommuns} points communs dès ${config.seuilPointsCommuns} points` : ", sans points communs en facile"}.
              Aucun temps de réponse.
            </p>
            {connecte ? (
              <button onClick={demarrer} disabled={enCours} className="mt-5 rounded-full bg-primary px-8 py-3 font-semibold text-on-primary disabled:opacity-40">
                Commencer la partie
              </button>
            ) : (
              <Link href="/inscription" className="mt-5 inline-block rounded-full bg-primary px-8 py-3 font-semibold text-on-primary">
                Créer un compte pour jouer
              </Link>
            )}
            {erreur && <p className="mt-3 text-sm text-red-400">{erreur}</p>}
          </div>
        ) : resultat?.terminee ? (
          <div className="mt-8 rounded-[var(--radius-card)] bg-surface p-6 text-center ring-1 ring-primary/40 sm:p-10">
            <p className="text-5xl">🏁</p>
            <h2 className="mt-3 font-display text-3xl font-black">{resultat.score} / {config.pointsManche * 5} points</h2>
            <p className="mt-1 text-sm text-muted">Mode {config.label}</p>
            <p className="mt-2 text-muted">Meilleur score : {resultat.meilleurScore}</p>
            {!!resultat.coinsGagnes && <p className="mt-2 font-semibold text-primary-bright">🪙 +{resultat.coinsGagnes} Coins gagnés !</p>}
            {!!resultat.pointsGagnes && <p className="mt-1 font-semibold text-primary-bright">⭐ +{resultat.pointsGagnes} points communs à tous tes albums !</p>}
            {resultat.packsBonus ? (
              <p className="mt-4 font-semibold text-primary-bright">
                🎴 +{resultat.packsBonus} pack{resultat.packsBonus > 1 ? "s" : ""} bonus !
              </p>
            ) : <p className="mt-4 text-muted">Encore un effort : {config.seuilPack1} points pour gagner un pack bonus.</p>}
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {MODES.map(m => (
                <button key={m.id} onClick={() => setMode(m.id)}
                  className={`rounded-full px-4 py-3 font-semibold ring-1 ${mode === m.id ? "bg-primary text-on-primary ring-primary" : "bg-surface-high ring-white/10"}`}>
                  {m.label}
                </button>
              ))}
              <button onClick={demarrer} disabled={enCours} className="rounded-full bg-primary px-6 py-3 font-semibold text-on-primary disabled:opacity-40">Rejouer</button>
              <Link href="/" className="rounded-full bg-surface-high px-6 py-3 font-semibold ring-1 ring-white/10">🏠 Accueil</Link>
              <Link href="/albums" className="rounded-full bg-surface-high px-6 py-3 font-semibold ring-1 ring-white/10">Ouvrir mes packs</Link>
            </div>
          </div>
        ) : manche && (
          <div className="mt-8 rounded-[var(--radius-card)] bg-surface p-4 ring-1 ring-white/10 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted">
              <span>Manche {index + 1} / {manches.length} · {config.label}</span>
              <span>Essais : {"⚽".repeat(manche.essaisRestants)}{"·".repeat(4 - manche.essaisRestants)}</span>
              <span>Score : <strong className="text-foreground">{score}</strong> · Manche : <strong className="text-primary-bright">{manche.pointsPotentiels} pts</strong></span>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              {Array.from({ length: manche.totalIndices }, (_, i) => {
                const indice = manche.indices[i];
                return (
                  <div key={i} className={`min-h-32 rounded-2xl p-4 text-center ring-1 ${indice ? "bg-background ring-primary/40" : "bg-background/50 ring-white/10"}`}>
                    {indice ? (
                      <>
                        <p className="text-3xl">{indice.icone}</p>
                        <p className="mt-1 font-label text-xs uppercase tracking-widest text-primary">{indice.titre}</p>
                        <p className="mt-1 font-semibold">{indice.texte}</p>
                      </>
                    ) : (
                      <>
                        <p className="text-3xl text-muted">❓</p>
                        <p className="mt-2 text-sm text-muted">Indice {i + 1}</p>
                      </>
                    )}
                  </div>
                );
              })}
            </div>

            {!resultat && manche.indices.length < manche.totalIndices && (
              <button onClick={indiceSuivant} disabled={enCours} className="mx-auto mt-4 block text-sm text-primary disabled:opacity-40">
                💡 Révéler l&apos;indice suivant ({manche.indices.length + 1}/{manche.totalIndices}, −{config.coutIndice} points)
              </button>
            )}
            {message && <p className="mt-4 text-center font-semibold text-red-300">{message}</p>}

            <div className="mt-6">
              <p className="text-center font-display text-lg font-bold">Qui est ce joueur ?</p>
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
