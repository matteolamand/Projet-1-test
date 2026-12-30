"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import Nav from "@/components/Nav";
import CarteAlbum from "@/components/CarteAlbum";
import FeuilleInfo from "@/components/FeuilleInfo";
import IconeJeu, { type NomIconeJeu } from "@/components/IconesJeu";
import SachetPack from "@/components/SachetPack";
import { ALBUMS } from "@/lib/albums";
import { PRIX_PACK_ALBUM, PRIX_PACK_PREMIUM, SORTIES_ACCUEIL, designPack, formatCoins } from "@/lib/designs-pack";
import { classement, mesAlbums, mesCoins, mesDuels, session } from "@/lib/store";

const JEUX: { href: string; icone: NomIconeJeu; nom: string; desc: string }[] = [
  { href: "/jeu/qui-suis-je", icone: "recherche", nom: "Qui suis-je ?", desc: "Indices à la première personne, 4 réponses." },
  { href: "/jeu/morpion", icone: "morpion", nom: "Morpion foot", desc: "Draft de critères, puis croisements." },
  { href: "/jeu/quiz-eclair", icone: "eclair", nom: "Quiz éclair", desc: "10 questions, 20/15/10 s selon le niveau." },
  { href: "/jeu/4-indices", icone: "indices", nom: "4 indices 1 joueur", desc: "4 indices un par un, sans chrono." },
];

interface Duel { id: string; adversaire: string; statut: string; aMoiDeJouer: boolean; resultat: string | null }
interface Packs {
  quotidiens: number; offerts: number; bonus: number; achetes: number;
  totalTousAlbums: number; prochainResetBoosters: string | null;
  boostersParAlbum: Record<string, { restants: number; parJour: number }>;
}

const NOMS_ALBUMS_BOOSTERS: Record<string, string> = {
  "ligue-des-champions": "Ligue des champions", "ligue-1": "Ligue 1",
};

