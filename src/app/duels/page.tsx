"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import Nav from "@/components/Nav";
import { defier, mesDuels, questionsDuel, repondreDuel } from "@/lib/store";

interface Adversaire { email: string; nom: string; duelEnCours: boolean }
interface Duel { id: string; adversaire: string; jeSuisDefiateur: boolean; statut: string;
  monScore: number | null; scoreAdversaire: number | null; aMoiDeJouer: boolean; resultat: string | null }
interface Question { question: string; reponses: string[] }

export default function Duels() {
  const [connecte, setConnecte] = useState<boolean | null>(null);
  const [adversaires, setAdversaires] = useState<Adversaire[]>([]);
  const [duels, setDuels] = useState<Duel[]>([]);
  const [message, setMessage] = useState("");
  const [duelActif, setDuelActif] = useState<string | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [index, setIndex] = useState(0);
  const [reponses, setReponses] = useState<number[]>([]);
  const [fin, setFin] = useState<{ monScore: number; scoreAdversaire: number | null; termine: boolean; resultat: string | null; packsBonus: number; coinsGagnes?: number } | null>(null);

  const charger = () => mesDuels().then(d => {
    setConnecte(d.connecte); setAdversaires(d.adversaires); setDuels(d.duels);
  }).catch(() => {});
  useEffect(() => { charger(); }, []);

  async function lancerDefi(email: string) {
    setMessage("");
    try {
      const d = await defier(email);
      setDuelActif(d.duelId); setQuestions(d.questions); setIndex(0); setReponses([]); setFin(null);
      charger();
    } catch (e) { setMessage(e instanceof Error ? e.message : "Erreur."); }
  }
  async function jouerDuel(id: string) {
    setMessage("");
    try {
      const d = await questionsDuel(id);
      setDuelActif(id); setQuestions(d.questions); setIndex(0); setReponses([]); setFin(null);
    } catch (e) { setMessage(e instanceof Error ? e.message : "Erreur."); }
  }
  async function repondre(choix: number) {
    const nouvelles = [...reponses, choix];
    setReponses(nouvelles);
    if (index + 1 < questions.length) { setIndex(index + 1); return; }
    try {
      const d = await repondreDuel(duelActif!, nouvelles);
      setFin(d); charger();
    } catch (e) { setMessage(e instanceof Error ? e.message : "Erreur."); }
  }

  const enAttente = duels.filter(d => d.aMoiDeJouer);
  const termines = duels.filter(d => d.statut === "termine");
  const victoires = termines.filter(d => d.resultat === "victoire").length;
  const defaites = termines.filter(d => d.resultat === "defaite").length;

  return (
    <>
      <Nav />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8">
        <p className="font-label text-xs uppercase tracking-[0.3em] text-primary">Affrontements</p>
        <h1 className="mt-2 font-display text-4xl font-black">⚔️ Duels quiz</h1>
        <p className="mt-2 text-muted">
          5 questions, les mêmes pour les deux joueurs, 20 points par bonne réponse.
          Le vainqueur gagne un pack bonus. Pas besoin d'être connectés en même temps !
        </p>
        {connecte === false && (
          <p className="mt-4 text-muted">Connecte-toi pour défier. <Link className="text-primary" href="/connexion">Connexion →</Link></p>
        )}
        {message && <p className="mt-4 text-sm text-red-400">{message}</p>}

        {duelActif && questions.length > 0 && !fin && (
          <div className="mt-8 rounded-[var(--radius-card)] bg-surface p-6 ring-1 ring-primary/40">
            <p className="text-sm text-muted">Question {index + 1} / {questions.length}</p>
            <h2 className="mt-3 font-display text-2xl font-bold">{questions[index].question}</h2>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {questions[index].reponses.map((r, i) => (
                <button key={i} onClick={() => repondre(i)}
                  className="rounded-full bg-background px-5 py-3 font-semibold ring-1 ring-white/10 hover:ring-primary/60">
                  {r}
                </button>
              ))}
            </div>
          </div>
        )}

        {fin && (
          <div className="mt-8 rounded-[var(--radius-card)] bg-surface p-8 text-center ring-1 ring-primary/40">
            <p className="text-5xl">{fin.termine ? (fin.resultat === "victoire" ? "🏆" : fin.resultat === "nul" ? "🤝" : "😤") : "⏳"}</p>
            <h2 className="mt-3 font-display text-3xl font-black">
              {fin.termine
                ? fin.resultat === "victoire" ? "Victoire !" : fin.resultat === "nul" ? "Égalité !" : "Défaite"
                : "À ton adversaire de jouer"}
            </h2>
            <p className="mt-2 text-muted">
              Ton score : {fin.monScore} / 100
              {fin.scoreAdversaire !== null && ` · Adversaire : ${fin.scoreAdversaire} / 100`}
            </p>
            {fin.packsBonus > 0 && <p className="mt-3 font-semibold text-primary-bright">🎴 +1 pack bonus Ligue des champions !</p>}
            {!!fin.coinsGagnes && <p className="mt-2 font-semibold text-primary-bright">🪙 +{fin.coinsGagnes} Coins gagnés !</p>}
            <button onClick={() => { setDuelActif(null); setFin(null); charger(); }}
              className="mt-6 rounded-full bg-primary px-6 py-3 font-semibold text-on-primary">Retour aux duels</button>
          </div>
        )}

        {!duelActif && connecte && (
          <>
            {enAttente.length > 0 && (
              <section className="mt-8">
                <h2 className="font-display text-2xl font-bold">🔔 À toi de jouer</h2>
                <div className="mt-4 space-y-3">
                  {enAttente.map(d => (
                    <div key={d.id} className="flex items-center justify-between rounded-[var(--radius-card)] bg-surface p-5 ring-1 ring-primary/50">
                      <div>
                        <p className="font-semibold">Duel contre {d.adversaire}</p>
                        <p className="text-sm text-muted">
                          {d.jeSuisDefiateur ? "Tu as lancé ce défi" : "Il/elle t'a défié"}
                          {d.scoreAdversaire !== null && ` · son score : ${d.scoreAdversaire}/100`}
                        </p>
                      </div>
                      <button onClick={() => jouerDuel(d.id)} className="rounded-full bg-primary px-5 py-2 font-semibold text-on-primary">Jouer</button>
                    </div>
                  ))}
                </div>
              </section>
            )}

            <section className="mt-8">
              <h2 className="font-display text-2xl font-bold">Défier un collectionneur</h2>
              {adversaires.length === 0 ? (
                <p className="mt-3 text-muted">Aucun autre collectionneur pour le moment. Invite un ami à créer un compte !</p>
              ) : (
                <div className="mt-4 space-y-3">
                  {adversaires.map(a => (
                    <div key={a.email} className="flex items-center justify-between rounded-[var(--radius-card)] bg-surface p-5 ring-1 ring-white/10">
                      <p className="font-semibold">{a.nom}</p>
                      <button disabled={a.duelEnCours} onClick={() => lancerDefi(a.email)}
                        className="rounded-full bg-primary px-5 py-2 font-semibold text-on-primary disabled:opacity-40">
                        {a.duelEnCours ? "Duel en cours" : "⚔️ Défier"}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {termines.length > 0 && (
              <section className="mt-8">
                <h2 className="font-display text-2xl font-bold">Historique · {victoires}V — {defaites}D</h2>
                <div className="mt-4 space-y-3">
                  {termines.map(d => (
                    <div key={d.id} className="flex items-center justify-between rounded-[var(--radius-card)] bg-surface p-5 ring-1 ring-white/10">
                      <p className="font-semibold">
                        {d.resultat === "victoire" ? "🏆" : d.resultat === "nul" ? "🤝" : "😤"} contre {d.adversaire}
                      </p>
                      <p className="font-display font-bold">{d.monScore} — {d.scoreAdversaire}</p>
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
