"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { session, deconnecter, mesCoins } from "@/lib/store";
import Logo from "@/components/Logo";
export default function Nav() {
  const [email, setEmail] = useState<string | null>(null);
  const [solde, setSolde] = useState<number | null>(null);
  useEffect(() => {
    const e = session(); setEmail(e);
    if (e) mesCoins().then(d => setSolde(d.solde)).catch(() => {});
  }, []);
  return (
    <header className="sticky top-0 z-10 border-b border-white/10 bg-background/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-display text-lg font-bold text-primary-bright"><Logo taille={34} /> CardCollector</Link>
        <nav className="hidden gap-6 text-sm text-muted lg:flex">
          <Link href="/albums" className="hover:text-primary">Albums</Link>
          <Link href="/jeu" className="hover:text-primary">Mini-jeux</Link>
          <Link href="/duels" className="hover:text-primary">Duels</Link>
          <Link href="/boutique" className="hover:text-primary">Boutique</Link>
          <Link href="/classement" className="hover:text-primary">Classement</Link>
        </nav>
        <div className="flex items-center gap-2">
          {email && solde !== null && (
            <Link href="/boutique" className="rounded-full bg-primary/15 px-3 py-2 text-sm font-bold text-primary-bright">
              🪙 {solde} Coins
            </Link>
          )}
          {email ? (
            <button onClick={async () => { await deconnecter(); location.href = "/"; }} className="rounded-full bg-surface-high px-4 py-2 text-sm">
              {email.split("@")[0]} · Déconnexion
            </button>
          ) : (
            <Link href="/connexion" className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-on-primary">Connexion</Link>
          )}
        </div>
      </div>
      <nav className="flex justify-around border-t border-white/5 py-2 text-xs text-muted lg:hidden">
        <Link href="/">Accueil</Link><Link href="/albums">Albums</Link><Link href="/jeu">Jeu</Link>
        <Link href="/duels">Duels</Link><Link href="/boutique">Boutique</Link><Link href="/classement">Classement</Link>
      </nav>
    </header>
  );
}
