"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Nav from "@/components/Nav";
import FeuilleInfo from "@/components/FeuilleInfo";
import IconeJeu from "@/components/IconesJeu";
import {
  commencerDuel, defier, mesDuels, repondreDuel, revancheDuel,
} from "@/lib/store";
import { MODES_QUIZ, type NiveauQuiz } from "@/lib/questions";

// Échelle unique des duels : score sur 100 partout, le score brut
// (points de quiz) ne reste qu'en détail secondaire.
const sur100 = (score: number | null, scoreMax: number) =>
  score === null || !scoreMax ? "—" : String(Math.round(score / scoreMax * 100));

const RECOMPENSES: Record<NiveauQuiz, string> = {
  facile: "Victoire 60 Coins · nul 30 · défaite 20",
  intermediaire: "Victoire 1 pack bonus + 80 Coins + 5 Points · nul 40 · défaite 20",
  difficile: "Victoire 1 pack bonus + 100 Coins + 8 Points · nul 50 · défaite 25",
};

interface Adversaire {
  id: string; nom: string; duelEnCours: boolean; enAttenteAdversaire?: boolean;
  bilan: { victoires: number; defaites: number; nuls: number };
}
interface Recompenses { coins: number; packsBonus: number; pointsCommuns: number }
interface Duel {
  id: string; adversaire: string; jeSuisDefiateur: boolean;
  niveau: NiveauQuiz; niveauNom: string; secondes: number;
  totalQuestions: number; scoreMax: number; statut: string;
  monScore: number | null; scoreAdversaire: number | null;
  adversaireAJoue: boolean; aMoiDeJouer: boolean; enCoursDeManche: boolean;
  resultat: string | null; recompenses: Recompenses | null; date: string;
}
interface EtatDuel extends Duel {
  index: number; score: number; bonnes: number; serie: number;
  mancheCommencee: boolean; mancheTerminee: boolean; tempsRestant: number;
  question: { question: string; reponses: string[] } | null;
  correction: {
    question: string; bonneReponse: string; maReponse: string | null;
    correct: boolean; points: number;
  }[] | null;
  correct?: boolean; points?: number; bonusRapidite?: number; tempsEcoule?: boolean;
}

