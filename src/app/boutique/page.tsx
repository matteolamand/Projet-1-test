"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Nav from "@/components/Nav";
import FeuilleInfo from "@/components/FeuilleInfo";
import { DetailPacks, IconeTrait, MonnaiesExplication } from "@/components/IconesTrait";
import { acheterCoins, mesCoins, nouvelleCleIdempotence, ouvrirPacks, session } from "@/lib/store";
import SachetPack from "@/components/SachetPack";
import OuverturePackModele, { type CarteTiree } from "@/components/OuverturePackModele";
import { ALBUMS } from "@/lib/albums";
import { PRIX_PACK_ALBUM, QUANTITES_PACK, designPack, formatCoins, prixPack, type QuantitePack } from "@/lib/designs-pack";
import { OFFRES_COINS, prixFormate } from "@/lib/offres-coins";
import PackOffert from "@/components/PackOffert";

interface Transaction { montant: number; libelle: string; date: string }
interface Packs { quotidiens?: number; offerts?: number; bonus?: number; achetes?: number; prochainPackOffert?: string | null }

export default function Boutique() {
  const [solde, setSolde] = useState<number | null>(null);
  const [prixPackServeur, setPrixPackServeur] = useState(PRIX_PACK_ALBUM[1]);
  const [packs, setPacks] = useState<Packs | null>(null);
  const [historique, setHistorique] = useState<Transaction[]>([]);
  const [message, setMessage] = useState("");
  const [erreur, setErreur] = useState("");
  const [paiement, setPaiement] = useState<"absent" | "test" | "live">("absent");
  const [retourPaiement, setRetourPaiement] = useState<"succes" | "annule" | null>(null);
  const [offreEnCours, setOffreEnCours] = useState<string | null>(null);
  const [chargement, setChargement] = useState(true);
  // Ouverture directe en Coins : premium commun ou sachet d'album,
  // x1/x5/x10, prix confirmé avant l'ouverture (débit à la découpe).
  type ChoixPack = { type: "album" | "premium"; albumId: string; albumNom: string; quantite: QuantitePack };
  const [confirmation, setConfirmation] = useState<ChoixPack | null>(null);
  const [packOuvert, setPackOuvert] = useState(0);
  const [choixOuvert, setChoixOuvert] = useState<(ChoixPack & { cleIdempotence: string }) | null>(null);
  const confirmationRef = useRef<HTMLDivElement>(null);
  const connecte = typeof window !== "undefined" && !!session();

  function charger() {
    mesCoins().then(d => { setSolde(d.solde); setPrixPackServeur(d.prixPack ?? PRIX_PACK_ALBUM[1]); setHistorique(d.historique ?? []); setPacks(d.packs ?? null); setPaiement(d.paiement ?? "absent"); })
      .catch(() => {}).finally(() => setChargement(false));
  }
  useEffect(() => {
    charger();
    const retour = new URLSearchParams(window.location.search).get("paiement");
    if (retour === "succes" || retour === "annule") {
      setRetourPaiement(retour);
      window.history.replaceState(null, "", "/boutique");
      // Le webhook Stripe crédite les Coins de façon asynchrone : on rafraîchit le solde.
      if (retour === "succes") { setTimeout(charger, 2000); setTimeout(charger, 5000); }
    }
  }, []);

  async function recharger(offreId: string) {
    setErreur(""); setOffreEnCours(offreId);
    try {
      const d = await acheterCoins(offreId);
      window.location.href = d.url;
    } catch (e) {
      setErreur(e instanceof Error ? e.message : "Erreur.");
      setOffreEnCours(null);
    }
  }

  function demanderOuverture(choix: ChoixPack) {
    setErreur(""); setMessage(""); setConfirmation(choix);
    requestAnimationFrame(() => confirmationRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }));
  }
  function lancerOuverture(choix: ChoixPack) {
    setConfirmation(null);
    setChoixOuvert({ ...choix, cleIdempotence: nouvelleCleIdempotence() });
    setPackOuvert(k => k + 1);
  }
  async function decouper(): Promise<CarteTiree[]> {
    const choix = choixOuvert!;
    try {
      const d = await ouvrirPacks({ type: choix.type,
        album: choix.type === "premium" ? undefined : choix.albumId,
        quantite: choix.quantite, payerCoins: true,
        cleIdempotence: choix.cleIdempotence });
      const soldeApres = d.soldeCoins ?? d.solde;
      if (typeof soldeApres === "number") setSolde(soldeApres);
      if (d.packs) setPacks(d.packs);
      const cout = d.prixCoins ?? d.coutCoins ?? prixPack(choix.type === "premium", choix.quantite);
      setMessage(`-${formatCoins(cout)} Coins · ${choix.quantite * 5} cartes ajoutées à ta collection.`);
      charger();
      return d.cartes;
    } catch (e) { setErreur(e instanceof Error ? e.message : "Erreur."); throw e; }
  }
  const boutonsQuantites = (type: "album" | "premium", albumId: string, albumNom: string) => (
    <div className="grid grid-cols-3 gap-2" role="group"
      aria-label={type === "premium" ? "Ouvrir des packs premium" : `Ouvrir des sachets ${albumNom}`}>
      {QUANTITES_PACK.map(q => {
        const prix = prixPack(type === "premium", q);
        return (
          <button key={q} type="button" disabled={solde !== null && solde < prix}
            onClick={() => demanderOuverture({ type, albumId, albumNom, quantite: q })}
            aria-label={`Ouvrir ${q} pack${q > 1 ? "s" : ""} ${type === "premium" ? "premium" : albumNom} pour ${formatCoins(prix)} Coins`}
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
  const prixConfirmation = confirmation ? prixPack(confirmation.type === "premium", confirmation.quantite) : 0;
  const albumsActifs = ALBUMS.filter(a => a.actif && a.cartes.length > 0);

  return (
    <>
      <Nav />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8">
        <p className="font-label text-xs uppercase tracking-[0.3em] text-primary">Coin boutique</p>
        <div className="mt-2 flex items-center gap-3">
          <h1 className="flex items-center gap-3 font-display text-4xl font-black">
            <IconeTrait nom="boutique" taille={34} className="text-primary-bright" />
            Boutique
          </h1>
          <FeuilleInfo titre="Coins, Points et Score" libelle="À quoi servent les Coins, les Points et le Score">
            <MonnaiesExplication />
            <p>Chaque <strong>sachet d&apos;album</strong> ne contient que les cartes de son album ; le <strong>Pack Premium</strong> commun contient toutes les cartes de tous les albums actifs. Ouvertures en Coins en ×1, ×5 ou ×10, prix confirmé avant le débit (à la découpe du sachet). Les boosters <strong>quotidiens</strong> offerts s&apos;ouvrent en ×1 depuis le stock, dans leur album.</p>
          </FeuilleInfo>
        </div>
        <p className="mt-2 flex flex-wrap items-center gap-1.5 text-muted">
          Les <strong className="inline-flex items-center gap-1 text-foreground"><IconeTrait nom="coin" taille={18} className="text-primary-bright" /> Coins</strong>
          s&apos;échangent contre des packs ouverts directement ici : sachet d&apos;album ou Pack Premium toutes cartes.
        </p>

        {!connecte ? (
          <div className="mt-8 rounded-[var(--radius-card)] bg-surface p-10 text-center ring-1 ring-white/10">
            <IconeTrait nom="coin" taille={48} className="mx-auto text-primary-bright" />
            <p className="mt-3 font-display text-xl font-bold">500 Coins offerts à l&apos;inscription</p>
            <Link href="/inscription" className="cc-bouton mt-5 inline-flex min-h-11 items-center rounded-full bg-primary px-8 py-3 font-semibold text-on-primary">
              Créer un compte
            </Link>
          </div>
        ) : chargement ? (
          <div aria-label="Chargement de la boutique">
            <div className="cc-squelette mt-6 h-36 rounded-[var(--radius-card)]" />
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {[0, 1, 2].map(i => <div key={i} className="cc-squelette h-44 rounded-[var(--radius-card)]" />)}
            </div>
          </div>
        ) : (
          <>
            <section className="cc-bloc mt-6 grid gap-5 rounded-[var(--radius-card)] bg-surface p-6 ring-1 ring-primary/40 sm:grid-cols-2">
              <div>
                <p className="text-sm text-muted">Ton solde</p>
                <p className="flex items-center gap-2 font-display text-4xl font-black">
                  <IconeTrait nom="coin" taille={34} className="text-primary-bright" />
                  {solde ?? "…"} <span className="text-lg text-muted">Coins</span>
                </p>
                <p className="mt-1 text-sm text-muted">À échanger contre des packs ci-dessous.</p>
              </div>
              {packs && (
                <div>
                  <DetailPacks quotidiens={packs.quotidiens ?? 0} offerts={packs.offerts ?? 0}
                    bonus={packs.bonus ?? 0} achetes={packs.achetes ?? 0}
                    libelleQuotidiens="quotidiens (tous albums)" />
                  <PackOffert compact offerts={packs.offerts ?? 0} prochain={packs.prochainPackOffert ?? null} onPret={charger} />
                </div>
              )}
            </section>

            {retourPaiement === "succes" && (
              <p className="mt-4 flex items-center gap-2 rounded-xl bg-primary/15 p-4 font-semibold text-primary-bright">
                <IconeTrait nom="coche" taille={20} />
                Paiement confirmé ! Tes Coins arrivent sur ton solde dans quelques secondes.
              </p>
            )}
            {retourPaiement === "annule" && (
              <p className="mt-4 rounded-xl bg-surface p-4 text-muted ring-1 ring-white/10">
                Paiement annulé, aucun montant n&apos;a été débité. Tes Coins gagnés en jouant sont toujours là.
              </p>
            )}

            <h2 className="mt-10 flex items-center gap-2.5 font-display text-2xl font-bold">
              <IconeTrait nom="pack" taille={26} className="text-primary-bright" />
              Ouvrir des packs en Coins
            </h2>
            <p className="mt-1 text-sm text-muted">5 cartes par pack, ouverture directe après confirmation du prix. Animation spéciale réservée aux cartes rares.</p>

            {confirmation && (
              <div ref={confirmationRef} className="mt-4 rounded-[var(--radius-card)] bg-surface p-5 ring-1 ring-[#d4af37]/60"
                role="alertdialog" aria-label="Confirmer l'ouverture payante">
                <p className="font-display text-lg font-bold">
                  Ouvrir ×{confirmation.quantite} {confirmation.type === "premium" ? "Pack Premium (toutes les cartes)" : `sachet ${confirmation.albumNom} (cartes de cet album uniquement)`}
                  {" "}pour <span className="text-[#f6e27a]">{formatCoins(prixConfirmation)} Coins</span> ?
                </p>
                <p className="mt-1 text-sm text-muted">
                  {confirmation.quantite * 5} cartes. Le débit a lieu à la découpe du sachet, pas avant.
                  {solde !== null && <> Solde : {formatCoins(solde)} → {formatCoins(solde - prixConfirmation)} Coins.</>}
                </p>
                {solde !== null && solde < prixConfirmation && (
                  <p className="mt-1 text-sm font-semibold text-red-400">Solde insuffisant pour cette ouverture.</p>
                )}
                <div className="mt-3 flex flex-wrap gap-2">
                  <button type="button" disabled={solde !== null && solde < prixConfirmation}
                    onClick={() => lancerOuverture(confirmation)}
                    className="cc-bouton min-h-11 rounded-full bg-primary px-6 py-2.5 font-semibold text-on-primary disabled:opacity-40">
                    Confirmer — {formatCoins(prixConfirmation)} Coins
                  </button>
                  <button type="button" onClick={() => setConfirmation(null)}
                    className="cc-bouton min-h-11 rounded-full bg-surface-high px-6 py-2.5 font-semibold ring-1 ring-white/20">
                    Annuler
                  </button>
                </div>
              </div>
            )}

            {/* Pack Premium commun, en premier */}
            <section aria-label="Pack Premium" className="cc-bloc mt-4 flex gap-4 rounded-[var(--radius-card)] bg-surface p-5 ring-1 ring-[#d4af37]/60">
              <div className="w-24 shrink-0 sm:w-32"><SachetPack design={designPack("premium")} /></div>
              <div className="min-w-0 flex-1">
                <h3 className="font-display text-xl font-black">Pack Premium</h3>
                <p className="mt-0.5 text-sm text-muted">Le pack commun noir et or : toutes les cartes de tous les albums actifs.</p>
                <div className="mt-3">{boutonsQuantites("premium", "premium", "Pack Premium")}</div>
              </div>
            </section>

            {/* Sachets par album : uniquement les cartes de l'album */}
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {albumsActifs.map(album => (
                <section key={album.id} aria-label={`Sachet ${album.nom}`}
                  className="cc-bloc flex gap-4 rounded-[var(--radius-card)] bg-surface p-5 ring-1 ring-white/10">
                  <div className="w-20 shrink-0 sm:w-24"><SachetPack design={designPack(album.id)} /></div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display text-lg font-bold leading-tight">{album.nom}</h3>
                    <p className="mt-0.5 text-[12px] text-muted">Uniquement les {album.cartes.length} cartes de cet album.</p>
                    <div className="mt-2.5">{boutonsQuantites("album", album.id, album.nom)}</div>
                    <Link href={`/albums/${album.id}`}
                      className="mt-1 inline-flex min-h-11 items-center text-sm font-semibold text-primary">
                      Voir l&apos;album →
                    </Link>
                  </div>
                </section>
              ))}
            </div>
            {message && (
              <p className="mt-4 flex flex-wrap items-center gap-2 rounded-xl bg-primary/15 p-4 font-semibold text-primary-bright">
                <IconeTrait nom="coche" taille={20} />
                {message}
                <Link href="/albums" className="inline-flex min-h-11 items-center underline">Voir mes albums →</Link>
              </p>
            )}
            {erreur && <p className="mt-4 text-sm text-red-400">{erreur}</p>}
            <p className="mt-2 flex flex-wrap items-center gap-x-1.5 text-sm text-muted">
              Pas assez de Coins ?
              <Link href="/jeu" className="inline-flex min-h-11 items-center font-semibold text-primary">Joue aux mini-jeux</Link>
              ou
              <Link href="/duels" className="inline-flex min-h-11 items-center font-semibold text-primary">gagne un duel</Link>
              pour en remporter.
            </p>

            <h2 className="mt-10 flex items-center gap-2.5 font-display text-2xl font-bold">
              <IconeTrait nom="coin" taille={26} className="text-primary-bright" />
              Recharger en Coins
            </h2>
            {paiement !== "live" && (
              <p className="mt-2 inline-block rounded-full bg-primary/15 px-3 py-1 font-label text-xs font-bold text-primary-bright">
                MODE TEST — aucun paiement réel
              </p>
            )}
            <p className="mt-2 text-sm text-muted">
              {paiement === "absent"
                ? "Le paiement arrive très bientôt. En attendant, les Coins se gagnent en jouant."
                : paiement === "test"
                  ? "Paiement sécurisé par Stripe, en mode test pour l'instant : utilise une carte de test, aucun vrai euro ne bouge."
                  : "Paiement sécurisé par Stripe. Les Coins sont crédités dès la confirmation du paiement."}
            </p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {OFFRES_COINS.map(o => (
                <div key={o.id} className="cc-bloc rounded-[var(--radius-card)] bg-surface p-6 text-center ring-1 ring-white/10">
                  <IconeTrait nom="coin" taille={40} className="mx-auto text-primary-bright" />
                  <p className="mt-2 font-display text-xl font-bold">{o.coins.toLocaleString("fr-FR")} Coins</p>
                  <p className="mt-1 text-sm text-muted">= {Math.floor(o.coins / prixPackServeur)} packs</p>
                  <button onClick={() => recharger(o.id)} disabled={paiement === "absent" || offreEnCours !== null}
                    className="cc-bouton mt-4 min-h-11 w-full rounded-full bg-surface-high px-5 py-3 font-semibold text-primary-bright ring-1 ring-primary/50 disabled:opacity-40">
                    {paiement === "absent" ? "Paiement bientôt disponible"
                      : offreEnCours === o.id ? "Redirection…"
                      : `Acheter — ${prixFormate(o.prixCentimes)}`}
                  </button>
                </div>
              ))}
            </div>

            {historique.length > 0 && (
              <>
                <h2 className="mt-10 font-display text-2xl font-bold">Historique récent</h2>
                <ul className="mt-4 divide-y divide-white/5 rounded-[var(--radius-card)] bg-surface px-6 ring-1 ring-white/10">
                  {historique.map((t, i) => (
                    <li key={i} className="flex min-h-11 items-center justify-between gap-3 py-3 text-sm">
                      <span>{t.libelle}
                        <span className="block text-xs text-muted">{new Date(t.date).toLocaleString("fr-FR")}</span>
                      </span>
                      <span className={`flex shrink-0 items-center gap-1.5 font-bold ${t.montant >= 0 ? "text-primary-bright" : "text-red-400"}`}>
                        {t.montant >= 0 ? "+" : ""}{t.montant}
                        <IconeTrait nom="coin" taille={16} />
                        <span className="sr-only">Coins</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </>
        )}
      </main>
      {packOuvert > 0 && choixOuvert && (
        <OuverturePackModele key={packOuvert}
          albumNom={choixOuvert.type === "premium" ? "Pack Premium" : choixOuvert.albumNom}
          albumId={choixOuvert.type === "premium" ? "premium" : choixOuvert.albumId}
          quantite={choixOuvert.quantite} onDecoupe={decouper}
          onFermer={() => setPackOuvert(0)}
          onAutrePack={() => { const c = choixOuvert!; setPackOuvert(0);
            demanderOuverture({ type: c.type, albumId: c.albumId, albumNom: c.albumNom, quantite: c.quantite }); }} />
      )}
    </>
  );
}
