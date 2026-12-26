"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import Nav from "@/components/Nav";
import { ALBUMS } from "@/lib/albums";
import { COUTS_AMELIORATION, NIVEAUX_CARTES } from "@/lib/config-jeu";
import { couleursClub } from "@/lib/couleurs-clubs";
import CarteAlbum from "@/components/CarteAlbum";
import FocusCarte from "@/components/FocusCarte";
import OuverturePack, { type CarteTiree } from "@/components/OuverturePack";
import { mesAlbums, ouvrirPack } from "@/lib/store";
import PackOffert from "@/components/PackOffert";

// Album organisé en cases par équipe (demande Matteo 2026-12-22) : grille
// des clubs avec progression, clic -> page de l'équipe (effectif rangé,
// navigation équipe précédente/suivante, retour grille). Les albums Icônes
// et Coachs, sans clubs, affichent directement leurs cartes.
export default function AlbumPage({ id }: { id: string }) {
  const album = ALBUMS.find(a => a.id === id);
  const [exemplaires, setExemplaires] = useState<Record<string, number>>({});
  const [niveaux, setNiveaux] = useState<Record<string, number>>({});
  const [connecte, setConnecte] = useState<boolean | null>(null);
  const [packsRestants, setPacksRestants] = useState(0);
  const [packOffert, setPackOffert] = useState<{ offerts: number; bonus?: number; achetes?: number; prochainResetBoosters?: string | null; boostersParAlbum?: Record<string, { restants: number; parJour: number; prochainReset: string }> } | null>(null);
  const [tirage, setTirage] = useState<CarteTiree[] | null>(null);
  const [message, setMessage] = useState("");
  const [clubChoisi, setClubChoisi] = useState<string | null>(null);
  const [focusId, setFocusId] = useState<string | null>(null);
  const [pointsCommuns, setPointsAlbum] = useState(0);
  const [mission, setMission] = useState<{ faite: boolean; points: number } | null>(null);
  const carteFocus = focusId ? album?.cartes.find(c => c.id === focusId) : undefined;

  const charger = () => mesAlbums().then(d => {
    setExemplaires(d.exemplaires); setNiveaux(d.niveaux ?? {}); setConnecte(d.connecte); setPackOffert(d.packs ?? null);
    setPointsAlbum(d.pointsCommuns ?? 0); setMission(d.mission ?? null);
    setPacksRestants(d.packs ? (d.packs.boostersParAlbum?.[id]?.restants ?? 0) + (d.packs.offerts ?? 0) + (d.packs.bonus ?? 0) + (d.packs.achetes ?? 0) : 0);
  }).catch(() => {});
  useEffect(() => { charger(); }, []);

  if (!album || !album.actif) return <><Nav /><main className="p-8 text-muted">Album indisponible. <Link className="text-primary" href="/albums">Retour aux albums</Link></main></>;

  const clubs = [...new Set(album.cartes.map(c => c.club))];
  const parEquipe = !!album.boosters;
  const possedees = album.cartes.filter(c => exemplaires[c.id]).length;
  const pct = album.cartes.length ? Math.round(possedees / album.cartes.length * 100) : 0;
  const indexClub = clubChoisi ? clubs.indexOf(clubChoisi) : -1;
  const visibles = parEquipe && clubChoisi ? album.cartes.filter(c => c.club === clubChoisi) : album.cartes;

  async function pack() {
    setMessage("");
    try {
      const d = await ouvrirPack(album!.id);
      setTirage(d.cartes); setPacksRestants(d.packsRestants); setPackOffert(d.packs ?? null);
      if (typeof d.soldePoints === "number") setPointsAlbum(d.soldePoints);
      const gains = [
        d.pointsGagnes ? `+${d.pointsGagnes} points de doublons` : "",
        d.missionPoints ? `+${d.missionPoints} points de mission du jour` : "",
        ...(d.clubsCompletes ?? []).map((c: string) => `🏆 Club complété : ${c} (+200 points)`),
      ].filter(Boolean);
      if (gains.length) setMessage(`⭐ ${gains.join(" · ")}`);
      charger();
    } catch (e) { setMessage(e instanceof Error ? e.message : "Erreur."); }
  }

  const blocPack = parEquipe ? (
    <div className="cc-bloc mt-6 rounded-[var(--radius-card)] bg-surface p-6 text-center ring-1 ring-primary/40">
      <p className="text-4xl">🎴</p>
      <h2 className="mt-2 font-display text-2xl font-bold">Booster {album.nom}</h2>
      <p className="mt-1 text-sm text-muted">
        <strong className="text-[#f6e27a]">2 boosters offerts par jour</strong> pour cet album,
        5 cartes parmi les {album.cartes.length} joueurs, saison {album.saison}.
        Chances par carte : <strong className="text-[#f6e27a]">Icône 1 %</strong>,
        <strong className="text-[#f6e27a]"> Star 6 %</strong>,
        <strong className="text-[#f6e27a]"> Confirmé 18 %</strong>, Effectif 75 %.
        Première carte d&apos;un joueur : niveau 1 Bronze. Doublon : +100/30/10/5 points selon la catégorie (Icône/Star/Confirmé/Effectif), à dépenser pour améliorer tes cartes.
      </p>
      {connecte && packOffert?.boostersParAlbum?.[album.id] && (
        <p className="mt-2 text-sm font-semibold text-primary-bright">
          🎴 Boosters du jour : {packOffert.boostersParAlbum[album.id].restants} / {packOffert.boostersParAlbum[album.id].parJour} restant{packOffert.boostersParAlbum[album.id].restants > 1 ? "s" : ""}
          {(packOffert.offerts ?? 0) + (packOffert.bonus ?? 0) + (packOffert.achetes ?? 0) > 0 &&
            ` · + ${(packOffert.offerts ?? 0) + (packOffert.bonus ?? 0) + (packOffert.achetes ?? 0)} en stock (bonus/Coins)`}
        </p>
      )}
      {connecte && (
        <p className="mt-2 text-sm font-semibold text-[#f6e27a]">
          ⭐ {pointsCommuns} points communs à tous tes albums
          {mission && (mission.faite
            ? " · ✅ Mission du jour faite (+10)"
            : ` · 🎯 Mission du jour : ouvre un booster (+${mission.points} points)`)}
        </p>
      )}
      {connecte ? (
        <button onClick={pack} disabled={packsRestants <= 0}
          className="cc-bouton mt-4 rounded-full bg-primary px-8 py-3 font-semibold text-on-primary disabled:opacity-40">
          Ouvrir un booster ({packsRestants} disponible{packsRestants > 1 ? "s" : ""})
        </button>
      ) : (
        <Link href="/inscription" className="cc-bouton mt-4 inline-block rounded-full bg-primary px-8 py-3 font-semibold text-on-primary">
          Créer un compte pour ouvrir des boosters
        </Link>
      )}
      {connecte && packOffert && <PackOffert offerts={packOffert.boostersParAlbum?.[album.id]?.restants ?? 0} prochain={packOffert.prochainResetBoosters ?? null} onPret={charger} />}
      {message && <p className="mt-3 text-sm text-red-400">{message}</p>}
    </div>
  ) : (
    <div className="cc-bloc mt-6 rounded-[var(--radius-card)] bg-surface p-6 text-center ring-1 ring-primary/40">
      <p className="text-4xl">{album.icone}</p>
      <h2 className="mt-2 font-display text-2xl font-bold">Album {album.nom}</h2>
      <p className="mt-1 text-sm text-muted">
        {album.id === "icones"
          ? "Les légendes du football : une carte Icône peut tomber dans n'importe quel pack, à n'importe quelle position (1 pack sur 25), avec confettis blancs et dorés !"
: album.id === "stars-signees"
          ? "Le meilleur joueur de chaque club, en carte sobre signée à l'or : une Star signée peut tomber dans n'importe quel pack (1 pack sur 15), avec la mention « Nouveau » sous la carte si c'est ta première !"
          : "Les entraîneurs des 36 clubs : une carte Coach peut tomber dans n'importe quel pack (1 pack sur 10)."}
      </p>
      <Link href="/albums/ligue-des-champions" className="cc-bouton mt-4 inline-block rounded-full bg-primary px-8 py-3 font-semibold text-on-primary">
        Ouvrir des packs Ligue des champions
      </Link>
    </div>
  );

  const navEquipe = (bas: boolean) => (
    <div className={`${bas ? "mt-8" : "mt-6"} flex flex-wrap items-center justify-between gap-3`}>
      <button onClick={() => setClubChoisi(null)}
        className="cc-bouton rounded-full bg-surface px-5 py-2.5 text-sm font-semibold ring-1 ring-white/15">
        ← Toutes les équipes
      </button>
      {!bas && <h2 className="font-display text-3xl font-black">{clubChoisi}</h2>}
      <div className="flex gap-2">
        <button disabled={indexClub <= 0} onClick={() => setClubChoisi(clubs[indexClub - 1])}
          className="cc-bouton rounded-full bg-surface px-4 py-2.5 text-sm font-semibold ring-1 ring-white/15 disabled:opacity-35">
          ← {bas ? (clubs[indexClub - 1] ?? "") : "Précédente"}
        </button>
        <button disabled={indexClub >= clubs.length - 1} onClick={() => setClubChoisi(clubs[indexClub + 1])}
          className="cc-bouton rounded-full bg-surface px-4 py-2.5 text-sm font-semibold ring-1 ring-white/15 disabled:opacity-35">
          {bas ? (clubs[indexClub + 1] ?? "") : "Suivante"} →
        </button>
      </div>
    </div>
  );

  return (
    <>
      <Nav />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <Link href="/albums" className="text-sm text-primary">← Tous les albums</Link>
        <h1 className="mt-2 font-display text-4xl font-black">{album.icone} {album.nom}</h1>
        <p className="mt-2 text-muted">
          {possedees} / {album.cartes.length} cartes · {pct} % complété{parEquipe ? ` · ${clubs.length} équipes` : ""}
        </p>
        <div className="mt-3 h-3 overflow-hidden rounded-full bg-white/10">
          <div className="h-full origin-left bg-primary transition-transform" style={{ transform: `scaleX(${pct / 100})` }} />
        </div>

        {tirage && <OuverturePack cartes={tirage} albumNom={album.nom} onFermer={() => setTirage(null)} />}

        {parEquipe && !clubChoisi ? (
          <>
            {blocPack}
            <h2 className="mt-10 font-display text-2xl font-black">Les équipes</h2>
            <p className="mt-1 text-sm text-muted">Choisis une équipe pour voir son effectif complet et tes cartes.</p>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {clubs.map(club => {
                const cartesClub = album.cartes.filter(c => c.club === club);
                const poss = cartesClub.filter(c => exemplaires[c.id]).length;
                const pctClub = cartesClub.length ? Math.round(poss / cartesClub.length * 100) : 0;
                const cc = couleursClub(club);
                return (
                  <button key={club} onClick={() => setClubChoisi(club)}
                    className="cc-bloc overflow-hidden rounded-[var(--radius-card)] text-left ring-1 ring-white/10"
                    style={{ background: cc.fond }}>
                    <div className="p-4">
                      <span aria-hidden className="block h-1.5 w-10 rounded-full" style={{ background: `linear-gradient(90deg, ${cc.accent}, ${cc.accent2})` }} />
                      <h3 className="mt-3 font-display text-lg font-black leading-tight text-white drop-shadow">{club}</h3>
                      <p className="mt-1 text-sm font-semibold text-white/85">{poss} / {cartesClub.length} cartes · {pctClub} %</p>
                      <div className="mt-3 h-2 overflow-hidden rounded-full bg-black/45">
                        <div className="h-full origin-left bg-[#d4af37] transition-transform" style={{ transform: `scaleX(${pctClub / 100})` }} />
                      </div>
                      <p className="mt-3 font-label text-[11px] font-bold uppercase tracking-[0.2em] text-[#f6e27a]">Voir l&apos;équipe →</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </>
        ) : (
          <>
            {parEquipe && clubChoisi ? navEquipe(false) : blocPack}
            <div className="mt-8 flex flex-wrap items-center gap-2 text-xs">
              <span className="font-semibold text-muted">⭐ {pointsCommuns} points · Niveaux et coût d&apos;amélioration :</span>
              {NIVEAUX_CARTES.map(n => (
                <span key={n.nom} className="rounded-full bg-white/10 px-3 py-1 font-bold ring-1 ring-white/15">
                  {n.niveau} {n.nom}{n.niveau < 8 ? ` → ${COUTS_AMELIORATION[n.niveau]} pts` : ""}
                </span>
              ))}
            </div>
            <p className="mt-6 text-sm text-muted">👆 Touche une carte que tu possèdes : elle s&apos;agrandit en plein écran, touche-la encore pour la retourner, et améliore-la avec tes points communs à tous tes albums.</p>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {visibles.map(carte => (exemplaires[carte.id] ?? 0) > 0 ? (
                <button key={carte.id} type="button"
                  onClick={() => setFocusId(carte.id)}
                  aria-label={`Carte de ${carte.info?.nomComplet ?? carte.joueur}. Appuyer pour l'agrandir en plein écran.`}
                  className="cc-bloc block w-full cursor-pointer rounded-[1.1rem] text-left">
                  <CarteAlbum numero={carte.numero} joueur={carte.joueur} club={carte.club}
                    poste={carte.poste} photo={carte.photo} photoAction={carte.photoAction} photoContain={carte.photoContain}
                    exemplaires={exemplaires[carte.id]} info={carte.info} categorie={carte.categorie}
                    numeroMaillot={carte.numeroMaillot} niveauForce={niveaux[carte.id]} />
                </button>
              ) : (
                <CarteAlbum key={carte.id} numero={carte.numero} joueur={carte.joueur} club={carte.club}
                  poste={carte.poste} photo={carte.photo} photoAction={carte.photoAction} photoContain={carte.photoContain}
                  exemplaires={0} categorie={carte.categorie} numeroMaillot={carte.numeroMaillot} />
              ))}
            </div>
            {parEquipe && clubChoisi && navEquipe(true)}
          </>
        )}

        {carteFocus && (
          <FocusCarte carte={carteFocus} exemplaires={exemplaires[carteFocus.id] ?? 1} niveauForce={niveaux[carteFocus.id]}
            albumId={parEquipe && connecte ? album.id : undefined}
            soldePoints={parEquipe && connecte ? pointsCommuns : undefined}
            onAmeliore={(carteId, niveau, solde) => {
              setNiveaux(n => ({ ...n, [carteId]: niveau })); setPointsAlbum(solde); charger();
            }}
            onFermer={() => setFocusId(null)} />
        )}
      </main>
    </>
  );
}
