"use client";
import Link from "next/link";
import { useState } from "react";
import Nav from "@/components/Nav";
import FeuilleInfo from "@/components/FeuilleInfo";
import IconeJeu, { type NomIconeJeu } from "@/components/IconesJeu";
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
// Icônes trait par type d'indice (le serveur envoie aussi un emoji, ignoré).
const ICONES_INDICES: Record<string, NomIconeJeu> = {
  nationalite: "globe", poste: "ballon", "club-saison": "stade",
  club: "stade", coupe: "coupe", coequipier: "joueurs", initiales: "recherche",
};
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
        setMessage(`Pas lui ! −${config.penaliteEssai} points. Il reste ${r.essaisRestants} réponse${(r.essaisRestants ?? 0) > 1 ? "s" : ""} possible${(r.essaisRestants ?? 0) > 1 ? "s" : ""} pour ${r.pointsPotentiels} points.`);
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
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-28 pt-4 lg:pb-10">
        <Link href="/jeu" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-primary"><span className="rotate-180"><IconeJeu nom="fleche" taille={16} /></span> Mini-jeux</Link>
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="flex items-center gap-2.5 font-display text-4xl font-black">
              <span className="text-primary-bright"><IconeJeu nom="indices" taille={32} /></span> 4 indices 1 joueur
            </h1>
            <p className="mt-1.5 text-muted">Quatre indices, un joueur, sans chrono.</p>
          </div>
          <FeuilleInfo titre="Règles et barème" libelle="Règles et barème de 4 indices 1 joueur">
            <p>Les indices changent à chaque manche — nationalité, poste, club, palmarès, coéquipier… Révèle-les un par un et réponds parmi 4 joueurs, sans temps de réponse.</p>
            <p>Les quatre réponses ont toujours quatre nationalités différentes et quatre postes différents, et aucun leurre n&apos;a joué dans un club du joueur mystère : un indice ne peut désigner qu&apos;une seule réponse.</p>
            <p>Barème {config.label.toLowerCase()} : jusqu&apos;à {config.pointsManche} points par manche, indice −{config.coutIndice}, faux −{config.penaliteEssai}. {config.seuilPack1} points = 1 pack bonus{config.seuilPack2 < 9999 ? `, ${config.seuilPack2} = 2 packs` : ""}, Coins selon le score{config.pointsCommuns ? ` et +${config.pointsCommuns} Points dès ${config.seuilPointsCommuns} points` : ", sans Points en facile"}.</p>
          </FeuilleInfo>
        </div>

        {!partieId ? (
          <div className="mt-8 rounded-[var(--radius-card)] bg-surface p-6 text-center ring-1 ring-white/10 sm:p-10">
            <p className="flex justify-center text-primary-bright"><IconeJeu nom="indices" taille={48} /></p>
            <p className="mt-3 font-display text-xl font-bold">
              5 manches, 4 indices par joueur, jusqu&apos;à {config.pointsManche} points par manche
            </p>
            <div className="mx-auto mt-5 grid max-w-2xl grid-cols-1 gap-3 text-left sm:grid-cols-3" role="radiogroup" aria-label="Niveau de difficulté">
              {MODES.map(m => (
                <button key={m.id} type="button" role="radio" aria-checked={mode === m.id} onClick={() => setMode(m.id)}
                  className={`min-h-11 rounded-2xl p-4 ring-1 transition ${mode === m.id ? "bg-primary/15 ring-primary" : "bg-background ring-white/10 hover:ring-primary/60"}`}>
                  <span className="font-display text-lg font-black">{m.label}</span>
                  <span className="mt-1 block text-sm text-muted">{m.description}</span>
                  <span className="mt-2 block text-xs font-semibold">
                    {m.pointsManche} pts/manche · indice −{m.coutIndice} · faux −{m.penaliteEssai}
                  </span>
                </button>
              ))}
            </div>

            {connecte ? (
              <button onClick={demarrer} disabled={enCours} className="cc-bouton mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-8 py-3 font-semibold text-on-primary disabled:opacity-40">
                <IconeJeu nom="lecture" taille={18} /> Commencer la partie
              </button>
            ) : (
              <Link href="/inscription" className="cc-bouton mt-5 inline-flex min-h-11 items-center rounded-full bg-primary px-8 py-3 font-semibold text-on-primary">
                Créer un compte pour jouer
              </Link>
            )}
            {erreur && <p className="mt-3 text-sm text-red-400">{erreur}</p>}
          </div>
        ) : resultat?.terminee ? (
          <div className="mt-8 rounded-[var(--radius-card)] bg-surface p-6 text-center ring-1 ring-primary/40 sm:p-10">
            <p className="flex justify-center text-primary-bright"><IconeJeu nom="drapeau" taille={48} /></p>
            <h2 className="mt-3 font-display text-3xl font-black">{resultat.score} / {config.pointsManche * 5} points</h2>
            <p className="mt-1 text-sm text-muted">Mode {config.label}</p>
            <p className="mt-2 text-muted">Meilleur score : {resultat.meilleurScore}</p>
            {!!resultat.coinsGagnes && <p className="mt-2 flex items-center justify-center gap-1.5 font-semibold text-primary-bright"><IconeJeu nom="coin" taille={18} /> +{resultat.coinsGagnes} Coins gagnés !</p>}
            {!!resultat.pointsGagnes && <p className="mt-1 flex items-center justify-center gap-1.5 font-semibold text-primary-bright"><IconeJeu nom="points" taille={18} /> +{resultat.pointsGagnes} Points !</p>}
            {resultat.packsBonus ? (
              <p className="mt-4 flex items-center justify-center gap-1.5 font-semibold text-primary-bright">
                <IconeJeu nom="pack" taille={18} /> +{resultat.packsBonus} pack{resultat.packsBonus > 1 ? "s" : ""} bonus !
              </p>
            ) : <p className="mt-4 text-muted">Encore un effort : {config.seuilPack1} points pour gagner un pack bonus.</p>}
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {MODES.map(m => (
                <button key={m.id} onClick={() => setMode(m.id)}
                  className={`min-h-11 rounded-full px-4 py-3 font-semibold ring-1 ${mode === m.id ? "bg-primary/15 ring-primary" : "bg-surface-high ring-white/10"}`}>
                  {m.label}
                </button>
              ))}
              <button onClick={demarrer} disabled={enCours} className="cc-bouton inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-6 py-3 font-semibold text-on-primary disabled:opacity-40"><IconeJeu nom="rejouer" taille={18} /> Rejouer</button>
              <Link href="/" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-surface-high px-6 py-3 font-semibold ring-1 ring-white/10"><IconeJeu nom="accueil" taille={18} /> Accueil</Link>
              <Link href="/albums" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-surface-high px-6 py-3 font-semibold ring-1 ring-white/10"><IconeJeu nom="pack" taille={18} /> Ouvrir mes packs</Link>
            </div>
          </div>
        ) : manche && (
          <div className="mt-8 rounded-[var(--radius-card)] bg-surface p-4 ring-1 ring-white/10 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted">
              <span>Manche {index + 1} / {manches.length} · {config.label}</span>
              <span className="inline-flex items-center gap-1.5">Essais :
              <span className="inline-flex gap-1" aria-label={`${manche.essaisRestants} essais restants`}>
                {[0, 1, 2, 3].map(i => (
                  <span key={i} aria-hidden className={`h-2.5 w-2.5 rounded-full ${i < manche.essaisRestants ? "bg-primary" : "bg-white/15"}`} />
                ))}
              </span>
            </span>
              <span>Score : <strong className="text-foreground">{score}</strong> · Manche : <strong className="text-primary-bright">{manche.pointsPotentiels} pts</strong></span>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              {Array.from({ length: manche.totalIndices }, (_, i) => {
                const indice = manche.indices[i];
                return (
                  <div key={i} className={`min-h-32 rounded-2xl p-4 text-center ring-1 ${indice ? "bg-background ring-primary/40" : "bg-background/50 ring-white/10"}`}>
                    {indice ? (
                      <>
                        <p className="flex justify-center text-primary-bright"><IconeJeu nom={ICONES_INDICES[indice.type] ?? "question"} taille={30} /></p>
                        <p className="mt-1 font-label text-xs uppercase tracking-widest text-primary">{indice.titre}</p>
                        <p className="mt-1 font-semibold">{indice.texte}</p>
                      </>
                    ) : (
                      <>
                        <p className="flex justify-center text-muted"><IconeJeu nom="question" taille={30} /></p>
                        <p className="mt-2 text-sm text-muted">Indice {i + 1}</p>
                      </>
                    )}
                  </div>
                );
              })}
            </div>

            {!resultat && manche.indices.length < manche.totalIndices && (
              <button onClick={indiceSuivant} disabled={enCours} className="mx-auto mt-2 flex min-h-11 items-center gap-2 px-4 text-sm font-semibold text-primary disabled:opacity-40">
                <IconeJeu nom="ampoule" taille={18} /> Révéler l&apos;indice suivant ({manche.indices.length + 1}/{manche.totalIndices}, −{config.coutIndice} points)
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
                      <span className="flex items-center gap-2">
                        {rate && <IconeJeu nom="croix" taille={18} />}
                        {bonneReponse && <IconeJeu nom="coche" taille={18} />}
                        {nom}
                      </span>
                    </button>
                  );
                })}
              </div>
              {!resultat && (
                <button onClick={() => repondre("abandon")} disabled={enCours} className="mx-auto mt-2 flex min-h-11 items-center px-4 text-sm text-muted disabled:opacity-40">
                  Je donne ma langue au chat
                </button>
              )}
            </div>

            {resultat && (
              <div className="mt-6 text-center">
                <p className="flex items-center justify-center gap-2 font-display text-xl font-bold">
                  <span className={resultat.correct ? "text-primary-bright" : "text-red-300"}>
                    <IconeJeu nom={resultat.correct ? "coche" : "croix"} taille={22} />
                  </span>
                  {resultat.correct ? `Bravo, c'était ${resultat.reponse} ! +${resultat.points} points` : `C'était ${resultat.reponse}`}
                </p>
                <button onClick={suivante} className="cc-bouton mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-6 py-3 font-semibold text-on-primary">
                  Manche suivante <IconeJeu nom="fleche" taille={18} />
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
