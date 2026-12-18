"use client";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Nav from "@/components/Nav";
import { CARTES, eur } from "@/lib/cartes";
import { acheter, maCollection, session } from "@/lib/store";
function Vault() {
  const slug = useSearchParams().get("carte");
  const carte = CARTES.find(c => c.slug === slug);
  const [etat, setEtat] = useState<"pret" | "non-connecte" | "deja" | "confirme">("pret");
  const [erreur, setErreur] = useState("");
  useEffect(() => {
    if (!session()) { setEtat("non-connecte"); return; }
    maCollection().then(d => { if (carte && d.cartes.includes(carte.slug)) setEtat("deja"); }).catch(() => {});
  }, [carte]);
  if (!carte) return <p className="p-8 text-muted">Aucune carte sélectionnée. <Link className="text-primary" href="/marketplace">Retour à la marketplace</Link></p>;
  const assurance = Math.round(carte.prix * 0.02);
  const frais = Math.round(carte.prix * 0.015);
  const total = carte.prix + assurance + frais;
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8">
      <p className="font-label text-xs uppercase tracking-[0.3em] text-primary">Vault / Checkout · Secure Acquisition</p>
      <h1 className="mt-2 font-display text-4xl font-black">Finaliser le transfert</h1>
      <div className="mt-6 rounded-[var(--radius-card)] bg-surface p-6 ring-1 ring-white/10">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-bold">{carte.joueur}</h2>
            <p className="text-sm text-muted">{carte.edition} · {carte.serie}</p>
          </div>
          <span className="font-display text-2xl font-bold">{eur(carte.prix)}</span>
        </div>
        <dl className="mt-6 space-y-2 border-t border-white/10 pt-4 text-sm">
          <div className="flex justify-between"><dt className="text-muted">Sous-total</dt><dd>{eur(carte.prix)}</dd></div>
          <div className="flex justify-between"><dt className="text-muted">Assurance du coffre</dt><dd>{eur(assurance)}</dd></div>
          <div className="flex justify-between"><dt className="text-muted">Frais de protocole</dt><dd>{eur(frais)}</dd></div>
          <div className="flex justify-between border-t border-white/10 pt-3 text-base font-bold"><dt>Total</dt><dd>{eur(total)}</dd></div>
        </dl>
        {etat === "non-connecte" && (
          <Link href="/inscription" className="mt-6 block rounded-full bg-primary py-3 text-center font-semibold text-on-primary">
            Créer un compte pour acheter
          </Link>
        )}
        {etat === "pret" && (
          <button onClick={async () => { try { await acheter(carte.slug); setEtat("confirme"); } catch (e) { setErreur(e instanceof Error ? e.message : "Erreur."); } }}
            className="mt-6 w-full rounded-full bg-primary py-3 font-semibold text-on-primary">
            🔒 Confirmer la transaction sécurisée
          </button>
        )}
        {erreur && <p className="mt-4 text-center text-sm text-red-400">{erreur}</p>}
        {etat === "deja" && <p className="mt-6 text-center font-semibold text-primary-bright">✓ Cette carte est déjà dans ta collection.</p>}
        {etat === "confirme" && (
          <div className="mt-6 text-center">
            <p className="font-display text-xl font-bold text-primary-bright">🎉 Acquisition confirmée !</p>
            <p className="mt-2 text-sm text-muted">La carte a été transférée dans ton coffre personnel.</p>
            <Link href="/collection" className="mt-4 inline-block rounded-full bg-primary px-6 py-3 font-semibold text-on-primary">Voir ma collection</Link>
          </div>
        )}
        <p className="mt-4 text-center text-xs text-muted">Fonds séquestrés jusqu'à vérification — Collector Protection Protocol. Achat simulé au POC.</p>
      </div>
    </main>
  );
}
export default function Page() { return <><Nav /><Suspense><Vault /></Suspense></>; }
