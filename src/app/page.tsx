"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import Nav from "@/components/Nav";
import { classement, mesAlbums, mesCoins, mesDuels, session } from "@/lib/store";
import { PHOTOS_LDC } from "@/lib/photos-ldc";
import PackOffert from "@/components/PackOffert";

const JEUX = [
  { href: "/jeu/qui-suis-je", icone: "🕵️", nom: "Qui suis-je ?", desc: "Joueur mystère : indices variés à la première personne, −25 points par faux.", degrade: "from-[#2d4d31] to-surface" },
  { href: "/jeu/morpion", icone: "❌⭕", nom: "Morpion foot", desc: "Football tic-tac-toe : draft des critères équipe/nation/coupe/coéquipier, puis croisements, timer par tour.", degrade: "from-[#122e76] to-surface" },
  { href: "/jeu/quiz-eclair", icone: "⚡", nom: "Quiz éclair", desc: "10 questions, 20/15/10 secondes selon le niveau, bonus de rapidité.", degrade: "from-[#4F1C51] to-surface" },
  { href: "/jeu/4-indices", icone: "🖼️", nom: "4 indices 1 joueur", desc: "4 indices variés, 3 niveaux, sans chrono : à toi de trouver.", degrade: "from-[#5a3d00] to-surface" },
];

interface Duel { id: string; adversaire: string; statut: string; aMoiDeJouer: boolean; resultat: string | null; date: string }
interface Transaction { montant: number; libelle: string; date: string }

