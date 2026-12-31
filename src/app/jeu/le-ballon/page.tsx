"use client";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Nav from "@/components/Nav";
import FeuilleInfo from "@/components/FeuilleInfo";
import IconeJeu from "@/components/IconesJeu";
import CarteNiveau from "@/components/CarteNiveau";
import {
  genererQuestionBallon, phraseContexte,
  type QuestionBallonGeneree,
} from "@/lib/ballon-questions";
import {
  FORMATIONS, LIBELLES_CATEGORIE, LIBELLES_POSITION, LIBELLES_STATUT,
  MODES_BALLON, choixOrdinateur, choixParDefaut,
  divisionBallon, famillePoste, noteJoueur, notesEquipe, resoudreManche,
  type CategorieQuestion, type FormationId, type JoueurEquipe,
  type NiveauBallon,
} from "@/lib/ballon";

// Mini-jeu « Le ballon » (étape 1 : contre l'ordinateur). Le serveur
// fait foi : chronos, questions, choix secret de l'ordinateur et
// récompenses sont vérifiés dans ballon-serveur.ts. Le mode ?demo=1
// est une démo locale (données fictives, aucun appel serveur) pour
// montrer le jeu sans compte ni collection.

interface MancheVue {
  manche: number; categorie: CategorieQuestion;
  indexMoi: number; indexIA: number;
  justeMoi: boolean; justeIA: boolean;
  forceMoi: number; forceIA: number;
  bonneReponse: string; question: string; explication?: string;
  contexte?: string;
  gagnant: "moi" | "adversaire" | null;
  but: "moi" | "adversaire" | null; positionApres: number; raison: string;
}
interface MatchVue {
  id: string; niveau: NiveauBallon; formation: FormationId;
  equipe: JoueurEquipe[]; notesMoi: number[];
  equipeIA: JoueurEquipe[]; notesIA: number[];
  manche: number; totalManches: number; position: number;
  butsMoi: number; butsIA: number;
  phase: "choix" | "question" | "revelation" | "termine";
  debutPhase: number; dureePhase: number;
  categorie: CategorieQuestion | null;
  utilisesMoi: number[]; utilisesIA: number[];
  choixMoi: number | null;
  contexte?: string | null;
  duelJoueurs?: { joueur: string; photo: string | null;
    note: number }[] | null;
  question: { question: string; reponses: string[] } | null;
  derniereManche: MancheVue | null; historique: MancheVue[];
  statut: string; resultat: "victoire" | "nul" | "defaite" | null;
  pointsClassement: number | null;
  recompenses: { recompense: boolean; coins: number;
    packsBonus: number; pointsCommuns: number } | null;
}
interface EtatVue {
  connecte: boolean; collection: JoueurEquipe[];
  formation: FormationId; equipeEnregistree: string[] | null;
  suggestion: string[];
  division: { points: number; nom: string; seuilSuivant: number | null };
  classement: { nom: string; points: number; matchs: number;
    victoires: number; nuls: number; defaites: number;
    division: string; moi: boolean }[];
  recompensesRestantesAujourdhui: number;
  match: MatchVue | null;
}

const NIVEAUX = Object.keys(MODES_BALLON) as NiveauBallon[];
const FORMATIONS_LISTE = Object.keys(FORMATIONS) as FormationId[];

