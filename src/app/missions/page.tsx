"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import Nav from "@/components/Nav";
import { IconeTrait, type NomIcone } from "@/components/IconesTrait";

// Missions, série, objectifs et pass de saison (30 niveaux).
// Noir/or, liquid glass : un seul bloc principal en verre (l'en-tête),
// le reste en translucide simple, comme les autres écrans. Pensé
// mobile 375 px d'abord : aucune ligne ne déborde, zones tactiles 44 px.
// L'XP du pass se gagne en jouant et ne s'achète jamais ; la piste
// premium est cosmétique et en préparation (aucun achat proposé).

interface Recompense {
  type: "coins" | "points" | "pack-bonus" | "pack-album";
  montant: number; libelle: string;
}
type EtatLigne = "a-recuperer" | "recupere" | "en-cours"
  | "connexion-requise" | "club-a-choisir" | "verrouille";
interface Ligne {
  id: string; titre: string; description: string;
  objectif: number; unite: string; progression: number | null;
  recompense: Recompense; xp: number; etat: EtatLigne;
}
interface OptionClub { album: string; albumNom: string; club: string; total: number }
interface NiveauPass {
  niveau: number; xpRequise: number; recompense: Recompense;
  premiumCosmetique: string; etat: EtatLigne;
}
interface EtatMissions {
  connecte: boolean; saison: string; jour: string; semaineDu: string;
  soldeCoins: number; soldePoints: number;
  quotidiennes: Ligne[]; hebdomadaires: Ligne[]; objectifs: Ligne[];
  totalCoinsQuotidiennes: number;
  serie: { serie: number; jourCycle: number; actifAujourdhui: boolean;
    prochainBonusDans: number; bonusJours: number; id: string;
    recompense: Recompense; xp: number; etat: EtatLigne };
  clubCoeur: { choisi: (OptionClub & { possedees: number }) | null;
    options: OptionClub[] };
  meilleurAlbum: { nom: string; possedees: number; total: number } | null;
  cartesCollection: number | null;
  pass: { niveau: number; xp: number; progression: number;
    objectif: number | null; xpActivite: number; xpMissions: number;
    niveaux: NiveauPass[]; niveauxTotal: number };
  aRecuperer: number;
}

const ICONES: Record<Recompense["type"], NomIcone> = {
  coins: "coin", points: "etoile", "pack-bonus": "pack", "pack-album": "album",
};
const dateFr = (iso: string) => new Date(`${iso}T12:00:00`)
  .toLocaleDateString("fr-FR", { day: "numeric", month: "long" });

