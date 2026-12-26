"use client";
import Link from "next/link";
import { useState } from "react";
import Nav from "@/components/Nav";
import ChoixAlbumPoints from "@/components/ChoixAlbumPoints";
import { nouvellePartieMorpion, repondreMorpion, session } from "@/lib/store";

interface Critere { type: string; valeur: string }
interface Case { choix: string[]; symbole: "X" | "O" | null; joueurPlace: string | null }

export default function Morpion() {
  const [partieId, setPartieId] = useState<string | null>(null);
  const [lignes, setLignes] = useState<Critere[]>([]);
  const [colonnes, setColonnes] = useState<Critere[]>([]);
  const [cases, setCases] = useState<Case[]>([]);
  const [selection, setSelection] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [fin, setFin] = useState<{ resultat: string; score: number; packsBonus: number; coinsGagnes?: number; meilleurScore: number } | null>(null);
  const connecte = typeof window !== "undefined" && !!session();

  async function demarrer() {
    setMessage(""); setFin(null); setSelection(null);
    try {
      const d = await nouvellePartieMorpion();
      setPartieId(d.partieId); setLignes(d.lignes); setColonnes(d.colonnes); setCases(d.cases);
    } catch (e) { setMessage(e instanceof Error ? e.message : "Erreur."); }
  }
  async function repondre(choix: string) {
    if (!partieId || selection === null) return;
    try {
      const d = await repondreMorpion(partieId, selection, choix);
      setCases(d.cases); setSelection(null);
      setMessage(d.correct ? `✅ ${choix}, bien vu !` : `❌ ${choix} ne correspond pas aux deux critères. L'ordinateur joue.`);
      if (d.terminee) setFin(d);
    } catch (e) { setMessage(e instanceof Error ? e.message : "Erreur."); }
  }

  return (
    <>
      <Nav />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8">
        <Link href="/jeu" className="text-sm text-primary">← Mini-jeux</Link>
        <h1 className="mt-2 font-display text-4xl font-black">❌⭕ Morpion foot</h1>
        <ChoixAlbumPoints />
        <p className="mt-2 text-muted">
          Pour placer ta croix, nomme un joueur qui correspond au club de la ligne <em>et</em> à la nationalité de la colonne.
          Victoire = 300 points et 1 pack bonus !
        </p>

        {!partieId ? (
          <div className="mt-8 rounded-[var(--radius-card)] bg-surface p-10 text-center ring-1 ring-white/10">
            <p className="text-5xl">⚽</p>
            {connecte ? (
              <button onClick={demarrer} className="mt-5 rounded-full bg-primary px-8 py-3 font-semibold text-on-primary">Commencer la partie</button>
            ) : (
              <Link href="/inscription" className="mt-5 inline-block rounded-full bg-primary px-8 py-3 font-semibold text-on-primary">Créer un compte pour jouer</Link>
            )}
            {message && <p className="mt-3 text-sm text-red-400">{message}</p>}
          </div>
        ) : (
          <>
            <div className="mt-8 overflow-x-auto">
              <table className="mx-auto border-separate" style={{ borderSpacing: 6 }}>
                <thead>
                  <tr>
                    <th />
                    {colonnes.map(c => (
                      <th key={c.valeur} className="rounded-xl bg-surface-high px-3 py-2 font-label text-xs uppercase tracking-wide">
                        🌍 {c.valeur}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {lignes.map((ligne, li) => (
                    <tr key={ligne.valeur}>
                      <th className="rounded-xl bg-surface-high px-3 py-2 text-left font-label text-xs uppercase tracking-wide">
                        🏟️ {ligne.valeur}
                      </th>
                      {[0, 1, 2].map(ci => {
                        const i = li * 3 + ci;
                        const c = cases[i];
                        return (
                          <td key={ci}>
                            <button disabled={!!c?.symbole || !!fin} onClick={() => setSelection(i)}
                              className={`h-28 w-32 rounded-xl p-2 text-center ring-1 transition sm:w-40 ${
                                selection === i ? "bg-primary/20 ring-primary"
                                : c?.symbole === "X" ? "bg-primary/15 ring-primary/60"
                                : c?.symbole === "O" ? "bg-red-500/10 ring-red-400/50"
                                : "bg-surface ring-white/10 hover:ring-primary/60"}`}>
                              {c?.symbole ? (
                                <>
                                  <span className="block text-3xl">{c.symbole === "X" ? "❌" : "⭕"}</span>
                                  <span className="mt-1 block text-xs font-semibold">{c.joueurPlace}</span>
                                </>
                              ) : <span className="text-2xl text-muted">?</span>}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {message && <p className="mt-4 text-center font-semibold">{message}</p>}

            {selection !== null && !fin && (
              <div className="mt-6 rounded-[var(--radius-card)] bg-surface p-6 ring-1 ring-primary/40">
                <p className="text-center font-semibold">
                  {lignes[Math.floor(selection / 3)].valeur} × {colonnes[selection % 3].valeur} — qui correspond ?
                </p>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {cases[selection].choix.map(choix => (
                    <button key={choix} onClick={() => repondre(choix)}
                      className="rounded-full bg-background px-5 py-3 font-semibold ring-1 ring-white/10 hover:ring-primary/60">
                      {choix}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {fin && (
              <div className="mt-6 rounded-[var(--radius-card)] bg-surface p-8 text-center ring-1 ring-primary/40">
                <p className="text-5xl">{fin.resultat === "X" ? "🏆" : fin.resultat === "nul" ? "🤝" : "🤖"}</p>
                <h2 className="mt-3 font-display text-3xl font-black">
                  {fin.resultat === "X" ? "Victoire !" : fin.resultat === "nul" ? "Match nul" : "L'ordinateur gagne"}
                </h2>
                <p className="mt-2 text-muted">{fin.score} points · meilleur score {fin.meilleurScore}</p>
                {fin.packsBonus > 0 && <p className="mt-3 font-semibold text-primary-bright">🎴 +1 pack bonus Ligue des champions !</p>}
                {!!fin.coinsGagnes && <p className="mt-2 font-semibold text-primary-bright">🪙 +{fin.coinsGagnes} Coins gagnés !</p>}
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <button onClick={demarrer} className="rounded-full bg-primary px-6 py-3 font-semibold text-on-primary">Rejouer</button>
                  <Link href="/albums/ligue-des-champions" className="rounded-full bg-surface-high px-6 py-3 font-semibold ring-1 ring-white/10">Ouvrir mes packs</Link>
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </>
  );
}
