"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { session, deconnecter } from "@/lib/store";
export default function Nav() {
  const [email, setEmail] = useState<string | null>(null);
  useEffect(() => { setEmail(session()); }, []);
  return (
    <header className="sticky top-0 z-10 border-b border-white/10 bg-background/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="font-display text-lg font-bold">⚽ CardCollector</Link>
        <nav className="hidden gap-6 text-sm text-muted sm:flex">
          <Link href="/albums" className="hover:text-primary">Albums</Link>
          <Link href="/jeu" className="hover:text-primary">Jeu</Link>
          <Link href="/duels" className="hover:text-primary">Duels</Link>
          <Link href="/classement" className="hover:text-primary">Classement</Link>
          <Link href="/marketplace" className="hover:text-primary">Marketplace</Link>
          <Link href="/collection" className="hover:text-primary">Assets</Link>
          <Link href="/encheres" className="hover:text-primary">Enchères</Link>
          <Link href="/collection" className="hover:text-primary">Profile</Link>
        </nav>
        {email ? (
          <button onClick={async () => { await deconnecter(); location.href = "/"; }} className="rounded-full bg-surface-high px-4 py-2 text-sm">
            {email.split("@")[0]} · Déconnexion
          </button>
        ) : (
          <Link href="/connexion" className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-on-primary">Connexion</Link>
        )}
      </div>
      <nav className="flex justify-around border-t border-white/5 py-2 text-xs text-muted sm:hidden">
        <Link href="/">Accueil</Link><Link href="/albums">Albums</Link><Link href="/jeu">Jeu</Link><Link href="/duels">Duels</Link><Link href="/classement">Classement</Link><Link href="/marketplace">Marketplace</Link>
        <Link href="/collection">Assets</Link><Link href="/connexion">Profile</Link>
      </nav>
    </header>
  );
}
