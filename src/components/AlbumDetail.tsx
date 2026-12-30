"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import Nav from "@/components/Nav";
import FeuilleInfo from "@/components/FeuilleInfo";
import { DetailPacks, IconeTrait, MonnaiesExplication } from "@/components/IconesTrait";
import DrapeauAlbum from "@/components/DrapeauAlbum";
import { ALBUMS } from "@/lib/albums";
import { COUTS_AMELIORATION, NIVEAUX_CARTES } from "@/lib/config-jeu";
import { couleursClub } from "@/lib/couleurs-clubs";
import CarteAlbum from "@/components/CarteAlbum";
import FocusCarte from "@/components/FocusCarte";
import type { CarteTiree } from "@/components/OuverturePackModele";
import OuverturePackModele from "@/components/OuverturePackModele";
import { mesAlbums, mesCoins, nouvelleCleIdempotence, ouvrirPacks } from "@/lib/store";
import SachetPack from "@/components/SachetPack";
import { QUANTITES_PACK, designPack, formatCoins, prixPackAlbum, type QuantitePack } from "@/lib/designs-pack";
import PackOffert from "@/components/PackOffert";

const sansAccents = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
type TriEquipes = "progression-desc" | "progression-asc" | "nom";
type FiltreCartes = "toutes" | "obtenues" | "manquantes";

