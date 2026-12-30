"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import Nav from "@/components/Nav";
import FeuilleInfo from "@/components/FeuilleInfo";
import { DetailPacks, IconeTrait, MonnaiesExplication } from "@/components/IconesTrait";
import DrapeauAlbum from "@/components/DrapeauAlbum";
import { classement, mesAlbums } from "@/lib/store";
interface AlbumInfo { id: string; nom: string; icone: string; actif: boolean; total: number; possedees: number; saison?: string | null; boosters?: boolean; booster?: { restants: number; parJour: number } | null; points?: number | null; mission?: { faite: boolean; points: number } | null }
interface Packs { quotidiens?: number; offerts?: number; bonus?: number; achetes?: number }
export default function Albums() {
  const [albums, setAlbums] = useState<AlbumInfo[]>([]);
  const [connecte, setConnecte] = useState<boolean | null>(null);
  const [moi, setMoi] = useState<{ rang: number; points: number } | null>(null);
  const [packs, setPacks] = useState<Packs | null>(null);
  const [chargement, setChargement] = useState(true);
  useEffect(() => {
    mesAlbums().then(d => { setAlbums(d.albums); setConnecte(d.connecte); setPacks(d.packs ?? null); })
      .catch(() => {}).finally(() => setChargement(false));
    classement().then(d => setMoi(d.moi)).catch(() => {});
  }, []);
  return (
    <>
      <Nav />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <p className="font-label text-xs uppercase tracking-[0.3em] text-primary">Mode collection</p>
        <div className="mt-2 flex items-center gap-3">
          <h1 className="font-display text-4xl font-black">Mes albums</h1>
          <FeuilleInfo titre="Packs et monnaies" libelle="Comment marchent les packs et les monnaies">
            <p>Chaque album à boosters donne <strong>2 packs quotidiens</strong> de 5 cartes. Les packs offerts, bonus et achetés en Coins s&apos;ouvrent dans n&apos;importe quel album à boosters, après les quotidiens de l&apos;album choisi.</p>
            <MonnaiesExplication />
          </FeuilleInfo>
        </div>
        <p className="mt-2 text-muted">Un album par compétition, 2 boosters offerts par jour et par album. Complète-les à 100 % !</p>
        {moi && (
          <p className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-primary/15 px-4 py-2 text-sm font-semibold text-primary-bright">
            <IconeTrait nom="trophee" taille={18} />
            Tu es #{moi.rang} au classement · Score {moi.points}
          </p>
        )}
        {connecte && packs && (
          <section aria-label="Tes packs" className="cc-bloc mt-4 max-w-md rounded-[var(--radius-card)] bg-surface p-5 ring-1 ring-primary/40">
            <DetailPacks quotidiens={packs.quotidiens ?? 0} offerts={packs.offerts ?? 0}
              bonus={packs.bonus ?? 0} achetes={packs.achetes ?? 0}
              libelleQuotidiens="quotidiens (tous albums)" />
          </section>
        )}
        {connecte === false && (
          <p className="mt-4 flex flex-wrap items-center gap-2 text-muted">Connecte-toi pour suivre ta progression.
            <Link className="inline-flex min-h-11 items-center font-semibold text-primary" href="/connexion">Connexion →</Link></p>
        )}
        <nav aria-label="Collection" className="mt-6 flex flex-wrap gap-2">
          {[["/collection","Collection"],["/rarete","Rareté et chances"],["/vitrine","Portfolios / Vitrine"],["/pass","Passe et cadeaux"],["/communaute","Communauté"],["/combat","Combat"]].map(([href,nom]) => (
            <Link key={href} href={href} className="inline-flex min-h-11 items-center rounded-full bg-surface px-4 text-sm font-semibold ring-1 ring-white/10 transition hover:ring-primary/60">{nom}</Link>
          ))}
        </nav>
        <Link href="/vitrine" className="cc-bloc mt-6 block rounded-[var(--radius-card)] bg-surface p-5 ring-1 ring-primary/40 transition hover:ring-primary/70">
          <DrapeauAlbum id="vitrine" nom="Ma Vitrine" />
          <h2 className="mt-2 font-display text-xl font-bold">Ma Vitrine</h2>
          <p className="mt-1 text-sm text-muted">Tes cartes améliorées, conservées pour toujours, même après le renouvellement de saison.</p>
        </Link>
        {chargement ? (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label="Chargement des albums">
            {[0, 1, 2, 3, 4, 5].map(i => <div key={i} className="cc-squelette h-44 rounded-[var(--radius-card)]" />)}
          </div>
        ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {albums.map(a => {
            const pct = a.total ? Math.round(a.possedees / a.total * 100) : 0;
            const contenu = (
              <>
                <div className="flex items-center justify-between">
                  <DrapeauAlbum id={a.id} nom={a.nom} grise={!a.actif} />
                  {a.actif
                    ? <span className="rounded-full bg-primary/20 px-2 py-1 font-label text-[11px] font-bold text-primary">EN COURS</span>
                    : <span className="rounded-full bg-white/10 px-2 py-1 font-label text-[11px] font-bold text-muted">BIENTÔT</span>}
                </div>
                <h2 className="mt-3 font-display text-xl font-bold">{a.nom}</h2>
                {a.actif ? (
                  <>
                    <p className="mt-1 text-sm text-muted">{a.possedees} / {a.total} cartes · {pct} %{a.saison ? ` · saison ${a.saison}` : ""}</p>
                    {a.boosters && a.booster && (
                      <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-primary-bright">
                        <IconeTrait nom="pack" taille={16} />
                        Boosters quotidiens de cet album : {a.booster.restants} / {a.booster.parJour}
                      </p>
                    )}
                    {a.boosters && a.points !== null && a.points !== undefined && (
                      <p className="mt-1 flex flex-wrap items-center gap-1.5 text-sm font-semibold text-[#f6e27a]">
                        <IconeTrait nom="etoile" taille={16} />
                        {a.points} Points{a.mission ? (a.mission.faite
                          ? <span className="inline-flex items-center gap-1">· <IconeTrait nom="coche" taille={15} /> mission du jour faite</span>
                          : <span className="inline-flex items-center gap-1">· <IconeTrait nom="cible" taille={15} /> mission du jour +{a.mission.points} Points</span>) : ""}
                      </p>
                    )}
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
                      <div className="h-full origin-left bg-primary transition-transform" style={{ transform: `scaleX(${pct / 100})` }} />
                    </div>
                  </>
                ) : <p className="mt-1 text-sm text-muted">Album en préparation</p>}
              </>
            );
            return a.actif ? (
              <Link key={a.id} href={`/albums/${a.id}`} className="cc-bloc rounded-[var(--radius-card)] bg-surface p-5 ring-1 ring-white/10 transition hover:ring-primary/60">{contenu}</Link>
            ) : (
              <div key={a.id} className="cc-bloc rounded-[var(--radius-card)] bg-surface p-5 opacity-90 ring-1 ring-white/10">{contenu}</div>
            );
          })}
        </div>
        )}
      </main>
    </>
  );
}
