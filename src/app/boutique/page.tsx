"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import Nav from "@/components/Nav";
import FeuilleInfo from "@/components/FeuilleInfo";
import { DetailPacks, IconeTrait, MonnaiesExplication } from "@/components/IconesTrait";
import { acheterCoins, acheterPackCoins, mesCoins, session } from "@/lib/store";
import { OFFRES_COINS, prixFormate } from "@/lib/offres-coins";
import PackOffert from "@/components/PackOffert";

interface Transaction { montant: number; libelle: string; date: string }
interface Packs { quotidiens?: number; offerts?: number; bonus?: number; achetes?: number; prochainPackOffert?: string | null }

export default function Boutique() {
  const [solde, setSolde] = useState<number | null>(null);
  const [prixPack, setPrixPack] = useState(200);
  const [packs, setPacks] = useState<Packs | null>(null);
  const [historique, setHistorique] = useState<Transaction[]>([]);
  const [message, setMessage] = useState("");
  const [erreur, setErreur] = useState("");
  const [achat, setAchat] = useState(false);
  const [paiement, setPaiement] = useState<"absent" | "test" | "live">("absent");
  const [retourPaiement, setRetourPaiement] = useState<"succes" | "annule" | null>(null);
  const [offreEnCours, setOffreEnCours] = useState<string | null>(null);
  const [chargement, setChargement] = useState(true);
  const connecte = typeof window !== "undefined" && !!session();

  function charger() {
    mesCoins().then(d => { setSolde(d.solde); setPrixPack(d.prixPack); setHistorique(d.historique ?? []); setPacks(d.packs ?? null); setPaiement(d.paiement ?? "absent"); })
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

  async function acheter(quantite: number) {
    setErreur(""); setMessage(""); setAchat(true);
    try {
      const d = await acheterPackCoins(quantite);
      setSolde(d.solde); setPacks(d.packs);
      setMessage(`${quantite} pack${quantite > 1 ? "s" : ""} Ligue des champions ajouté${quantite > 1 ? "s" : ""} à ton stock ! Ouvre-les dans ton album.`);
      charger();
    } catch (e) { setErreur(e instanceof Error ? e.message : "Erreur."); }
    finally { setAchat(false); }
  }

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
            <p>Les packs <strong>quotidiens</strong> s&apos;ouvrent dans leur album (2 par jour et par album). Les packs <strong>offerts, bonus et achetés</strong> s&apos;ouvrent dans n&apos;importe quel album à boosters, après les quotidiens.</p>
          </FeuilleInfo>
        </div>
        <p className="mt-2 flex flex-wrap items-center gap-1.5 text-muted">
          Les <strong className="inline-flex items-center gap-1 text-foreground"><IconeTrait nom="coin" taille={18} className="text-primary-bright" /> Coins</strong>
          s&apos;échangent contre des packs pour compléter tes albums.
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
              Packs Ligue des champions
            </h2>
            <p className="mt-1 text-sm text-muted">5 cartes par pack. Les packs achetés ne périment pas.</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              {[1, 5, 10].map(q => (
                <div key={q} className="cc-bloc rounded-[var(--radius-card)] bg-surface p-6 text-center ring-1 ring-white/10">
                  <IconeTrait nom="pack" taille={40} className="mx-auto text-primary-bright" />
                  <p className="mt-2 font-display text-xl font-bold">{q} pack{q > 1 ? "s" : ""}</p>
                  <p className="mt-1 flex items-center justify-center gap-1.5 font-semibold text-primary-bright">
                    <IconeTrait nom="coin" taille={18} /> {prixPack * q} Coins
                  </p>
                  <button onClick={() => acheter(q)} disabled={achat || (solde !== null && solde < prixPack * q)}
                    className="cc-bouton mt-4 min-h-11 w-full rounded-full bg-primary px-5 py-3 font-semibold text-on-primary disabled:opacity-40">
                    Acheter
                  </button>
                </div>
              ))}
            </div>
            {message && (
              <p className="mt-4 flex flex-wrap items-center gap-2 rounded-xl bg-primary/15 p-4 font-semibold text-primary-bright">
                <IconeTrait nom="coche" taille={20} />
                {message}
                <Link href="/albums/ligue-des-champions" className="inline-flex min-h-11 items-center underline">Ouvrir mes packs →</Link>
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
                  <p className="mt-1 text-sm text-muted">= {Math.floor(o.coins / prixPack)} packs</p>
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
    </>
  );
}
