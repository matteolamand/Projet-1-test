"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import Nav from "@/components/Nav";
import FeuilleInfo from "@/components/FeuilleInfo";
import IconeJeu from "@/components/IconesJeu";
import { NIVEAUX_CARTES } from "@/lib/config-jeu";

interface CarteResume {
  carteId: string; joueur: string; club: string;
  album: string; albumNom: string;
}
interface JoueurPublic {
  id: string; pseudo: string; moi: boolean; ami: boolean;
  cartes: number; exemplaires: number;
  vitrine: (CarteResume & { niveau: number })[];
  doublons: (CarteResume & { nombre: number })[];
}
interface Echange {
  id: string; sens: "recu" | "envoye";
  autreId: string | null; autrePseudo: string;
  carteOfferte: CarteResume; carteDemandee: CarteResume;
  statut: string; raison: string | null; date: string | null;
}
interface Etat {
  connecte: boolean; monId: string | null; monPseudo: string | null;
  mesDoublons: (CarteResume & { nombre: number })[];
  joueurs: JoueurPublic[]; echanges: Echange[];
}

const nomNiveau = (n: number) =>
  NIVEAUX_CARTES.find(x => x.niveau === n)?.nom ?? `Niveau ${n}`;
const libelleCarte = (c: CarteResume & { nombre?: number }) =>
  `${c.joueur} — ${c.club} (${c.albumNom})${c.nombre ? ` ×${c.nombre}` : ""}`;
const LIBELLES_STATUT: Record<string, string> = {
  "en-attente": "En attente", "en-cours": "En cours",
  accepte: "Accepté", refuse: "Refusé", annule: "Annulé",
};

