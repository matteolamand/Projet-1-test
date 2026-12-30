"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import Nav from "@/components/Nav";
import IconeJeu from "@/components/IconesJeu";

// Jour de match : pronostic gratuit du score exact (+ buteur optionnel)
// avant le coup d'envoi, type MPP. Score exact = 100 Coins, buteur
// exact = 1 pack Ligue 1, réglés seulement quand le résultat est saisi
// côté serveur. Aucun pari d'argent. Voir src/lib/jour-match-serveur.ts
// pour la source du calendrier (configuré ou défi hebdo simulé).

interface Resultat {
  domicile: number; exterieur: number; buteurs: string[];
  source: string | null; saisiLe: string | null;
}
interface Match {
  id: string; domicile: string; exterieur: string; competition: string;
  coupEnvoi: string; source: string; sourceDate: string | null;
  fictif: boolean; ouvert: boolean; participants?: number;
  resultat: Resultat | null;
}
interface Evaluation {
  bonResultat: boolean; scoreExact: boolean; buteurTrouve: boolean;
  pointsClassement: number; coins: number; packLigue1: boolean;
}
interface Pronostic {
  matchId: string; domicile: number; exterieur: number;
  buteur: string | null; buteurId: string | null;
  domicileClub: string | null;
  exterieurClub: string | null; regle: boolean;
  evaluation: Evaluation | null; resultat: Resultat | null;
}
interface LigneClassement {
  rang: number; pseudo: string; moi: boolean; points: number;
  pronos: number; scoresExacts: number; buteurs: number;
}
interface ButeurDisponible {
  id: string; nom: string; club: string;
  poste: string | null; numeroMaillot: number | null;
}
interface CarteVedette {
  carteId: string; joueur: string; club: string; albumNom: string;
  categorieTirage: string; photo: string | null; lienAlbum: string;
}
interface Etat {
  connecte: boolean; baseDisponible: boolean; match: Match;
  prochains: Match[]; monPronostic: Pronostic | null;
  mesReglements: Pronostic[];
  classement: { global: LigneClassement[]; amis: LigneClassement[] };
  cartesVedette: CarteVedette[]; buteursDisponibles: ButeurDisponible[];
  regles: { coinsScoreExact: number; packButeurAlbum: string;
    points: { bonResultat: number; scoreExactBonus: number; buteur: number } };
}

const formaterDate = (iso: string) =>
  new Intl.DateTimeFormat("fr-FR", {
    timeZone: "Europe/Paris", weekday: "long", day: "numeric",
    month: "long", hour: "2-digit", minute: "2-digit",
  }).format(new Date(iso));

const normaliserRecherche = (texte: string) => texte
  .normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

const LIBELLES_CATEGORIE: Record<string, string> = {
  icone: "Icône", star: "Star", confirme: "Confirmé", effectif: "Effectif",
};

function StepperScore({ label, valeur, setValeur, desactive }: {
  label: string; valeur: number;
  setValeur: (v: number) => void; desactive: boolean;
}) {
  const bouton = "flex min-h-11 min-w-11 items-center justify-center "
    + "rounded-full bg-surface text-xl font-black ring-1 ring-white/15 "
    + "transition enabled:hover:ring-primary/60 disabled:opacity-40";
  return (
    <div className="flex flex-col items-center gap-2">
      <span className="text-center text-sm font-bold leading-tight">{label}</span>
      <div className="flex items-center gap-1.5">
        <button type="button" className={bouton} disabled={desactive || valeur <= 0}
          aria-label={`Retirer un but à ${label}`}
          onClick={() => setValeur(Math.max(0, valeur - 1))}>−</button>
        <span className="w-8 text-center font-display text-4xl font-black text-primary-bright"
          aria-live="polite">{valeur}</span>
        <button type="button" className={bouton} disabled={desactive || valeur >= 15}
          aria-label={`Ajouter un but à ${label}`}
          onClick={() => setValeur(Math.min(15, valeur + 1))}>+</button>
      </div>
    </div>
  );
}

