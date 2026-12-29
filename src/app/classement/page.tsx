"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import Nav from "@/components/Nav";
import FeuilleInfo from "@/components/FeuilleInfo";
import { IconeTrait, MonnaiesExplication } from "@/components/IconesTrait";
import { classement } from "@/lib/store";
import { BONUS_CLASSEMENT_NIVEAU, NIVEAUX_CARTES } from "@/lib/config-jeu";

interface Ligne { rang: number; nom: string; cartes: number; albumsCompletes: number; meilleurScore: number; parties: number; points: number; moi: boolean }
// Bonus de Score par niveau de carte : source unique config-jeu
// (Bronze 0, Argent 20, Or 50, Or noir 100, Émeraude 250, Rubis 500,
// Diamant 750, Holographique 1000), partagée avec le serveur.
const BONUS_NIVEAUX = NIVEAUX_CARTES.map((n, i) => [n.nom, BONUS_CLASSEMENT_NIVEAU[i]] as const);
const COULEURS_MEDAILLE = ["text-[#d4af37]", "text-[#c0c6d1]", "text-[#cd8f5a]"];

export default function Classement() {
  const [lignes, setLignes] = useState<Ligne[]>([]);
  const [connecte, setConnecte] = useState<boolean | null>(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState(false);
  useEffect(() => {
    classement().then(d => { setLignes(d.classement); setConnecte(d.connecte); })
      .catch(() => setErreur(true)).finally(() => setChargement(false));
  }, []);
  return (
    <>
      <Nav />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8">
        <p className="font-label text-xs uppercase tracking-[0.3em] text-primary">Collectionneurs</p>
        <div className="mt-2 flex items-center gap-3">
          <h1 className="flex items-center gap-3 font-display text-4xl font-black">
            <IconeTrait nom="trophee" taille={34} className="text-primary-bright" />
            Classement
          </h1>
          <FeuilleInfo titre="Comment est calculé le Score" libelle="Barème du Score et monnaies">
            <p>Le <strong>Score</strong> additionne tes cartes, leurs niveaux, tes albums complétés et tes meilleurs scores de mini-jeux.</p>
            <ul className="grid gap-1.5">
              <li className="flex justify-between gap-3 rounded-xl bg-white/5 px-3 py-2"><span>Carte différente</span><strong>+10</strong></li>
              {BONUS_NIVEAUX.map(([nom, bonus]) => (
                <li key={nom} className="flex justify-between gap-3 rounded-xl bg-white/5 px-3 py-2">
                  <span>Bonus niveau {nom}</span><strong>+{bonus}</strong>
                </li>
              ))}
              <li className="flex justify-between gap-3 rounded-xl bg-white/5 px-3 py-2"><span>Carte Icône / Star signée / Coach</span><strong>+250 / +150 / +100</strong></li>
              <li className="flex justify-between gap-3 rounded-xl bg-white/5 px-3 py-2"><span>Album complété</span><strong>+500</strong></li>
              <li className="flex justify-between gap-3 rounded-xl bg-white/5 px-3 py-2"><span>Meilleurs scores de mini-jeux</span><strong>ajoutés</strong></li>
            </ul>
            <MonnaiesExplication />
          </FeuilleInfo>
        </div>
        <p className="mt-2 text-sm text-muted">
          Classés par <strong className="text-foreground">Score</strong> : cartes, niveaux (Bronze → Holographique), albums complétés et mini-jeux.
        </p>
        {connecte === false && (
          <p className="mt-4 flex flex-wrap items-center gap-2 text-muted">Connecte-toi pour apparaître au classement.
            <Link className="inline-flex min-h-11 items-center font-semibold text-primary" href="/connexion">Connexion →</Link></p>
        )}
        {chargement ? (
          <div className="mt-8 grid gap-2" aria-label="Chargement du classement">
            {[0, 1, 2, 3, 4, 5, 6, 7].map(i => <div key={i} className="cc-squelette h-14 rounded-2xl" />)}
          </div>
        ) : erreur ? (
          <p className="mt-10 rounded-[var(--radius-card)] bg-surface p-8 text-center text-muted ring-1 ring-white/10">
            Le classement n&apos;a pas pu être chargé. Réessaie dans un instant.
          </p>
        ) : lignes.length === 0 ? (
          <div className="mt-10 rounded-[var(--radius-card)] bg-surface p-10 text-center ring-1 ring-white/10">
            <IconeTrait nom="trophee" taille={40} className="mx-auto text-primary-bright" />
            <p className="mt-3 font-display text-xl font-bold">Le classement attend son premier collectionneur</p>
            <Link href="/albums" className="cc-bouton mt-5 inline-flex min-h-11 items-center rounded-full bg-primary px-6 py-3 font-semibold text-on-primary">Ouvrir un pack</Link>
          </div>
        ) : (
          <div className="mt-6 overflow-hidden rounded-[var(--radius-card)] bg-surface ring-1 ring-white/10">
            <div className="flex items-center gap-3 border-b border-white/10 px-4 py-2.5 font-label text-[11px] font-bold uppercase tracking-[0.15em] text-muted">
              <span className="w-9 shrink-0 text-center">Rang</span>
              <span className="flex-1">Joueur</span>
              <span className="shrink-0">Score</span>
            </div>
            {lignes.map(l => (
              <div key={l.rang} className={`flex min-h-14 items-center gap-3 border-b border-white/5 px-4 py-2 last:border-0 ${l.moi ? "bg-primary/10" : ""}`}>
                <span className="flex w-9 shrink-0 items-center justify-center font-display text-base font-bold">
                  {l.rang <= 3
                    ? <><IconeTrait nom="medaille" taille={24} className={COULEURS_MEDAILLE[l.rang - 1]} /><span className="sr-only">Rang {l.rang}</span></>
                    : `#${l.rang}`}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{l.nom}
                    {l.moi && <span className="ml-2 rounded-full bg-primary px-2 py-0.5 align-middle text-[11px] font-bold text-on-primary">TOI</span>}
                  </p>
                  <p className="truncate text-xs text-muted">
                    {l.cartes} cartes{l.albumsCompletes > 0 && ` · ${l.albumsCompletes} album${l.albumsCompletes > 1 ? "s" : ""} complété${l.albumsCompletes > 1 ? "s" : ""}`}
                    {l.meilleurScore > 0 && ` · jeux ${l.meilleurScore}`}
                  </p>
                </div>
                <span className="shrink-0 text-right">
                  <span className="font-display text-lg font-black text-primary-bright">{l.points.toLocaleString("fr-FR")}</span>
                  <span className="block text-[11px] font-semibold uppercase tracking-wide text-muted">Score</span>
                </span>
              </div>
            ))}
          </div>
        )}
      </main>
    </>
  );
}
