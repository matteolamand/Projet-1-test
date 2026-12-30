"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Nav from "@/components/Nav";
import { IconeTrait, type NomIcone } from "@/components/IconesTrait";

// Passe cadeaux : Pass standard gratuit (50 Coins/jour) et Pass premium
// achetable en Coins du jeu (1 500 Coins / 30 jours, aucun euro) :
// +1 pack bonus/jour, +100 Points/semaine, missions premium hebdo.
// Noir/or, liquid glass : un seul bloc principal en verre (l'en-tête),
// le reste en translucide simple, comme les autres écrans.

interface DefPass {
  id: string; type: "cadeau" | "mission"; palier: "standard" | "premium";
  rythme: "quotidien" | "hebdomadaire"; titre: string; description: string;
  recompense: { type: "coins" | "pack" | "points"; montant: number; libelle: string };
  objectif: number | null; unite: string | null; progression: number | null;
  etat: "a-recuperer" | "recupere" | "verrouille-premium" | "en-cours"
    | "connexion-requise";
}
interface EtatPass {
  connecte: boolean; jour: string; semaineDu: string;
  premium: { actif: boolean; debut: string | null; fin: string | null;
    prixCoins: number; dureeJours: number };
  soldeCoins: number; soldePoints: number;
  cadeaux: DefPass[]; missions: DefPass[]; aRecuperer: number;
}

const ICONES: Record<string, NomIcone> = {
  coins: "coin", pack: "pack", points: "etoile",
};
const dateFr = (iso: string | null) => iso
  ? new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })
  : "";

