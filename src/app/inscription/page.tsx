"use client";
import Link from "next/link";
import { useState } from "react";
import Nav from "@/components/Nav";
import { hacher, inscrire, utilisateurs } from "@/lib/store";
export default function Inscription() {
  const [erreur, setErreur] = useState("");
  async function soumettre(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const nom = String(f.get("nom")), email = String(f.get("email")).toLowerCase(), mdp = String(f.get("mdp"));
    if (utilisateurs().some(u => u.email === email)) { setErreur("Un compte existe déjà avec cet e-mail."); return; }
    inscrire({ nom, email, hash: await hacher(mdp) });
    location.href = "/collection";
  }
  return (
    <><Nav />
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-12">
      <p className="text-center font-label text-xs uppercase tracking-[0.3em] text-primary">Bienvenue</p>
      <h1 className="mt-2 text-center font-display text-4xl font-black">CardCollector</h1>
      <p className="mt-2 text-center text-primary-bright">Collect. Analyse. Domine.</p>
      <form onSubmit={soumettre} className="mt-8 space-y-4 rounded-[var(--radius-card)] bg-surface p-6 ring-1 ring-white/10">
        <label className="block text-sm">Nom<input name="nom" required className="mt-1 w-full rounded-lg bg-background px-3 py-2 ring-1 ring-white/10" /></label>
        <label className="block text-sm">E-mail<input name="email" type="email" required className="mt-1 w-full rounded-lg bg-background px-3 py-2 ring-1 ring-white/10" /></label>
        <label className="block text-sm">Mot de passe<input name="mdp" type="password" required minLength={6} className="mt-1 w-full rounded-lg bg-background px-3 py-2 ring-1 ring-white/10" /></label>
        {erreur && <p className="text-sm text-red-400">{erreur}</p>}
        <button className="w-full rounded-full bg-primary py-3 font-semibold text-on-primary">Inscription</button>
        <p className="text-center text-sm text-muted">Déjà un compte ? <Link className="text-primary" href="/connexion">Connexion</Link></p>
      </form>
    </main></>
  );
}
