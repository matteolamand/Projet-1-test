"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Nav from "@/components/Nav";
import FeuilleInfo from "@/components/FeuilleInfo";
import IconeJeu from "@/components/IconesJeu";
import { nouvellePartieQuiz, repondreQuiz, session } from "@/lib/store";
import { MODES_QUIZ, type NiveauQuiz } from "@/lib/questions";

interface Question { question: string; reponses: string[] }

export default function QuizEclair() {
  const [partieId, setPartieId] = useState<string | null>(null);
  const [question, setQuestion] = useState<Question | null>(null);
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [serie, setSerie] = useState(0);
  const [temps, setTemps] = useState(MODES_QUIZ.intermediaire.secondes);
  const [niveau, setNiveau] = useState<NiveauQuiz>("intermediaire");
  const mode = MODES_QUIZ[niveau];
  const scoreMax = 10 * (mode.base + mode.bonusMax);
  const [feedback, setFeedback] = useState<{ correct: boolean; bonneReponse: number; points: number } | null>(null);
  const [fin, setFin] = useState<{ score: number; packsBonus: number; coinsGagnes?: number; pointsGagnes?: number; meilleurScore: number } | null>(null);
  const [erreur, setErreur] = useState("");
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const connecte = typeof window !== "undefined" && !!session();

  function lancerChrono() {
    if (timer.current) clearInterval(timer.current);
    setTemps(mode.secondes);
    timer.current = setInterval(() => setTemps(t => Math.max(0, +(t - 0.1).toFixed(1))), 100);
  }
  useEffect(() => () => { if (timer.current) clearInterval(timer.current); }, []);
  useEffect(() => {
    if (temps <= 0 && question && !feedback && !fin) repondre(-1);
  }, [temps]);

  async function demarrer() {
    setErreur(""); setFin(null); setScore(0); setSerie(0); setIndex(0); setFeedback(null);
    try {
      const d = await nouvellePartieQuiz(niveau);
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
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-28 pt-4 lg:pb-10">
        <Link href="/jeu" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-primary"><span className="rotate-180"><IconeJeu nom="fleche" taille={16} /></span> Mini-jeux</Link>
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="flex items-center gap-2.5 font-display text-4xl font-black">
              <span className="text-primary-bright"><IconeJeu nom="eclair" taille={32} /></span> Quiz éclair
            </h1>
            <p className="mt-1.5 text-muted">10 questions, {mode.secondes} s chacune en {mode.nom.toLowerCase()}.</p>
          </div>
          <FeuilleInfo titre="Règles et barème" libelle="Règles et barème du Quiz éclair">
            <p>10 questions tirées dans un stock de 10 000 par niveau, sans répéter celles que tu as déjà vues.</p>
            <p>{mode.base} points par bonne réponse + bonus de rapidité (jusqu&apos;à +{mode.bonusMax}), en {mode.secondes} secondes par question.</p>
            <p>{mode.seuilPack} points = 1 pack bonus, {mode.seuilDeuxPacks} = 2 packs{mode.pointsCommuns ? `, +${mode.pointsCommuns} Points dès ${mode.seuilPack} points` : ""}. Les Coins gagnés servent à acheter des packs, les Points à améliorer tes cartes.</p>
          </FeuilleInfo>
        </div>

        {!partieId && !fin && (
          <div className="mt-8 rounded-[var(--radius-card)] bg-surface p-10 text-center ring-1 ring-white/10">
            <p className="flex justify-center text-primary-bright"><IconeJeu nom="eclair" taille={48} /></p>
            <p className="mt-3 font-display text-xl font-bold">Prêt à répondre vite ?</p>
            <div className="mt-5 grid gap-3 text-left sm:grid-cols-3">
              {(Object.keys(MODES_QUIZ) as NiveauQuiz[]).map(n => { const m = MODES_QUIZ[n]; return (
                <button key={n} onClick={() => setNiveau(n)} aria-pressed={niveau === n}
                  className={`min-h-11 rounded-2xl p-4 ring-1 transition ${niveau === n ? "bg-primary/15 ring-primary" : "bg-background ring-white/10 hover:ring-primary/60"}`}>
                  <span className="font-display text-lg font-black">{m.nom}</span>
                  <span className="mt-1 block text-sm text-muted">{m.secondes}s par question · {m.base}+{m.bonusMax} pts max</span>
                  <span className="block text-sm text-muted">Pack dès {m.seuilPack}{m.pointsCommuns ? ` · +${m.pointsCommuns} pts communs` : ""}</span>
                </button> ); })}
            </div>
            {connecte ? (
              <button onClick={demarrer} className="cc-bouton mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-8 py-3 font-semibold text-on-primary"><IconeJeu nom="lecture" taille={18} /> Commencer</button>
            ) : (
              <Link href="/inscription" className="cc-bouton mt-5 inline-flex min-h-11 items-center rounded-full bg-primary px-8 py-3 font-semibold text-on-primary">Créer un compte pour jouer</Link>
            )}
            {erreur && <p className="mt-3 text-sm text-red-400">{erreur}</p>}
          </div>
        )}

        {fin && (
          <div className="mt-8 rounded-[var(--radius-card)] bg-surface p-10 text-center ring-1 ring-primary/40">
            <p className="flex justify-center text-primary-bright"><IconeJeu nom="drapeau" taille={48} /></p>
            <h2 className="mt-3 font-display text-3xl font-black">{fin.score} / {scoreMax} points</h2>
            <p className="mt-2 text-muted">Meilleur score : {fin.meilleurScore}</p>
            {!!fin.pointsGagnes && <p className="mt-2 flex items-center justify-center gap-1.5 font-semibold text-primary-bright"><IconeJeu nom="points" taille={18} /> +{fin.pointsGagnes} Points !</p>}
            {!!fin.coinsGagnes && <p className="mt-2 flex items-center justify-center gap-1.5 font-semibold text-primary-bright"><IconeJeu nom="coin" taille={18} /> +{fin.coinsGagnes} Coins gagnés !</p>}
            {fin.packsBonus > 0
              ? <p className="mt-4 flex items-center justify-center gap-1.5 font-semibold text-primary-bright"><IconeJeu nom="pack" taille={18} /> +{fin.packsBonus} pack{fin.packsBonus > 1 ? "s" : ""} bonus Ligue des champions !</p>
              : <p className="mt-4 text-muted">Encore un effort : {mode.seuilPack} points pour gagner un pack bonus.</p>}
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button onClick={demarrer} className="cc-bouton inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-6 py-3 font-semibold text-on-primary"><IconeJeu nom="rejouer" taille={18} /> Rejouer en {mode.nom.toLowerCase()}</button>
              <button onClick={() => { setFin(null); setPartieId(null); }} className="inline-flex min-h-11 items-center rounded-full bg-surface-high px-6 py-3 font-semibold ring-1 ring-white/10">Changer de niveau</button>
              <Link href="/" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-surface-high px-6 py-3 font-semibold ring-1 ring-white/10"><IconeJeu nom="accueil" taille={18} /> Accueil</Link>
              <Link href="/albums/ligue-des-champions" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-surface-high px-6 py-3 font-semibold ring-1 ring-white/10"><IconeJeu nom="pack" taille={18} /> Ouvrir mes packs</Link>
            </div>
          </div>
        )}

        {question && !fin && (
          <div className="mt-8 rounded-[var(--radius-card)] bg-surface p-6 ring-1 ring-white/10">
            <div className="flex items-center justify-between text-sm text-muted">
              <span>Question {index + 1} / 10</span>
              <span>{serie >= 2 && <span className="mr-3 inline-flex items-center gap-1 font-semibold text-primary-bright"><IconeJeu nom="flamme" taille={16} /> Série de {serie}</span>}
                Score : <strong className="text-foreground">{score}</strong></span>
            </div>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
              <div className={`h-full origin-left transition-transform duration-100 ${temps <= 3 ? "bg-red-400" : "bg-primary"}`}
                style={{ transform: `scaleX(${temps / mode.secondes})` }} />
            </div>
            <p className="mt-2 text-right font-label text-sm">{temps.toFixed(1)}s</p>
            <h2 className="mt-2 font-display text-2xl font-bold">{question.question}</h2>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {question.reponses.map((r, i) => {
                const estBonne = feedback && i === feedback.bonneReponse;
                return (
                  <button key={i} onClick={() => repondre(i)} disabled={!!feedback}
                    className={`min-h-11 rounded-full px-5 py-3 font-semibold ring-1 transition ${
                      estBonne ? "bg-primary text-on-primary ring-primary"
                      : feedback ? "bg-background text-muted opacity-50 ring-white/10"
                      : "bg-background ring-white/10 hover:ring-primary/60"}`}>
                    {r}
                  </button>
                );
              })}
            </div>
            {feedback && (
              <p className="mt-5 flex items-center justify-center gap-2 text-center font-display text-xl font-bold">
                <span className={feedback.correct ? "text-primary-bright" : "text-red-300"}>
                  <IconeJeu nom={feedback.correct ? "coche" : "croix"} taille={22} />
                </span>
                {feedback.correct ? `+${feedback.points} points` : "Raté !"}
              </p>
            )}
            {erreur && <p className="mt-3 text-center text-sm text-red-400">{erreur}</p>}
          </div>
        )}
      </main>
    </>
  );
}
