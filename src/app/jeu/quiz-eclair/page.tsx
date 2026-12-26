"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Nav from "@/components/Nav";
import ChoixAlbumPoints from "@/components/ChoixAlbumPoints";
import { nouvellePartieQuiz, repondreQuiz, session } from "@/lib/store";

interface Question { question: string; reponses: string[] }

export default function QuizEclair() {
  const [partieId, setPartieId] = useState<string | null>(null);
  const [question, setQuestion] = useState<Question | null>(null);
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [serie, setSerie] = useState(0);
  const [temps, setTemps] = useState(10);
  const [feedback, setFeedback] = useState<{ correct: boolean; bonneReponse: number; points: number } | null>(null);
  const [fin, setFin] = useState<{ score: number; packsBonus: number; coinsGagnes?: number; meilleurScore: number } | null>(null);
  const [erreur, setErreur] = useState("");
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const connecte = typeof window !== "undefined" && !!session();

  function lancerChrono() {
    if (timer.current) clearInterval(timer.current);
    setTemps(10);
    timer.current = setInterval(() => setTemps(t => Math.max(0, +(t - 0.1).toFixed(1))), 100);
  }
  useEffect(() => () => { if (timer.current) clearInterval(timer.current); }, []);
  useEffect(() => {
    if (temps <= 0 && question && !feedback && !fin) repondre(-1);
  }, [temps]);

  async function demarrer() {
    setErreur(""); setFin(null); setScore(0); setSerie(0); setIndex(0); setFeedback(null);
    try {
      const d = await nouvellePartieQuiz();
      setPartieId(d.partieId); setQuestion(d.question); lancerChrono();
    } catch (e) { setErreur(e instanceof Error ? e.message : "Erreur."); }
  }
  async function repondre(choix: number) {
    if (!partieId || feedback) return;
    if (timer.current) clearInterval(timer.current);
    try {
      const d = await repondreQuiz(partieId, choix);
      setFeedback({ correct: d.correct, bonneReponse: d.bonneReponse, points: d.points });
      setScore(d.score); setSerie(d.serie);
      setTimeout(() => {
        setFeedback(null);
        if (d.terminee) { setFin(d); setQuestion(null); }
        else { setIndex(d.index); setQuestion(d.question); lancerChrono(); }
      }, 1200);
    } catch (e) { setErreur(e instanceof Error ? e.message : "Erreur."); }
  }

  return (
    <>
      <Nav />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8">
        <Link href="/jeu" className="text-sm text-primary">← Mini-jeux</Link>
        <h1 className="mt-2 font-display text-4xl font-black">⚡ Quiz éclair</h1>
        <ChoixAlbumPoints />
        <p className="mt-2 text-muted">
          10 questions, 10 secondes chacune. 50 points par bonne réponse + bonus de rapidité.
          600 points = 1 pack bonus, 850 = 2 packs !
        </p>

        {!partieId && !fin && (
          <div className="mt-8 rounded-[var(--radius-card)] bg-surface p-10 text-center ring-1 ring-white/10">
            <p className="text-5xl">⚡</p>
            <p className="mt-3 font-display text-xl font-bold">Prêt à répondre vite ?</p>
            {connecte ? (
              <button onClick={demarrer} className="mt-5 rounded-full bg-primary px-8 py-3 font-semibold text-on-primary">Commencer</button>
            ) : (
              <Link href="/inscription" className="mt-5 inline-block rounded-full bg-primary px-8 py-3 font-semibold text-on-primary">Créer un compte pour jouer</Link>
            )}
            {erreur && <p className="mt-3 text-sm text-red-400">{erreur}</p>}
          </div>
        )}

        {fin && (
          <div className="mt-8 rounded-[var(--radius-card)] bg-surface p-10 text-center ring-1 ring-primary/40">
            <p className="text-5xl">🏁</p>
            <h2 className="mt-3 font-display text-3xl font-black">{fin.score} / 1000 points</h2>
            <p className="mt-2 text-muted">Meilleur score : {fin.meilleurScore}</p>
            {!!fin.coinsGagnes && <p className="mt-2 font-semibold text-primary-bright">🪙 +{fin.coinsGagnes} Coins gagnés !</p>}
            {fin.packsBonus > 0
              ? <p className="mt-4 font-semibold text-primary-bright">🎴 +{fin.packsBonus} pack{fin.packsBonus > 1 ? "s" : ""} bonus Ligue des champions !</p>
              : <p className="mt-4 text-muted">Encore un effort : 600 points pour gagner un pack bonus.</p>}
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button onClick={demarrer} className="rounded-full bg-primary px-6 py-3 font-semibold text-on-primary">Rejouer</button>
              <Link href="/albums/ligue-des-champions" className="rounded-full bg-surface-high px-6 py-3 font-semibold ring-1 ring-white/10">Ouvrir mes packs</Link>
            </div>
          </div>
        )}

        {question && !fin && (
          <div className="mt-8 rounded-[var(--radius-card)] bg-surface p-6 ring-1 ring-white/10">
            <div className="flex items-center justify-between text-sm text-muted">
              <span>Question {index + 1} / 10</span>
              <span>{serie >= 2 && <span className="mr-3 font-semibold text-primary-bright">🔥 Série de {serie}</span>}
                Score : <strong className="text-foreground">{score}</strong></span>
            </div>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
              <div className={`h-full origin-left transition-transform duration-100 ${temps <= 3 ? "bg-red-400" : "bg-primary"}`}
                style={{ transform: `scaleX(${temps / 10})` }} />
            </div>
            <p className="mt-2 text-right font-label text-sm">{temps.toFixed(1)}s</p>
            <h2 className="mt-2 font-display text-2xl font-bold">{question.question}</h2>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {question.reponses.map((r, i) => {
                const estBonne = feedback && i === feedback.bonneReponse;
                return (
                  <button key={i} onClick={() => repondre(i)} disabled={!!feedback}
                    className={`rounded-full px-5 py-3 font-semibold ring-1 transition ${
                      estBonne ? "bg-primary text-on-primary ring-primary"
                      : feedback ? "bg-background text-muted opacity-50 ring-white/10"
                      : "bg-background ring-white/10 hover:ring-primary/60"}`}>
                    {r}
                  </button>
                );
              })}
            </div>
            {feedback && (
              <p className="mt-5 text-center font-display text-xl font-bold">
                {feedback.correct ? `✅ +${feedback.points} points` : "❌ Raté !"}
              </p>
            )}
            {erreur && <p className="mt-3 text-center text-sm text-red-400">{erreur}</p>}
          </div>
        )}
      </main>
    </>
  );
}