export default function Pass() {
  const [etat, setEtat] = useState<EtatPass | null>(null);
  const [message, setMessage] = useState("");
  const [erreur, setErreur] = useState("");
  const [enCours, setEnCours] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState(false);
  // Clé d'achat générée à l'ouverture de la confirmation et réutilisée
  // si la requête est rejouée : le serveur ne débite qu'une fois.
  const cleAchat = useRef<string>("");

  useEffect(() => {
    fetch("/api/pass").then(r => r.json()).then(setEtat).catch(() =>
      setErreur("Impossible de charger le Pass cadeaux."));
  }, []);

  async function action(corps: Record<string, unknown>, cle: string,
    messageOk: (d: Record<string, unknown>) => string) {
    setErreur(""); setMessage(""); setEnCours(cle);
    try {
      const r = await fetch("/api/pass", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(corps),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.erreur ?? "Erreur, réessaie.");
      if (d.etat) setEtat(d.etat);
      setMessage(messageOk(d));
      return true;
    } catch (e) {
      setErreur(e instanceof Error ? e.message : "Erreur, réessaie.");
      return false;
    } finally { setEnCours(null); }
  }

  const recuperer = (d: DefPass) =>
    action({ action: "recuperer", cadeauId: d.id }, d.id,
      r => r.deja ? "Déjà récupéré pour cette période."
        : `Récupéré : ${d.recompense.libelle} !`);
  const toutRecuperer = () =>
    action({ action: "tout-recuperer" }, "tout", r => {
      const n = Array.isArray(r.recuperes) ? r.recuperes.length : 0;
      return n > 0 ? `${n} cadeau${n > 1 ? "x" : ""} récupéré${n > 1 ? "s" : ""} !`
        : "Rien de nouveau à récupérer pour l'instant.";
    });
  async function acheterPremium() {
    const ok = await action(
      { action: "acheter-premium", cleAchat: cleAchat.current }, "achat",
      r => r.deja ? "Ton Pass premium est déjà actif, aucun Coins débité en double."
        : "Pass premium activé pour 30 jours ! Récupère ton premier pack bonus ci-dessous.");
    if (ok) setConfirmation(false);
  }

  const premium = etat?.premium;
  const soldeInsuffisant = !!etat && !!premium && etat.soldeCoins < premium.prixCoins;

  function ligneDef(d: DefPass) {
    const icone = d.type === "mission" ? "cible" as NomIcone : ICONES[d.recompense.type];
    return (
      <li key={d.id}
        className="cc-bloc flex flex-wrap items-center gap-3 rounded-[var(--radius-card)] bg-surface p-4 ring-1 ring-white/10">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary-bright">
          <IconeTrait nom={icone} taille={22} />
        </span>
        <div className="min-w-0 flex-1 basis-48">
          <p className="flex flex-wrap items-center gap-2 font-display font-bold">
            {d.titre}
            <span className={`rounded-full px-2 py-0.5 font-label text-[11px] font-bold uppercase tracking-wide ${
              d.palier === "premium"
                ? "bg-primary/20 text-primary-bright"
                : "bg-white/10 text-muted"}`}>
              {d.palier === "premium" ? "Premium" : "Standard"}
            </span>
            <span className="text-xs font-normal text-muted">
              {d.rythme === "quotidien" ? "Chaque jour" : "Chaque semaine"}
            </span>
          </p>
          <p className="mt-0.5 text-sm text-muted">{d.description}</p>
          {d.type === "mission" && d.objectif !== null && (
            <div className="mt-2">
              <div className="h-2 overflow-hidden rounded-full bg-white/10" role="progressbar"
                aria-valuenow={d.progression ?? 0} aria-valuemin={0} aria-valuemax={d.objectif}
                aria-label={`${d.titre} : ${d.progression ?? 0} sur ${d.objectif}`}>
                <div className="h-full rounded-full bg-primary"
                  style={{ width: `${Math.min(100, ((d.progression ?? 0) / d.objectif) * 100)}%` }} />
              </div>
              <p className="mt-1 text-xs text-muted">
                {d.progression ?? 0}/{d.objectif} {d.unite} cette semaine
              </p>
            </div>
          )}
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1.5">
          <span className="flex items-center gap-1.5 font-bold text-primary-bright">
            <IconeTrait nom={ICONES[d.recompense.type]} taille={18} />
            {d.recompense.libelle}
          </span>
          {d.etat === "a-recuperer" && etat?.connecte && (
            <button onClick={() => recuperer(d)} disabled={enCours !== null}
              className="cc-bouton min-h-11 rounded-full bg-primary px-5 py-2.5 font-semibold text-on-primary disabled:opacity-40">
              {enCours === d.id ? "…" : "Récupérer"}
            </button>
          )}
          {d.etat === "recupere" && (
            <span className="flex min-h-11 items-center gap-1.5 font-semibold text-muted">
              <IconeTrait nom="coche" taille={18} className="text-primary-bright" />
              Récupéré
            </span>
          )}
          {d.etat === "verrouille-premium" && (
            <span className="flex min-h-11 items-center gap-1.5 text-sm font-semibold text-muted">
              <IconeTrait nom="medaille" taille={18} className="text-primary" />
              Pass premium requis
            </span>
          )}
          {d.etat === "connexion-requise" && (
            <Link href="/connexion"
              className="inline-flex min-h-11 items-center text-sm font-semibold text-primary underline">
              Se connecter pour récupérer
            </Link>
          )}
          {d.etat === "en-cours" && (
            <span className="flex min-h-11 items-center text-sm font-semibold text-muted">
              En cours…
            </span>
          )}
        </div>
      </li>
    );
  }

  return (
    <>
      <Nav />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8">
        <p className="font-label text-xs uppercase tracking-[0.3em] text-primary">Cadeaux</p>
        <h1 className="mt-2 flex items-center gap-3 font-display text-4xl font-black">
          <IconeTrait nom="cadeau" taille={34} className="text-primary-bright" />
          Pass cadeaux
        </h1>
        <p className="mt-2 text-muted">
          Des cadeaux à récupérer chaque jour et chaque semaine. Le Pass
          standard est <strong className="text-foreground">gratuit pour tous</strong> ;
          le Pass premium s&apos;achète en <strong className="text-foreground">Coins du jeu</strong>,
          jamais en euros.
        </p>

        {!etat ? (
          <div aria-label="Chargement du Pass cadeaux">
            <div className="cc-squelette mt-6 h-36 rounded-[var(--radius-card)]" />
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {[0, 1].map(i => <div key={i} className="cc-squelette h-44 rounded-[var(--radius-card)]" />)}
            </div>
          </div>
        ) : (
          <>
            {/* Bloc principal en verre : état et action « Tout récupérer ». */}
            <section className="verre mt-6 rounded-[var(--radius-card)] p-6">
              {etat.connecte ? (
                <div className="flex flex-wrap items-center gap-4">
                  <div className="min-w-0 flex-1 basis-56">
                    <p className="flex flex-wrap items-center gap-2 font-display text-xl font-bold">
                      <IconeTrait nom={premium?.actif ? "medaille" : "cadeau"} taille={24}
                        className="text-primary-bright" />
                      {premium?.actif
                        ? `Pass premium actif jusqu'au ${dateFr(premium.fin)}`
                        : "Pass standard actif"}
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
                  </div>
                  <button onClick={toutRecuperer}
                    disabled={enCours !== null || etat.aRecuperer === 0}
                    className="cc-bouton min-h-11 shrink-0 rounded-full bg-primary px-6 py-3 font-semibold text-on-primary disabled:opacity-40">
                    {enCours === "tout" ? "Récupération…"
                      : etat.aRecuperer > 0
                        ? `Tout récupérer (${etat.aRecuperer})`
                        : "Tout est récupéré"}
                  </button>
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-4">
                  <p className="min-w-0 flex-1 basis-56">
                    <strong className="font-display text-xl">50 Coins offerts chaque jour</strong>
                    <span className="mt-1 block text-sm text-muted">
                      Connecte-toi pour récupérer tes cadeaux du Pass standard,
                      gratuit pour tous les joueurs.
                    </span>
                  </p>
                  <Link href="/connexion"
                    className="cc-bouton inline-flex min-h-11 shrink-0 items-center rounded-full bg-primary px-6 py-3 font-semibold text-on-primary">
                    Se connecter
                  </Link>
                </div>
              )}
            </section>

            {message && (
              <p className="mt-4 flex flex-wrap items-center gap-2 rounded-xl bg-primary/15 p-4 font-semibold text-primary-bright">
                <IconeTrait nom="coche" taille={20} /> {message}
                <Link href="/albums" className="inline-flex min-h-11 items-center underline">
                  Ouvrir mes packs →
                </Link>
              </p>
            )}
            {erreur && <p className="mt-4 text-sm text-red-400" role="alert">{erreur}</p>}

            {/* Les deux paliers, côte à côte. */}
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <section className="cc-bloc rounded-[var(--radius-card)] bg-surface p-6 ring-1 ring-white/10">
                <h2 className="flex items-center gap-2 font-display text-2xl font-bold">
                  <IconeTrait nom="cadeau" taille={26} className="text-primary-bright" />
                  Pass standard
                </h2>
                <p className="mt-1 font-semibold text-primary-bright">Gratuit, pour tous</p>
                <ul className="mt-3 grid gap-2 text-sm text-muted">
                  <li className="flex items-center gap-2">
                    <IconeTrait nom="coin" taille={18} className="text-primary" />
                    <span><strong className="text-foreground">50 Coins</strong> à récupérer chaque jour</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <IconeTrait nom="calendrier" taille={18} className="text-primary" />
                    <span>Renouvelé à minuit, heure de Paris</span>
                  </li>
                </ul>
                <p className="mt-4 flex min-h-11 items-center gap-1.5 font-semibold text-muted">
                  <IconeTrait nom="coche" taille={18} className="text-primary-bright" />
                  Actif automatiquement
                </p>
              </section>

              <section className="cc-bloc rounded-[var(--radius-card)] bg-surface p-6 ring-1 ring-primary/50">
                <h2 className="flex items-center gap-2 font-display text-2xl font-bold">
                  <IconeTrait nom="medaille" taille={26} className="text-primary-bright" />
                  Pass premium
                </h2>
                <p className="mt-1 flex flex-wrap items-center gap-1.5 font-semibold text-primary-bright">
                  <IconeTrait nom="coin" taille={18} />
                  {premium?.prixCoins} Coins du jeu · {premium?.dureeJours} jours · aucun euro
                </p>
                <ul className="mt-3 grid gap-2 text-sm text-muted">
                  <li className="flex items-center gap-2">
                    <IconeTrait nom="pack" taille={18} className="text-primary" />
                    <span><strong className="text-foreground">+1 pack bonus</strong> à récupérer chaque jour</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <IconeTrait nom="etoile" taille={18} className="text-primary" />
                    <span><strong className="text-foreground">+100 Points</strong> chaque semaine</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <IconeTrait nom="cible" taille={18} className="text-primary" />
                    <span><strong className="text-foreground">Missions premium</strong> chaque semaine, Coins et Points à la clé</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <IconeTrait nom="coin" taille={18} className="text-primary" />
                    <span>Et toujours les 50 Coins quotidiens du standard</span>
                  </li>
                </ul>
                {premium?.actif ? (
                  <p className="mt-4 flex min-h-11 items-center gap-1.5 font-semibold text-primary-bright">
                    <IconeTrait nom="coche" taille={18} />
                    Actif jusqu&apos;au {dateFr(premium.fin)}
                  </p>
                ) : !etat.connecte ? (
                  <Link href="/connexion"
                    className="cc-bouton mt-4 inline-flex min-h-11 items-center rounded-full bg-primary px-6 py-3 font-semibold text-on-primary">
                    Se connecter pour l&apos;activer
                  </Link>
                ) : confirmation ? (
                  <div className="mt-4 rounded-xl bg-primary/10 p-4 ring-1 ring-primary/40">
                    <p className="text-sm">
                      Activer le Pass premium pour <strong>{premium?.prixCoins} Coins</strong> ?
                      Ton solde passera de {etat.soldeCoins} à {etat.soldeCoins - (premium?.prixCoins ?? 0)} Coins.
                      Aucun euro, aucun renouvellement automatique.
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button onClick={acheterPremium} disabled={enCours !== null}
                        className="cc-bouton min-h-11 rounded-full bg-primary px-5 py-2.5 font-semibold text-on-primary disabled:opacity-40">
                        {enCours === "achat" ? "Activation…" : `Confirmer — ${premium?.prixCoins} Coins`}
                      </button>
                      <button onClick={() => setConfirmation(false)} disabled={enCours !== null}
                        className="min-h-11 rounded-full px-5 py-2.5 font-semibold text-muted ring-1 ring-white/15 disabled:opacity-40">
                        Annuler
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <button
                      onClick={() => { cleAchat.current = crypto.randomUUID(); setConfirmation(true); }}
                      disabled={enCours !== null || soldeInsuffisant}
                      className="cc-bouton mt-4 min-h-11 w-full rounded-full bg-primary px-6 py-3 font-semibold text-on-primary disabled:opacity-40">
                      Activer le Pass premium — {premium?.prixCoins} Coins
                    </button>
                    {soldeInsuffisant && (
                      <p className="mt-2 text-sm text-muted">
                        Il te manque {(premium?.prixCoins ?? 0) - etat.soldeCoins} Coins :
                        récupère tes 50 Coins quotidiens et{" "}
                        <Link href="/jeu" className="font-semibold text-primary underline">
                          joue aux mini-jeux
                        </Link>{" "}pour en gagner.
                      </p>
                    )}
                  </>
                )}
              </section>
            </div>

            <h2 className="mt-10 flex items-center gap-2.5 font-display text-2xl font-bold">
              <IconeTrait nom="cadeau" taille={26} className="text-primary-bright" />
              Cadeaux à récupérer
            </h2>
            <p className="mt-1 text-sm text-muted">
              Les cadeaux quotidiens reviennent à minuit (heure de Paris),
              les hebdomadaires chaque lundi. Un cadeau non récupéré ne se
              cumule pas au lendemain.
            </p>
            <ul className="mt-4 grid gap-3">{etat.cadeaux.map(ligneDef)}</ul>

            <h2 className="mt-10 flex items-center gap-2.5 font-display text-2xl font-bold">
              <IconeTrait nom="cible" taille={26} className="text-primary-bright" />
              Missions premium de la semaine
            </h2>
            <p className="mt-1 text-sm text-muted">
              Réservées au Pass premium, vérifiées automatiquement à partir
              de tes parties et boosters ouverts depuis lundi.
            </p>
            <ul className="mt-4 grid gap-3">{etat.missions.map(ligneDef)}</ul>

            <section className="cc-bloc mt-10 rounded-[var(--radius-card)] bg-surface p-6 ring-1 ring-white/10">
              <h2 className="flex items-center gap-2 font-display text-xl font-bold">
                <IconeTrait nom="pack" taille={24} className="text-primary-bright" />
                Le booster supplémentaire, comment ça marche ?
              </h2>
              <div className="mt-2 grid gap-2 text-sm text-muted">
                <p>
                  Chaque jour du Pass premium, récupère ton{" "}
                  <strong className="text-foreground">pack bonus</strong> ci-dessus :
                  il s&apos;ajoute à ton stock de packs bonus, en plus des{" "}
                  <strong className="text-foreground">2 boosters quotidiens</strong> de
                  chaque album (Ligue des champions et Ligue 1), qui ne changent pas.
                </p>
                <p>
                  Il s&apos;ouvre dans <strong className="text-foreground">n&apos;importe quel
                  album à boosters</strong>, après les boosters quotidiens de l&apos;album
                  choisi, et contient 5 cartes de cet album. Récupéré, il se garde
                  jusqu&apos;à son ouverture ; mais pense à le récupérer chaque jour,
                  car le cadeau du lendemain remplace celui qui n&apos;a pas été pris.
                </p>
                <p>
                  Les <strong className="text-foreground">Coins</strong> servent à acheter
                  des packs à la boutique, les <strong className="text-foreground">Points</strong>{" "}
                  à améliorer tes cartes. Le Pass premium ne coûte que des Coins du
                  jeu, sans renouvellement automatique : à la fin des {premium?.dureeJours} jours,
                  tu choisis librement de le reprendre ou non.
                </p>
              </div>
            </section>
          </>
        )}
      </main>
    </>
  );
}