// Album organisé en cases par équipe (demande Matteo 2026-12-22) : grille
// des clubs avec progression, clic -> page de l'équipe (effectif rangé,
// navigation équipe précédente/suivante, retour grille). Les albums Icônes
// et Coachs, sans clubs, affichent directement leurs cartes.
// Ergonomie 2026-12-29 : recherche + tri des équipes, 3 cartes par ligne
// sur mobile, filtres Toutes/Obtenues/Manquantes, compteur fixe, détail
// des packs identique partout, explications derrière le bouton « i ».
export default function AlbumPage({ id }: { id: string }) {
  const album = ALBUMS.find(a => a.id === id);
  const [exemplaires, setExemplaires] = useState<Record<string, number>>({});
  const [niveaux, setNiveaux] = useState<Record<string, number>>({});
  const [connecte, setConnecte] = useState<boolean | null>(null);
  const [packsRestants, setPacksRestants] = useState(0);
  const [packOffert, setPackOffert] = useState<{ offerts: number; bonus?: number; achetes?: number; prochainResetBoosters?: string | null; boostersParAlbum?: Record<string, { restants: number; parJour: number; prochainReset: string }> } | null>(null);
  const [packOuvert, setPackOuvert] = useState(0); // 0 fermé, sinon clé du pack affiché (API à la découpe seulement)
  const [soldeCoins, setSoldeCoins] = useState<number | null>(null);
  // Ouverture choisie : sachet de l'album (stock ou Coins) ou premium
  // commun, x1/x5/x10. Payante = confirmation du prix avant l'ouverture.
  type ChoixPack = { type: "album" | "premium"; quantite: QuantitePack; payerCoins: boolean };
  const [confirmation, setConfirmation] = useState<ChoixPack | null>(null);
  const [choixOuvert, setChoixOuvert] = useState<(ChoixPack & { cleIdempotence: string }) | null>(null);
  const [message, setMessage] = useState("");
  const [clubChoisi, setClubChoisi] = useState<string | null>(null);
  const [focusId, setFocusId] = useState<string | null>(null);
  const [pointsCommuns, setPointsAlbum] = useState(0);
  const [mission, setMission] = useState<{ faite: boolean; points: number } | null>(null);
  const [chargement, setChargement] = useState(true);
  const [recherche, setRecherche] = useState("");
  const [tri, setTri] = useState<TriEquipes>("progression-desc");
  const [filtre, setFiltre] = useState<FiltreCartes>("toutes");
  const carteFocus = focusId ? album?.cartes.find(c => c.id === focusId) : undefined;

  const charger = () => mesAlbums().then(d => {
    setExemplaires(d.exemplaires); setNiveaux(d.niveaux ?? {}); setConnecte(d.connecte); setPackOffert(d.packs ?? null);
    setPointsAlbum(d.pointsCommuns ?? 0); setMission(d.mission ?? null);
    setPacksRestants(d.packs ? (d.packs.boostersParAlbum?.[id]?.restants ?? 0) + (d.packs.offerts ?? 0) + (d.packs.bonus ?? 0) + (d.packs.achetes ?? 0) : 0);
  }).catch(() => {}).finally(() => setChargement(false));
  const chargerCoins = () => mesCoins()
    .then(d => { if (d.connecte !== false && typeof d.solde === "number") setSoldeCoins(d.solde); })
    .catch(() => {});
  useEffect(() => { charger(); chargerCoins(); }, []);

  if (!album || !album.actif) return <><Nav /><main className="p-8 text-muted">Album indisponible. <Link className="text-primary" href="/albums">Retour aux albums</Link></main></>;

  const clubs = [...new Set(album.cartes.map(c => c.club))];
  const parEquipe = !!album.boosters;
  const possedees = album.cartes.filter(c => exemplaires[c.id]).length;
  const pct = album.cartes.length ? Math.round(possedees / album.cartes.length * 100) : 0;
  const indexClub = clubChoisi ? clubs.indexOf(clubChoisi) : -1;
  const cartesVue = parEquipe && clubChoisi ? album.cartes.filter(c => c.club === clubChoisi) : album.cartes;
  const obtenuesVue = cartesVue.filter(c => exemplaires[c.id]).length;
  const visibles = cartesVue.filter(c =>
    filtre === "toutes" || (filtre === "obtenues" ? !!exemplaires[c.id] : !exemplaires[c.id]));

  const equipes = clubs.map(club => {
    const cartesClub = album.cartes.filter(c => c.club === club);
    const poss = cartesClub.filter(c => exemplaires[c.id]).length;
    return { club, total: cartesClub.length, poss, pct: cartesClub.length ? Math.round(poss / cartesClub.length * 100) : 0 };
  }).filter(e => sansAccents(e.club).includes(sansAccents(recherche.trim())))
    .sort((a, b) => tri === "nom" ? a.club.localeCompare(b.club, "fr")
      : tri === "progression-asc" ? a.pct - b.pct || a.club.localeCompare(b.club, "fr")
      : b.pct - a.pct || a.club.localeCompare(b.club, "fr"));

  function choisirClub(club: string | null) { setClubChoisi(club); setFiltre("toutes"); }

  // Modèle 2026-12-29/30 : on affiche d'abord le sachet fermé, POST
  // /api/packs n'est appelé qu'au moment de la découpe (onDecoupe).
  // Sachet d'album = uniquement les cartes de cet album ; premium =
  // toutes les cartes. x1 en stock (albums à boosters) ou x1/x5/x10 en
  // Coins après confirmation du prix ; débit à la découpe seulement.
  function lancerOuverture(choix: ChoixPack) {
    setMessage(""); setConfirmation(null);
    setChoixOuvert({ ...choix, cleIdempotence: nouvelleCleIdempotence() });
    setPackOuvert(k => k + 1);
  }
  function demanderOuverture(choix: ChoixPack) {
    // Ouverture payante : confirmation du prix d'abord, rien n'est débité.
    if (choix.payerCoins) { setMessage(""); setConfirmation(choix); }
    else lancerOuverture(choix);
  }
  async function decouper(): Promise<CarteTiree[]> {
    const choix = choixOuvert ?? { type: "album" as const, quantite: 1 as QuantitePack,
      payerCoins: false, cleIdempotence: nouvelleCleIdempotence() };
    try {
      const d = await ouvrirPacks({ type: choix.type,
        album: choix.type === "premium" ? undefined : album!.id,
        quantite: choix.quantite, payerCoins: choix.payerCoins,
        cleIdempotence: choix.cleIdempotence });
      if (typeof d.packsRestants === "number") setPacksRestants(d.packsRestants);
      setPackOffert(d.packs ?? packOffert);
      if (typeof d.soldePoints === "number") setPointsAlbum(d.soldePoints);
      const solde = d.soldeCoins ?? d.solde;
      if (typeof solde === "number") setSoldeCoins(solde);
      const cout = d.prixCoins ?? d.coutCoins ?? (choix.payerCoins ? prixPackAlbum(choix.type === "premium" ? "premium" : album!.id, choix.quantite) : 0);
      const gains = [
        cout ? `-${formatCoins(cout)} Coins` : "",
        d.pointsGagnes ? `+${d.pointsGagnes} Points de doublons` : "",
        d.missionPoints ? `+${d.missionPoints} Points de mission du jour` : "",
        ...(d.clubsCompletes ?? []).map((c: string) => `Club complété : ${c} (+200 Points)`),
      ].filter(Boolean);
      if (gains.length) setMessage(gains.join(" · "));
      charger(); chargerCoins();
      return d.cartes;
    } catch (e) { setMessage(e instanceof Error ? e.message : "Erreur."); throw e; }
  }

  const designAlbum = designPack(album.id);
  const designPremium = designPack("premium");
  const descriptionAlbum = parEquipe
    ? `5 cartes par pack, uniquement des joueurs ${album.nom} (${album.cartes.length} cartes · saison ${album.saison}).`
    : album.id === "icones"
      ? "5 cartes par pack, uniquement les légendes de l'album Icônes."
      : album.id === "stars-signees"
        ? "5 cartes par pack, uniquement les Stars signées à l'or de chaque club."
        : "5 cartes par pack, uniquement les entraîneurs de l'album Coachs.";
  const boutonsQuantites = (type: "album" | "premium") => (
    <div className="grid grid-cols-3 gap-2" role="group"
      aria-label={type === "premium" ? "Ouvrir des packs premium en Coins" : `Ouvrir des sachets ${album.nom} en Coins`}>
      {QUANTITES_PACK.map(q => {
        const prix = prixPackAlbum(type === "premium" ? "premium" : album.id, q);
        const insuffisant = soldeCoins !== null && soldeCoins < prix;
        return (
          <button key={q} type="button" disabled={insuffisant}
            onClick={() => demanderOuverture({ type, quantite: q, payerCoins: true })}
            aria-label={`Ouvrir ${q} pack${q > 1 ? "s" : ""} ${type === "premium" ? "premium" : album.nom} pour ${formatCoins(prix)} Coins`}
            className="cc-bouton min-h-11 rounded-2xl bg-surface-high px-2 py-2.5 text-center ring-1 ring-primary/40 disabled:opacity-40">
            <span className="block font-display text-base font-black">×{q}</span>
            <span className="flex items-center justify-center gap-1 text-[12px] font-bold text-[#f6e27a]">
              <IconeTrait nom="coin" taille={14} /> {formatCoins(prix)}
            </span>
            <span className="block text-[11px] text-muted">{q * 5} cartes</span>
          </button>
        );
      })}
    </div>
  );
  const prixConfirmation = confirmation
    ? prixPackAlbum(confirmation.type === "premium" ? "premium" : album.id, confirmation.quantite) : 0;
  const blocConfirmation = confirmation && (
    <div className="mt-4 rounded-2xl bg-black/35 p-4 ring-1 ring-[#d4af37]/60" role="alertdialog"
      aria-label="Confirmer l'ouverture payante">
      <p className="font-display font-bold">
        Ouvrir ×{confirmation.quantite} {confirmation.type === "premium" ? "Pack Premium (toutes les cartes)" : `sachet ${album.nom} (cartes de cet album uniquement)`}
        {" "}pour <span className="text-[#f6e27a]">{formatCoins(prixConfirmation)} Coins</span> ?
      </p>
      <p className="mt-1 text-sm text-muted">
        {confirmation.quantite * 5} cartes. Le débit a lieu à la découpe du sachet, pas avant.
        {soldeCoins !== null && <> Solde : {formatCoins(soldeCoins)} → {formatCoins(soldeCoins - prixConfirmation)} Coins.</>}
      </p>
      {soldeCoins !== null && soldeCoins < prixConfirmation && (
        <p className="mt-1 text-sm font-semibold text-red-400">Solde insuffisant : gagne des Coins en mini-jeux ou en duels, ou recharge à la boutique.</p>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" disabled={soldeCoins !== null && soldeCoins < prixConfirmation}
          onClick={() => lancerOuverture(confirmation)}
          className="cc-bouton min-h-11 rounded-full bg-primary px-6 py-2.5 font-semibold text-on-primary disabled:opacity-40">
          Confirmer — {formatCoins(prixConfirmation)} Coins
        </button>
        <button type="button" onClick={() => setConfirmation(null)}
          className="cc-bouton min-h-11 rounded-full bg-surface px-6 py-2.5 font-semibold ring-1 ring-white/20">
          Annuler
        </button>
      </div>
    </div>
  );

  const blocPack = (
    <div className="cc-bloc mt-6 rounded-[var(--radius-card)] bg-surface p-5 ring-1 ring-primary/40 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <IconeTrait nom="pack" taille={34} className="text-primary-bright" />
          <div>
            <h2 className="font-display text-2xl font-bold">Sachet {album.nom}</h2>
            <p className="text-sm text-muted">{descriptionAlbum}</p>
          </div>
        </div>
        <FeuilleInfo titre="Packs, chances et Points" libelle="Packs, chances de tirage, doublons et monnaies">
          <p><strong>Sachet {album.nom}</strong> : uniquement les cartes de cet album. <strong>Pack Premium</strong> : toutes les cartes de tous les albums actifs, plus cher.</p>
          {parEquipe && <p><strong>2 boosters quotidiens offerts</strong> pour cet album, ouverts en ×1 depuis ton stock. Les ouvertures en Coins se font en ×1, ×5 ou ×10, prix confirmé avant le débit (à la découpe).</p>}
          {!parEquipe && <p>Les ouvertures en Coins se font en ×1, ×5 ou ×10, prix confirmé avant le débit (à la découpe).</p>}
          <p>Animation spéciale réservée aux <strong>cartes rares</strong> (Icône, Star, Coach ou niveau Or noir et plus) : sans rare, le récap s&apos;affiche directement.</p>
          {parEquipe && <p>Chances par carte du booster : <strong>Icône 1 %</strong>, <strong>Star 6 %</strong>, <strong>Confirmé 18 %</strong>, Effectif 75 %. Première carte d&apos;un joueur : niveau 1 Bronze.</p>}
          <p>Doublon : <strong>+100/30/10/5 Points</strong> selon la catégorie (Icône/Star/Confirmé/Effectif), à dépenser pour améliorer tes cartes.</p>
          <MonnaiesExplication />
        </FeuilleInfo>
      </div>

      <div className="mt-4 flex gap-4">
        <div className="w-24 shrink-0 sm:w-32"><SachetPack design={designAlbum} /></div>
        <div className="min-w-0 flex-1">
          {connecte && parEquipe && packOffert && (
            <DetailPacks quotidiens={packOffert.boostersParAlbum?.[album.id]?.restants ?? 0}
              offerts={packOffert.offerts ?? 0} bonus={packOffert.bonus ?? 0} achetes={packOffert.achetes ?? 0}
              libelleQuotidiens="quotidiens (cet album)" />
          )}
          {connecte && (
            <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold">
              <span className="flex items-center gap-1.5 text-[#f6e27a]">
                <IconeTrait nom="coin" taille={16} /> {soldeCoins === null ? "…" : formatCoins(soldeCoins)} Coins
              </span>
              <span className="flex items-center gap-1.5 text-[#f6e27a]">
                <IconeTrait nom="etoile" taille={16} /> {pointsCommuns} Points
              </span>
              {parEquipe && mission && (mission.faite
                ? <span className="inline-flex items-center gap-1"><IconeTrait nom="coche" taille={15} /> Mission du jour faite (+10 Points)</span>
                : <span className="inline-flex items-center gap-1"><IconeTrait nom="cible" taille={15} /> Mission : ouvre un booster (+{mission.points} Points)</span>)}
            </p>
          )}
          {connecte === false && (
            <Link href="/inscription" className="cc-bouton mt-2 inline-flex min-h-11 items-center rounded-full bg-primary px-6 py-2.5 font-semibold text-on-primary">
              Créer un compte pour ouvrir des packs
            </Link>
          )}
        </div>
      </div>

      {connecte && (
        <>
          {parEquipe && (
            <button type="button" disabled={packsRestants <= 0}
              onClick={() => demanderOuverture({ type: "album", quantite: 1, payerCoins: false })}
              className="cc-bouton mt-4 min-h-11 w-full rounded-full bg-primary px-8 py-3 font-semibold text-on-primary disabled:opacity-40 sm:w-auto">
              Ouvrir ×1 — stock ({packsRestants} disponible{packsRestants > 1 ? "s" : ""})
            </button>
          )}
          <p className="mt-4 text-sm font-bold">Ouvrir en Coins — sachet {album.nom}</p>
          <div className="mt-2">{boutonsQuantites("album")}</div>

          <div className="mt-5 flex gap-4 border-t border-white/10 pt-5">
            <div className="w-20 shrink-0 sm:w-24"><SachetPack design={designPremium} /></div>
            <div className="min-w-0 flex-1">
              <h3 className="font-display text-lg font-bold">Pack Premium</h3>
              <p className="text-sm text-muted">Le pack commun : toutes les cartes de tous les albums actifs, 5 cartes par pack.</p>
              <div className="mt-2">{boutonsQuantites("premium")}</div>
            </div>
          </div>
          {blocConfirmation}
        </>
      )}
      {connecte && parEquipe && packOffert && <PackOffert offerts={packOffert.boostersParAlbum?.[album.id]?.restants ?? 0} prochain={packOffert.prochainResetBoosters ?? null} onPret={charger} />}
      {message && <p className={`mt-3 text-sm font-semibold ${message.startsWith("+") || message.startsWith("-") || message.startsWith("Club") ? "text-primary-bright" : "text-red-400"}`}>{message}</p>}
    </div>
  );

  const navEquipe = (bas: boolean) => (
    <div className={`${bas ? "mt-8" : "mt-6"} flex flex-wrap items-center justify-between gap-3`}>
      <button onClick={() => choisirClub(null)}
        className="cc-bouton min-h-11 rounded-full bg-surface px-5 py-2.5 text-sm font-semibold ring-1 ring-white/15">
        ← Toutes les équipes
      </button>
      {!bas && <h2 className="font-display text-3xl font-black">{clubChoisi}</h2>}
      <div className="flex gap-2">
        <button disabled={indexClub <= 0} onClick={() => choisirClub(clubs[indexClub - 1])}
          className="cc-bouton min-h-11 rounded-full bg-surface px-4 py-2.5 text-sm font-semibold ring-1 ring-white/15 disabled:opacity-35">
          ← {bas ? (clubs[indexClub - 1] ?? "") : "Précédente"}
        </button>
        <button disabled={indexClub >= clubs.length - 1} onClick={() => choisirClub(clubs[indexClub + 1])}
          className="cc-bouton min-h-11 rounded-full bg-surface px-4 py-2.5 text-sm font-semibold ring-1 ring-white/15 disabled:opacity-35">
          {bas ? (clubs[indexClub + 1] ?? "") : "Suivante"} →
        </button>
      </div>
    </div>
  );

  // Compteur fixe + filtres : reste visible pendant le défilement des cartes.
  const barreCartes = (
    <div className="sticky top-[calc(66px+env(safe-area-inset-top))] z-10 mt-6 rounded-[var(--radius-card)] bg-[#14111d] p-3 shadow-lg ring-1 ring-white/15 lg:top-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-2 text-sm font-semibold" aria-live="polite">
          <IconeTrait nom="cartes" taille={18} className="text-primary-bright" />
          {clubChoisi ?? album.nom} : {obtenuesVue} / {cartesVue.length} obtenues
          <span className="text-muted">· {cartesVue.length - obtenuesVue} manquantes</span>
        </p>
        {parEquipe && connecte && (
          <span className="flex items-center gap-2">
            <span className="flex items-center gap-1 text-sm font-semibold text-[#f6e27a]">
              <IconeTrait nom="etoile" taille={16} /> {pointsCommuns} Points
            </span>
            <FeuilleInfo titre="Niveaux et amélioration" libelle="Niveaux des cartes et coûts d'amélioration">
              <p>Touche une carte obtenue : elle s&apos;agrandit en plein écran, touche-la encore pour la retourner, et améliore-la avec tes Points, un niveau à la fois.</p>
              <ul className="grid gap-1.5">
                {NIVEAUX_CARTES.map(n => (
                  <li key={n.nom} className="flex items-center justify-between gap-3 rounded-xl bg-white/5 px-3 py-2">
                    <span><strong>{n.niveau}. {n.nom}</strong></span>
                    <span className="text-muted">{n.niveau < 8 ? `amélioration : ${COUTS_AMELIORATION[n.niveau]} Points` : "niveau maximum"}</span>
                  </li>
                ))}
              </ul>
              <MonnaiesExplication />
            </FeuilleInfo>
          </span>
        )}
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10" aria-hidden>
        <div className="h-full origin-left bg-primary transition-transform"
          style={{ transform: `scaleX(${cartesVue.length ? obtenuesVue / cartesVue.length : 0})` }} />
      </div>
      <div className="mt-3 grid grid-cols-3 gap-1 rounded-full bg-white/5 p-1 ring-1 ring-white/10" role="group" aria-label="Filtrer les cartes">
        {([["toutes", `Toutes (${cartesVue.length})`], ["obtenues", `Obtenues (${obtenuesVue})`], ["manquantes", `Manquantes (${cartesVue.length - obtenuesVue})`]] as [FiltreCartes, string][]).map(([valeur, libelle]) => (
          <button key={valeur} type="button" onClick={() => setFiltre(valeur)} aria-pressed={filtre === valeur}
            className={`min-h-11 rounded-full px-2 text-sm font-semibold transition ${filtre === valeur ? "bg-primary text-on-primary" : "text-muted hover:text-foreground"}`}>
            {libelle}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <>
      <Nav />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <Link href="/albums" className="inline-flex min-h-11 items-center text-sm font-semibold text-primary">← Tous les albums</Link>
        <h1 className="mt-1 flex items-center gap-3 font-display text-4xl font-black">
          <DrapeauAlbum id={album.id} nom={album.nom} grise={!album.actif} />
          {album.nom}
        </h1>
        {chargement ? (
          <div aria-label="Chargement de l'album">
            <div className="cc-squelette mt-4 h-5 w-56 rounded-full" />
            <div className="cc-squelette mt-3 h-3 rounded-full" />
            <div className="cc-squelette mt-6 h-52 rounded-[var(--radius-card)]" />
            <div className="mt-6 grid grid-cols-3 gap-2 sm:grid-cols-3 lg:grid-cols-4">
              {[0, 1, 2, 3, 4, 5].map(i => <div key={i} className="cc-squelette aspect-[3/4.2] rounded-[1.1rem]" />)}
            </div>
          </div>
        ) : (
        <>
        <p className="mt-2 text-muted">
          {possedees} / {album.cartes.length} cartes · {pct} % complété{parEquipe ? ` · ${clubs.length} équipes` : ""}
        </p>
        <div className="mt-3 h-3 overflow-hidden rounded-full bg-white/10">
          <div className="h-full origin-left bg-primary transition-transform" style={{ transform: `scaleX(${pct / 100})` }} />
        </div>

        {packOuvert > 0 && choixOuvert && (
          <OuverturePackModele key={packOuvert}
            albumNom={choixOuvert.type === "premium" ? "Pack Premium" : album.nom}
            albumId={choixOuvert.type === "premium" ? "premium" : album.id}
            quantite={choixOuvert.quantite} onDecoupe={decouper}
            onFermer={() => setPackOuvert(0)}
            onAutrePack={!choixOuvert.payerCoins
              ? (packsRestants > 0 ? () => lancerOuverture({ type: "album", quantite: 1, payerCoins: false }) : undefined)
              : () => { const c = choixOuvert!; setPackOuvert(0);
                  setConfirmation({ type: c.type, quantite: c.quantite, payerCoins: true }); }} />
        )}

        {parEquipe && !clubChoisi ? (
          <>
            {blocPack}
            <h2 className="mt-10 font-display text-2xl font-black">Les équipes</h2>
            <div className="mt-3 flex flex-col gap-2 sm:flex-row">
              <label className="relative flex-1">
                <span className="sr-only">Rechercher une équipe</span>
                <IconeTrait nom="recherche" taille={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
                <input type="search" value={recherche} onChange={e => setRecherche(e.target.value)}
                  placeholder="Rechercher une équipe…" autoComplete="off"
                  className="min-h-11 w-full rounded-full bg-surface py-2.5 pl-11 pr-4 text-base ring-1 ring-white/15 outline-none placeholder:text-muted focus:ring-primary/70" />
              </label>
              <label className="flex items-center gap-2 text-sm text-muted">
                <span className="shrink-0 font-semibold">Trier</span>
                <select value={tri} onChange={e => setTri(e.target.value as TriEquipes)} aria-label="Trier les équipes"
                  className="min-h-11 flex-1 rounded-full bg-surface px-4 py-2.5 text-base font-semibold text-foreground ring-1 ring-white/15 outline-none focus:ring-primary/70 sm:flex-none">
                  <option value="progression-desc">Progression : plus avancées</option>
                  <option value="progression-asc">Progression : moins avancées</option>
                  <option value="nom">Nom A → Z</option>
                </select>
              </label>
            </div>
            {equipes.length === 0 ? (
              <div className="mt-6 rounded-[var(--radius-card)] bg-surface p-6 text-center ring-1 ring-white/10">
                <p className="text-muted">Aucune équipe ne correspond à « {recherche} ».</p>
                <button type="button" onClick={() => setRecherche("")}
                  className="cc-bouton mt-3 min-h-11 rounded-full bg-surface px-5 py-2.5 text-sm font-semibold ring-1 ring-white/20">
                  Effacer la recherche
                </button>
              </div>
            ) : (
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {equipes.map(({ club, total, poss, pct: pctClub }) => {
                const cc = couleursClub(club);
                return (
                  <button key={club} onClick={() => choisirClub(club)}
                    className="cc-bloc min-h-11 overflow-hidden rounded-[var(--radius-card)] text-left ring-1 ring-white/10"
                    style={{ background: cc.fond }}>
                    <div className="p-4">
                      <span aria-hidden className="block h-1.5 w-10 rounded-full" style={{ background: `linear-gradient(90deg, ${cc.accent}, ${cc.accent2})` }} />
                      <h3 className="mt-3 font-display text-lg font-black leading-tight text-white drop-shadow">{club}</h3>
                      <p className="mt-1 text-sm font-semibold text-white/85">{poss} / {total} cartes · {pctClub} %</p>
                      <div className="mt-3 h-2 overflow-hidden rounded-full bg-black/45">
                        <div className="h-full origin-left bg-[#d4af37] transition-transform" style={{ transform: `scaleX(${pctClub / 100})` }} />
                      </div>
                      <p className="mt-3 font-label text-[11px] font-bold uppercase tracking-[0.2em] text-[#f6e27a]">Voir l&apos;équipe →</p>
                    </div>
                  </button>
                );
              })}
            </div>
            )}
          </>
        ) : (
          <>
            {parEquipe && clubChoisi ? navEquipe(false) : blocPack}
            {barreCartes}
            <p className="mt-4 text-sm text-muted">Touche une carte obtenue pour l&apos;agrandir, la retourner et l&apos;améliorer.</p>
            {visibles.length === 0 ? (
              <p className="mt-6 rounded-[var(--radius-card)] bg-surface p-6 text-center text-muted ring-1 ring-white/10">
                {filtre === "obtenues" ? "Aucune carte obtenue ici pour l'instant : ouvre un booster !" : "Aucune carte manquante : c'est complet, bravo !"}
              </p>
            ) : (
            <div className="mt-3 grid grid-cols-3 gap-2 sm:gap-3 lg:grid-cols-4">
              {visibles.map(carte => (exemplaires[carte.id] ?? 0) > 0 ? (
                <button key={carte.id} type="button"
                  onClick={() => setFocusId(carte.id)}
                  aria-label={`Carte de ${carte.info?.nomComplet ?? carte.joueur}. Appuyer pour l'agrandir en plein écran.`}
                  className="cc-bloc block min-h-11 w-full cursor-pointer rounded-[1.1rem] text-left">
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
            )}
            {parEquipe && clubChoisi && navEquipe(true)}
          </>
        )}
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