export default function Home() {
  const [connecte, setConnecte] = useState<boolean | null>(null);
  const [nom, setNom] = useState("");
  const [solde, setSolde] = useState<number | null>(null);
  const [album, setAlbum] = useState<{ possedees: number; total: number } | null>(null);
  const [packsRestants, setPacksRestants] = useState(0);
  const [packOffert, setPackOffert] = useState<{ offerts: number; prochainPackOffert: string | null } | null>(null);
  const [rang, setRang] = useState<{ rang: number; points: number } | null>(null);
  const [duels, setDuels] = useState<Duel[]>([]);
  const [activite, setActivite] = useState<Transaction | null>(null);

  useEffect(() => {
    const e = session(); setConnecte(!!e);
    if (e) setNom(e.split("@")[0]);
    mesAlbums().then(d => {
      const ldc = d.albums.find((a: { id: string }) => a.id === "ligue-des-champions");
      if (ldc) setAlbum(ldc);
      setPacksRestants(d.packsRestants ?? 0); setPackOffert(d.packs ?? null);
    }).catch(() => {});
    if (!e) return;
    mesCoins().then(d => { setSolde(d.solde); setActivite(d.historique?.[0] ?? null); }).catch(() => {});
    classement().then(d => setRang(d.moi)).catch(() => {});
    mesDuels().then(d => setDuels(d.duels ?? [])).catch(() => {});
  }, []);

  const pct = album && album.total ? Math.round(album.possedees / album.total * 100) : 0;
  const duelsEnAttente = duels.filter(d => d.aMoiDeJouer && d.statut !== "termine");
  const photoHero = PHOTOS_LDC["ldc-real-madrid-mbappe"]?.photo;
  const anneau = 2 * Math.PI * 52;

  return (
    <>
      <Nav />
      <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-6 sm:px-6">
        <p className="text-sm text-muted">
          {connecte ? <>Bon retour, <strong className="font-display uppercase tracking-wide text-primary-bright">{nom}</strong></>
            : <>Bienvenue sur <strong className="font-display uppercase tracking-wide text-primary-bright">CardCollector</strong></>}
        </p>

        <div className="mt-4 grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
          {/* Colonne principale */}
          <div className="min-w-0">
            {/* Carte héros : album Ligue des champions */}
            <section aria-label="Album Ligue des champions"
              className="cc-bloc cc-panel relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-primary/30 via-surface to-surface p-6 ring-1 ring-primary/40 sm:p-9">
              <div className="cc-etoiles pointer-events-none absolute inset-0" aria-hidden />
              {photoHero && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={photoHero} alt="" aria-hidden
                  className="pointer-events-none absolute -right-4 bottom-0 hidden h-[115%] max-w-[46%] object-contain object-bottom drop-shadow-[0_18px_30px_rgba(0,0,0,.6)] sm:block" />
              )}
              <div className="relative max-w-xl">
                <span className="rounded-full bg-primary px-3 py-1 font-label text-xs font-bold uppercase tracking-widest text-on-primary">⭐ Album en vedette</span>
                <h1 className="mt-4 font-display text-4xl font-black leading-tight sm:text-5xl">Ligue des<br />champions</h1>
                <p className="mt-3 text-white/85">
                  36 clubs, les effectifs complets, une carte par joueur — plus les cartes ★ Icônes et 🧠 Coachs cachées dans les packs. Ouvre des packs, complète l'album
                  et fais évoluer tes cartes : Recrue, Titulaire, Star, Élite, Légende, GOAT.
                </p>
                {connecte && album && (
                  <div className="mt-5 max-w-md">
                    <div className="flex justify-between text-sm font-semibold">
                      <span>{album.possedees} / {album.total} cartes</span><span className="text-primary-bright">{pct} %</span>
                    </div>
                    <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-white/10">
                      <div className="h-full origin-left rounded-full bg-primary transition-transform" style={{ transform: `scaleX(${pct / 100})` }} />
                    </div>
                  </div>
                )}
                <div className="mt-6 flex flex-wrap gap-3">
                  {connecte === false ? (
                    <>
                      <Link href="/inscription" className="cc-bouton rounded-full bg-primary px-6 py-3 font-semibold text-on-primary transition hover:bg-primary-bright">
                        Créer mon compte — 500 Coins offerts
                      </Link>
                      <Link href="/albums" className="cc-bouton rounded-full bg-surface-high px-6 py-3 font-semibold ring-1 ring-white/10 transition hover:ring-primary/60">
                        Découvrir les albums
                      </Link>
                    </>
                  ) : (
                    <>
                      <Link href="/albums/ligue-des-champions" className="cc-bouton rounded-full bg-primary px-6 py-3 font-semibold text-on-primary transition hover:bg-primary-bright">
                        🎴 Ouvrir un pack{packsRestants > 0 ? ` (${packsRestants} dispo)` : ""}
                      </Link>
                      <Link href="/albums" className="cc-bouton rounded-full bg-surface-high px-6 py-3 font-semibold ring-1 ring-white/10 transition hover:ring-primary/60">
                        Mes albums
                      </Link>
                    </>
                  )}
                  {connecte && packOffert && <PackOffert offerts={packOffert.offerts} prochain={packOffert.prochainPackOffert} />}
                </div>
              </div>
            </section>

            {/* Mini-jeux en grandes tuiles */}
            <section aria-label="Mini-jeux" className="mt-8">
              <div className="flex items-end justify-between">
                <h2 className="font-display text-2xl font-bold">🎮 Mini-jeux</h2>
                <Link href="/jeu" className="text-sm font-semibold text-primary hover:text-primary-bright">Tous les jeux →</Link>
              </div>
              <p className="mt-1 text-sm text-muted">Chaque partie rapporte des Coins 🪙, et les bons scores des packs bonus.</p>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {JEUX.map(j => (
                  <Link key={j.href} href={j.href}
                    className={`cc-panel group relative overflow-hidden rounded-[1.75rem] bg-gradient-to-br ${j.degrade} p-6 ring-1 ring-white/10 transition hover:-translate-y-0.5 hover:ring-primary/60`}>
                    <span className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full bg-primary text-on-primary transition group-hover:scale-110" aria-hidden>▶</span>
                    <p className="text-4xl" aria-hidden>{j.icone}</p>
                    <h3 className="mt-3 font-display text-xl font-bold">{j.nom}</h3>
                    <p className="mt-1 max-w-[85%] text-sm text-white/75">{j.desc}</p>
                    <p className="mt-3 font-semibold text-primary-bright">Jouer →</p>
                  </Link>
                ))}
              </div>
            </section>

            {/* Bandeau dernière activité */}
            <section aria-label="Dernière activité" className="cc-bloc cc-panel mt-6 flex flex-wrap items-center gap-4 rounded-[1.75rem] bg-surface p-5 ring-1 ring-white/10">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/15 text-2xl" aria-hidden>🪙</span>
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
                className="cc-bouton rounded-full bg-primary px-5 py-2.5 font-semibold text-on-primary transition hover:bg-primary-bright">
                {connecte ? "Boutique" : "Commencer"}
              </Link>
            </section>
          </div>

          {/* Colonne droite : duels + statistiques */}
          <div className="grid min-w-0 gap-5">
            <section aria-label="Duels" className="cc-bloc cc-panel rounded-[1.75rem] bg-surface p-5 ring-1 ring-white/10">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold">⚔️ Duels</h2>
                <Link href="/duels" className="text-sm font-semibold text-primary hover:text-primary-bright">Tout voir →</Link>
              </div>
              {connecte === false ? (
                <p className="mt-3 text-sm text-muted">Défie d'autres collectionneurs en quiz : mêmes questions, pack bonus au vainqueur.</p>
              ) : duels.length === 0 ? (
                <p className="mt-3 text-sm text-muted">Aucun duel pour l'instant. Lance ton premier défi !</p>
              ) : (
                <ul className="mt-3 grid gap-2">
                  {duels.slice(0, 4).map(d => (
                    <li key={d.id}>
                      <Link href="/duels" className="cc-bloc flex items-center gap-3 rounded-2xl bg-surface-high px-4 py-3 ring-1 ring-white/5 transition hover:ring-primary/50">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/15 font-display font-black text-primary-bright" aria-hidden>
                          {d.adversaire.slice(0, 1).toUpperCase()}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-semibold">{d.adversaire}</span>
                          <span className="block text-xs text-muted">
                            {d.statut === "termine"
                              ? d.resultat === "victoire" ? "🏆 Victoire" : d.resultat === "defaite" ? "Défaite" : "Match nul"
                              : d.aMoiDeJouer ? "🔥 À toi de jouer" : "En attente de l'adversaire"}
                          </span>
                        </span>
                        <span aria-hidden className="text-muted">›</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              {connecte && duelsEnAttente.length > 0 && (
                <p className="mt-3 rounded-2xl bg-primary/10 px-4 py-2 text-center text-sm font-bold text-primary-bright">
                  {duelsEnAttente.length} duel{duelsEnAttente.length > 1 ? "s" : ""} à jouer
                </p>
              )}
            </section>

            <section aria-label="Tes statistiques" className="cc-bloc cc-panel rounded-[1.75rem] bg-surface p-5 ring-1 ring-white/10">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold">📊 Tes statistiques</h2>
                <Link href="/classement" className="text-sm font-semibold text-primary hover:text-primary-bright">Classement →</Link>
              </div>
              <div className="relative mx-auto mt-4 h-36 w-36">
                <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" role="img"
                  aria-label={album ? `Album complété à ${pct} pour cent` : "Progression de l'album"}>
                  <circle cx="60" cy="60" r="52" fill="none" strokeWidth="10" className="stroke-white/10" />
                  <circle cx="60" cy="60" r="52" fill="none" strokeWidth="10" strokeLinecap="round"
                    className="stroke-primary transition-[stroke-dashoffset]" strokeDasharray={anneau}
                    strokeDashoffset={anneau * (1 - pct / 100)} />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-display text-3xl font-black">{connecte ? `${pct} %` : album ? `${album.total}` : "…"}</span>
                  <span className="text-xs text-muted">{connecte ? "album complété" : "cartes à collectionner"}</span>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                <div className="rounded-2xl bg-surface-high px-2 py-3">
                  <p className="text-lg" aria-hidden>🪙</p>
                  <p className="font-display font-bold">{connecte ? (solde ?? "…") : 500}</p>
                  <p className="text-[0.65rem] text-muted">{connecte ? "Coins" : "Coins offerts"}</p>
                </div>
                <div className="rounded-2xl bg-surface-high px-2 py-3">
                  <p className="text-lg" aria-hidden>🎴</p>
                  <p className="font-display font-bold">{connecte ? packsRestants : "2 / jour"}</p>
                  <p className="text-[0.65rem] text-muted">{connecte ? "Boosters dispo" : "Boosters / album"}</p>
                </div>
                <div className="rounded-2xl bg-surface-high px-2 py-3">
                  <p className="text-lg" aria-hidden>🥇</p>
                  <p className="font-display font-bold">{rang ? `#${rang.rang}` : "—"}</p>
                  <p className="text-[0.65rem] text-muted">{rang ? `${rang.points} pts` : "Classement"}</p>
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>
      <footer className="py-8 text-center text-sm text-muted">CardCollector — Collect. Analyse. Domine.</footer>
    </>
  );
}