export default function Home() {
  const [connecte, setConnecte] = useState<boolean | null>(null);
  const [nom, setNom] = useState("");
  const [solde, setSolde] = useState<number | null>(null);
  const [album, setAlbum] = useState<{ possedees: number; total: number } | null>(null);
  const [packs, setPacks] = useState<Packs | null>(null);
  const [points, setPoints] = useState<number | null>(null);
  const [mission, setMission] = useState<{ faite: boolean; points: number } | null>(null);
  const [exemplaires, setExemplaires] = useState<Record<string, number>>({});
  const [niveaux, setNiveaux] = useState<Record<string, number>>({});
  const [rang, setRang] = useState<{ rang: number; points: number } | null>(null);
  const [duels, setDuels] = useState<Duel[]>([]);
  const [albumsEtat, setAlbumsEtat] = useState<{ id: string; possedees: number; total: number; actif: boolean }[]>([]);
  const [activite, setActivite] = useState<{ montant: number; libelle: string; date: string } | null>(null);
  const [charge, setCharge] = useState(false);

  useEffect(() => {
    const e = session(); setConnecte(!!e);
    if (e) setNom(e.split("@")[0]);
    mesAlbums().then(d => {
      const ldc = d.albums.find((a: { id: string }) => a.id === "ligue-des-champions");
      if (ldc) setAlbum(ldc);
      setPacks(d.packs ?? null);
      setPoints(d.pointsCommuns ?? null);
      setMission(d.mission ?? null);
      setAlbumsEtat(d.albums ?? []);
      setExemplaires(d.exemplaires ?? {});
      setNiveaux(d.niveaux ?? {});
    }).catch(() => {}).finally(() => setCharge(true));
    if (!e) return;
    mesCoins().then(d => { setSolde(d.solde); setActivite(d.historique?.[0] ?? null); }).catch(() => {});
    classement().then(d => setRang(d.moi)).catch(() => {});
    mesDuels().then(d => setDuels(d.duels ?? [])).catch(() => {});
  }, []);

  // 3 cartes en éventail : les meilleures cartes du joueur (niveau, puis
  // exemplaires), complétées par des Stars signées si besoin — et Stars
  // uniquement quand il n'est pas connecté. Design des cartes inchangé.
  const cartesEventail = useMemo(() => {
    const parId = new Map<string, (typeof ALBUMS)[number]["cartes"][number]>();
    for (const a of ALBUMS) for (const c of a.cartes) if (!parId.has(c.id)) parId.set(c.id, c);
    const stars = (ALBUMS.find(a => a.id === "stars-signees")?.cartes ?? [])
      .filter(c => c.photo).slice(0, 3);
    if (!connecte) return stars.map(carte => ({ carte, niveau: undefined as number | undefined }));
    const possedees = Object.keys(exemplaires)
      .map(id => parId.get(id)).filter((c): c is NonNullable<typeof c> => !!c)
      .sort((a, b) =>
        (niveaux[b.id] ?? 1) - (niveaux[a.id] ?? 1)
        || (exemplaires[b.id] ?? 0) - (exemplaires[a.id] ?? 0)
        || Number(!!b.photo) - Number(!!a.photo));
    const choisies: { carte: (typeof possedees)[number]; niveau: number | undefined }[] =
      possedees.slice(0, 3).map(carte => ({ carte, niveau: niveaux[carte.id] }));
    for (const s of stars) {
      if (choisies.length >= 3) break;
      if (!choisies.some(x => x.carte.joueur === s.joueur))
        choisies.push({ carte: s, niveau: undefined });
    }
    return choisies;
  }, [connecte, exemplaires, niveaux]);

  const pct = album && album.total ? Math.round(album.possedees / album.total * 100) : 0;
  const duelsEnAttente = duels.filter(d => d.aMoiDeJouer && d.statut !== "termine");
  const totalPacks = packs?.totalTousAlbums ?? 0;
  const detailPacks = packs ? [
    ...Object.entries(packs.boostersParAlbum)
      .filter(([, b]) => b.restants > 0)
      .map(([id, b]) => `${b.restants} booster${b.restants > 1 ? "s" : ""} ${NOMS_ALBUMS_BOOSTERS[id] ?? id} du jour`),
    ...(packs.offerts > 0 ? [`${packs.offerts} offert${packs.offerts > 1 ? "s" : ""}`] : []),
    ...(packs.bonus > 0 ? [`${packs.bonus} bonus`] : []),
    ...(packs.achetes > 0 ? [`${packs.achetes} acheté${packs.achetes > 1 ? "s" : ""}`] : []),
  ] : [];

  const monnaies: { icone: NomIconeJeu; nom: string; valeur: string; role: string }[] = [
    { icone: "coin", nom: "Coins", valeur: connecte ? String(solde ?? "…") : "500", role: "packs" },
    { icone: "points", nom: "Points", valeur: connecte ? String(points ?? "…") : "—", role: "améliorer" },
    { icone: "score", nom: "Score", valeur: rang ? `${rang.points}` : "—", role: rang ? `classement · #${rang.rang}` : "classement" },
  ];

  return (
    <>
      <Nav />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-28 pt-2 sm:px-6 lg:pb-10">
        {/* Premier écran mobile : titre, éventail, progression, action, mission/duels */}
        <section aria-label="Accueil" className="verre relative overflow-hidden rounded-[2rem] p-3.5 sm:p-7">
          <div className="cc-etoiles pointer-events-none absolute inset-0" aria-hidden />
          <div className="relative flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm text-muted">
                {connecte ? <>Bon retour, <strong className="font-display uppercase tracking-wide text-primary-bright">{nom}</strong></>
                  : "Bienvenue sur CardCollector"}
              </p>
              <h1 className="mt-1 font-display text-[1.7rem] font-black leading-tight sm:text-4xl">
                Ta collection t&apos;attend
              </h1>
              <p className="mt-1 text-sm text-white/80">Ouvre un pack, complète tes albums, fais briller tes cartes.</p>
            </div>
            <FeuilleInfo titre="Monnaies, packs et chances" libelle="Monnaies, packs et chances de tirage">
              <p><strong>Coins</strong> — pour acheter des packs à la boutique.</p>
              <p><strong>Points</strong> — communs à tous les albums, pour améliorer tes cartes (Bronze, Argent, Or, Or noir, Émeraude, Rubis, Diamant, Holographique).</p>
              <p><strong>Score</strong> — tes points de classement face aux autres collectionneurs.</p>
              <p><strong>Packs</strong> — 2 boosters de 5 cartes par jour et par album à boosters (Ligue des champions et Ligue 1), renouvelés à minuit, heure de Paris. Chaque sachet d&apos;album ne contient que les cartes de son album et s&apos;ouvre aussi en Coins en ×1/×5/×10 (dès {formatCoins(PRIX_PACK_ALBUM[1])} Coins) ; le <strong>Pack Premium</strong> commun contient toutes les cartes (dès {formatCoins(PRIX_PACK_PREMIUM[1])} Coins).</p>
              <p><strong>Chances de tirage</strong> (par carte du booster) : Icône 1 %, Star 6 %, Confirmé 18 %, Effectif 75 %.</p>
            </FeuilleInfo>
          </div>

          {/* Éventail de 3 cartes */}
          <div className="relative mx-auto mt-1 h-[172px] max-w-[340px] sm:h-[240px] sm:max-w-[420px]"
            aria-label={connecte ? "Tes meilleures cartes" : "Cartes Stars signées"}>
            {!charge ? (
              [0, 1, 2].map(i => (
                <div key={i} aria-hidden
                  className="cc-squelette absolute left-1/2 top-3 aspect-[3/4.2] w-[104px] sm:w-[138px]"
                  style={{ transform: `translateX(calc(-50% + ${(i - 1) * 70}px)) rotate(${(i - 1) * 9}deg)` }} />
              ))
            ) : cartesEventail.map(({ carte, niveau }, i) => (
              <Link key={carte.id} href={`/albums/${carte.album}`}
                aria-label={`Carte ${carte.joueur}, ${carte.club} — ouvrir l'album`}
                className="absolute left-1/2 top-2 block w-[104px] transition-transform duration-300 hover:z-10 sm:w-[138px]"
                style={{
                  transform: `translateX(calc(-50% + ${(i - 1) * 70}px)) rotate(${(i - 1) * 9}deg)`,
                  zIndex: i === 1 ? 2 : 1,
                }}>
                <CarteAlbum joueur={carte.joueur} club={carte.club} poste={carte.poste}
                  photo={carte.photo} photoAction={carte.photoAction}
                  photoContain={carte.photoContain} exemplaires={exemplaires[carte.id] ?? 1}
                  info={carte.info} categorie={carte.categorie}
                  numeroMaillot={carte.numeroMaillot} niveauForce={niveau} mention=""
                  tiltActif={false} eager />
              </Link>
            ))}
          </div>

          {/* Progression */}
          {connecte ? (
            <div className="relative">
              <div className="flex items-baseline justify-between text-sm font-semibold">
                <span>{album ? `${album.possedees} / ${album.total} cartes` : "Chargement de l'album…"}</span>
                <span className="text-primary-bright">{pct} %</span>
              </div>
              <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-white/10" role="progressbar"
                aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Album Ligue des champions complété">
                <div className="h-full origin-left rounded-full bg-primary transition-transform"
                  style={{ transform: `scaleX(${pct / 100})` }} />
              </div>
            </div>
          ) : connecte === false ? (
            <p className="relative text-sm text-white/85">
              36 clubs, les effectifs complets, une carte par joueur — fais évoluer tes cartes de Bronze à Holographique.
            </p>
          ) : <div className="cc-squelette relative h-9" aria-hidden />}

          {/* Monnaies */}
          <div className="relative mt-3 grid grid-cols-3 gap-2">
            {monnaies.map(m => (
              <div key={m.nom} className="rounded-2xl bg-black/25 px-2.5 py-2 ring-1 ring-white/10">
                <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-primary-bright">
                  <IconeJeu nom={m.icone} taille={15} />{m.nom}
                </p>
                <p className="mt-0.5 truncate font-display text-base font-black leading-tight">{m.valeur}</p>
                <p className="text-[11px] leading-tight text-muted">{m.role}</p>
              </div>
            ))}
          </div>

          {/* Action principale unique */}
          <div className="relative mt-3">
            {connecte === false ? (
              <Link href="/inscription"
                className="cc-bouton flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 font-display font-bold text-on-primary">
                <IconeJeu nom="pack" taille={20} /> Créer mon compte — 500 Coins offerts
              </Link>
            ) : (
              <Link href="/albums/ligue-des-champions"
                className="cc-bouton flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 font-display font-bold text-on-primary">
                <IconeJeu nom="pack" taille={20} />
                Ouvrir un pack{connecte && totalPacks > 0 ? ` · ${totalPacks} au total` : ""}
              </Link>
            )}
            {connecte && packs && (
              <p className="mt-1.5 text-center text-[11px] leading-snug text-muted">
                {detailPacks.length > 0
                  ? detailPacks.join(" + ")
                  : "Plus de pack aujourd'hui — nouveaux boosters à minuit (heure de Paris)"}
              </p>
            )}
          </div>

          {/* Mission du jour + duels en attente */}
          <div className="relative mt-3 divide-y divide-white/10 rounded-2xl bg-black/25 ring-1 ring-white/10">
            <Link href="/albums/ligue-des-champions"
              className="flex min-h-11 items-center gap-3 px-3.5 py-2">
              <span className="text-primary-bright"><IconeJeu nom="mission" taille={20} /></span>
              <span className="min-w-0 flex-1 text-sm">
                <strong className="font-display">Mission du jour</strong>
                <span className="block truncate text-[11px] text-muted">
                  {mission?.faite ? "Faite — reviens demain" : `Ouvre 1 booster · +${mission?.points ?? 10} Points`}
                </span>
              </span>
              {mission?.faite
                ? <span className="text-primary-bright"><IconeJeu nom="coche" taille={20} /></span>
                : <span className="text-muted"><IconeJeu nom="fleche" taille={18} /></span>}
            </Link>
            <Link href="/duels" className="flex min-h-11 items-center gap-3 px-3.5 py-2">
              <span className="text-primary-bright"><IconeJeu nom="duel" taille={20} /></span>
              <span className="min-w-0 flex-1 text-sm">
                <strong className="font-display">Duels</strong>
                <span className="block truncate text-[11px] text-muted">
                  {!connecte ? "Défie d'autres collectionneurs en quiz"
                    : duelsEnAttente.length > 0
                      ? `${duelsEnAttente.length} duel${duelsEnAttente.length > 1 ? "s" : ""} à jouer — à toi !`
                      : "Aucun duel en attente, lance un défi"}
                </span>
              </span>
              {duelsEnAttente.length > 0 && (
                <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-red-500 px-1 text-xs font-black text-white">
                  {duelsEnAttente.length}
                </span>
              )}
              <span className="text-muted"><IconeJeu nom="fleche" taille={18} /></span>
            </Link>
          </div>
        </section>

        {/* Dernières sorties : packs par album, sachet commun paramétré */}
        <section aria-label="Dernières sorties" className="mt-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 font-display text-xl font-bold">
                <span className="text-primary-bright"><IconeJeu nom="pack" taille={22} /></span> Dernières sorties
              </h2>
              <p className="text-sm text-muted">Le Pack Premium commun d&apos;abord, puis chaque album et ses couleurs.</p>
            </div>
            <Link href="/albums" className="flex min-h-11 shrink-0 items-center gap-1 text-sm font-semibold text-primary">
              Tous les albums <IconeJeu nom="fleche" taille={16} />
            </Link>
          </div>
          <div className="-mx-4 mt-3 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0"
            aria-label="Packs des albums, fais glisser">
            {SORTIES_ACCUEIL.map(id => {
              const design = designPack(id);
              const etat = albumsEtat.find(a => a.id === id);
              const bientot = design.statut === "bientot";
              const restants = packs?.boostersParAlbum[id]?.restants ?? null;
              const nouveau = id === "coupe-asie" || id === "coupe-oceanie";
              const premium = !!design.premium;
              return (
                <Link key={id} href={bientot ? "/albums" : premium ? "/boutique" : `/albums/${id}`}
                  aria-label={bientot ? `${design.nom}, bientôt` : premium ? "Ouvrir un Pack Premium à la boutique" : `Ouvrir l'album ${design.nom}`}
                  className="cc-bloc w-[168px] shrink-0 snap-start rounded-[1.5rem] bg-surface p-3 ring-1 ring-white/10 transition hover:ring-primary/60">
                  <span className="relative block">
                    <SachetPack design={design} boostersRestants={connecte ? restants : null} />
                    {(nouveau || premium) && (
                      <span className="absolute -right-1 top-1 rounded-full bg-primary px-2 py-0.5 text-[10px] font-black uppercase tracking-wide text-on-primary">
                        {premium ? "Toutes les cartes" : "Nouveau"}
                      </span>
                    )}
                  </span>
                  <span className="mt-2.5 block font-display font-bold leading-tight">{design.nom}</span>
                  <span className="mt-0.5 block min-h-8 text-[12px] leading-snug text-muted">{design.accroche}</span>
                  {etat && etat.total > 0 && connecte ? (
                    <span className="mt-1 block text-[12px] font-semibold text-primary-bright">
                      {etat.possedees} / {etat.total} cartes
                    </span>
                  ) : (
                    <span className="mt-1 block text-[12px] font-semibold text-primary-bright">
                      {bientot ? "Album en préparation" : premium ? "Tous les albums actifs" : "Découvrir l'album"}
                    </span>
                  )}
                  {!bientot && (
                    <span className="mt-1 flex items-center gap-1 text-[12px] font-bold text-[#f6e27a]">
                      <IconeJeu nom="coin" taille={14} />
                      dès {formatCoins(premium ? PRIX_PACK_PREMIUM[1] : PRIX_PACK_ALBUM[1])} Coins · ×1 ×5 ×10
                    </span>
                  )}
                  <span className={`mt-2.5 flex min-h-11 items-center justify-center gap-1.5 rounded-full px-3 text-sm font-bold ${bientot ? "bg-surface-high text-muted ring-1 ring-white/10" : "bg-primary text-on-primary"}`}>
                    {bientot ? "Bientôt" : premium ? "Ouvrir un Premium" : restants !== null && restants > 0 ? "Ouvrir un booster" : "Voir l'album"}
                    {!bientot && <IconeJeu nom="fleche" taille={15} />}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Mini-jeux */}
        <section aria-label="Mini-jeux" className="mt-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 font-display text-xl font-bold">
              <span className="text-primary-bright"><IconeJeu nom="jeu" taille={22} /></span> Mini-jeux
            </h2>
            <Link href="/jeu" className="flex min-h-11 items-center gap-1 text-sm font-semibold text-primary">
              Tous les jeux <IconeJeu nom="fleche" taille={16} />
            </Link>
          </div>
          <div className="mt-2 grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2">
            {JEUX.map(j => (
              <Link key={j.href} href={j.href}
                className="cc-bloc flex min-h-11 w-full min-w-0 max-w-full items-center gap-3.5 rounded-[1.5rem] bg-surface p-4 ring-1 ring-white/10 transition hover:ring-primary/60">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/15 text-primary-bright">
                  <IconeJeu nom={j.icone} taille={24} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-display font-bold">{j.nom}</span>
                  <span className="block truncate text-sm text-muted">{j.desc}</span>
                </span>
                <span className="text-muted"><IconeJeu nom="fleche" taille={18} /></span>
              </Link>
            ))}
          </div>
        </section>

        {/* Dernière activité */}
        <section aria-label="Dernière activité"
          className="cc-bloc mt-4 flex flex-wrap items-center gap-3.5 rounded-[1.5rem] bg-surface p-4 ring-1 ring-white/10">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/15 text-primary-bright">
            <IconeJeu nom="coin" taille={24} />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="font-display font-bold">Dernière activité</h2>
            <p className="truncate text-sm text-muted">
              {connecte === false
                ? "Crée ton compte pour suivre tes gains, tes packs et tes duels ici."
                : activite
                  ? `${activite.libelle} · ${activite.montant > 0 ? "+" : ""}${activite.montant} Coins · ${new Date(activite.date).toLocaleDateString("fr-FR")}`
                  : "Aucune activité pour l'instant : ouvre ton premier pack ou lance un mini-jeu."}
            </p>
          </div>
          <Link href={connecte ? "/boutique" : "/inscription"}
            className="flex min-h-11 items-center rounded-full bg-surface-high px-5 py-2.5 font-semibold ring-1 ring-white/10 transition hover:ring-primary/60">
            {connecte ? "Boutique" : "Commencer"}
          </Link>
        </section>
      </main>
      <footer className="hidden py-8 text-center text-sm text-muted lg:block">CardCollector — Collect. Analyse. Domine.</footer>
    </>
  );
}