export default function Missions() {
  const [etat, setEtat] = useState<EtatMissions | null>(null);
  const [message, setMessage] = useState("");
  const [erreur, setErreur] = useState("");
  const [enCours, setEnCours] = useState<string | null>(null);
  const [clubChoisi, setClubChoisi] = useState("");

  useEffect(() => {
    fetch("/api/missions").then(r => r.json()).then((d: EtatMissions) => {
      setEtat(d);
      if (d.clubCoeur.choisi)
        setClubChoisi(`${d.clubCoeur.choisi.album}|${d.clubCoeur.choisi.club}`);
    }).catch(() => setErreur("Impossible de charger les missions."));
  }, []);

  async function action(corps: Record<string, unknown>, cle: string,
    messageOk: (d: Record<string, unknown>) => string) {
    setErreur(""); setMessage(""); setEnCours(cle);
    try {
      const r = await fetch("/api/missions", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(corps),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.erreur ?? "Erreur, réessaie.");
      if (d.etat) setEtat(d.etat);
      setMessage(messageOk(d));
    } catch (e) {
      setErreur(e instanceof Error ? e.message : "Erreur, réessaie.");
    } finally { setEnCours(null); }
  }

  const recuperer = (id: string, libelle: string) =>
    action({ action: "recuperer", id }, id,
      r => r.deja ? "Déjà récupéré."
        : `Récupéré : ${libelle}${Number(r.xpGagnee) > 0 ? ` et +${r.xpGagnee} XP` : ""} !`);
  const toutRecuperer = () =>
    action({ action: "tout-recuperer" }, "tout", r => {
      const n = Array.isArray(r.recuperes) ? r.recuperes.length : 0;
      return n > 0 ? `${n} récompense${n > 1 ? "s" : ""} récupérée${n > 1 ? "s" : ""} !`
        : "Rien de nouveau à récupérer pour l'instant.";
    });
  const choisirClub = () => {
    const [album, club] = clubChoisi.split("|");
    if (!album || !club) return;
    action({ action: "choisir-club-coeur", album, club }, "club",
      () => `Club de cœur : ${club}. Complète-le pour les objectifs !`);
  };

  function boutonEtat(id: string, e: EtatLigne, libelle: string) {
    if (e === "a-recuperer" && etat?.connecte)
      return (
        <button onClick={() => recuperer(id, libelle)} disabled={enCours !== null}
          className="cc-bouton min-h-11 rounded-full bg-primary px-5 py-2.5 font-semibold text-on-primary disabled:opacity-40">
          {enCours === id ? "…" : "Récupérer"}
        </button>
      );
    if (e === "recupere")
      return (
        <span className="flex min-h-11 items-center gap-1.5 font-semibold text-muted">
          <IconeTrait nom="coche" taille={18} className="text-primary-bright" />
          Récupéré
        </span>
      );
    if (e === "connexion-requise")
      return (
        <Link href="/connexion"
          className="inline-flex min-h-11 items-center text-sm font-semibold text-primary underline">
          Se connecter
        </Link>
      );
    if (e === "club-a-choisir")
      return <span className="flex min-h-11 items-center text-sm font-semibold text-muted">
        Choisis ton club ci-dessous
      </span>;
    return <span className="flex min-h-11 items-center text-sm font-semibold text-muted">
      En cours…
    </span>;
  }

  function ligneMission(d: Ligne) {
    return (
      <li key={d.id}
        className="cc-bloc flex flex-wrap items-center gap-3 rounded-[var(--radius-card)] bg-surface p-4 ring-1 ring-white/10">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary-bright">
          <IconeTrait nom="cible" taille={22} />
        </span>
        <div className="min-w-0 flex-1 basis-48">
          <p className="font-display font-bold">{d.titre}</p>
          <p className="mt-0.5 text-sm text-muted">{d.description}</p>
          {d.progression !== null && (
            <div className="mt-2">
              <div className="h-2 overflow-hidden rounded-full bg-white/10" role="progressbar"
                aria-valuenow={d.progression} aria-valuemin={0} aria-valuemax={d.objectif}
                aria-label={`${d.titre} : ${d.progression} sur ${d.objectif}`}>
                <div className="h-full rounded-full bg-primary"
                  style={{ width: `${Math.min(100, (d.progression / d.objectif) * 100)}%` }} />
              </div>
              <p className="mt-1 text-xs text-muted">
                {d.progression}/{d.objectif} {d.unite}
              </p>
            </div>
          )}
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1.5">
          <span className="flex items-center gap-1.5 font-bold text-primary-bright">
            <IconeTrait nom={ICONES[d.recompense.type]} taille={18} />
            {d.recompense.libelle}
          </span>
          <span className="text-xs text-muted">+{d.xp} XP de saison</span>
          {boutonEtat(d.id, d.etat, d.recompense.libelle)}
        </div>
      </li>
    );
  }

  const serie = etat?.serie;
  const pass = etat?.pass;
  const albumsClub = [...new Set(etat?.clubCoeur.options.map(o => o.album) ?? [])];

  return (
    <>
      <Nav />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8">
        <p className="font-label text-xs uppercase tracking-[0.3em] text-primary">
          Saison {etat?.saison ?? ""}
        </p>
        <h1 className="mt-2 flex items-center gap-3 font-display text-4xl font-black">
          <IconeTrait nom="cible" taille={34} className="text-primary-bright" />
          Missions
        </h1>
        <p className="mt-2 text-muted">
          Chaque jour, chaque semaine et toute la saison : joue, collectionne,
          récupère <strong className="text-foreground">Coins</strong>,{" "}
          <strong className="text-foreground">Points</strong>, packs et XP du
          pass de saison. L&apos;XP se gagne en jouant,{" "}
          <strong className="text-foreground">elle ne s&apos;achète jamais</strong>.
        </p>

        {message && <p role="status" className="mt-4 rounded-2xl bg-primary/15 px-4 py-3 font-semibold text-primary-bright">{message}</p>}
        {erreur && <p role="alert" className="mt-4 rounded-2xl bg-red-500/15 px-4 py-3 font-semibold text-red-200">{erreur}</p>}

        {!etat ? (
          <div aria-label="Chargement des missions">
            <div className="cc-squelette mt-6 h-36 rounded-[var(--radius-card)]" />
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {[0, 1].map(i => <div key={i} className="cc-squelette h-44 rounded-[var(--radius-card)]" />)}
            </div>
          </div>
        ) : (
          <>
            {/* Bloc principal en verre : soldes, série et tout récupérer. */}
            <section className="verre mt-6 rounded-[var(--radius-card)] p-6">
              <div className="flex flex-wrap items-center gap-4">
                <div className="min-w-0 flex-1 basis-56">
                  <p className="flex flex-wrap items-center gap-2 font-display text-xl font-bold">
                    <IconeTrait nom="medaille" taille={24} className="text-primary-bright" />
                    {etat.connecte
                      ? `Série de ${serie?.serie ?? 0} jour${(serie?.serie ?? 0) > 1 ? "s" : ""} actif${(serie?.serie ?? 0) > 1 ? "s" : ""}`
                      : "Connecte-toi pour jouer tes missions"}
                  </p>
                  <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
                    <span className="inline-flex items-center gap-1.5">
                      <IconeTrait nom="coin" taille={16} className="text-primary-bright" />
                      <strong className="text-foreground">{etat.soldeCoins}</strong> Coins
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <IconeTrait nom="etoile" taille={16} className="text-primary-bright" />
                      <strong className="text-foreground">{etat.soldePoints}</strong> Points
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <IconeTrait nom="calendrier" taille={16} className="text-primary-bright" />
                      Semaine du {dateFr(etat.semaineDu)}
                    </span>
                  </p>
                  {/* Cycle de série : 7 pastilles, bonus pack album au 7e jour. */}
                  <div className="mt-3 flex items-center gap-1.5"
                    aria-label={`Série : jour ${serie?.jourCycle ?? 0} sur ${serie?.bonusJours ?? 7}`}>
                    {Array.from({ length: serie?.bonusJours ?? 7 }, (_, i) => (
                      <span key={i} aria-hidden
                        className={`flex h-8 w-8 items-center justify-center rounded-full text-[11px] font-bold ${
                          i < (serie?.jourCycle ?? 0)
                            ? "bg-primary text-on-primary"
                            : "bg-white/10 text-muted"}`}>
                        {i + 1}
                      </span>
                    ))}
                    <span className="ml-1 text-xs text-muted">
                      Jour 7 : {serie?.recompense.libelle}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-muted">
                    {serie?.etat === "a-recuperer"
                      ? "Bonus de série débloqué, récupère ton pack album !"
                      : `Un jour actif = un pack ouvert, une partie terminée ou une mission récupérée. Encore ${serie?.prochainBonusDans ?? 7} jour(s) actif(s) avant le bonus.`}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-stretch gap-2">
                  {serie && boutonEtat(serie.id, serie.etat, serie.recompense.libelle)}
                  {etat.connecte && (
                    <button onClick={toutRecuperer}
                      disabled={enCours !== null || etat.aRecuperer === 0}
                      className="cc-bouton min-h-11 rounded-full bg-primary px-6 py-3 font-semibold text-on-primary disabled:opacity-40">
                      {enCours === "tout" ? "Récupération…"
                        : etat.aRecuperer > 0
                          ? `Tout récupérer (${etat.aRecuperer})`
                          : "Tout est récupéré"}
                    </button>
                  )}
                </div>
              </div>
            </section>

            <h2 className="mt-10 flex items-center gap-2.5 font-display text-2xl font-bold">
              <IconeTrait nom="calendrier" taille={26} className="text-primary-bright" />
              Missions du jour
            </h2>
            <p className="mt-1 text-sm text-muted">
              3 missions, jusqu&apos;à +{etat.totalCoinsQuotidiennes} Coins par jour.
              Elles repartent à zéro à minuit (heure de Paris).
            </p>
            <ul className="mt-4 grid gap-3">{etat.quotidiennes.map(ligneMission)}</ul>

            <h2 className="mt-10 flex items-center gap-2.5 font-display text-2xl font-bold">
              <IconeTrait nom="trophee" taille={26} className="text-primary-bright" />
              Missions de la semaine
            </h2>
            <p className="mt-1 text-sm text-muted">
              Du lundi au dimanche : un pack bonus, 200 Points et 150 Coins à gagner.
            </p>
            <ul className="mt-4 grid gap-3">{etat.hebdomadaires.map(ligneMission)}</ul>

            <h2 className="mt-10 flex items-center gap-2.5 font-display text-2xl font-bold">
              <IconeTrait nom="album" taille={26} className="text-primary-bright" />
              Objectifs de saison
            </h2>
            <p className="mt-1 text-sm text-muted">
              Collection, album et club de cœur : récompenses annoncées,
              récupérables une fois par saison.
              {etat.cartesCollection !== null && (
                <> Tu possèdes <strong className="text-foreground">{etat.cartesCollection} cartes différentes</strong>
                {etat.meilleurAlbum && <> ; meilleur album : {etat.meilleurAlbum.nom} ({etat.meilleurAlbum.possedees}/{etat.meilleurAlbum.total})</>}.</>
              )}
            </p>

            {/* Club de cœur : choix du joueur, modifiable. */}
            <section className="cc-bloc mt-4 rounded-[var(--radius-card)] bg-surface p-4 ring-1 ring-white/10">
              <p className="font-display font-bold">Ton club de cœur</p>
              <p className="mt-0.5 text-sm text-muted">
                {etat.clubCoeur.choisi
                  ? `${etat.clubCoeur.choisi.club} (${etat.clubCoeur.choisi.albumNom}) : ${etat.clubCoeur.choisi.possedees}/${etat.clubCoeur.choisi.total} cartes. Tu peux en changer, les récompenses restent une fois par saison.`
                  : "Choisis le club que tu veux compléter pour débloquer ses deux objectifs."}
              </p>
              {etat.connecte ? (
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <label className="sr-only" htmlFor="club-coeur">Club de cœur</label>
                  <select id="club-coeur" value={clubChoisi}
                    onChange={e => setClubChoisi(e.target.value)}
                    className="min-h-11 min-w-0 flex-1 basis-56 rounded-full bg-white/10 px-4 text-sm font-semibold text-foreground">
                    <option value="">Choisir un club…</option>
                    {albumsClub.map(album => (
                      <optgroup key={album}
                        label={etat.clubCoeur.options.find(o => o.album === album)?.albumNom}>
                        {etat.clubCoeur.options.filter(o => o.album === album).map(o => (
                          <option key={`${o.album}|${o.club}`} value={`${o.album}|${o.club}`}>
                            {o.club} ({o.total} cartes)
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                  <button onClick={choisirClub}
                    disabled={!clubChoisi || enCours !== null}
                    className="cc-bouton min-h-11 rounded-full bg-primary px-5 py-2.5 font-semibold text-on-primary disabled:opacity-40">
                    {enCours === "club" ? "…" : "Valider"}
                  </button>
                </div>
              ) : (
                <Link href="/connexion"
                  className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-primary underline">
                  Se connecter pour choisir ton club de cœur
                </Link>
              )}
            </section>
            <ul className="mt-4 grid gap-3">{etat.objectifs.map(ligneMission)}</ul>

            <h2 className="mt-10 flex items-center gap-2.5 font-display text-2xl font-bold">
              <IconeTrait nom="ticket" taille={26} className="text-primary-bright" />
              Pass de saison — {pass?.niveauxTotal} niveaux
            </h2>
            <p className="mt-1 text-sm text-muted">
              XP gagnée en jouant : packs ouverts, mini-jeux, duels et missions
              récupérées. <strong className="text-foreground">Jamais achetée.</strong>{" "}
              La piste premium sera uniquement cosmétique (badges, cadres, effets
              de carte) : elle est en préparation, rien n&apos;est vendu.
            </p>
            <section className="cc-bloc mt-4 rounded-[var(--radius-card)] bg-surface p-4 ring-1 ring-white/10">
              <p className="flex flex-wrap items-baseline gap-x-3 font-display text-xl font-bold">
                Niveau {pass?.niveau}
                <span className="text-sm font-normal text-muted">
                  {pass?.xp} XP au total
                  {pass && pass.objectif !== null
                    ? ` · ${pass.progression}/${pass.objectif} XP vers le niveau ${pass.niveau + 1}`
                    : " · niveau maximum"}
                </span>
              </p>
              {pass && pass.objectif !== null && (
                <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-white/10" role="progressbar"
                  aria-valuenow={pass.progression} aria-valuemin={0} aria-valuemax={pass.objectif}
                  aria-label={`XP : ${pass.progression} sur ${pass.objectif} vers le niveau ${pass.niveau + 1}`}>
                  <div className="h-full rounded-full bg-primary"
                    style={{ width: `${Math.min(100, (pass.progression / pass.objectif) * 100)}%` }} />
                </div>
              )}
              <p className="mt-2 text-xs text-muted">
                Détail XP : {pass?.xpActivite} XP d&apos;activité de saison
                + {pass?.xpMissions} XP de missions et objectifs récupérés.
              </p>
              <ol className="mt-4 grid grid-cols-3 gap-2 min-[420px]:grid-cols-5">
                {pass?.niveaux.map(n => {
                  const contenu = (
                    <>
                      <span className="font-display text-base font-black">{n.niveau}</span>
                      <span className="flex items-center gap-1 text-[11px] font-semibold text-primary-bright">
                        <IconeTrait nom={ICONES[n.recompense.type]} taille={13} />
                        {n.recompense.libelle.replace("+", "")}
                      </span>
                      <span className="text-[11px] text-muted">
                        {n.etat === "recupere" ? "Récupéré"
                          : n.etat === "a-recuperer" ? "À récupérer"
                          : `${n.xpRequise} XP`}
                      </span>
                    </>
                  );
                  const classes = `flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-2xl px-1 py-2 text-center ring-1 ${
                    n.etat === "a-recuperer"
                      ? "bg-primary/20 ring-primary/60"
                      : n.etat === "recupere"
                        ? "bg-white/5 opacity-70 ring-white/10"
                        : "bg-white/5 ring-white/10"}`;
                  return (
                    <li key={n.niveau}>
                      {n.etat === "a-recuperer" && etat.connecte ? (
                        <button disabled={enCours !== null}
                          onClick={() => recuperer(`pass-niveau-${n.niveau}`, n.recompense.libelle)}
                          aria-label={`Récupérer le niveau ${n.niveau} : ${n.recompense.libelle}`}
                          className={`cc-bouton w-full ${classes}`}>
                          {contenu}
                        </button>
                      ) : (
                        <div className={classes}
                          aria-label={`Niveau ${n.niveau} : ${n.recompense.libelle}, premium cosmétique ${n.premiumCosmetique} (en préparation)`}>
                          {contenu}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ol>
              <p className="mt-3 text-xs text-muted">
                Piste premium cosmétique en préparation : badge de saison chaque
                niveau, cadre de profil doré tous les 5 niveaux, effet de carte
                exclusif tous les 10 niveaux. Aucun avantage de jeu, aucun achat
                pour l&apos;instant — voir aussi le{" "}
                <Link href="/pass" className="font-semibold text-primary underline">
                  Passe premium
                </Link>.
              </p>
            </section>
          </>
        )}
      </main>
    </>
  );
}
