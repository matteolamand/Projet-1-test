"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import Nav from "@/components/Nav";
import { IconeTrait, type NomIcone } from "@/components/IconesTrait";

// Passe premium : en place dans l'application, contenu et prix à
// déterminer plus tard avec Matteo (aucun achat proposé pour l'instant).
// La récompense standard gratuite (50 Coins/jour) reste récupérable et
// les passes premium déjà actifs gardent leurs réclamations.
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
    enPreparation: boolean };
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

  useEffect(() => {
    fetch("/api/pass").then(r => r.json()).then(setEtat).catch(() =>
      setErreur("Impossible de charger le Passe premium."));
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
      return n > 0 ? `${n} récompense${n > 1 ? "s" : ""} récupérée${n > 1 ? "s" : ""} !`
        : "Rien de nouveau à récupérer pour l'instant.";
    });

  const premium = etat?.premium;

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
              Passe premium requis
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
        <p className="font-label text-xs uppercase tracking-[0.3em] text-primary">Premium</p>
        <h1 className="mt-2 flex items-center gap-3 font-display text-4xl font-black">
          <IconeTrait nom="ticket" taille={34} className="text-primary-bright" />
          Passe premium
        </h1>
        <p className="mt-2 text-muted">
          Le Passe premium est en place dans l&apos;application : son{" "}
          <strong className="text-foreground">contenu et son prix seront
          déterminés plus tard</strong>. En attendant, la récompense standard
          quotidienne reste <strong className="text-foreground">gratuite pour tous</strong>.
        </p>
        <p className="mt-3 text-muted">
          Missions du jour et de la semaine, série de jours actifs, objectifs
          et pass de saison 30 niveaux (XP gagnée en jouant, jamais achetée) :{" "}
          <Link href="/missions" className="font-semibold text-primary underline">
            voir les missions
          </Link>.
        </p>

        {!etat ? (
          <div aria-label="Chargement du Passe premium">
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
                      <IconeTrait nom="ticket" taille={24}
                        className="text-primary-bright" />
                      {premium?.actif
                        ? `Passe premium actif jusqu'au ${dateFr(premium.fin)}`
                        : "Récompense standard active"}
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
                    <strong className="font-display text-xl">50 Coins chaque jour</strong>
                    <span className="mt-1 block text-sm text-muted">
                      Connecte-toi pour récupérer ta récompense standard
                      quotidienne, gratuite pour tous les joueurs.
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
                  <IconeTrait nom="ticket" taille={26} className="text-primary-bright" />
                  Standard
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
                  <IconeTrait nom="ticket" taille={26} className="text-primary-bright" />
                  Passe premium
                </h2>
                <p className="mt-1 font-semibold text-primary-bright">
                  {premium?.actif ? "Actif" : "En préparation"}
                </p>
                <ul className="mt-3 grid gap-2 text-sm text-muted">
                  <li className="flex items-center gap-2">
                    <IconeTrait nom="ticket" taille={18} className="text-primary" />
                    <span>Des <strong className="text-foreground">avantages exclusifs</strong> à venir</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <IconeTrait nom="cible" taille={18} className="text-primary" />
                    <span>Des <strong className="text-foreground">missions premium</strong> à définir</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <IconeTrait nom="calendrier" taille={18} className="text-primary" />
                    <span>Contenu exact et prix <strong className="text-foreground">déterminés plus tard</strong></span>
                  </li>
                </ul>
                {premium?.actif ? (
                  <p className="mt-4 flex min-h-11 items-center gap-1.5 font-semibold text-primary-bright">
                    <IconeTrait nom="coche" taille={18} />
                    Actif jusqu&apos;au {dateFr(premium.fin)} — tes récompenses
                    premium restent récupérables ci-dessous.
                  </p>
                ) : (
                  <button disabled
                    className="cc-bouton mt-4 min-h-11 w-full rounded-full bg-primary px-6 py-3 font-semibold text-on-primary disabled:opacity-40">
                    Bientôt disponible
                  </button>
                )}
              </section>
            </div>

            <h2 className="mt-10 flex items-center gap-2.5 font-display text-2xl font-bold">
              <IconeTrait nom="ticket" taille={26} className="text-primary-bright" />
              Récompenses à récupérer
            </h2>
            <p className="mt-1 text-sm text-muted">
              Les récompenses quotidiennes reviennent à minuit (heure de
              Paris), les hebdomadaires chaque lundi. Une récompense non
              récupérée ne se cumule pas au lendemain.
            </p>
            <ul className="mt-4 grid gap-3">{etat.cadeaux
              .filter(d => d.palier === "standard" || premium?.actif)
              .map(ligneDef)}</ul>

            {premium?.actif && (
              <>
                <h2 className="mt-10 flex items-center gap-2.5 font-display text-2xl font-bold">
                  <IconeTrait nom="cible" taille={26} className="text-primary-bright" />
                  Missions premium de la semaine
                </h2>
                <p className="mt-1 text-sm text-muted">
                  Réservées au Passe premium, vérifiées automatiquement à
                  partir de tes parties et boosters ouverts depuis lundi.
                </p>
                <ul className="mt-4 grid gap-3">{etat.missions.map(ligneDef)}</ul>
              </>
            )}

            <section className="cc-bloc mt-10 rounded-[var(--radius-card)] bg-surface p-6 ring-1 ring-white/10">
              <h2 className="flex items-center gap-2 font-display text-xl font-bold">
                <IconeTrait nom="ticket" taille={24} className="text-primary-bright" />
                Le Passe premium, c&apos;est pour quand ?
              </h2>
              <div className="mt-2 grid gap-2 text-sm text-muted">
                <p>
                  Il est <strong className="text-foreground">déjà en place</strong>{" "}
                  dans l&apos;application. Son contenu exact et son prix seront
                  déterminés plus tard : rien n&apos;est vendu pour l&apos;instant.
                </p>
                <p>
                  En attendant, récupère chaque jour ta{" "}
                  <strong className="text-foreground">récompense standard de
                  50 Coins</strong>, gratuite pour tous. Les{" "}
                  <strong className="text-foreground">Coins</strong> servent à
                  acheter des packs à la boutique, les{" "}
                  <strong className="text-foreground">Points</strong> à améliorer
                  tes cartes.
                </p>
              </div>
            </section>
          </>
        )}
      </main>
    </>
  );
}
