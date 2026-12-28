"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { session, deconnecter, mesCoins, badgeDuels } from "@/lib/store";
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
  const [menuCompte, setMenuCompte] = useState(false);
  const [badge, setBadge] = useState(0);
  useEffect(() => {
    const e = session(); setEmail(e);
    if (e) {
      mesCoins().then(d => setSolde(d.solde)).catch(() => {});
      // Badge Duels : duels à jouer + résultats non vus, rafraîchi à
      // chaque changement de page (pas de temps réel).
      badgeDuels().then(d => setBadge(d.badge ?? 0)).catch(() => {});
    }
  }, [pathname]);
  const actif = (href: string) => href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <>
      {/* Barre latérale d'icônes — desktop, façon dashboard de jeu */}
      <aside aria-label="Navigation principale"
        className="fixed inset-y-0 left-0 z-20 hidden w-[5.5rem] flex-col items-center gap-1 border-r border-primary/20 cc-liquid-nav py-4 lg:flex">
        <Link href="/" aria-label="CardCollector — accueil" className="mb-4 transition hover:scale-105"><Logo taille={30} /></Link>
        {LIENS.map(l => (
          <Link key={l.href} href={l.href}
            aria-label={l.href === "/duels" && badge > 0 ? `${l.nom}, ${badge} à jouer ou résultat non vu` : l.nom}
            aria-current={actif(l.href) ? "page" : undefined}
            className={`relative flex w-16 flex-col items-center gap-1 rounded-2xl px-1 py-2.5 text-[0.65rem] font-semibold transition ${
              actif(l.href) ? "bg-primary text-on-primary shadow-[0_8px_24px_rgba(212,175,55,.35)]"
              : "text-muted hover:bg-surface-high hover:text-primary-bright"}`}>
            <span className="text-xl" aria-hidden>{l.icone}</span>{l.nom}
            {l.href === "/duels" && badge > 0 && (
              <span aria-hidden className="absolute right-1 top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[0.65rem] font-black text-white">
                {badge > 9 ? "9+" : badge}
              </span>
            )}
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

      {/* Barre du haut — mobile et tablette : adaptative, pseudo et
          déconnexion dans le menu compte (correction Matteo 2026-12-25,
          l'en-tête faisait 459 px et décalait toute la page à 375 px) */}
      <header className="sticky top-0 z-30 border-b border-primary/15 cc-liquid-nav lg:hidden">
        <div className="mx-auto flex w-full min-w-0 max-w-6xl items-center gap-2 px-3 py-3">
          <Link href="/" className="flex min-w-0 flex-1 items-center gap-2 font-display text-base font-bold text-primary-bright">
            <Logo taille={24} />
            <span className="truncate">CardCollector</span>
          </Link>
          {email && solde !== null && (
            <Link href="/boutique" aria-label={`Solde : ${solde} Coins — boutique`}
              className="shrink-0 rounded-full bg-primary/15 px-2.5 py-2 text-sm font-bold text-primary-bright">🪙 {solde}</Link>
          )}
          <div className="relative shrink-0">
            <button onClick={() => setMenuCompte(m => !m)} aria-expanded={menuCompte}
              aria-label={email ? "Menu compte" : "Menu"}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-surface-high text-lg text-primary-bright ring-1 ring-primary/25">
              👤
            </button>
            {menuCompte && (
              <>
                <button aria-hidden tabIndex={-1} onClick={() => setMenuCompte(false)}
                  className="fixed inset-0 z-10 cursor-default" />
                <div className="absolute right-0 top-full z-20 mt-2 w-56 max-w-[calc(100vw-1.5rem)] rounded-2xl border border-primary/25 cc-liquid-nav p-2 shadow-[0_18px_44px_rgba(0,0,0,.6)]">
                  {email && (
                    <p className="truncate px-3 py-2 font-display text-sm font-bold text-primary-bright">
                      {email.split("@")[0]}
                    </p>
                  )}
                  <Link href="/credits" onClick={() => setMenuCompte(false)}
                    className="block rounded-xl px-3 py-2.5 text-sm font-semibold text-muted hover:bg-surface-high hover:text-primary-bright">
                    📷 Crédits photos
                  </Link>
                  {email ? (
                    <button onClick={async () => { await deconnecter(); location.href = "/"; }}
                      className="block w-full rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-muted hover:bg-surface-high hover:text-primary-bright">
                      👋 Déconnexion
                    </button>
                  ) : (
                    <Link href="/connexion" onClick={() => setMenuCompte(false)}
                      className="block rounded-xl px-3 py-2.5 text-sm font-semibold text-primary-bright hover:bg-surface-high">
                      🔑 Connexion
                    </Link>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Navigation basse — mobile */}
      <nav aria-label="Navigation principale"
        className="fixed inset-x-3 bottom-3 z-20 flex justify-around rounded-3xl border border-primary/25 cc-liquid-nav py-2 shadow-[0_16px_40px_rgba(0,0,0,.55)] lg:hidden">
        {LIENS.map(l => (
          <Link key={l.href} href={l.href}
            aria-label={l.href === "/duels" && badge > 0 ? `${l.nom}, ${badge} à jouer ou résultat non vu` : l.nom}
            aria-current={actif(l.href) ? "page" : undefined}
            className={`relative flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-2xl px-0.5 py-1 text-[0.55rem] font-semibold tracking-tight transition ${
              actif(l.href) ? "bg-primary text-on-primary" : "text-muted hover:text-primary-bright"}`}>
            <span className="text-lg" aria-hidden>{l.icone}</span>
            <span className="max-w-full truncate">{l.nom}</span>
            {l.href === "/duels" && badge > 0 && (
              <span aria-hidden className="absolute right-1 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-0.5 text-[0.6rem] font-black text-white">
                {badge > 9 ? "9+" : badge}
              </span>
            )}
          </Link>
        ))}
      </nav>
    </>
  );
}