export default function LeBallon() {
  const [demo, setDemo] = useState(false);
  const [etat, setEtat] = useState<EtatVue | null>(null);
  const [match, setMatch] = useState<MatchVue | null>(null);
  const [formation, setFormation] = useState<FormationId>("4-3-3");
  const [selection, setSelection] = useState<string[]>([]);
  const [niveau, setNiveau] = useState<NiveauBallon>("intermediaire");
  const [posteOuvert, setPosteOuvert] = useState<number | null>(null);
  const [erreur, setErreur] = useState("");
  const [occupe, setOccupe] = useState(false);
  const [maintenant, setMaintenant] = useState(0);
  const avanceEnCours = useRef(false);
  const demoRef = useRef<DemoInterne | null>(null);

  const charger = useCallback(async () => {
    if (new URLSearchParams(window.location.search).get("demo") === "1") {
      setDemo(true);
      const d = etatDemo();
      setEtat(d); setFormation(d.formation);
      setSelection(d.equipeEnregistree ?? d.suggestion);
      return;
    }
    try {
      const r = await fetch("/api/jeu/ballon");
      const d = await r.json();
      if (!d.connecte) { setEtat({ ...etatVide(), connecte: false }); return; }
      setEtat(d); setFormation(d.formation);
      setSelection(d.equipeEnregistree ?? d.suggestion);
      if (d.match?.statut === "en-cours") setMatch(d.match);
    } catch { setErreur("Impossible de charger le jeu."); }
  }, []);
  useEffect(() => {
    const t = setTimeout(() => { void charger(); }, 0);
    return () => clearTimeout(t);
  }, [charger]);

  // Horloge d'affichage + avancement quand le chrono serveur expire.
  useEffect(() => {
    const t = setInterval(() => setMaintenant(Date.now()), 200);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (!match || match.phase === "termine") return;
    if (maintenant < match.debutPhase + match.dureePhase * 1000) return;
    if (avanceEnCours.current) return;
    avanceEnCours.current = true;
    (async () => {
      try {
        if (demo) setMatch(avancerDemo(demoRef));
        else {
          const d = await action("avancer");
          if (d?.match) setMatch(d.match);
        }
      } finally { avanceEnCours.current = false; }
    })();
  }, [maintenant, match, demo]);

  // Chaque phase du match ramène l'écran sur le terrain (on clique
  // « jouer » en bas de la composition, le match s'ouvre au-dessus).
  const phaseMatch = match ? `${match.manche}-${match.phase}` : "";
  useEffect(() => {
    if (phaseMatch)
      document.getElementById("ballon-match")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [phaseMatch]);

  async function action(nom: string, corps: object = {}) {
    const r = await fetch("/api/jeu/ballon", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: nom, ...corps }),
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.erreur ?? "Erreur serveur.");
    return d;
  }

  const collection = useMemo(() => etat?.collection ?? [], [etat]);
  const parId = useMemo(() => new Map(collection.map(j => [j.carteId, j])),
    [collection]);
  const equipeSelection = selection.map(id => parId.get(id))
    .filter(Boolean) as JoueurEquipe[];
  const notesSelection = equipeSelection.length === 11
    ? notesEquipe(formation, equipeSelection) : [];
  const gardienOk = equipeSelection.length === 11
    && famillePoste(equipeSelection[0].poste) === "gardien";

  function changerFormation(f: FormationId) {
    setFormation(f);
    // Réordonne les 11 cartes pour coller au mieux aux nouvelles lignes.
    const restants = [...equipeSelection];
    const ordre: string[] = [];
    for (const poste of FORMATIONS[f]) {
      let meilleur = restants[0];
      for (const j of restants)
        if (noteJoueur(j, poste.ligne, 0).note
          > noteJoueur(meilleur, poste.ligne, 0).note) meilleur = j;
      if (!meilleur) break;
      ordre.push(meilleur.carteId);
      restants.splice(restants.indexOf(meilleur), 1);
    }
    if (ordre.length === 11) setSelection(ordre);
  }

  async function enregistrerEtJouer() {
    setErreur(""); setOccupe(true);
    try {
      if (demo) {
        demoRef.current = creerDemo(formation, equipeSelection, niveau);
        setMatch(demoRef.current.vue);
      } else {
        await action("equipe", { formation, carteIds: selection });
        const d = await action("demarrer", { niveau });
        setMatch(d.match);
      }
    } catch (e) { setErreur(e instanceof Error ? e.message : "Erreur."); }
    finally { setOccupe(false); }
  }

  async function choisir(index: number) {
    if (demo) { setMatch(choisirDemo(demoRef, index)); return; }
    try { const d = await action("choisir", { index }); setMatch(d.match); }
    catch (e) { setErreur(e instanceof Error ? e.message : "Erreur."); }
  }
  async function repondre(choix: number) {
    if (demo) { setMatch(repondreDemo(demoRef, choix)); return; }
    try { const d = await action("repondre", { choix }); setMatch(d.match); }
    catch (e) { setErreur(e instanceof Error ? e.message : "Erreur."); }
  }
  async function abandonner() {
    if (!demo) await action("abandonner").catch(() => {});
    demoRef.current = null; setMatch(null); charger();
  }
  function rejouer() { demoRef.current = null; setMatch(null); charger(); }

  return (
    <>
      <Nav />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 pb-28 pt-4 sm:px-6 lg:pb-10">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-label text-xs uppercase tracking-[0.3em] text-primary">
              Mini-jeu{demo ? " · démo locale" : ""}
            </p>
            <h1 className="mt-1.5 flex items-center gap-2 font-display text-4xl font-black">
              <span className="text-primary-bright"><IconeJeu nom="ballon" taille={34} /></span>
              Le ballon
            </h1>
            <p className="mt-1.5 text-muted">
              Ton 11 contre l&apos;ordinateur : 11 questions, le ballon avance
              vers le but adverse. Environ 5 minutes.
            </p>
          </div>
          <FeuilleInfo titre="Règles de « Le ballon »" libelle="Règles de Le ballon">
            <p>Compose ton 11 dans ta collection (formation au choix, un gardien ;
              hors poste autorisé mais <strong>-10</strong>). Note = base du statut
              (Effectif 68, Confirmé 76, Star 84, Icône 90, Légende 92)
              + niveau de ta carte - 1, + collectif (même club ou même pays, max +3).</p>
            <p>À chaque question : type affiché (Identité, Parcours, Face-à-face, Profil), tu choisis en secret un joueur
              en <strong>8 s</strong> (chaque joueur ne sert qu&apos;une fois ; sans choix,
              le moins fort restant est pris), les deux joueurs sont révélés,
              puis même question pour les deux, portant sur ces deux joueurs,
              <strong> 15 s</strong> (nom et photo seulement pendant la question). Force = note + 15 si la réponse est juste.
              Le gagnant avance le ballon d&apos;une position ; deux avances depuis
              le milieu = <strong>BUT</strong>. Égalité de force : la réponse juste la
              plus rapide gagne. Si aucune réponse n&apos;est juste, le ballon ne bouge pas.</p>
            <p>Récompenses du duel quiz : facile 60/30/20 Coins (victoire/nul/défaite),
              moyen 80/40/20 (+1 pack et 5 Points en victoire), difficile 100/50/25
              (+1 pack et 8 Points). Maximum 3 matchs récompensés par jour.
              Classement par divisions Bronze, Argent (10 pts), Or (30 pts) :
              victoire 3 pts, nul 1 pt.</p>
          </FeuilleInfo>
        </div>

        {erreur && (
          <p className="mt-4 rounded-2xl bg-red-500/15 p-3 text-sm text-red-200 ring-1 ring-red-400/40">
            {erreur}
          </p>
        )}

        {!etat && <p className="mt-8 text-muted">Chargement…</p>}

        {etat && !etat.connecte && (
          <section className="cc-bloc mt-6 rounded-[1.5rem] bg-surface p-6 text-center ring-1 ring-white/10">
            <p className="font-display text-xl font-bold">Connecte-toi pour jouer</p>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted">
              « Le ballon » se joue avec les cartes de ta collection : il te faut
              un compte et au moins 11 cartes. En attendant, essaie la démo locale.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              <Link href="/connexion"
                className="min-h-11 rounded-full bg-primary px-5 py-2.5 font-bold text-on-primary">
                Se connecter
              </Link>
              <Link href="/jeu/le-ballon?demo=1"
                className="min-h-11 rounded-full px-5 py-2.5 font-bold ring-1 ring-primary/60">
                Essayer la démo
              </Link>
            </div>
          </section>
        )}

        {etat?.connecte && match && (
          <Match match={match} maintenant={maintenant}
            onChoisir={choisir} onRepondre={repondre}
            onAbandonner={abandonner} onRejouer={rejouer} />
        )}

        {etat?.connecte && !match && (
          <>
            <section className="cc-bloc mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 rounded-[1.5rem] bg-surface p-4 ring-1 ring-white/10">
              <span className="flex items-center gap-2 font-display font-bold">
                <IconeJeu nom="coupe" taille={20} />
                Division {etat.division.nom} · {etat.division.points} pts
                {etat.division.seuilSuivant
                  ? <span className="text-sm font-normal text-muted">
                      (prochaine division à {etat.division.seuilSuivant} pts)</span>
                  : null}
              </span>
              <span className="text-sm text-muted">
                Matchs récompensés restants aujourd&apos;hui :{" "}
                {etat.recompensesRestantesAujourdhui}/3
              </span>
            </section>

            {collection.length < 11 ? (
              <section className="cc-bloc mt-5 rounded-[1.5rem] bg-surface p-6 text-center ring-1 ring-white/10">
                <p className="font-display text-xl font-bold">
                  Il te faut 11 cartes pour composer ton équipe
                </p>
                <p className="mx-auto mt-2 max-w-md text-sm text-muted">
                  Tu as {collection.length} carte{collection.length > 1 ? "s" : ""} dans
                  ta collection. Ouvre des packs pour compléter ton 11, puis reviens jouer.
                </p>
                <Link href="/albums"
                  className="mt-4 inline-block min-h-11 rounded-full bg-primary px-5 py-2.5 font-bold text-on-primary">
                  Ouvrir des packs
                </Link>
              </section>
            ) : (
              <>
                <h2 className="mt-6 font-display text-2xl font-black">Mon équipe</h2>
                <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Formation">
                  {FORMATIONS_LISTE.map(f => (
                    <button key={f} onClick={() => changerFormation(f)}
                      className={`min-h-11 rounded-full px-4 font-bold ring-1 transition ${
                        f === formation
                          ? "bg-primary text-on-primary ring-primary"
                          : "ring-white/20 hover:ring-primary/60"}`}>
                      {f}
                    </button>
                  ))}
                </div>
                {!gardienOk && equipeSelection.length === 11 && (
                  <p className="mt-3 rounded-2xl bg-amber-500/15 p-3 text-sm text-amber-100 ring-1 ring-amber-400/40">
                    Ton gardien n&apos;est pas un gardien de métier : il jouera avec -10.
                    Tu peux quand même jouer ainsi.
                  </p>
                )}
                <TerrainComposition formation={formation}
                  equipe={equipeSelection} notes={notesSelection.map(n => n.note)}
                  posteOuvert={posteOuvert}
                  onPoste={i => setPosteOuvert(posteOuvert === i ? null : i)} />
                <p className="mt-2 text-center text-sm text-muted">
                  Touche un poste pour changer le joueur. Note moyenne :{" "}
                  {notesSelection.length
                    ? Math.round(notesSelection.reduce((s, n) => s + n.note, 0) / 11)
                    : "—"}
                </p>
                {posteOuvert !== null && (
                  <ChoixJoueur collection={collection} formation={formation}
                    poste={posteOuvert} selection={selection}
                    onChoisir={carteId => {
                      const copie = [...selection];
                      const deja = copie.indexOf(carteId);
                      if (deja >= 0) copie[deja] = copie[posteOuvert];
                      copie[posteOuvert] = carteId;
                      setSelection(copie); setPosteOuvert(null);
                    }} />
                )}

                <h2 className="mt-7 font-display text-2xl font-black">
                  Niveau de l&apos;ordinateur
                </h2>
                <div className="mt-3 grid gap-3 sm:grid-cols-3">
                  {NIVEAUX.map(n => {
                    const mode = MODES_BALLON[n];
                    return (
                      <button key={n} onClick={() => setNiveau(n)}
                        className={`cc-bloc min-h-11 rounded-[1.5rem] bg-surface p-4 text-left ring-1 transition ${
                          n === niveau ? "ring-2 ring-primary" : "ring-white/10 hover:ring-primary/50"}`}>
                        <span className="font-display text-lg font-bold">{mode.nom}</span>
                        <span className="mt-1 block text-sm text-muted">
                          {Math.round(mode.probaJusteIA * 100)} % de bonnes réponses
                        </span>
                        <span className="mt-1 block text-sm">
                          Victoire {mode.coinsVictoire} · Nul {mode.coinsNul} · Défaite{" "}
                          {mode.coinsDefaite} Coins
                          {mode.packsVictoire
                            ? ` · +${mode.packsVictoire} pack et ${mode.pointsCommunsVictoire} Points en victoire`
                            : ""}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <button onClick={enregistrerEtJouer} disabled={occupe || selection.length !== 11}
                  className="mt-5 min-h-12 w-full rounded-full bg-primary px-6 py-3 font-display text-lg font-black text-on-primary disabled:opacity-50">
                  {occupe ? "Préparation du match…" : "Enregistrer mon équipe et jouer"}
                </button>
              </>
            )}

            {etat.classement.length > 0 && (
              <section className="cc-bloc mt-7 rounded-[1.5rem] bg-surface p-5 ring-1 ring-white/10">
                <h2 className="font-display text-xl font-black">Classement « Le ballon »</h2>
                <ol className="mt-3 space-y-1.5 text-sm">
                  {etat.classement.map((l, i) => (
                    <li key={i} className={`flex items-center gap-3 rounded-xl px-3 py-2 ${
                      l.moi ? "bg-primary/15 ring-1 ring-primary/50" : ""}`}>
                      <span className="w-6 font-bold text-muted">{i + 1}</span>
                      <span className="min-w-0 flex-1 truncate font-bold">
                        {l.nom}{l.moi ? " (toi)" : ""}
                      </span>
                      <span className="text-muted">{l.division}</span>
                      <span className="text-muted">
                        {l.victoires}V {l.nuls}N {l.defaites}D
                      </span>
                      <span className="font-display font-black">{l.points} pts</span>
                    </li>
                  ))}
                </ol>
              </section>
            )}
          </>
        )}
      </main>
    </>
  );
}

function etatVide(): EtatVue {
  return { connecte: false, collection: [], formation: "4-3-3",
    equipeEnregistree: null, suggestion: [],
    division: { points: 0, nom: "Bronze", seuilSuivant: 10 },
    classement: [], recompensesRestantesAujourdhui: 3, match: null };
}

// Terrain de composition : les 11 postes de la formation.
function TerrainComposition({ formation, equipe, notes, posteOuvert, onPoste }: {
  formation: FormationId; equipe: JoueurEquipe[]; notes: number[];
  posteOuvert: number | null; onPoste: (i: number) => void;
}) {
  return (
    <div className="relative mx-auto mt-4 aspect-[3/4] w-full max-w-md overflow-hidden rounded-[1.5rem] ring-1 ring-primary/30"
      style={{ background: "linear-gradient(180deg,#12291a 0%,#0c1f13 55%,#08160d 100%)" }}>
      <div className="absolute inset-x-6 top-1/2 h-px bg-white/25" />
      <div className="absolute left-1/2 top-1/2 h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full ring-1 ring-white/25" />
      <div className="absolute left-1/2 top-0 h-14 w-40 -translate-x-1/2 ring-1 ring-white/25" />
      <div className="absolute bottom-0 left-1/2 h-14 w-40 -translate-x-1/2 ring-1 ring-white/25" />
      {FORMATIONS[formation].map((poste, i) => {
        const j = equipe[i];
        const horsPoste = j && famillePoste(j.poste) !== poste.ligne;
        return (
          <button key={i} onClick={() => onPoste(i)}
            aria-label={`Poste ${poste.code}${j ? ` : ${j.joueur}` : ""}`}
            className="absolute flex w-[19%] -translate-x-1/2 -translate-y-1/2 flex-col items-center"
            style={{ left: `${poste.x}%`, top: `${poste.y}%` }}>
            <span className={`flex h-11 w-11 items-center justify-center rounded-full font-display text-sm font-black ring-2 ${
              posteOuvert === i
                ? "bg-primary text-on-primary ring-primary-bright"
                : "bg-black/70 text-primary-bright ring-primary/60"}`}>
              {notes[i] ?? poste.code}
            </span>
            <span className="mt-0.5 max-w-full truncate rounded bg-black/60 px-1 text-[11px] font-bold leading-4">
              {j?.joueur ?? poste.code}
            </span>
            {horsPoste && (
              <span className="text-[11px] font-bold text-amber-300">hors poste -10</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

// Liste de la collection pour remplir un poste (note au poste affichée).
function ChoixJoueur({ collection, formation, poste, selection, onChoisir }: {
  collection: JoueurEquipe[]; formation: FormationId; poste: number;
  selection: string[]; onChoisir: (carteId: string) => void;
}) {
  const [recherche, setRecherche] = useState("");
  const ligne = FORMATIONS[formation][poste].ligne;
  const tries = [...collection]
    .map(j => ({ j, note: noteJoueur(j, ligne, 0).note }))
    .filter(({ j }) => !recherche
      || j.joueur.toLowerCase().includes(recherche.toLowerCase())
      || j.club.toLowerCase().includes(recherche.toLowerCase()))
    .sort((a, b) => b.note - a.note)
    .slice(0, 40);
  return (
    <section className="cc-bloc mt-4 rounded-[1.5rem] bg-surface p-4 ring-1 ring-primary/40">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-display font-black">
          Poste {FORMATIONS[formation][poste].code} — choisis ton joueur
        </h3>
        <input value={recherche} onChange={e => setRecherche(e.target.value)}
          placeholder="Rechercher…" aria-label="Rechercher un joueur"
          className="min-h-11 w-36 rounded-full bg-black/40 px-3 text-sm ring-1 ring-white/15" />
      </div>
      <div className="mt-3 grid max-h-80 gap-2 overflow-y-auto sm:grid-cols-2">
        {tries.map(({ j, note }) => {
          const deja = selection.includes(j.carteId);
          const horsPoste = famillePoste(j.poste) !== ligne;
          return (
            <button key={j.carteId} onClick={() => onChoisir(j.carteId)}
              className={`flex min-h-11 items-center gap-3 rounded-2xl p-2 text-left ring-1 transition ${
                selection[poste] === j.carteId
                  ? "bg-primary/15 ring-primary"
                  : "ring-white/10 hover:ring-primary/50"}`}>
              <span className="w-10 shrink-0"><MiniCarte joueur={j} /></span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-bold">{j.joueur}</span>
                <span className="block truncate text-xs text-muted">
                  {j.club} · {j.poste ?? "poste inconnu"} · {LIBELLES_STATUT[j.statut]}
                  {" "}· niveau {j.niveauCarte}{deja ? " · déjà dans le 11" : ""}
                </span>
              </span>
              <span className={`font-display font-black ${horsPoste ? "text-amber-300" : "text-primary-bright"}`}>
                {note}{horsPoste ? " (-10)" : ""}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

function MiniCarte({ joueur }: { joueur: JoueurEquipe }) {
  return (
    <CarteNiveau joueur={joueur.joueur} club={joueur.club}
      niveau={joueur.niveauCarte} numero={joueur.numeroMaillot}
      poste={joueur.poste} nationalite={joueur.pays}
      portrait={joueur.photo} carteId={joueur.carteId} />
  );
}

// Terrain horizontal 5 positions : mon but … but adverse.
function Terrain5({ position }: { position: number }) {
  return (
    <div className="relative mt-3 overflow-hidden rounded-[1.5rem] ring-1 ring-primary/30"
      style={{ background: "linear-gradient(90deg,#08160d,#12291a 50%,#08160d)" }}>
      <div className="grid grid-cols-5">
        {LIBELLES_POSITION.map((libelle, i) => {
          const pos = i - 2;
          const actif = pos === position;
          return (
            <div key={libelle}
              className={`flex h-24 flex-col items-center justify-center gap-1 border-white/15 px-1 text-center ${
                i > 0 ? "border-l" : ""} ${actif ? "bg-primary/20" : ""}`}>
              {actif && (
                <span className="text-primary-bright">
                  <IconeJeu nom="ballon" taille={30} />
                </span>
              )}
              <span className={`text-[11px] font-bold leading-tight ${
                actif ? "text-primary-bright" : "text-muted"}`}>{libelle}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Chrono({ match, maintenant }: { match: MatchVue; maintenant: number }) {
  const reste = Math.max(0,
    match.debutPhase + match.dureePhase * 1000 - maintenant);
  const part = match.dureePhase
    ? Math.min(100, reste / (match.dureePhase * 1000) * 100) : 0;
  return (
    <div className="mt-3" aria-label={`Temps restant ${Math.ceil(reste / 1000)} secondes`}>
      <div className="h-2 overflow-hidden rounded-full bg-white/10">
        <div className={`h-full rounded-full transition-[width] duration-200 ${
          reste < 3000 ? "bg-red-400" : "bg-primary"}`}
          style={{ width: `${part}%` }} />
      </div>
      <p className="mt-1 text-right text-xs font-bold text-muted">
        {Math.ceil(reste / 1000)} s
      </p>
    </div>
  );
}

function Match({ match, maintenant, onChoisir, onRepondre, onAbandonner, onRejouer }: {
  match: MatchVue; maintenant: number;
  onChoisir: (i: number) => void; onRepondre: (i: number) => void;
  onAbandonner: () => void; onRejouer: () => void;
}) {
  const derniere = match.derniereManche;
  return (
    <section id="ballon-match" className="mt-5 scroll-mt-24">
      <div className="verre flex items-center justify-between gap-3 rounded-full px-5 py-3">
        <span className="font-display font-black">Moi</span>
        <span className="font-display text-3xl font-black text-primary-bright">
          {match.butsMoi} – {match.butsIA}
        </span>
        <span className="flex items-center gap-1.5 font-display font-black">
          <IconeJeu nom="robot" taille={18} /> Ordinateur
        </span>
      </div>
      <p className="mt-2 text-center text-sm text-muted">
        {match.phase === "termine" ? "Match terminé"
          : `Duel ${match.manche + 1}/${match.totalManches} · ${MODES_BALLON[match.niveau].nom}`}
        {match.categorie && match.phase !== "termine"
          ? <> · Type : <strong className="text-primary-bright">
              {LIBELLES_CATEGORIE[match.categorie]}</strong></>
          : null}
      </p>
      <Terrain5 position={match.position} />

      {match.phase === "choix" && (
        <div className="cc-bloc mt-4 rounded-[1.5rem] bg-surface p-4 ring-1 ring-white/10">
          <h2 className="font-display text-xl font-black">
            Choisis ton joueur en secret
          </h2>
          <p className="text-sm text-muted">
            8 secondes. Chaque joueur ne sert qu&apos;une fois ; sans choix,
            le moins fort restant est pris.
          </p>
          <Chrono match={match} maintenant={maintenant} />
          <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
            {match.equipe.map((j, i) => {
              const utilise = match.utilisesMoi.includes(i);
              return (
                <button key={j.carteId} disabled={utilise}
                  onClick={() => onChoisir(i)}
                  className={`rounded-2xl p-1.5 ring-1 transition ${
                    utilise ? "opacity-35 ring-white/5"
                      : "ring-white/10 hover:ring-primary"}`}>
                  <MiniCarte joueur={j} />
                  <span className="mt-1 block truncate text-xs font-bold">{j.joueur}</span>
                  <span className="block text-xs text-primary-bright">
                    Note {match.notesMoi[i]}{utilise ? " · utilisé" : ""}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {match.phase === "question" && match.question && (
        <div className="cc-bloc mt-4 rounded-[1.5rem] bg-surface p-4 ring-1 ring-white/10">
          {match.contexte && (
            <p className="text-center font-display font-bold text-primary-bright">
              {match.contexte}
            </p>
          )}
          {match.duelJoueurs && (
            <div className="mt-3 grid grid-cols-2 gap-3">
              {match.duelJoueurs.map((j, i) => (
                <div key={i} className="rounded-2xl bg-black/40 p-3 text-center ring-1 ring-white/10">
                  {j.photo
                    ? // eslint-disable-next-line @next/next/no-img-element
                      <img src={j.photo} alt={j.joueur}
                        className="mx-auto h-28 w-auto object-contain" />
                    : <div className="mx-auto flex h-28 items-center justify-center text-4xl text-primary/60">?</div>}
                  <p className="mt-1 truncate font-display font-black">{j.joueur}</p>
                  <p className="text-xs text-muted">
                    {i === 0 ? "Ton joueur" : "Adversaire"} · Note {j.note}
                  </p>
                </div>
              ))}
            </div>
          )}
          <h2 className="mt-3 text-center font-display text-xl font-black leading-snug">
            {match.question.question}
          </h2>
          <Chrono match={match} maintenant={maintenant} />
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {match.question.reponses.map((r, i) => (
              <button key={i} onClick={() => onRepondre(i)}
                className="min-h-12 rounded-2xl bg-black/40 px-4 py-3 text-left font-bold ring-1 ring-white/15 transition hover:ring-primary">
                {r}
              </button>
            ))}
          </div>
        </div>
      )}

      {(match.phase === "revelation" || match.phase === "termine") && derniere && (
        <div className="cc-bloc mt-4 rounded-[1.5rem] bg-surface p-4 ring-1 ring-white/10">
          {derniere.but && (
            <p className="mb-3 rounded-2xl bg-primary px-4 py-2 text-center font-display text-2xl font-black text-on-primary">
              BUT {derniere.but === "moi" ? "pour toi !" : "pour l'ordinateur"}
            </p>
          )}
          <div className="grid grid-cols-2 gap-3">
            {([
              { titre: "Moi", joueur: match.equipe[derniere.indexMoi],
                note: match.notesMoi[derniere.indexMoi],
                juste: derniere.justeMoi, force: derniere.forceMoi,
                gagnant: derniere.gagnant === "moi" },
              { titre: "Ordinateur", joueur: match.equipeIA[derniere.indexIA],
                note: match.notesIA[derniere.indexIA],
                juste: derniere.justeIA, force: derniere.forceIA,
                gagnant: derniere.gagnant === "adversaire" },
            ]).map(cote => (
              <div key={cote.titre}
                className={`rounded-2xl p-2 text-center ring-1 ${
                  cote.gagnant ? "bg-primary/15 ring-primary" : "ring-white/10"}`}>
                <p className="font-display font-black">{cote.titre}</p>
                <div className="mx-auto mt-1 w-24"><MiniCarte joueur={cote.joueur} /></div>
                <p className="mt-1 truncate text-sm font-bold">{cote.joueur.joueur}</p>
                <p className="text-xs text-muted">
                  Note {cote.note} {cote.juste ? "+ 15 (juste)" : "+ 0 (faux)"}
                </p>
                <p className="font-display text-2xl font-black text-primary-bright">
                  Force {cote.force}
                </p>
              </div>
            ))}
          </div>
          <p className="mt-3 text-center text-sm text-muted">
            {derniere.question}<br />
            Bonne réponse : <strong className="text-foreground">{derniere.bonneReponse}</strong>
            {derniere.explication && <><br />{derniere.explication}</>}
            {" · "}
            {derniere.raison === "aucune-juste"
              ? "Aucune réponse juste : le ballon ne bouge pas."
              : derniere.raison === "rapidite"
                ? "Égalité de force : la réponse juste la plus rapide gagne."
                : derniere.gagnant === "moi"
                  ? "Tu avances le ballon d'une position."
                  : derniere.gagnant === "adversaire"
                    ? "L'ordinateur avance le ballon d'une position."
                    : "Le ballon ne bouge pas."}
          </p>
          {match.phase === "revelation" && <Chrono match={match} maintenant={maintenant} />}
        </div>
      )}

      {match.phase === "termine" && (
        <div className="cc-bloc mt-4 rounded-[1.5rem] bg-surface p-6 text-center ring-1 ring-primary/50">
          <p className="font-display text-3xl font-black">
            {match.resultat === "victoire" ? "Victoire !"
              : match.resultat === "nul" ? "Match nul" : "Défaite"}
          </p>
          <p className="mt-1 text-muted">
            Score final : {match.butsMoi} – {match.butsIA}
            {match.pointsClassement !== null
              ? ` · +${match.pointsClassement} pt${match.pointsClassement > 1 ? "s" : ""} de classement`
              : ""}
          </p>
          {match.recompenses && (
            <p className="mt-3 font-bold">
              {match.recompenses.recompense
                ? <>+{match.recompenses.coins} Coins
                    {match.recompenses.packsBonus
                      ? ` · +${match.recompenses.packsBonus} pack bonus` : ""}
                    {match.recompenses.pointsCommuns
                      ? ` · +${match.recompenses.pointsCommuns} Points` : ""}</>
                : "Plafond de 3 matchs récompensés atteint aujourd'hui : ce match compte pour le classement seulement."}
            </p>
          )}
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button onClick={onRejouer}
              className="flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 py-2.5 font-bold text-on-primary">
              <IconeJeu nom="rejouer" taille={18} /> Rejouer
            </button>
            <Link href="/jeu"
              className="flex min-h-11 items-center gap-2 rounded-full px-5 py-2.5 font-bold ring-1 ring-primary/60">
              <IconeJeu nom="accueil" taille={18} /> Accueil des jeux
            </Link>
          </div>
        </div>
      )}

      {match.phase !== "termine" && (
        <button onClick={onAbandonner}
          className="mt-4 min-h-11 rounded-full px-4 text-sm font-bold text-muted ring-1 ring-white/15">
          Abandonner le match
        </button>
      )}
    </section>
  );
}

// --- Démo locale (?demo=1) : données fictives, même logique pure --------
// Aucun appel serveur, aucune récompense : sert à montrer le jeu.
interface DemoInterne {
  vue: MatchVue;
  types: CategorieQuestion[];
  questionActuelle: QuestionBallonGeneree | null;
  compteurs: { moi: number; adversaire: number };
  choixIA: number; reponseIA: { juste: boolean; tempsMs: number } | null;
}
// Données sources démo (dates, tailles, parcours, numéros réels
// connus) pour générer les mêmes questions liées aux joueurs.
const DEMO_INFOS: Record<string, Partial<JoueurEquipe>> = {
  "Chevalier": { dateNaissance: "2002-11-07", tailleCm: 187, numeroMaillot: 30, carriereClubs: ["Lille", "Valenciennes", "Lille"] },
  "Hakimi": { dateNaissance: "1998-11-04", tailleCm: 180, numeroMaillot: 2, carriereClubs: ["Real Madrid", "Dortmund", "Inter", "Paris Saint-Germain"] },
  "Marquinhos": { dateNaissance: "1994-05-14", tailleCm: 183, numeroMaillot: 5, carriereClubs: ["Corinthians", "Roma", "Paris Saint-Germain"] },
  "Saliba": { dateNaissance: "2001-03-24", tailleCm: 192, numeroMaillot: 2, carriereClubs: ["Saint-Étienne", "Arsenal"] },
  "Nuno Mendes": { dateNaissance: "2002-06-19", tailleCm: 176, numeroMaillot: 25, carriereClubs: ["Sporting CP", "Paris Saint-Germain"] },
  "Vitinha": { dateNaissance: "2000-02-13", tailleCm: 172, numeroMaillot: 17, carriereClubs: ["Porto", "Wolverhampton", "Porto", "Paris Saint-Germain"] },
  "Pedri": { dateNaissance: "2002-11-25", tailleCm: 174, numeroMaillot: 8, carriereClubs: ["Las Palmas", "FC Barcelone"] },
  "Bellingham": { dateNaissance: "2003-06-29", tailleCm: 186, numeroMaillot: 5, carriereClubs: ["Birmingham City", "Dortmund", "Real Madrid"] },
  "Dembélé": { dateNaissance: "1997-05-15", tailleCm: 178, numeroMaillot: 10, carriereClubs: ["Rennes", "Dortmund", "FC Barcelone", "Paris Saint-Germain"] },
  "Mbappé": { dateNaissance: "1998-12-20", tailleCm: 178, numeroMaillot: 9, carriereClubs: ["Monaco", "Paris Saint-Germain", "Real Madrid"] },
  "Lamine Yamal": { dateNaissance: "2007-07-13", tailleCm: 180, numeroMaillot: 19, carriereClubs: ["FC Barcelone"] },
  "Kvaratskhelia": { dateNaissance: "2001-02-12", tailleCm: 183, numeroMaillot: 7, carriereClubs: ["Dinamo Tbilissi", "Naples", "Paris Saint-Germain"] },
  "Rodri": { dateNaissance: "1996-06-22", tailleCm: 191, numeroMaillot: 16, carriereClubs: ["Villarreal", "Atlético de Madrid", "Manchester City"] },
  "Donnarumma": { dateNaissance: "1999-02-25", tailleCm: 196, numeroMaillot: 99, carriereClubs: ["Milan", "Paris Saint-Germain", "Manchester City"] },
  "Courtois": { dateNaissance: "1992-05-11", tailleCm: 199, numeroMaillot: 1, carriereClubs: ["Genk", "Chelsea", "Atlético de Madrid", "Chelsea", "Real Madrid"] },
  "Alexander-Arnold": { dateNaissance: "1998-10-07", tailleCm: 175, numeroMaillot: 12, carriereClubs: ["Liverpool", "Real Madrid"] },
  "Van Dijk": { dateNaissance: "1991-07-08", tailleCm: 193, numeroMaillot: 4, carriereClubs: ["Groningen", "Celtic", "Southampton", "Liverpool"] },
  "Rüdiger": { dateNaissance: "1993-03-03", tailleCm: 190, numeroMaillot: 22, carriereClubs: ["Dortmund", "Stuttgart", "Roma", "Chelsea", "Real Madrid"] },
  "Davies": { dateNaissance: "2000-11-02", tailleCm: 185, numeroMaillot: 19, carriereClubs: ["Vancouver", "Bayern Munich"] },
  "Valverde": { dateNaissance: "1998-07-22", tailleCm: 182, numeroMaillot: 8, carriereClubs: ["Peñarol", "Real Madrid"] },
  "Musiala": { dateNaissance: "2003-02-26", tailleCm: 184, numeroMaillot: 10, carriereClubs: ["Bayern Munich"] },
  "Wirtz": { dateNaissance: "2003-05-03", tailleCm: 176, numeroMaillot: 7, carriereClubs: ["Bayer Leverkusen", "Liverpool"] },
  "Salah": { dateNaissance: "1992-06-15", tailleCm: 175, numeroMaillot: 11, carriereClubs: ["Al Mokawloon", "Bâle", "Chelsea", "Fiorentina", "Roma", "Liverpool"] },
  "Haaland": { dateNaissance: "2000-07-21", tailleCm: 195, numeroMaillot: 9, carriereClubs: ["Molde", "RB Salzbourg", "Dortmund", "Manchester City"] },
  "Kane": { dateNaissance: "1993-07-28", tailleCm: 188, numeroMaillot: 9, carriereClubs: ["Tottenham", "Bayern Munich"] },
};
const DEMO_MOI: JoueurEquipe[] = [
  ["Chevalier", "Lille", "Gardien", "confirme", 3, "France"],
  ["Hakimi", "Paris Saint-Germain", "Défenseur", "icone", 5, "Maroc"],
  ["Marquinhos", "Paris Saint-Germain", "Défenseur", "star", 4, "Brésil"],
  ["Saliba", "Arsenal", "Défenseur", "star", 4, "France"],
  ["Nuno Mendes", "Paris Saint-Germain", "Défenseur", "star", 3, "Portugal"],
  ["Vitinha", "Paris Saint-Germain", "Milieu", "icone", 5, "Portugal"],
  ["Pedri", "FC Barcelone", "Milieu", "icone", 4, "Espagne"],
  ["Bellingham", "Real Madrid", "Milieu", "icone", 5, "Angleterre"],
  ["Dembélé", "Paris Saint-Germain", "Attaquant", "legende", 6, "France"],
  ["Mbappé", "Real Madrid", "Attaquant", "icone", 6, "France"],
  ["Lamine Yamal", "FC Barcelone", "Attaquant", "icone", 5, "Espagne"],
  ["Kvaratskhelia", "Paris Saint-Germain", "Attaquant", "star", 4, "Géorgie"],
  ["Rodri", "Manchester City", "Milieu", "icone", 5, "Espagne"],
  ["Donnarumma", "Manchester City", "Gardien", "star", 4, "Italie"],
].map(([joueur, club, poste, statut, niveauCarte, pays], i) => ({
  carteId: `demo-moi-${i}`, joueur: joueur as string, club: club as string,
  poste: poste as string, statut: statut as JoueurEquipe["statut"],
  niveauCarte: niveauCarte as number, pays: pays as string, album: "demo",
  ...DEMO_INFOS[joueur as string],
}));
const DEMO_IA: JoueurEquipe[] = [
  ["Courtois", "Real Madrid", "Gardien", "star", 4, "Belgique"],
  ["Alexander-Arnold", "Real Madrid", "Défenseur", "star", 4, "Angleterre"],
  ["Van Dijk", "Liverpool", "Défenseur", "icone", 5, "Pays-Bas"],
  ["Rüdiger", "Real Madrid", "Défenseur", "confirme", 3, "Allemagne"],
  ["Davies", "Bayern Munich", "Défenseur", "star", 3, "Canada"],
  ["Valverde", "Real Madrid", "Milieu", "star", 4, "Uruguay"],
  ["Musiala", "Bayern Munich", "Milieu", "icone", 5, "Allemagne"],
  ["Wirtz", "Liverpool", "Milieu", "star", 4, "Allemagne"],
  ["Salah", "Liverpool", "Attaquant", "icone", 6, "Égypte"],
  ["Haaland", "Manchester City", "Attaquant", "icone", 6, "Norvège"],
  ["Kane", "Bayern Munich", "Attaquant", "legende", 6, "Angleterre"],
].map(([joueur, club, poste, statut, niveauCarte, pays], i) => ({
  carteId: `demo-ia-${i}`, joueur: joueur as string, club: club as string,
  poste: poste as string, statut: statut as JoueurEquipe["statut"],
  niveauCarte: niveauCarte as number, pays: pays as string, album: "demo",
  ...DEMO_INFOS[joueur as string],
}));
function etatDemo(): EtatVue {
  return { connecte: true, collection: DEMO_MOI, formation: "4-3-3",
    equipeEnregistree: DEMO_MOI.slice(0, 11).map(j => j.carteId),
    suggestion: DEMO_MOI.slice(0, 11).map(j => j.carteId),
    division: { points: 7, nom: "Bronze", seuilSuivant: 10 },
    classement: [
      { nom: "Lamand (démo)", points: 7, matchs: 4, victoires: 2, nuls: 1,
        defaites: 1, division: "Bronze", moi: true },
    ],
    recompensesRestantesAujourdhui: 3, match: null };
}
function creerDemo(formation: FormationId, equipe: JoueurEquipe[],
  niveau: NiveauBallon): DemoInterne {
  const notesMoi = notesEquipe(formation, equipe).map(n => n.note);
  const notesIA = notesEquipe(formation, DEMO_IA).map(n => n.note);
  const types: CategorieQuestion[] = ["identite", "parcours",
    "face-a-face", "profil", "identite", "parcours", "face-a-face",
    "profil", "identite", "parcours", "face-a-face"];
  const interne: DemoInterne = {
    types, questionActuelle: null,
    compteurs: { moi: 0, adversaire: 0 }, choixIA: 0, reponseIA: null,
    vue: {
      id: "demo", niveau, formation, equipe, notesMoi,
      equipeIA: DEMO_IA, notesIA, manche: 0, totalManches: 11,
      position: 0, butsMoi: 0, butsIA: 0, phase: "choix",
      debutPhase: Date.now(), dureePhase: 8,
      categorie: types[0], utilisesMoi: [], utilisesIA: [],
      choixMoi: null, question: null, derniereManche: null, historique: [],
      statut: "en-cours", resultat: null, pointsClassement: null,
      recompenses: null,
    },
  };
  commencerMancheDemo(interne);
  return interne;
}
function commencerMancheDemo(d: DemoInterne) {
  const v = d.vue;
  v.phase = "choix"; v.debutPhase = Date.now(); v.dureePhase = 8;
  v.choixMoi = null; v.question = null;
  v.categorie = d.types[v.manche];
  v.contexte = null; v.duelJoueurs = null;
  const restants = v.equipeIA.map((_, i) => i)
    .filter(i => !v.utilisesIA.includes(i));
  d.choixIA = choixOrdinateur(v.notesIA, restants, v.position, v.manche);
  d.reponseIA = null;
}
function passerQuestionDemo(d: DemoInterne) {
  const v = d.vue;
  v.utilisesMoi.push(v.choixMoi!);
  v.utilisesIA.push(d.choixIA);
  v.phase = "question"; v.debutPhase = Date.now(); v.dureePhase = 15;
  const q = genererQuestionBallon({
    type: d.types[v.manche], moi: v.equipe[v.choixMoi!],
    adversaire: v.equipeIA[d.choixIA],
    pool: [...DEMO_MOI, ...DEMO_IA], compteurs: d.compteurs });
  d.questionActuelle = q;
  if (q.cible !== "adversaire") d.compteurs.moi++;
  if (q.cible !== "moi") d.compteurs.adversaire++;
  v.categorie = q.type;
  v.contexte = phraseContexte(v.position,
    v.equipe[v.choixMoi!].joueur, v.equipeIA[d.choixIA].joueur);
  v.duelJoueurs = [
    { joueur: v.equipe[v.choixMoi!].joueur,
      photo: v.equipe[v.choixMoi!].photo ?? null,
      note: v.notesMoi[v.choixMoi!] },
    { joueur: v.equipeIA[d.choixIA].joueur,
      photo: v.equipeIA[d.choixIA].photo ?? null,
      note: v.notesIA[d.choixIA] },
  ];
  v.question = { question: q.question, reponses: q.reponses };
  d.reponseIA = { juste: Math.random() < MODES_BALLON[v.niveau].probaJusteIA,
    tempsMs: Math.round(2000 + Math.random() * 10000) };
}
function revelerDemo(d: DemoInterne, justeMoi: boolean, tempsMs: number | null) {
  const v = d.vue;
  const q = d.questionActuelle!;
  const r = resoudreManche({ position: v.position,
    noteMoi: v.notesMoi[v.choixMoi!], noteAdversaire: v.notesIA[d.choixIA],
    justeMoi, justeAdversaire: !!d.reponseIA?.juste,
    tempsMoiMs: tempsMs, tempsAdversaireMs: d.reponseIA?.tempsMs ?? null });
  if (r.but === "moi") v.butsMoi++;
  if (r.but === "adversaire") v.butsIA++;
  v.position = r.nouvellePosition;
  const manche: MancheVue = { manche: v.manche, categorie: q.type,
    indexMoi: v.choixMoi!, indexIA: d.choixIA, justeMoi,
    justeIA: !!d.reponseIA?.juste, forceMoi: r.forceMoi, forceIA: r.forceAdversaire,
    bonneReponse: q.reponses[q.bonne], question: q.question,
    explication: q.explication, contexte: v.contexte ?? undefined,
    gagnant: r.gagnant, but: r.but, positionApres: r.nouvellePosition,
    raison: r.raison };
  v.historique = [...v.historique, manche];
  v.derniereManche = manche;
  v.phase = "revelation"; v.debutPhase = Date.now(); v.dureePhase = 4;
  v.question = null;
}
function choisirDemo(ref: React.RefObject<DemoInterne | null>, index: number) {
  const d = ref.current!;
  d.vue = { ...d.vue, choixMoi: index };
  passerQuestionDemo(d);
  return { ...d.vue };
}
function repondreDemo(ref: React.RefObject<DemoInterne | null>, choix: number) {
  const d = ref.current!;
  const q = d.questionActuelle!;
  revelerDemo(d, choix === q.bonne, Date.now() - d.vue.debutPhase);
  return { ...d.vue };
}
function avancerDemo(ref: React.RefObject<DemoInterne | null>): MatchVue | null {
  const d = ref.current;
  if (!d) return null;
  const v = d.vue;
  if (v.phase === "choix") {
    const restants = v.equipe.map((_, i) => i)
      .filter(i => !v.utilisesMoi.includes(i));
    v.choixMoi = choixParDefaut(v.notesMoi, restants);
    passerQuestionDemo(d);
  } else if (v.phase === "question") {
    revelerDemo(d, false, null);
  } else if (v.phase === "revelation") {
    v.manche++;
    if (v.manche >= 11) {
      v.manche = 10;
      v.phase = "termine"; v.statut = "termine"; v.dureePhase = 0;
      v.resultat = v.butsMoi > v.butsIA ? "victoire"
        : v.butsMoi === v.butsIA ? "nul" : "defaite";
      v.pointsClassement = v.resultat === "victoire" ? 3
        : v.resultat === "nul" ? 1 : 0;
      const mode = MODES_BALLON[v.niveau];
      v.recompenses = { recompense: true,
        coins: v.resultat === "victoire" ? mode.coinsVictoire
          : v.resultat === "nul" ? mode.coinsNul : mode.coinsDefaite,
        packsBonus: v.resultat === "victoire" ? mode.packsVictoire : 0,
        pointsCommuns: v.resultat === "victoire"
          ? mode.pointsCommunsVictoire : 0 };
      void divisionBallon;
    } else commencerMancheDemo(d);
  }
  return { ...v };
}