// Communauté : vitrines publiques, amis (suivre un joueur), partage du
// lien de vitrine et échanges de doublons contre une carte manquante.
export default function Communaute() {
  const [etat, setEtat] = useState<Etat | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [occupe, setOccupe] = useState(false);
  const [amisSeulement, setAmisSeulement] = useState(false);
  const [recherche, setRecherche] = useState("");
  const [cibleId, setCibleId] = useState("");
  const [offerte, setOfferte] = useState("");
  const [demandee, setDemandee] = useState("");
  const [misEnAvant, setMisEnAvant] = useState<string | null>(null);
  const formulaireRef = useRef<HTMLDivElement>(null);

  const charger = () => fetch("/api/communaute")
    .then(r => r.json())
    .then(d => {
      setEtat(d);
      // Lien partagé /communaute?joueur=<id> : joueur mis en avant.
      const id = new URLSearchParams(location.search).get("joueur");
      if (id) setMisEnAvant(id);
    })
    .catch(() => setErreur("Impossible de charger la communauté."));
  useEffect(() => { charger(); }, []);
  useEffect(() => {
    if (misEnAvant && etat)
      document.getElementById(`joueur-${misEnAvant}`)
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [misEnAvant, etat]);

  const agir = async (corps: Record<string, unknown>, succes: string) => {
    setOccupe(true); setErreur(null); setMessage(null);
    try {
      const r = await fetch("/api/communaute", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(corps),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.erreur ?? "Action impossible.");
      setMessage(succes);
      await charger();
      return true;
    } catch (e) {
      setErreur(e instanceof Error ? e.message : "Action impossible.");
      return false;
    } finally { setOccupe(false); }
  };

  const partager = async (joueur: JoueurPublic) => {
    const url = `${location.origin}/communaute?joueur=${joueur.id}`;
    const texte = joueur.moi
      ? "Regarde ma vitrine CardCollector !"
      : `Regarde la vitrine de ${joueur.pseudo} sur CardCollector !`;
    setErreur(null);
    try {
      if (navigator.share) { await navigator.share({ title: "CardCollector", text: texte, url }); return; }
      throw new Error("partage natif indisponible");
    } catch {
      try {
        await navigator.clipboard.writeText(url);
        setMessage("Lien de la vitrine copié : colle-le où tu veux le partager.");
      } catch { setMessage(`Lien de la vitrine : ${url}`); }
    }
  };

  const joueursVisibles = useMemo(() => (etat?.joueurs ?? []).filter(j =>
    (!amisSeulement || j.ami || j.moi) &&
    j.pseudo.toLowerCase().includes(recherche.trim().toLowerCase())), [etat, amisSeulement, recherche]);
  const autres = (etat?.joueurs ?? []).filter(j => !j.moi);
  const cible = autres.find(j => j.id === cibleId);
  const recus = (etat?.echanges ?? []).filter(e => e.sens === "recu");
  const envoyes = (etat?.echanges ?? []).filter(e => e.sens === "envoye");
  const moi = etat?.joueurs.find(j => j.moi);

  const ligneEchange = (e: Echange) => (
    <li key={e.id} className="cc-bloc rounded-[var(--radius-card)] bg-surface p-4 ring-1 ring-white/10">
      <p className="text-sm">
        {e.sens === "recu"
          ? <><strong>{e.autrePseudo}</strong> te propose <strong>{e.carteOfferte.joueur}</strong> ({e.carteOfferte.club}) contre ton doublon <strong>{e.carteDemandee.joueur}</strong> ({e.carteDemandee.club}).</>
          : <>Tu proposes <strong>{e.carteOfferte.joueur}</strong> ({e.carteOfferte.club}) à <strong>{e.autrePseudo}</strong> contre <strong>{e.carteDemandee.joueur}</strong> ({e.carteDemandee.club}).</>}
      </p>
      <p className="mt-1 text-[11px] text-muted">
        {LIBELLES_STATUT[e.statut] ?? e.statut}
        {e.raison ? ` · ${e.raison}` : ""}
      </p>
      {e.statut === "en-attente" && (
        <div className="mt-3 flex flex-wrap gap-2">
          {e.sens === "recu" ? (
            <>
              <button disabled={occupe} onClick={() => agir({ action: "accepter", echangeId: e.id }, "Échange accepté : les cartes ont été transférées.")}
                className="cc-bouton inline-flex min-h-11 items-center gap-1.5 rounded-full bg-primary px-5 font-semibold text-on-primary disabled:opacity-50">
                <IconeJeu nom="coche" taille={16} /> Accepter
              </button>
              <button disabled={occupe} onClick={() => agir({ action: "refuser", echangeId: e.id }, "Proposition refusée.")}
                className="cc-bouton inline-flex min-h-11 items-center gap-1.5 rounded-full px-5 font-semibold ring-1 ring-white/20 disabled:opacity-50">
                <IconeJeu nom="croix" taille={16} /> Refuser
              </button>
            </>
          ) : (
            <button disabled={occupe} onClick={() => agir({ action: "annuler", echangeId: e.id }, "Proposition annulée.")}
              className="cc-bouton inline-flex min-h-11 items-center gap-1.5 rounded-full px-5 font-semibold ring-1 ring-white/20 disabled:opacity-50">
              <IconeJeu nom="croix" taille={16} /> Annuler ma proposition
            </button>
          )}
        </div>
      )}
    </li>
  );

  const classeSelect = "min-h-11 w-full rounded-xl bg-surface-high px-3 text-sm ring-1 ring-white/15";

  return (
    <>
      <Nav />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-28 pt-4 sm:px-6 lg:pb-10">
        <div className="flex items-start justify-between gap-3">
          <h1 className="flex items-center gap-2.5 font-display text-4xl font-black">
            <span className="text-primary-bright"><IconeJeu nom="joueurs" taille={32} /></span>
            Communauté
          </h1>
          <FeuilleInfo titre="Communauté et échanges" libelle="Comment marchent les échanges">
            <p>Découvre les vitrines publiques des autres collectionneurs, suis tes amis et partage le lien de ta vitrine.</p>
            <p>Un échange, c&apos;est un de tes <strong>doublons</strong> (au moins 2 exemplaires, tu gardes donc toujours ta carte) contre un doublon d&apos;un autre joueur, pour une carte qui te manque. Le transfert n&apos;a lieu qu&apos;à l&apos;acceptation, après revérification des stocks des deux côtés.</p>
          </FeuilleInfo>
        </div>
        <p className="mt-1.5 text-muted">Vitrines publiques, amis et échanges de doublons.</p>

        {message && <p role="status" className="mt-4 rounded-xl bg-surface-high p-3 text-sm ring-1 ring-primary/40">{message}</p>}
        {erreur && <p role="alert" className="mt-4 rounded-xl bg-surface-high p-3 text-sm ring-1 ring-red-400/50">{erreur}</p>}

        {etat === null && (
          <div className="mt-6 grid gap-3 sm:grid-cols-2" aria-label="Chargement de la communauté">
            {[0, 1, 2, 3].map(i => <div key={i} className="cc-squelette h-36" aria-hidden />)}
          </div>
        )}

        {etat && !etat.connecte && (
          <div className="cc-bloc mt-6 rounded-[var(--radius-card)] bg-surface p-6 text-center ring-1 ring-white/10">
            <p className="text-muted">Tu peux regarder les vitrines publiques ci-dessous. Connecte-toi pour suivre des amis et proposer des échanges.</p>
            <Link href="/connexion" className="cc-bouton mt-4 inline-flex min-h-11 items-center rounded-full bg-primary px-7 font-semibold text-on-primary">
              Connexion
            </Link>
          </div>
        )}

        {etat?.connecte && moi && (
          <div className="verre mt-6 flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-card)] p-4">
            <p className="text-sm">
              Ta vitrine publique : <strong>{moi.pseudo}</strong> · {moi.cartes} cartes
            </p>
            <button onClick={() => partager(moi)}
              className="cc-bouton inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 font-semibold text-on-primary">
              <IconeJeu nom="fleche" taille={16} /> Partager ma vitrine
            </button>
          </div>
        )}

        {etat?.connecte && recus.length > 0 && (
          <section className="mt-8">
            <h2 className="font-display text-2xl font-bold">Propositions reçues</h2>
            <ul className="mt-3 grid gap-3">{recus.map(ligneEchange)}</ul>
          </section>
        )}
        {etat?.connecte && envoyes.length > 0 && (
          <section className="mt-8">
            <h2 className="font-display text-2xl font-bold">Propositions envoyées</h2>
            <ul className="mt-3 grid gap-3">{envoyes.map(ligneEchange)}</ul>
          </section>
        )}

        {etat?.connecte && (
          <section ref={formulaireRef} className="mt-8 scroll-mt-24">
            <h2 className="font-display text-2xl font-bold">Proposer un échange</h2>
            {(etat.mesDoublons.length === 0 || autres.every(j => j.doublons.length === 0)) ? (
              <p className="mt-3 rounded-xl bg-surface p-4 text-sm text-muted ring-1 ring-white/10">
                {etat.mesDoublons.length === 0
                  ? "Tu n'as pas encore de doublon à échanger : ouvre des boosters pour en obtenir."
                  : "Aucun autre joueur n'a de doublon échangeable pour l'instant."}
              </p>
            ) : (
              <div className="cc-bloc mt-3 grid gap-3 rounded-[var(--radius-card)] bg-surface p-4 ring-1 ring-white/10 sm:grid-cols-3">
                <label className="grid gap-1.5 text-sm font-semibold">
                  Joueur
                  <select aria-label="Joueur à qui proposer l'échange" className={classeSelect}
                    value={cibleId} onChange={e => { setCibleId(e.target.value); setDemandee(""); }}>
                    <option value="">Choisir un joueur…</option>
                    {autres.filter(j => j.doublons.length > 0).map(j => (
                      <option key={j.id} value={j.id}>{j.pseudo} ({j.doublons.length} doublons)</option>
                    ))}
                  </select>
                </label>
                <label className="grid gap-1.5 text-sm font-semibold">
                  Ton doublon offert
                  <select aria-label="Ton doublon offert" className={classeSelect}
                    value={offerte} onChange={e => setOfferte(e.target.value)}>
                    <option value="">Choisir ta carte…</option>
                    {etat.mesDoublons.map(c => (
                      <option key={c.carteId} value={c.carteId}>{libelleCarte(c)}</option>
                    ))}
                  </select>
                </label>
                <label className="grid gap-1.5 text-sm font-semibold">
                  Sa carte qui te manque
                  <select aria-label="Carte demandée" className={classeSelect} disabled={!cible}
                    value={demandee} onChange={e => setDemandee(e.target.value)}>
                    <option value="">{cible ? "Choisir sa carte…" : "Choisis d'abord un joueur"}</option>
                    {(cible?.doublons ?? []).map(c => (
                      <option key={c.carteId} value={c.carteId}>{libelleCarte(c)}</option>
                    ))}
                  </select>
                </label>
                <button disabled={occupe || !cibleId || !offerte || !demandee}
                  onClick={async () => {
                    if (await agir({ action: "proposer", joueurId: cibleId, carteOfferte: offerte, carteDemandee: demandee },
                      "Proposition envoyée : le joueur peut l'accepter ou la refuser."))
                      { setOfferte(""); setDemandee(""); }
                  }}
                  className="cc-bouton inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-primary px-6 font-semibold text-on-primary disabled:opacity-50 sm:col-span-3">
                  <IconeJeu nom="joueurs" taille={18} /> Envoyer la proposition
                </button>
              </div>
            )}
          </section>
        )}

        {etat && (
          <section className="mt-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-2xl font-bold">Les collectionneurs</h2>
              <div className="flex flex-wrap items-center gap-2">
                <input type="search" value={recherche} onChange={e => setRecherche(e.target.value)}
                  placeholder="Rechercher un pseudo" aria-label="Rechercher un pseudo"
                  className="min-h-11 rounded-full bg-surface-high px-4 text-sm ring-1 ring-white/15" />
                {etat.connecte && (
                  <button aria-pressed={amisSeulement} onClick={() => setAmisSeulement(v => !v)}
                    className={`cc-bouton inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold ring-1 ${amisSeulement ? "bg-primary text-on-primary ring-primary" : "ring-white/20"}`}>
                    Mes amis
                  </button>
                )}
              </div>
            </div>
            {joueursVisibles.length === 0 && (
              <p className="mt-3 text-sm text-muted">Aucun collectionneur à afficher pour l&apos;instant.</p>
            )}
            <ul className="mt-3 grid gap-3 sm:grid-cols-2">
              {joueursVisibles.map(j => (
                <li key={j.id} id={`joueur-${j.id}`}
                  className={`cc-bloc scroll-mt-24 rounded-[var(--radius-card)] bg-surface p-4 ring-1 ${j.id === misEnAvant ? "ring-2 ring-primary" : "ring-white/10"}`}>
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-display text-lg font-black">
                      {j.pseudo}{j.moi && <span className="ml-2 text-[11px] font-semibold text-primary-bright">TOI</span>}
                      {j.ami && !j.moi && <span className="ml-2 text-[11px] font-semibold text-primary-bright">AMI</span>}
                    </p>
                    <p className="text-right text-[11px] text-muted">
                      {j.cartes} cartes<br />{j.exemplaires} exemplaires
                    </p>
                  </div>
                  {j.vitrine.length > 0 ? (
                    <ul className="mt-2 flex flex-wrap gap-1.5" aria-label={`Vitrine de ${j.pseudo}`}>
                      {j.vitrine.map(v => (
                        <li key={v.carteId} className="rounded-full bg-surface-high px-2.5 py-1 text-[11px] ring-1 ring-primary/30">
                          {v.joueur} · {nomNiveau(v.niveau)}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-2 text-[11px] text-muted">Vitrine encore vide (aucune carte améliorée).</p>
                  )}
                  <p className="mt-2 text-[11px] text-muted">
                    {j.doublons.length} doublon{j.doublons.length > 1 ? "s" : ""} échangeable{j.doublons.length > 1 ? "s" : ""}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button onClick={() => partager(j)}
                      className="cc-bouton inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 text-sm font-semibold ring-1 ring-white/20">
                      <IconeJeu nom="fleche" taille={15} /> Partager
                    </button>
                    {etat.connecte && !j.moi && (
                      <>
                        <button disabled={occupe}
                          onClick={() => agir(
                            { action: j.ami ? "ne-plus-suivre" : "suivre", joueurId: j.id },
                            j.ami ? `Tu ne suis plus ${j.pseudo}.` : `Tu suis maintenant ${j.pseudo}.`)}
                          className={`cc-bouton inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 text-sm font-semibold disabled:opacity-50 ${j.ami ? "ring-1 ring-primary/60" : "bg-primary text-on-primary"}`}>
                          <IconeJeu nom={j.ami ? "coche" : "joueurs"} taille={15} />
                          {j.ami ? "Ami suivi" : "Suivre"}
                        </button>
                        {j.doublons.length > 0 && (
                          <button onClick={() => {
                            setCibleId(j.id); setDemandee("");
                            formulaireRef.current?.scrollIntoView({ behavior: "smooth" });
                          }}
                            className="cc-bouton inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 text-sm font-semibold ring-1 ring-white/20">
                            <IconeJeu nom="pack" taille={15} /> Échanger
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>
    </>
  );
}
