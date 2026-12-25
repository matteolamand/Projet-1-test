"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { session, deconnecter, mesCoins } from "@/lib/store";
import Logo from "@/components/Logo";

const LIENS = [
  { href: "/", icone: "🏠", nom: "Accueil" },
  { href: "/albums", icone: "📖", nom: "Albums" },
  { href: "/jeu", icone: "🎮", nom: "Mini-jeux" },
  { href: "/duels", icone: "⚔️", nom: "Duels" },
  { href: "/boutique", icone: "🛍️", nom: "Boutique" },
  { href: "/classement", icone: "🏆", nom: "Classement" },
];

export default function Nav() {
  const pathname = usePathname();
  const [email, setEmail] = useState<string | null>(null);
  const [solde, setSolde] = useState<number | null>(null);
  useEffect(() => {
    const e = session(); setEmail(e);
    if (e) mesCoins().then(d => setSolde(d.solde)).catch(() => {});
  }, []);
  const actif = (href: string) => href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <>
      {/* Barre latérale d'icônes — desktop, façon dashboard de jeu */}
      <aside aria-label="Navigation principale"
        className="fixed inset-y-0 left-0 z-20 hidden w-[5.5rem] flex-col items-center gap-1 border-r border-primary/20 bg-surface/95 py-4 backdrop-blur lg:flex">
        <Link href="/" aria-label="CardCollector — accueil" className="mb-4 transition hover:scale-105"><Logo taille={30} /></Link>
        {LIENS.map(l => (
          <Link key={l.href} href={l.href} aria-label={l.nom} aria-current={actif(l.href) ? "page" : undefined}
            className={`flex w-16 flex-col items-center gap-1 rounded-2xl px-1 py-2.5 text-[0.65rem] font-semibold transition ${
              actif(l.href) ? "bg-primary text-on-primary shadow-[0_8px_24px_rgba(212,175,55,.35)]"
              : "text-muted hover:bg-surface-high hover:text-primary-bright"}`}>
            <span className="text-xl" aria-hidden>{l.icone}</span>{l.nom}
          </Link>
        ))}
        <div className="mt-auto flex flex-col items-center gap-2">
          <Link href="/credits" aria-label="Crédits photos"
            className="flex w-16 flex-col items-center rounded-2xl px-1 py-2.5 text-[0.65rem] font-semibold text-muted transition hover:bg-surface-high hover:text-primary-bright">
            <span className="text-xl" aria-hidden>📷</span>Crédits
          </Link>
          {email && solde !== null && (
            <Link href="/boutique" aria-label={`Solde : ${solde} Coins — boutique`}
              className="flex w-16 flex-col items-center rounded-2xl bg-primary/15 px-1 py-2 text-[0.65rem] font-bold text-primary-bright transition hover:bg-primary/25">
              <span className="text-lg" aria-hidden>🪙</span>{solde}
            </Link>
          )}
          {email ? (
            <button onClick={async () => { await deconnecter(); location.href = "/"; }}
              aria-label="Se déconnecter"
              className="flex w-16 flex-col items-center gap-1 rounded-2xl px-1 py-2.5 text-[0.65rem] font-semibold text-muted transition hover:bg-surface-high hover:text-primary-bright">
              <span className="text-xl" aria-hidden>👋</span>Sortir
            </button>
          ) : (
            <Link href="/connexion" aria-label="Se connecter"
              className="flex w-16 flex-col items-center gap-1 rounded-2xl px-1 py-2.5 text-[0.65rem] font-semibold text-muted transition hover:bg-surface-high hover:text-primary-bright">
              <span className="text-xl" aria-hidden>🔑</span>Connexion
            </Link>
          )}
        </div>
      </aside>

      {/* Barre du haut — mobile et tablette */}
      <header className="sticky top-0 z-10 border-b border-primary/15 bg-background/85 backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <Link href="/" className="flex items-center gap-2 font-display text-lg font-bold text-primary-bright"><Logo taille={24} /> CardCollector</Link>
          <Link href="/credits" className="rounded-full bg-surface-high px-3 py-2 text-sm font-semibold text-muted">📷 Crédits</Link>
          <div className="flex items-center gap-2">
            {email && solde !== null && (
              <Link href="/boutique" className="rounded-full bg-primary/15 px-3 py-2 text-sm font-bold text-primary-bright">🪙 {solde}</Link>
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
      </header>

      {/* Navigation basse — mobile */}
      <nav aria-label="Navigation principale"
        className="fixed inset-x-3 bottom-3 z-20 flex justify-around rounded-3xl border border-primary/25 bg-surface/95 py-2 shadow-[0_16px_40px_rgba(0,0,0,.55)] backdrop-blur lg:hidden">
        {LIENS.map(l => (
          <Link key={l.href} href={l.href} aria-label={l.nom} aria-current={actif(l.href) ? "page" : undefined}
            className={`flex flex-col items-center gap-0.5 rounded-2xl px-2 py-1 text-[0.6rem] font-semibold transition ${
              actif(l.href) ? "bg-primary text-on-primary" : "text-muted hover:text-primary-bright"}`}>
            <span className="text-lg" aria-hidden>{l.icone}</span>{l.nom}
          </Link>
        ))}
      </nav>
    </>
  );
}
