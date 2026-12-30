"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import Nav from "@/components/Nav";
import CarteAlbum from "@/components/CarteAlbum";
import DrapeauAlbum from "@/components/DrapeauAlbum";
import IconeJeu, { type NomIconeJeu } from "@/components/IconesJeu";
import { ALBUMS } from "@/lib/albums";
import ChoixIdentite from "@/components/ChoixIdentite";
import { CLUBS_COEUR, codeNationalite } from "@/lib/onboarding";
import "flag-icons/css/flag-icons.min.css";
import { classement, deconnecter, mesAlbums, mesCoins, mesDuels, session } from "@/lib/store";

// Profil collectionneur (Matteo, 2026-12-30, inspiration fonctionnelle
// des vidéos : identité, niveau, collection, portfolios, amis,
// échanges, classement, passe, paramètres) — bien plus que la vitrine.
// Aucun e-mail affiché : pseudo public seulement.
const NIVEAUX_COLLECTIONNEUR = [
  { seuil: 0, nom: "Recrue" }, { seuil: 500, nom: "Collectionneur" },
  { seuil: 1500, nom: "Confirmé" }, { seuil: 3000, nom: "Expert" },
  { seuil: 6000, nom: "Maître" }, { seuil: 12000, nom: "Légende" },
];
const NOMS_NIVEAUX_CARTES = ["", "Bronze", "Argent", "Or", "Or noir", "Émeraude", "Rubis", "Diamant", "Holographique"];

interface AlbumEtat { id: string; nom: string; actif: boolean; possedees: number; total: number }
interface EntreeVitrine { carteId: string; album: string; niveau: number; saison?: string }