export default function Duels() {
  const [connecte, setConnecte] = useState<boolean | null>(null);
  const [adversaires, setAdversaires] = useState<Adversaire[]>([]);
  const [duels, setDuels] = useState<Duel[]>([]);
  const [niveau, setNiveau] = useState<NiveauQuiz>("intermediaire");
  const [message, setMessage] = useState("");
  const [etat, setEtat] = useState<EtatDuel | null>(null);
  const [feedback, setFeedback] = useState<{ correct: boolean; points: number; tempsEcoule: boolean } | null>(null);
  const [temps, setTemps] = useState(0);
  const [busy, setBusy] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const reponseEnCours = useRef(false);

  const charger = () => mesDuels(true).then(d => {
    setConnecte(d.connecte); setAdversaires(d.adversaires ?? []); setDuels(d.duels ?? []);
  }).catch(() => {});
  useEffect(() => { charger(); }, []);
  useEffect(() => () => { if (timer.current) clearInterval(timer.current); }, []);

  function lancerChrono(secondes: number) {
    if (timer.current) clearInterval(timer.current);
    setTemps(secondes);
    timer.current = setInterval(() =>
      setTemps(t => Math.max(0, +(t - 0.1).toFixed(1))), 100);
  }

  async function ouvrirDuel(id: string) {
    setMessage(""); setFeedback(null); setBusy(true);
    try {
      const d = await commencerDuel(id) as EtatDuel;
      setEtat(d);
      if (d.question) lancerChrono(d.tempsRestant);
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Erreur.");
    } finally { setBusy(false); }
  }

  async function lancerDefi(adversaireId: string) {
    setMessage(""); setBusy(true);
    try {
      const d = await defier(adversaireId, niveau);
      await ouvrirDuel(d.duelId);
      charger();
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Erreur.");
      setBusy(false);
    }
  }

  async function lancerRevanche(id: string) {
    setMessage(""); setBusy(true);
    try {
      const d = await revancheDuel(id);
      await ouvrirDuel(d.duelId);
      charger();
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Erreur.");
      setBusy(false);
      charger();
    }
  }

  async function repondre(choix: number) {
    if (!etat || feedback || reponseEnCours.current) return;
    reponseEnCours.current = true;
    if (timer.current) clearInterval(timer.current);
    try {
      const d = await repondreDuel(etat.id, choix, etat.index) as EtatDuel;
      setFeedback({
        correct: !!d.correct, points: d.points ?? 0,
        tempsEcoule: !!d.tempsEcoule,
      });
      setTimeout(() => {
        setFeedback(null);
        setEtat(d);
        reponseEnCours.current = false;
        if (d.question) lancerChrono(d.tempsRestant);
        else charger();
      }, 1100);
    } catch (e) {
      reponseEnCours.current = false;
      setMessage(e instanceof Error ? e.message : "Erreur.");
      charger();
    }
  }

  // Temps écoulé côté affichage : le serveur tranche de toute façon.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (etat?.question && temps <= 0 && !feedback) repondre(-1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [temps, etat?.index]);

  const enAttente = duels.filter(d => d.aMoiDeJouer);
  const enCoursAdversaire = duels.filter(d => !d.aMoiDeJouer && d.statut !== "termine");
  const termines = duels.filter(d => d.statut === "termine");
  const victoires = termines.filter(d => d.resultat === "victoire").length;
  const defaites = termines.filter(d => d.resultat === "defaite").length;
  const nuls = termines.filter(d => d.resultat === "nul").length;
  const mode = MODES_QUIZ[niveau];

  return (
    <>
      <Nav />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 pb-28 pt-4 lg:pb-10">
        <p className="font-label text-xs uppercase tracking-[0.3em] text-primary">Affrontements</p>
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="mt-1.5 flex items-center gap-2.5 font-display text-4xl font-black">
              <span className="text-primary-bright"><IconeJeu nom="duel" taille={32} /></span> Duels quiz
            </h1>
            <p className="mt-1.5 text-muted">10 mêmes questions pour les deux joueurs, score sur 100.</p>
          </div>
          <FeuilleInfo titre="Règles et barème" libelle="Règles et barème des duels">
            <p>10 questions, les mêmes pour les deux joueurs, tirées dans le stock de 10 000 questions par niveau sans répéter celles que vous avez déjà vues. Chacun joue sa manche quand il veut : pas besoin d&apos;être connectés en même temps.</p>
            <p>Le score affiché est toujours <strong>sur 100</strong> ; les points bruts du quiz (base + bonus de rapidité) restent en détail secondaire.</p>
            <p>Facile (20 s/question) : {RECOMPENSES.facile}.</p>
            <p>Intermédiaire (15 s/question) : {RECOMPENSES.intermediaire}.</p>
            <p>Difficile (10 s/question) : {RECOMPENSES.difficile}.</p>
            <p>Les Coins servent à acheter des packs, les Points à améliorer tes cartes.</p>
          </FeuilleInfo>
        </div>
        {connecte === false && (
          <p className="mt-4 text-muted">
            Connecte-toi pour défier. <Link className="inline-flex min-h-11 items-center gap-1 font-semibold text-primary" href="/connexion">Connexion <IconeJeu nom="fleche" taille={16} /></Link>
          </p>
        )}
        {message && <p className="mt-4 text-sm text-red-400">{message}</p>}
        {connecte === null && !etat && (
          <div className="mt-8 grid gap-3" aria-label="Chargement de tes duels">
            <div className="cc-squelette h-8 w-48" aria-hidden />
            {[0, 1, 2].map(i => <div key={i} className="cc-squelette h-20" aria-hidden />)}
          </div>
        )}
        {busy && !etat && connecte !== null && (
          <div className="mt-8 grid gap-3" aria-label="Ouverture du duel">
            <div className="cc-squelette h-40" aria-hidden />
          </div>
        )}

        {etat?.question && (
          <div className="mt-8 rounded-[var(--radius-card)] bg-surface p-6 ring-1 ring-primary/40">
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted">
              <span>
                Duel {etat.niveauNom.toLowerCase()} contre {etat.adversaire} ·
                question {etat.index + 1} / {etat.totalQuestions}
              </span>
              <span>
                {etat.serie >= 2 && (
                  <span className="mr-3 inline-flex items-center gap-1 font-semibold text-primary-bright">
                    <IconeJeu nom="flamme" taille={16} /> Série de {etat.serie}
                  </span>
                )}
                Score : <strong className="text-foreground">{sur100(etat.score, etat.scoreMax)} / 100</strong>
                <span className="text-xs"> ({etat.score} pts bruts)</span>
              </span>
            </div>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
              <div
                className={`h-full origin-left transition-transform duration-100 ${temps <= 3 ? "bg-red-400" : "bg-primary"}`}
                style={{ transform: `scaleX(${Math.min(1, temps / etat.secondes)})` }}
              />
            </div>
            <p className="mt-2 text-right font-label text-sm">{temps.toFixed(1)}s</p>
            <h2 className="mt-2 font-display text-2xl font-bold">{etat.question.question}</h2>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {etat.question.reponses.map((r, i) => (
                <button key={i} onClick={() => repondre(i)} disabled={!!feedback}
                  className={`min-h-11 rounded-full px-5 py-3 font-semibold ring-1 transition ${
                    feedback ? "bg-background text-muted opacity-60 ring-white/10"
                    : "bg-background ring-white/10 hover:ring-primary/60"}`}>
                  {r}
                </button>
              ))}
            </div>
            {feedback && (
              <p className="mt-5 flex items-center justify-center gap-2 text-center font-display text-xl font-bold">
                <span className={feedback.correct ? "text-primary-bright" : "text-red-300"}>
                  <IconeJeu nom={feedback.correct ? "coche" : feedback.tempsEcoule ? "horloge" : "croix"} taille={22} />
                </span>
                {feedback.correct ? `Bonne réponse · +${feedback.points} pts bruts`
                  : feedback.tempsEcoule ? "Temps écoulé !" : "Raté !"}
              </p>
            )}
            <p className="mt-4 text-center text-xs text-muted">
              Le chrono continue même si tu fermes la page. La correction arrive
              quand les deux manches sont terminées.
            </p>
          </div>
        )}

        {etat && !etat.question && (
          <div className="mt-8 rounded-[var(--radius-card)] bg-surface p-8 text-center ring-1 ring-primary/40">
            <p className="flex justify-center text-primary-bright">
              <IconeJeu nom={etat.statut === "termine"
                ? etat.resultat === "victoire" ? "coupe" : etat.resultat === "nul" ? "joueurs" : "croix"
                : "sablier"} taille={48} />
            </p>
            <h2 className="mt-3 font-display text-3xl font-black">
              {etat.statut === "termine"
                ? etat.resultat === "victoire" ? "Victoire !"
                  : etat.resultat === "nul" ? "Égalité !" : "Défaite"
                : "À ton adversaire de jouer"}
            </h2>
            <p className="mt-2 text-muted">
              Duel {etat.niveauNom.toLowerCase()} contre {etat.adversaire} ·
              ton score : <strong className="text-foreground">{sur100(etat.monScore ?? etat.score, etat.scoreMax)} / 100</strong>
              {etat.scoreAdversaire !== null && <> · adversaire : <strong className="text-foreground">{sur100(etat.scoreAdversaire, etat.scoreMax)} / 100</strong></>}
            </p>
            <p className="mt-1 text-xs text-muted">
              Points bruts : {etat.monScore ?? etat.score} / {etat.scoreMax}
              {etat.scoreAdversaire !== null && ` · adversaire ${etat.scoreAdversaire} / ${etat.scoreMax}`}
            </p>
            {etat.statut !== "termine" && (
              <p className="mt-2 text-sm text-muted">
                Son score reste masqué jusqu&apos;à la fin des deux manches.
                Tu seras prévenu par le badge Duels quand le résultat tombera.
              </p>
            )}
            {!!etat.recompenses?.packsBonus && (
              <p className="mt-3 font-semibold text-primary-bright">
                <span className="inline-flex items-center gap-1.5"><IconeJeu nom="pack" taille={18} /> +{etat.recompenses.packsBonus} pack bonus Ligue des champions !</span>
              </p>
            )}
            {!!etat.recompenses?.pointsCommuns && (
              <p className="mt-2 font-semibold text-primary-bright">
                <span className="inline-flex items-center gap-1.5"><IconeJeu nom="points" taille={18} /> +{etat.recompenses.pointsCommuns} Points !</span>
              </p>
            )}
            {!!etat.recompenses?.coins && (
              <p className="mt-2 font-semibold text-primary-bright">
                <span className="inline-flex items-center gap-1.5"><IconeJeu nom="coin" taille={18} /> +{etat.recompenses.coins} Coins gagnés !</span>
              </p>
            )}
            {etat.correction && (
              <div className="mt-6 grid gap-2 text-left">
                {etat.correction.map((c, i) => (
                  <div key={i} className="rounded-2xl bg-background px-4 py-3 ring-1 ring-white/10">
                    <p className="flex items-start gap-2 text-sm font-semibold">
                      <span className={`mt-0.5 ${c.correct ? "text-primary-bright" : "text-red-300"}`}>
                        <IconeJeu nom={c.correct ? "coche" : "croix"} taille={16} />
                      </span>{c.question}
                    </p>
                    <p className="mt-1 text-sm text-muted">
                      Bonne réponse : <strong className="text-primary-bright">{c.bonneReponse}</strong>
                      {c.maReponse && !c.correct && ` · ta réponse : ${c.maReponse}`}
                      {!c.maReponse && " · temps écoulé"}
                      {c.points > 0 && ` · +${c.points} pts bruts`}
                    </p>
                  </div>
                ))}
              </div>
            )}
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {etat.statut === "termine" && (
                <button onClick={() => lancerRevanche(etat.id)} disabled={busy}
                  className="cc-bouton inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-6 py-3 font-semibold text-on-primary disabled:opacity-50">
                  <IconeJeu nom="rejouer" taille={18} /> Revanche
                </button>
              )}
              <button onClick={() => { setEtat(null); charger(); }}
                className="inline-flex min-h-11 items-center rounded-full bg-surface-high px-6 py-3 font-semibold ring-1 ring-white/10">
                Retour aux duels
              </button>
              <Link href="/" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-surface-high px-6 py-3 font-semibold ring-1 ring-white/10">
                <IconeJeu nom="accueil" taille={18} /> Accueil
              </Link>
            </div>
          </div>
        )}

        {!etat && connecte !== null && (
          <>
            {enAttente.length > 0 && (
              <section className="mt-8">
                <h2 className="flex items-center gap-2 font-display text-2xl font-bold"><span className="text-primary-bright"><IconeJeu nom="cloche" taille={24} /></span> À toi de jouer</h2>
                <div className="mt-4 space-y-3">
                  {enAttente.map((d, i) => (
                    <div key={d.id} className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-card)] bg-surface p-5 ring-1 ring-primary/50">
                      <div className="min-w-0">
                        <p className="font-semibold">Duel contre {d.adversaire}</p>
                        <p className="text-sm text-muted">
                          {d.niveauNom} · {d.totalQuestions} questions · {d.secondes}s par question ·
                          {d.jeSuisDefiateur ? " tu as lancé ce défi" : " il/elle t'a défié"}
                          {d.adversaireAJoue ? " · adversaire a déjà joué" : ""}
                          {d.enCoursDeManche ? " · manche commencée" : ""}
                        </p>
                      </div>
                      <button onClick={() => ouvrirDuel(d.id)} disabled={busy}
                        className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full px-5 py-2 font-semibold disabled:opacity-50 ${
                          i === 0 ? "cc-bouton bg-primary text-on-primary"
                          : "bg-surface-high ring-1 ring-white/10 hover:ring-primary/60"}`}>
                        <IconeJeu nom="lecture" taille={16} /> {d.enCoursDeManche ? "Reprendre" : "Jouer"}
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {enCoursAdversaire.length > 0 && (
              <section className="mt-8">
                <h2 className="flex items-center gap-2 font-display text-2xl font-bold"><span className="text-primary-bright"><IconeJeu nom="sablier" taille={24} /></span> En attente de l&apos;adversaire</h2>
                <div className="mt-4 space-y-3">
                  {enCoursAdversaire.map(d => (
                    <div key={d.id} className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-card)] bg-surface p-5 ring-1 ring-white/10">
                      <div className="min-w-0">
                        <p className="font-semibold">Duel contre {d.adversaire}</p>
                        <p className="text-sm text-muted">
                          {d.niveauNom} · ton score : {sur100(d.monScore, d.scoreMax)} / 100
                          <span className="text-xs"> ({d.monScore} pts bruts)</span> ·
                          résultat dès qu&apos;il/elle aura joué · tu peux déjà
                          relancer un autre duel ci-dessous
                        </p>
                      </div>
                      <span className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full bg-surface-high px-4 py-2 text-sm font-semibold text-muted">
                        <IconeJeu nom="sablier" taille={16} /> En attente
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            <section className="mt-8">
              <h2 className="flex items-center gap-2 font-display text-2xl font-bold"><span className="text-primary-bright"><IconeJeu nom="duel" taille={24} /></span> Défier un collectionneur</h2>
              <div className="mt-4 grid gap-3 text-left sm:grid-cols-3">
                {(Object.keys(MODES_QUIZ) as NiveauQuiz[]).map(n => {
                  const m = MODES_QUIZ[n];
                  return (
                    <button key={n} onClick={() => setNiveau(n)} aria-pressed={niveau === n}
                      className={`min-h-11 rounded-2xl p-4 ring-1 transition ${
                        niveau === n ? "bg-primary/15 ring-primary"
                        : "bg-surface ring-white/10 hover:ring-primary/60"}`}>
                      <span className="font-display text-lg font-black">{m.nom}</span>
                      <span className="mt-1 block text-sm text-muted">
                        {m.secondes}s par question · score sur 100 ({m.base}+{m.bonusMax} pts bruts max/question)
                      </span>
                      <span className="block text-sm text-muted">{RECOMPENSES[n]}</span>
                    </button>
                  );
                })}
              </div>
              <p className="mt-3 text-sm text-muted">
                Niveau choisi : {mode.nom.toLowerCase()}, {mode.secondes} secondes par question.
              </p>
              {!connecte ? (
                <p className="mt-3 text-muted">
                  Connecte-toi pour choisir ton adversaire et lancer le défi.
                </p>
              ) : adversaires.length === 0 ? (
                <p className="mt-3 text-muted">
                  Aucun autre collectionneur pour le moment. Invite un ami à créer un compte !
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {adversaires.map(a => (
                    <div key={a.id} className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-card)] bg-surface p-5 ring-1 ring-white/10">
                      <div className="min-w-0">
                        <p className="font-semibold">{a.nom}</p>
                        {(a.bilan.victoires + a.bilan.defaites + a.bilan.nuls) > 0 && (
                          <p className="text-sm text-muted">
                            Face à face : {a.bilan.victoires}V — {a.bilan.nuls}N — {a.bilan.defaites}D
                          </p>
                        )}
                      </div>
                      <button disabled={a.duelEnCours || busy} onClick={() => lancerDefi(a.id)}
                        className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full bg-surface-high px-5 py-2 font-semibold ring-1 ring-white/10 transition hover:ring-primary/60 disabled:opacity-40">
                        <IconeJeu nom="duel" taille={16} />
                        {a.duelEnCours ? "Duel en cours"
                          : a.enAttenteAdversaire
                            ? `Défier encore en ${mode.nom.toLowerCase()}`
                            : `Défier en ${mode.nom.toLowerCase()}`}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {termines.length > 0 && (
              <section className="mt-8">
                <h2 className="font-display text-2xl font-bold">
                  Historique · {victoires}V — {nuls}N — {defaites}D
                </h2>
                <div className="mt-4 space-y-3">
                  {termines.map(d => (
                    <div key={d.id} className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-card)] bg-surface p-5 ring-1 ring-white/10">
                      <div className="min-w-0">
                        <p className="flex items-center gap-2 font-semibold">
                          <span className="text-primary-bright">
                            <IconeJeu nom={d.resultat === "victoire" ? "coupe" : d.resultat === "nul" ? "joueurs" : "croix"} taille={18} />
                          </span>
                          {d.resultat === "victoire" ? "Victoire" : d.resultat === "nul" ? "Nul" : "Défaite"} contre {d.adversaire}
                        </p>
                        <p className="text-sm text-muted">
                          {d.niveauNom} · {new Date(d.date).toLocaleDateString("fr-FR")}
                          {!!d.recompenses?.coins && ` · +${d.recompenses.coins} Coins`}
                          {!!d.recompenses?.packsBonus && " · +1 pack bonus"}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-3">
                        <p className="text-right">
                          <span className="block font-display font-bold">{sur100(d.monScore, d.scoreMax)} — {sur100(d.scoreAdversaire, d.scoreMax)} <span className="text-xs text-muted">/ 100</span></span>
                          <span className="block text-[11px] text-muted">{d.monScore} — {d.scoreAdversaire} pts bruts</span>
                        </p>
                        <button onClick={() => lancerRevanche(d.id)} disabled={busy}
                          className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-surface-high px-4 py-2 text-sm font-semibold ring-1 ring-white/10 hover:ring-primary/60 disabled:opacity-50">
                          <IconeJeu nom="rejouer" taille={16} /> Revanche
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </main>
    </>
  );
}