export default function JourMatch() {
  const [etat, setEtat] = useState<Etat | null>(null);
  const [scoreDomicile, setScoreDomicile] = useState(1);
  const [scoreExterieur, setScoreExterieur] = useState(0);
  const [buteurId, setButeurId] = useState("");
  const [rechercheButeur, setRechercheButeur] = useState("");
  const [onglet, setOnglet] = useState<"global" | "amis">("global");
  const [occupe, setOccupe] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);

  const appliquer = (d: Etat) => {
    setEtat(d);
    if (d.monPronostic) {
      setScoreDomicile(d.monPronostic.domicile);
      setScoreExterieur(d.monPronostic.exterieur);
      setButeurId(d.monPronostic.buteurId ?? "");
    }
  };

  useEffect(() => {
    fetch("/api/jour-match").then(r => r.json()).then(appliquer)
      .catch(() => setErreur("Impossible de charger le Jour de match."));
  }, []);

  const pronostiquer = async () => {
    if (!etat) return;
    setOccupe(true); setMessage(null); setErreur(null);
    try {
      const r = await fetch("/api/jour-match", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "pronostiquer", matchId: etat.match.id,
          domicile: scoreDomicile, exterieur: scoreExterieur,
          buteurId: buteurId || null,
          buteur: etat.buteursDisponibles.find(b => b.id === buteurId)?.nom
            ?? null,
        }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.erreur ?? "Pronostic refusé.");
      appliquer(d);
      setMessage("Pronostic enregistré. Tu peux le modifier jusqu'au coup d'envoi.");
    } catch (e) {
      setErreur(e instanceof Error ? e.message : "Pronostic refusé.");
    } finally { setOccupe(false); }
  };

  const match = etat?.match;
  const classement = etat?.classement[onglet] ?? [];
  const buteurChoisi = etat?.buteursDisponibles.find(b => b.id === buteurId);
  const groupesButeurs = useMemo(() => {
    if (!etat || !match) return [];
    const q = normaliserRecherche(rechercheButeur.trim());
    return [match.domicile, match.exterieur].map(club => ({
      club,
      joueurs: etat.buteursDisponibles.filter(b => b.club === club
        && (!q || b.id === buteurId
          || normaliserRecherche(`${b.nom} ${b.poste ?? ""}`).includes(q))),
    })).filter(g => g.joueurs.length > 0);
  }, [etat, match, rechercheButeur, buteurId]);
  const nbButeursAffiches = groupesButeurs
    .reduce((total, g) => total + g.joueurs.length, 0);

  return (
    <>
      <Nav />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-28 pt-4 sm:px-6 lg:pb-10">
        <p className="font-label text-xs uppercase tracking-[0.3em] text-primary">
          Événement · Pronostic gratuit
        </p>
        <h1 className="mt-2 flex items-center gap-2.5 font-display text-4xl font-black">
          <span className="text-primary-bright"><IconeJeu nom="ballon" taille={32} /></span>
          Jour de match
        </h1>
        <p className="mt-1.5 text-muted">
          Pronostique le score exact avant le coup d&apos;envoi, ajoute un
          buteur si tu veux. Aucun pari d&apos;argent : récompenses en
          Coins et en pack du jeu uniquement.
        </p>

        {erreur && !etat && (
          <p className="mt-5 rounded-2xl bg-surface p-4 ring-1 ring-white/10">{erreur}</p>
        )}
        {!etat && !erreur && (
          <div className="mt-5 h-56 animate-pulse rounded-[var(--radius-card)] bg-surface" aria-label="Chargement" />
        )}

        {etat && match && (
          <>
            {/* Bloc principal en verre : le match vedette et le pronostic */}
            <section className="verre mt-5 rounded-[var(--radius-card)] p-5" aria-label="Match vedette">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-primary px-3 py-1 text-xs font-black text-on-primary">
                  {match.competition}
                </span>
                {match.fictif && (
                  <span className="rounded-full bg-black/40 px-3 py-1 text-xs font-bold ring-1 ring-white/20">
                    Match simulé
                  </span>
                )}
                <span className="ml-auto flex items-center gap-1.5 text-sm text-muted">
                  <IconeJeu nom="horloge" taille={16} />
                  {formaterDate(match.coupEnvoi)}
                </span>
              </div>

              <h2 className="mt-4 text-center font-display text-2xl font-black leading-tight">
                {match.domicile}
                <span className="mx-2 text-primary-bright">—</span>
                {match.exterieur}
              </h2>
              <p className="mt-2 text-center text-sm text-muted">
                {match.ouvert
                  ? `Pronostics ouverts jusqu'au coup d'envoi · ${match.participants ?? 0} participant${(match.participants ?? 0) > 1 ? "s" : ""}`
                  : "Pronostics fermés : le coup d'envoi est passé."}
              </p>
              <p className="mt-1 text-center text-xs text-muted">
                Source : {match.source}
                {match.sourceDate ? ` (consultée le ${match.sourceDate})` : ""}
              </p>

              {match.resultat && (
                <p className="mt-4 rounded-2xl bg-black/35 p-3 text-center font-bold ring-1 ring-white/10">
                  Résultat saisi côté serveur : {match.resultat.domicile} – {match.resultat.exterieur}
                  {match.resultat.buteurs.length > 0
                    ? ` · Buteurs : ${match.resultat.buteurs.join(", ")}` : ""}
                </p>
              )}

              <div className="mt-5 grid grid-cols-2 gap-3">
                <StepperScore label={match.domicile} valeur={scoreDomicile}
                  setValeur={setScoreDomicile} desactive={!match.ouvert || occupe} />
                <StepperScore label={match.exterieur} valeur={scoreExterieur}
                  setValeur={setScoreExterieur} desactive={!match.ouvert || occupe} />
              </div>

              <label className="mt-5 block text-sm font-bold" htmlFor="buteur">
                Buteur exact <span className="font-normal text-muted">(optionnel — 1 pack Ligue 1 s&apos;il marque)</span>
              </label>
              <p className="mt-1 text-xs text-muted">
                Choisis dans les effectifs des deux équipes : {etat.buteursDisponibles.length} joueurs.
              </p>
              <input id="recherche-buteur" type="search" value={rechercheButeur}
                onChange={e => setRechercheButeur(e.target.value)}
                disabled={!match.ouvert || occupe}
                placeholder="Rechercher un joueur des deux équipes…"
                aria-label="Rechercher un buteur parmi les joueurs des deux équipes"
                className="mt-2 min-h-11 w-full rounded-2xl bg-black/35 px-4 py-2.5 ring-1 ring-white/15 outline-none focus:ring-primary/70 disabled:opacity-40" />
              <select id="buteur" value={buteurId}
                onChange={e => setButeurId(e.target.value)}
                disabled={!match.ouvert || occupe}
                aria-label="Choisir le buteur dans les effectifs des deux équipes"
                className="mt-2 min-h-11 w-full rounded-2xl bg-black/60 px-4 py-2.5 ring-1 ring-white/15 outline-none focus:ring-primary/70 disabled:opacity-40">
                <option value="">Aucun buteur</option>
                {groupesButeurs.map(groupe => (
                  <optgroup key={groupe.club} label={groupe.club}>
                    {groupe.joueurs.map(joueur => (
                      <option key={joueur.id} value={joueur.id}>
                        {joueur.nom}
                        {joueur.poste ? ` — ${joueur.poste}` : ""}
                        {joueur.numeroMaillot !== null
                          ? ` · n°${joueur.numeroMaillot}` : ""}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
              <p className="mt-1.5 text-xs text-muted" aria-live="polite">
                {rechercheButeur.trim()
                  ? nbButeursAffiches > 0
                    ? `${nbButeursAffiches} joueur${nbButeursAffiches > 1 ? "s" : ""} trouvé${nbButeursAffiches > 1 ? "s" : ""} dans les deux effectifs.`
                    : "Aucun joueur des deux équipes ne correspond à cette recherche."
                  : buteurChoisi
                    ? `Buteur choisi : ${buteurChoisi.nom} (${buteurChoisi.club}).`
                    : "Ouvre la liste pour choisir un joueur de l'une des deux équipes."}
              </p>

              <p className="mt-4 text-sm text-muted">
                Score exact : <b className="text-primary-bright">+{etat.regles.coinsScoreExact} Coins</b>.
                Classement des pronos : bon résultat {etat.regles.points.bonResultat} pts,
                score exact +{etat.regles.points.scoreExactBonus} pts,
                buteur +{etat.regles.points.buteur} pts.
                Récompenses versées après saisie du résultat côté serveur, jamais avant.
              </p>

              {etat.connecte ? (
                <button type="button" onClick={pronostiquer}
                  disabled={!match.ouvert || occupe || !etat.baseDisponible}
                  className="mt-4 min-h-11 w-full rounded-full bg-primary px-5 py-3 font-black text-on-primary transition enabled:hover:brightness-110 disabled:opacity-40">
                  {etat.monPronostic ? "Modifier mon pronostic" : "Valider mon pronostic gratuit"}
                </button>
              ) : (
                <Link href="/connexion"
                  className="mt-4 flex min-h-11 w-full items-center justify-center rounded-full bg-primary px-5 py-3 font-black text-on-primary">
                  Se connecter pour pronostiquer
                </Link>
              )}
              {etat.monPronostic && (
                <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-sm">
                  <span className="text-primary-bright"><IconeJeu nom="coche" taille={16} /></span>
                  Ton pronostic : {etat.monPronostic.domicile} – {etat.monPronostic.exterieur}
                  {etat.monPronostic.buteur ? ` · buteur ${etat.monPronostic.buteur}` : ""}
                </p>
              )}
              {message && <p className="mt-3 text-center text-sm text-primary-bright">{message}</p>}
              {erreur && <p className="mt-3 text-center text-sm text-red-300">{erreur}</p>}
            </section>

            {etat.prochains.length > 1 && (
              <section className="mt-5 rounded-[var(--radius-card)] bg-surface p-5 ring-1 ring-white/10" aria-label="Prochains matchs configurés">
                <h2 className="font-display text-xl font-black">Prochains matchs</h2>
                <ul className="mt-3 space-y-2 text-sm">
                  {etat.prochains.map(m => (
                    <li key={m.id} className="flex flex-wrap justify-between gap-2 border-t border-white/10 pt-2 first:border-0 first:pt-0">
                      <span><b>{m.domicile} — {m.exterieur}</b> · {m.competition}</span>
                      <span className="text-muted">{formaterDate(m.coupEnvoi)}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {etat.cartesVedette.length > 0 && (
              <section className="mt-5 rounded-[var(--radius-card)] bg-surface p-5 ring-1 ring-white/10" aria-label="Cartes des clubs en vedette">
                <h2 className="font-display text-xl font-black">Cartes des clubs en vedette</h2>
                <p className="mt-1 text-sm text-muted">
                  Les cartes des deux clubs, dans leur album. Vitrine
                  seulement : les chances de tirage des packs ne changent pas.
                </p>
                <div className="mt-4 grid grid-cols-3 gap-3">
                  {etat.cartesVedette.map(c => (
                    <Link key={c.carteId} href={c.lienAlbum}
                      className="cc-bloc rounded-2xl bg-black/35 p-2.5 ring-1 ring-white/10 transition hover:ring-primary/60">
                      {c.photo ? (
                        // eslint-disable-next-line @next/next/no-img-element -- photo détourée TheSportsDB, comme les albums
                        <img src={c.photo} alt={`${c.joueur}, ${c.club}`} loading="lazy"
                          className="aspect-[5/6] w-full rounded-xl object-contain" />
                      ) : (
                        <div className="flex aspect-[5/6] w-full items-center justify-center rounded-xl bg-surface font-display text-2xl font-black text-primary-bright" aria-hidden>
                          {c.joueur.slice(0, 1)}
                        </div>
                      )}
                      <p className="mt-2 truncate text-sm font-bold">{c.joueur}</p>
                      <p className="truncate text-xs text-muted">
                        {c.club} · {LIBELLES_CATEGORIE[c.categorieTirage] ?? c.categorieTirage}
                      </p>
                      <p className="text-xs font-bold text-primary-bright">Album {c.albumNom} →</p>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {etat.mesReglements.length > 0 && (
              <section className="mt-5 rounded-[var(--radius-card)] bg-surface p-5 ring-1 ring-white/10" aria-label="Mes derniers règlements">
                <h2 className="font-display text-xl font-black">Mes derniers règlements</h2>
                <ul className="mt-3 space-y-2 text-sm">
                  {etat.mesReglements.map(p => (
                    <li key={p.matchId} className="border-t border-white/10 pt-2 first:border-0 first:pt-0">
                      <b>{p.domicileClub} — {p.exterieurClub}</b> : ton prono {p.domicile} – {p.exterieur}
                      {p.resultat ? `, résultat ${p.resultat.domicile} – ${p.resultat.exterieur}` : ""}
                      {p.evaluation && (
                        <span className="text-muted">
                          {" "}· {p.evaluation.pointsClassement} pts
                          {p.evaluation.coins > 0 ? ` · +${p.evaluation.coins} Coins` : ""}
                          {p.evaluation.packLigue1 ? " · +1 pack Ligue 1" : ""}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section className="mt-5 rounded-[var(--radius-card)] bg-surface p-5 ring-1 ring-white/10" aria-label="Classement des pronostics">
              <h2 className="flex items-center gap-2 font-display text-xl font-black">
                <span className="text-primary-bright"><IconeJeu nom="score" taille={22} /></span>
                Classement des pronos
              </h2>
              <div className="mt-3 flex gap-2" role="tablist" aria-label="Choisir le classement">
                {([["global", "Global"], ["amis", "Amis"]] as const).map(([cle, libelle]) => (
                  <button key={cle} type="button" role="tab" aria-selected={onglet === cle}
                    onClick={() => setOnglet(cle)}
                    className={`min-h-11 rounded-full px-5 py-2.5 text-sm font-bold ring-1 transition ${
                      onglet === cle
                        ? "bg-primary text-on-primary ring-primary"
                        : "bg-black/35 ring-white/15 hover:ring-primary/60"}`}>
                    {libelle}
                  </button>
                ))}
              </div>
              {classement.length === 0 ? (
                <p className="mt-4 text-sm text-muted">
                  {onglet === "amis" && !etat.connecte
                    ? "Connecte-toi pour voir le classement de tes amis."
                    : "Aucun pronostic réglé pour l'instant : le classement apparaîtra après le premier résultat saisi côté serveur."}
                </p>
              ) : (
                <ol className="mt-3 space-y-1 text-sm">
                  {classement.map(l => (
                    <li key={`${l.rang}-${l.pseudo}`}
                      className={`flex items-center gap-3 rounded-xl px-3 py-2 ${l.moi ? "bg-black/40 ring-1 ring-primary/50" : ""}`}>
                      <span className="w-7 font-black text-primary-bright">{l.rang}.</span>
                      <span className="min-w-0 flex-1 truncate font-bold">
                        {l.pseudo}{l.moi ? " (toi)" : ""}
                      </span>
                      <span className="hidden text-xs text-muted min-[420px]:block">
                        {l.pronos} prono{l.pronos > 1 ? "s" : ""} · {l.scoresExacts} exact{l.scoresExacts > 1 ? "s" : ""} · {l.buteurs} buteur{l.buteurs > 1 ? "s" : ""}
                      </span>
                      <span className="font-black">{l.points} pts</span>
                    </li>
                  ))}
                </ol>
              )}
              <p className="mt-3 text-xs text-muted">
                Amis = joueurs que tu suis dans la Communauté. Les
                pronostics des autres restent cachés avant le coup d&apos;envoi.
              </p>
            </section>
          </>
        )}
      </main>
    </>
  );
}