export default function Profil() {
  const [connecte, setConnecte] = useState<boolean | null>(null);
  const [pseudo, setPseudo] = useState("");
  const [coins, setCoins] = useState<number | null>(null);
  const [points, setPoints] = useState<number | null>(null);
  const [rang, setRang] = useState<{ rang: number; points: number } | null>(null);
  const [albums, setAlbums] = useState<AlbumEtat[]>([]);
  const [exemplaires, setExemplaires] = useState<Record<string, number>>({});
  const [niveaux, setNiveaux] = useState<Record<string, number>>({});
  const [vitrine, setVitrine] = useState<EntreeVitrine[]>([]);
  const [packsTotal, setPacksTotal] = useState<number | null>(null);
  const [missionFaite, setMissionFaite] = useState<boolean | null>(null);
  const [amis, setAmis] = useState<number | null>(null);
  const [echangesAttente, setEchangesAttente] = useState(0);
  const [duelsAttente, setDuelsAttente] = useState(0);
  const [passePremium, setPassePremium] = useState<string>("En préparation");
  const [sonPack, setSonPack] = useState(true);
  const [clubCoeur, setClubCoeur] = useState("");
  const [nationalite, setNationalite] = useState("");
  const [editionIdentite, setEditionIdentite] = useState(false);
  const [messageIdentite, setMessageIdentite] = useState("");

  useEffect(() => {
    const e = session(); setConnecte(!!e);
    if (e) setPseudo(e.split("@")[0]);
    try { setSonPack(localStorage.getItem("cc-son-pack") !== "0"); } catch { /* privé */ }
    if (!e) return;
    mesAlbums().then(d => {
      setAlbums(d.albums ?? []); setExemplaires(d.exemplaires ?? {});
      setNiveaux(d.niveaux ?? {}); setVitrine(d.vitrine ?? []);
      setPoints(d.pointsCommuns ?? null); setPacksTotal(d.packs?.totalTousAlbums ?? null);
      setMissionFaite(d.mission?.faite ?? null);
    }).catch(() => {});
    mesCoins().then(d => setCoins(d.solde)).catch(() => {});
    classement().then(d => setRang(d.moi)).catch(() => {});
    mesDuels().then(d => setDuelsAttente(
      (d.duels ?? []).filter((x: { aMoiDeJouer: boolean; statut: string }) =>
        x.aMoiDeJouer && x.statut !== "termine").length)).catch(() => {});
    fetch("/api/moi").then(r => r.json()).then(d => {
      if (d.nom) setPseudo(d.nom);
      setClubCoeur(d.clubCoeur ?? ""); setNationalite(d.nationalite ?? "");
      if (!d.clubCoeur || !d.nationalite) setEditionIdentite(true);
    }).catch(() => {});
    fetch("/api/communaute").then(r => r.json()).then(d => {
      if (d.monPseudo) setPseudo(d.monPseudo);
      setAmis((d.joueurs ?? []).filter((j: { ami: boolean }) => j.ami).length);
      setEchangesAttente((d.echanges ?? []).filter(
        (x: { sens: string; statut: string }) => x.sens === "recu" && x.statut === "en-attente").length);
    }).catch(() => {});
    fetch("/api/pass").then(r => r.json()).then(d => {
      if (d.premiumActif) setPassePremium("Premium actif");
      else if (d.enPreparation) setPassePremium("En préparation");
      else setPassePremium("Standard");
    }).catch(() => {});
  }, []);

  const stats = useMemo(() => {
    const valeurs = Object.values(exemplaires);
    const distinctes = valeurs.filter(n => n > 0).length;
    const total = valeurs.reduce((a, b) => a + b, 0);
    const doublons = valeurs.reduce((a, n) => a + Math.max(0, n - 1), 0);
    const meilleurNiveau = Math.max(0, ...Object.values(niveaux), ...vitrine.map(v => v.niveau));
    const albumsActifs = albums.filter(a => a.actif && a.total > 0);
    const possedees = albumsActifs.reduce((a, x) => a + x.possedees, 0);
    const totalCartes = albumsActifs.reduce((a, x) => a + x.total, 0);
    return { distinctes, total, doublons, meilleurNiveau, possedees, totalCartes,
      pct: totalCartes ? Math.round(possedees / totalCartes * 100) : 0 };
  }, [exemplaires, niveaux, vitrine, albums]);

  const score = rang?.points ?? 0;
  const niveauColl = [...NIVEAUX_COLLECTIONNEUR].reverse().find(n => score >= n.seuil)
    ?? NIVEAUX_COLLECTIONNEUR[0];
  const niveauSuivant = NIVEAUX_COLLECTIONNEUR.find(n => score < n.seuil);
  const pctNiveau = niveauSuivant
    ? Math.min(100, Math.round((score - niveauColl.seuil) / (niveauSuivant.seuil - niveauColl.seuil) * 100))
    : 100;

  const cartesVitrine = vitrine.slice(0, 6).flatMap(e => {
    const carte = ALBUMS.flatMap(a => a.cartes).find(c => c.id === e.carteId);
    return carte ? [{ ...e, carte }] : [];
  });

  const basculerSon = () => {
    const v = !sonPack; setSonPack(v);
    try { localStorage.setItem("cc-son-pack", v ? "1" : "0"); } catch { /* privé */ }
  };

  if (connecte === false) return (
    <>
      <Nav />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-28 pt-6 sm:px-6 lg:pb-10">
        <section className="verre rounded-[2rem] p-6 text-center">
          <p className="flex justify-center text-primary-bright"><IconeJeu nom="joueurs" taille={44} /></p>
          <h1 className="mt-2 font-display text-3xl font-black">Ton profil de collectionneur</h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-white/85">
            Niveau, collection, vitrine, amis, échanges et classement :
            tout ton parcours CardCollector au même endroit.
          </p>
          <Link href="/inscription"
            className="cc-bouton mt-5 inline-flex min-h-12 items-center gap-2 rounded-full bg-primary px-7 py-3 font-display font-bold text-on-primary">
            <IconeJeu nom="pack" taille={20} /> Créer mon compte — 500 Coins offerts
          </Link>
          <p className="mt-3 text-sm text-muted">
            Déjà collectionneur ? <Link href="/connexion" className="font-semibold text-primary">Connexion</Link>
          </p>
        </section>
      </main>
    </>
  );

  const acces: { href: string; icone: NomIconeJeu; nom: string; detail: string; badge?: number }[] = [
    { href: "/collection", icone: "vitrine", nom: "Ma collection",
      detail: `${stats.distinctes} cartes différentes · ${stats.doublons} doublons` },
    { href: "/vitrine", icone: "etoile", nom: "Ma Vitrine",
      detail: vitrine.length ? `${vitrine.length} carte${vitrine.length > 1 ? "s" : ""} améliorée${vitrine.length > 1 ? "s" : ""}, pour toujours` : "Tes cartes améliorées, pour toujours" },
    { href: "/albums", icone: "pack", nom: "Mes albums",
      detail: `${stats.possedees} / ${stats.totalCartes} cartes · ${stats.pct} %` },
    { href: "/communaute", icone: "joueurs", nom: "Amis et échanges",
      detail: amis === null ? "Vitrines publiques et échanges de doublons"
        : `${amis} ami${amis > 1 ? "s" : ""} suivi${amis > 1 ? "s" : ""}`,
      badge: echangesAttente },
    { href: "/classement", icone: "score", nom: "Classement",
      detail: rang ? `#${rang.rang} · Score ${rang.points}` : "Ton rang face aux collectionneurs" },
    { href: "/duels", icone: "duel", nom: "Duels",
      detail: duelsAttente ? `${duelsAttente} duel${duelsAttente > 1 ? "s" : ""} à jouer` : "Défie d'autres collectionneurs",
      badge: duelsAttente },
    { href: "/missions", icone: "mission", nom: "Missions et objectifs", detail: "Quotidiennes, hebdomadaires, pass de saison" },
    { href: "/jour-match", icone: "duel", nom: "Jour de match", detail: "Pronostique le score, gratuit" },
    { href: "/pass", icone: "mission", nom: "Passe premium", detail: passePremium },
    { href: "/rarete", icone: "recherche", nom: "Rareté et chances",
      detail: "Icône 1 % · Star 6 % · Confirmé 18 % · Effectif 75 %" },
  ];

  return (
    <>
      <Nav />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-28 pt-2 sm:px-6 lg:pb-10">
        {/* Identité + niveau collectionneur */}
        <section aria-label="Profil" className="verre relative overflow-hidden rounded-[2rem] p-5 sm:p-7">
          <div className="cc-etoiles pointer-events-none absolute inset-0" aria-hidden />
          <div className="relative flex flex-wrap items-center gap-4">
            <span aria-hidden
              className="flex h-20 w-20 shrink-0 items-center justify-center rounded-[1.4rem] bg-primary/15 font-display text-3xl font-black text-primary-bright ring-2 ring-primary/50">
              {(pseudo || "?").slice(0, 2).toUpperCase()}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-primary-bright">
                Collectionneur · {niveauColl.nom}
              </p>
              <h1 className="truncate font-display text-3xl font-black uppercase sm:text-4xl">
                {pseudo || "…"}
              </h1>
              <p className="mt-0.5 text-sm text-white/85">
                {rang ? <>Rang <strong>#{rang.rang}</strong> au classement · Score {rang.points}</>
                  : "Ton rang apparaîtra avec tes premières cartes"}
                {stats.meilleurNiveau > 0 && <> · meilleure carte {NOMS_NIVEAUX_CARTES[stats.meilleurNiveau]}</>}
              </p>
              <div className="mt-3 max-w-md">
                <div className="flex justify-between text-[11px] font-semibold text-muted">
                  <span>{niveauColl.nom}</span>
                  <span>{niveauSuivant ? `${niveauSuivant.seuil - score} Score avant ${niveauSuivant.nom}` : "Niveau maximum"}</span>
                </div>
                <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-white/10" role="progressbar"
                  aria-valuenow={pctNiveau} aria-valuemin={0} aria-valuemax={100}
                  aria-label={`Progression vers le niveau ${niveauSuivant?.nom ?? niveauColl.nom}`}>
                  <div className="h-full origin-left rounded-full bg-primary transition-transform"
                    style={{ transform: `scaleX(${pctNiveau / 100})` }} />
                </div>
              </div>
            </div>
          </div>
          {/* Monnaies + packs */}
          <div className="relative mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {([
              ["coin", "Coins", coins === null ? "…" : String(coins), "acheter des packs"],
              ["points", "Points", points === null ? "…" : String(points), "améliorer tes cartes"],
              ["score", "Score", rang ? String(rang.points) : "—", "classement"],
              ["pack", "Packs", packsTotal === null ? "…" : String(packsTotal),
                missionFaite ? "mission du jour faite" : "mission du jour à faire"],
            ] as [NomIconeJeu, string, string, string][]).map(([icone, nom, valeur, role]) => (
              <div key={nom} className="rounded-2xl bg-black/25 px-3 py-2.5 ring-1 ring-white/10">
                <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-primary-bright">
                  <IconeJeu nom={icone} taille={15} />{nom}
                </p>
                <p className="mt-0.5 font-display text-xl font-black leading-tight">{valeur}</p>
                <p className="text-[11px] text-muted">{role}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Chiffres de collection */}
        <section aria-label="Ta collection en chiffres" className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            [String(stats.distinctes), "cartes différentes"],
            [String(stats.total), "exemplaires au total"],
            [`${stats.pct} %`, "des albums actifs complétés"],
            [String(vitrine.length), "cartes en Vitrine"],
          ].map(([valeur, libelle]) => (
            <div key={libelle} className="rounded-[1.5rem] bg-surface p-4 ring-1 ring-white/10">
              <p className="font-display text-2xl font-black text-primary-bright">{valeur}</p>
              <p className="mt-0.5 text-[12px] leading-snug text-muted">{libelle}</p>
            </div>
          ))}
        </section>

        {/* Progression par album */}
        <section aria-label="Progression par album" className="mt-6">
          <h2 className="font-display text-xl font-bold">Mes albums</h2>
          <div className="mt-2 grid gap-2.5 sm:grid-cols-2">
            {albums.filter(a => a.actif && a.total > 0).map(a => {
              const pct = a.total ? Math.round(a.possedees / a.total * 100) : 0;
              return (
                <Link key={a.id} href={`/albums/${a.id}`}
                  className="cc-bloc flex min-h-11 items-center gap-3 rounded-[1.5rem] bg-surface p-3.5 ring-1 ring-white/10 transition hover:ring-primary/60">
                  <DrapeauAlbum id={a.id} nom={a.nom} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-2">
                      <strong className="truncate font-display">{a.nom}</strong>
                      <span className="shrink-0 text-sm font-bold text-primary-bright">{pct} %</span>
                    </span>
                    <span className="mt-1.5 block h-2 overflow-hidden rounded-full bg-white/10">
                      <span className="block h-full origin-left rounded-full bg-primary"
                        style={{ transform: `scaleX(${pct / 100})` }} />
                    </span>
                    <span className="mt-1 block text-[12px] text-muted">{a.possedees} / {a.total} cartes</span>
                  </span>
                  <span className="text-muted"><IconeJeu nom="fleche" taille={18} /></span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Vitrine aperçu */}
        <section aria-label="Aperçu de ta Vitrine" className="mt-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 font-display text-xl font-bold">
              <span className="text-primary-bright"><IconeJeu nom="etoile" taille={22} /></span> Ma Vitrine
            </h2>
            <Link href="/vitrine" className="flex min-h-11 items-center gap-1 text-sm font-semibold text-primary">
              Tout voir <IconeJeu nom="fleche" taille={16} />
            </Link>
          </div>
          {cartesVitrine.length ? (
            <div className="mt-2 grid grid-cols-3 gap-3 sm:grid-cols-6">
              {cartesVitrine.map(({ carte, niveau }) => (
                <Link key={carte.id} href="/vitrine" aria-label={`Vitrine : ${carte.joueur}`}>
                  <CarteAlbum joueur={carte.joueur} club={carte.club} poste={carte.poste}
                    photo={carte.photo} photoAction={carte.photoAction} photoContain={carte.photoContain}
                    exemplaires={1} info={carte.info} categorie={carte.categorie}
                    numeroMaillot={carte.numeroMaillot} niveauForce={niveau} mention="" tiltActif={false} />
                </Link>
              ))}
            </div>
          ) : (
            <Link href="/albums"
              className="cc-bloc mt-2 flex min-h-11 items-center gap-3 rounded-[1.5rem] bg-surface p-4 ring-1 ring-white/10 transition hover:ring-primary/60">
              <span className="text-primary-bright"><IconeJeu nom="pack" taille={24} /></span>
              <span className="flex-1 text-sm">
                <strong className="font-display">Ta Vitrine attend sa première carte améliorée</strong>
                <span className="block text-muted">Ouvre des boosters, gagne des Points, améliore une carte au-delà du Bronze.</span>
              </span>
              <span className="text-muted"><IconeJeu nom="fleche" taille={18} /></span>
            </Link>
          )}
        </section>

        {/* Accès rapides */}
        <section aria-label="Tout ton univers" className="mt-6">
          <h2 className="font-display text-xl font-bold">Tout ton univers</h2>
          <div className="mt-2 grid gap-2.5 sm:grid-cols-2">
            {acces.map(a => (
              <Link key={a.href + a.nom} href={a.href}
                className="cc-bloc relative flex min-h-11 items-center gap-3.5 rounded-[1.5rem] bg-surface p-4 ring-1 ring-white/10 transition hover:ring-primary/60">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/15 text-primary-bright">
                  <IconeJeu nom={a.icone} taille={24} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-display font-bold">{a.nom}</span>
                  <span className="block truncate text-sm text-muted">{a.detail}</span>
                </span>
                {!!a.badge && (
                  <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-red-500 px-1 text-xs font-black text-white">
                    {a.badge}
                  </span>
                )}
                <span className="text-muted"><IconeJeu nom="fleche" taille={18} /></span>
              </Link>
            ))}
          </div>
        </section>

        {/* Club de cœur et nationalité */}
        <section aria-label="Club de cœur et nationalité" className="mt-6 rounded-[1.5rem] bg-surface p-4 ring-1 ring-white/10">
          <div className="flex flex-wrap items-center gap-4">
            {clubCoeur && (() => { const club = CLUBS_COEUR.find(c => c.nom === clubCoeur); return club ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={club.logo} alt={`Logo ${club.nom}`} className="h-16 w-16 object-contain" />) : null; })()}
            {nationalite && codeNationalite(nationalite) && (
              <span aria-hidden className={`fi fi-${codeNationalite(nationalite)} shrink-0`}
                style={{ width: 64, height: 48, backgroundSize: "cover" }} />)}
            <div className="min-w-0 flex-1 basis-36">
              <h2 className="font-display text-xl font-bold">{clubCoeur || "Choisis ton club de cœur"}</h2>
              <p className="text-sm text-muted">{nationalite || "Choisis ta nationalité avec son drapeau"}</p>
            </div>
            <button type="button" onClick={() => setEditionIdentite(v => !v)}
              className="cc-bouton min-h-11 w-full rounded-full bg-surface-high px-5 font-semibold ring-1 ring-white/15 sm:w-auto">
              {editionIdentite ? "Fermer" : "Modifier"}
            </button>
          </div>
          {messageIdentite && <p className="mt-3 text-sm font-semibold text-primary-bright">{messageIdentite}</p>}
          {editionIdentite && (
            <div className="mt-5">
              <ChoixIdentite club={clubCoeur} nationalite={nationalite}
                onClub={setClubCoeur} onNationalite={setNationalite} />
              <button type="button" disabled={!clubCoeur || !nationalite}
                onClick={async () => {
                  const r = await fetch("/api/moi", { method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ clubCoeur, nationalite }) });
                  if (r.ok) { setMessageIdentite("Club de cœur et nationalité enregistrés."); setEditionIdentite(false); }
                  else setMessageIdentite("Enregistrement impossible, réessaie.");
                }}
                className="cc-bouton mt-5 min-h-11 w-full rounded-full bg-primary px-6 font-semibold text-on-primary disabled:opacity-40">
                Enregistrer mon identité
              </button>
            </div>
          )}
        </section>

        {/* Paramètres */}
        <section aria-label="Paramètres" className="mt-6 rounded-[1.5rem] bg-surface p-4 ring-1 ring-white/10">
          <h2 className="font-display text-xl font-bold">Paramètres</h2>
          <div className="mt-2 divide-y divide-white/10">
            <button onClick={basculerSon} aria-pressed={sonPack}
              className="flex min-h-11 w-full items-center gap-3 py-2.5 text-left">
              <span className="flex-1">
                <strong className="font-display">Sons d&apos;ouverture de pack</strong>
                <span className="block text-sm text-muted">Préférence gardée sur cet appareil.</span>
              </span>
              <span aria-hidden className={`relative h-7 w-12 shrink-0 rounded-full transition ${sonPack ? "bg-primary" : "bg-white/15"}`}>
                <span className={`absolute top-1 h-5 w-5 rounded-full bg-white transition-all ${sonPack ? "left-6" : "left-1"}`} />
              </span>
            </button>
            <Link href="/credits" className="flex min-h-11 items-center gap-3 py-2.5">
              <span className="flex-1">
                <strong className="font-display">Crédits photos</strong>
                <span className="block text-sm text-muted">Sources et licences des photos de joueurs.</span>
              </span>
              <span className="text-muted"><IconeJeu nom="fleche" taille={18} /></span>
            </Link>
            <Link href="/controle-photos" className="flex min-h-11 items-center gap-3 py-2.5">
              <span className="flex-1">
                <strong className="font-display">Contrôle des photos</strong>
                <span className="block text-sm text-muted">Signale un mauvais maillot, la silhouette prend le relais.</span>
              </span>
              <span className="text-muted"><IconeJeu nom="fleche" taille={18} /></span>
            </Link>
            <button onClick={async () => { await deconnecter(); location.href = "/"; }}
              className="flex min-h-11 w-full items-center gap-3 py-2.5 text-left">
              <span className="flex-1">
                <strong className="font-display">Déconnexion</strong>
                <span className="block text-sm text-muted">Ta collection reste sauvegardée sur ton compte.</span>
              </span>
              <span className="text-muted"><IconeJeu nom="fleche" taille={18} /></span>
            </button>
          </div>
        </section>
      </main>
    </>
  );
}
