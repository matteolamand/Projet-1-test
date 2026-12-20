"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import Nav from "@/components/Nav";
import { acheterCoins, acheterPackCoins, mesCoins, session } from "@/lib/store";
import { OFFRES_COINS, prixFormate } from "@/lib/offres-coins";
import PackOffert from "@/components/PackOffert";

interface Transaction { montant: number; libelle: string; date: string }

export default function Boutique() {
  const [solde, setSolde] = useState<number | null>(null);
  const [prixPack, setPrixPack] = useState(200);
  const [packs, setPacks] = useState<{ gratuits: number; achetes: number; total: number; offerts?: number; bonus?: number; prochainPackOffert?: string | null } | null>(null);
  const [historique, setHistorique] = useState<Transaction[]>([]);
  const [message, setMessage] = useState("");
  const [erreur, setErreur] = useState("");
  const [achat, setAchat] = useState(false);
  const [paiement, setPaiement] = useState<"absent" | "test" | "live">("absent");
  const [retourPaiement, setRetourPaiement] = useState<"succes" | "annule" | null>(null);
  const [offreEnCours, setOffreEnCours] = useState<string | null>(null);
  const connecte = typeof window !== "undefined" && !!session();

  function charger() {
    mesCoins().then(d => { setSolde(d.solde); setPrixPack(d.prixPack); setHistorique(d.historique ?? []); setPacks(d.packs ?? null); setPaiement(d.paiement ?? "absent"); })
      .catch(() => {});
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
      setMessage(`🎴 ${quantite} pack${quantite > 1 ? "s" : ""} Ligue des champions ajouté${quantite > 1 ? "s" : ""} à ton stock ! Ouvre-les dans ton album.`);
      charger();
    } catch (e) { setErreur(e instanceof Error ? e.message : "Erreur."); }
    finally { setAchat(false); }
  }

  return (
    <>
      <Nav />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8">
        <p className="font-label text-xs uppercase tracking-[0.3em] text-primary">Coin boutique</p>
        <h1 className="mt-2 font-display text-4xl font-black">🛍️ Boutique</h1>
        <p className="mt-2 text-muted">
          Les <strong>Coins 🪙</strong> sont la monnaie du jeu : tu en gagnes en jouant aux mini-jeux et aux duels,
          et tu les dépenses en packs pour compléter tes albums.
        </p>

        {!connecte ? (
          <div className="mt-8 rounded-[var(--radius-card)] bg-surface p-10 text-center ring-1 ring-white/10">
            <p className="text-5xl">🪙</p>
            <p className="mt-3 font-display text-xl font-bold">500 Coins offerts à l'inscription</p>
            <Link href="/inscription" className="mt-5 inline-block rounded-full bg-primary px-8 py-3 font-semibold text-on-primary">
              Créer un compte
            </Link>
          </div>
        ) : (
          <>
            <section className="cc-bloc mt-6 flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-card)] bg-surface p-6 ring-1 ring-primary/40">
              <div>
                <p className="text-sm text-muted">Ton solde</p>
                <p className="font-display text-4xl font-black">🪙 {solde ?? "…"} <span className="text-lg text-muted">Coins</span></p>
              </div>
              {packs && (
                <p className="text-sm text-muted">
                  Packs disponibles : <strong className="text-foreground">{packs.total}</strong>
                  {" "}({packs.offerts ?? 0} offert{(packs.offerts ?? 0) > 1 ? "s" : ""}
                  {(packs.bonus ?? 0) > 0 && <>, {packs.bonus} bonus</>}
                  {packs.achetes > 0 && <>, {packs.achetes} acheté{packs.achetes > 1 ? "s" : ""}</>})
                  <PackOffert compact offerts={packs.offerts ?? 0} prochain={packs.prochainPackOffert ?? null} onPret={charger} />
                </p>
              )}
            </section>

            {retourPaiement === "succes" && (
              <p className="mt-4 rounded-xl bg-primary/15 p-4 font-semibold text-primary-bright">
                ✅ Paiement confirmé ! Tes Coins arrivent sur ton solde dans quelques secondes.
              </p>
            )}
            {retourPaiement === "annule" && (
              <p className="mt-4 rounded-xl bg-surface p-4 text-muted ring-1 ring-white/10">
                Paiement annulé, aucun montant n'a été débité. Tes Coins gagnés en jouant sont toujours là.
              </p>
            )}

            <h2 className="mt-10 font-display text-2xl font-bold">🎴 Packs Ligue des champions</h2>
            <p className="mt-1 text-sm text-muted">5 cartes par pack. Les packs achetés ne périment pas.</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              {[1, 5, 10].map(q => (
                <div key={q} className="cc-bloc rounded-[var(--radius-card)] bg-surface p-6 text-center ring-1 ring-white/10">
                  <p className="text-4xl">🎴</p>
                  <p className="mt-2 font-display text-xl font-bold">{q} pack{q > 1 ? "s" : ""}</p>
                  <p className="mt-1 font-semibold text-primary-bright">🪙 {prixPack * q} Coins</p>
                  <button onClick={() => acheter(q)} disabled={achat || (solde !== null && solde < prixPack * q)}
                    className="cc-bouton mt-4 w-full rounded-full bg-primary px-5 py-3 font-semibold text-on-primary disabled:opacity-40">
                    Acheter
                  </button>
                </div>
              ))}
            </div>
            {message && (
              <p className="mt-4 rounded-xl bg-primary/15 p-4 font-semibold text-primary-bright">
                {message}{" "}
                <Link href="/albums/ligue-des-champions" className="underline">Ouvrir mes packs →</Link>
              </p>
            )}
            {erreur && <p className="mt-4 text-sm text-red-400">{erreur}</p>}
            <p className="mt-4 text-sm text-muted">
              Pas assez de Coins ? <Link href="/jeu" className="text-primary">Joue aux mini-jeux</Link> ou{" "}
              <Link href="/duels" className="text-primary">gagne un duel</Link> pour en remporter.
            </p>

            <h2 className="mt-10 font-display text-2xl font-bold">🪙 Recharger en Coins</h2>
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
                  <p className="text-4xl">🪙</p>
                  <p className="mt-2 font-display text-xl font-bold">{o.coins.toLocaleString("fr-FR")} Coins</p>
                  <p className="mt-1 text-sm text-muted">= {Math.floor(o.coins / prixPack)} packs</p>
                  <button onClick={() => recharger(o.id)} disabled={paiement === "absent" || offreEnCours !== null}
                    className="cc-bouton mt-4 w-full rounded-full bg-primary px-5 py-3 font-semibold text-on-primary disabled:opacity-40">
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
                    <li key={i} className="flex items-center justify-between gap-3 py-3 text-sm">
                      <span>{t.libelle}
                        <span className="block text-xs text-muted">{new Date(t.date).toLocaleString("fr-FR")}</span>
                      </span>
                      <span className={`font-bold ${t.montant >= 0 ? "text-primary-bright" : "text-red-400"}`}>
                        {t.montant >= 0 ? "+" : ""}{t.montant} 🪙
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
