"use client";
import Link from "next/link";
import { useState } from "react";
import Nav from "@/components/Nav";
import ChoixIdentite from "@/components/ChoixIdentite";
import { inscrire } from "@/lib/store";

export default function Inscription() {
  const [etape, setEtape] = useState(1);
  const [nom, setNom] = useState("");
  const [email, setEmail] = useState("");
  const [mdp, setMdp] = useState("");
  const [clubCoeur, setClubCoeur] = useState("");
  const [nationalite, setNationalite] = useState("");
  const [erreur, setErreur] = useState("");
  const [envoi, setEnvoi] = useState(false);

  async function soumettre() {
    setErreur(""); setEnvoi(true);
    try {
      await inscrire(nom, email, mdp, clubCoeur, nationalite);
      location.href = "/profil";
    } catch (err) {
      setErreur(err instanceof Error ? err.message : "Erreur.");
      setEnvoi(false);
    }
  }
  const infosOk = nom.trim().length >= 2 && email.includes("@") && mdp.length >= 6;
  return (
    <><Nav />
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10">
      <p className="text-center font-label text-xs uppercase tracking-[0.3em] text-primary">Bienvenue · Étape {etape}/3</p>
      <h1 className="mt-2 text-center font-display text-4xl font-black">CardCollector</h1>
      <p className="mt-2 text-center text-primary-bright">500 Coins offerts, premier pack et une carte de ton club garantie.</p>
      <div className="mx-auto mt-6 flex max-w-md gap-2" aria-label={`Étape ${etape} sur 3`}>
        {[1,2,3].map(i => <span key={i} className={`h-2 flex-1 rounded-full ${i <= etape ? "bg-[#d4af37]" : "bg-white/15"}`} />)}
      </div>
      <div className="mt-8 rounded-[var(--radius-card)] bg-surface p-5 ring-1 ring-white/10 sm:p-7">
        {etape === 1 && (
          <div className="mx-auto max-w-md space-y-4">
            <h2 className="font-display text-2xl font-black">Ton compte</h2>
            <label className="block text-sm">Nom<input value={nom} onChange={e => setNom(e.target.value)} required className="mt-1 min-h-11 w-full rounded-lg bg-background px-3 py-2 ring-1 ring-white/10" /></label>
            <label className="block text-sm">E-mail<input value={email} onChange={e => setEmail(e.target.value)} type="email" required className="mt-1 min-h-11 w-full rounded-lg bg-background px-3 py-2 ring-1 ring-white/10" /></label>
            <label className="block text-sm">Mot de passe<input value={mdp} onChange={e => setMdp(e.target.value)} type="password" required minLength={6} className="mt-1 min-h-11 w-full rounded-lg bg-background px-3 py-2 ring-1 ring-white/10" /></label>
            <button type="button" disabled={!infosOk} onClick={() => setEtape(2)}
              className="cc-bouton min-h-11 w-full rounded-full bg-primary py-3 font-semibold text-on-primary disabled:opacity-40">
              Choisir mon club de cœur
            </button>
          </div>
        )}
        {etape === 2 && (
          <>
            <ChoixIdentite club={clubCoeur} nationalite={nationalite}
              onClub={setClubCoeur} onNationalite={setNationalite} />
            <div className="mt-6 flex flex-wrap gap-3">
              <button type="button" onClick={() => setEtape(1)} className="cc-bouton min-h-11 rounded-full bg-surface-high px-6 font-semibold ring-1 ring-white/15">Retour</button>
              <button type="button" disabled={!clubCoeur || !nationalite} onClick={() => setEtape(3)}
                className="cc-bouton min-h-11 flex-1 rounded-full bg-primary px-6 font-semibold text-on-primary disabled:opacity-40">
                Continuer
              </button>
            </div>
          </>
        )}
        {etape === 3 && (
          <div className="mx-auto max-w-md text-center">
            <h2 className="font-display text-2xl font-black">Prêt à collectionner ?</h2>
            <p className="mt-3 text-muted">Club de cœur : <strong className="text-foreground">{clubCoeur}</strong><br />
              Nationalité : <strong className="text-foreground">{nationalite}</strong></p>
            <p className="mt-4 rounded-2xl bg-primary/10 p-4 text-sm">À l’inscription : <strong>500 Coins</strong>, <strong>1 premier pack</strong> et <strong>une carte de {clubCoeur} garantie</strong>.</p>
            {erreur && <p className="mt-4 text-sm text-red-400">{erreur}</p>}
            <button type="button" disabled={envoi} onClick={soumettre}
              className="cc-bouton mt-6 min-h-11 w-full rounded-full bg-primary py-3 font-semibold text-on-primary disabled:opacity-40">
              {envoi ? "Création…" : "Créer mon compte"}
            </button>
            <button type="button" onClick={() => setEtape(2)} className="mt-3 min-h-11 text-sm text-muted">Modifier mon club ou ma nationalité</button>
          </div>
        )}
        <p className="mt-6 text-center text-sm text-muted">Déjà un compte ? <Link className="text-primary" href="/connexion">Connexion</Link></p>
      </div>
    </main></>
  );
}
