"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { session, deconnecter, mesCoins, badgeDuels } from "@/lib/store";
import Logo from "@/components/Logo";

// 5 onglets (ergonomie Matteo 2026-12-29) : Jouer = mini-jeux + duels,
// Profil = identité, collection, vitrine, amis, classement, passe. Icones au trait de la maquette.
const LIENS = [
  { href: "/", nom: "Accueil", actif: (p: string) => p === "/",
    chemins: ["M3 11.5 12 4l9 7.5", "M5.5 10v10h13V10"] },
  { href: "/albums", nom: "Albums", actif: (p: string) => p.startsWith("/albums"),
    chemins: ["M4 6.5A2.5 2.5 0 0 1 6.5 4H20v13.5H6.5A2.5 2.5 0 0 0 4 20z", "M4 17.5V6.5", "M9 4v13.5"] },
  { href: "/jeu", nom: "Jouer", actif: (p: string) => p.startsWith("/jeu") || p.startsWith("/duels"),
    chemins: ["M7 12h4M9 10v4", "M15.5 11.5h.01M18 14h.01", "M6.5 7h11a4.5 4.5 0 0 1 4.4 5.6l-.7 2.6a3 3 0 0 1-5.3 1.2L14.6 15H9.4l-1.3 1.4a3 3 0 0 1-5.3-1.2l-.7-2.6A4.5 4.5 0 0 1 6.5 7z"] },
  { href: "/boutique", nom: "Boutique", actif: (p: string) => p.startsWith("/boutique"),
    chemins: ["M5 8h14l-1 12H6z", "M9 8V6.5a3 3 0 0 1 6 0V8"] },
  { href: "/profil", nom: "Profil", actif: (p: string) => ["/profil","/vitrine","/classement","/collection","/communaute","/pass"].some(x => p.startsWith(x)),
    chemins: ["M12 11.5a3.8 3.8 0 1 0 0-7.6 3.8 3.8 0 0 0 0 7.6z", "M5 20c.8-4 3.6-5.5 7-5.5s6.2 1.5 7 5.5"] },
];
function IconeTrait({ chemins }: { chemins: string[] }) {
  return (
    <svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {chemins.map(d => <path key={d} d={d} />)}
    </svg>
  );
}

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
  const indexActif = Math.max(0, LIENS.findIndex(l => l.actif(pathname)));

  return (
    <>
      {/* Barre latérale d'icônes — desktop, façon dashboard de jeu */}
      <aside aria-label="Navigation principale"
        className="fixed inset-y-0 left-0 z-20 hidden w-[5.5rem] flex-col items-center gap-1 border-r border-primary/20 verre py-4 lg:flex">
        <Link href="/" aria-label="CardCollector — accueil" className="mb-4 transition hover:scale-105"><Logo taille={30} /></Link>
        {LIENS.map(l => (
          <Link key={l.href} href={l.href}
            aria-label={l.href === "/jeu" && badge > 0 ? `${l.nom}, ${badge} duel à jouer ou résultat non vu` : l.nom}
            aria-current={l.actif(pathname) ? "page" : undefined}
            className={`relative flex w-16 flex-col items-center gap-1 rounded-2xl px-1 py-2.5 text-[11px] font-semibold transition ${
              l.actif(pathname) ? "bg-primary text-on-primary shadow-[0_8px_24px_rgba(212,175,55,.35)]"
              : "text-muted hover:bg-surface-high hover:text-primary-bright"}`}>
            <IconeTrait chemins={l.chemins} />{l.nom}
            {l.href === "/jeu" && badge > 0 && (
              <span aria-hidden className="absolute right-1 top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[11px] font-black text-white">
                {badge > 9 ? "9+" : badge}
              </span>
            )}
          </Link>
        ))}
        <div className="mt-auto flex flex-col items-center gap-2">
          <Link href="/credits" aria-label="Crédits photos"
            className="flex w-16 flex-col items-center rounded-2xl px-1 py-2.5 text-[11px] font-semibold text-muted transition hover:bg-surface-high hover:text-primary-bright">
            <IconeTrait chemins={["M4 8h3l2-2.5h6L17 8h3v11H4z", "M12 16.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z"]} />Crédits
          </Link>
          {email && solde !== null && (
            <Link href="/boutique" aria-label={`Solde : ${solde} Coins — boutique`}
              className="flex w-16 flex-col items-center rounded-2xl bg-primary/15 px-1 py-2 text-[11px] font-bold text-primary-bright transition hover:bg-primary/25">
              <span aria-hidden className="h-5 w-5 rounded-full bg-[radial-gradient(circle_at_35%_30%,#fff,#b9bec8_55%,#6b707a)]" />{solde} Coins
            </Link>
          )}
          {email ? (
            <button onClick={async () => { await deconnecter(); location.href = "/"; }}
              aria-label="Se déconnecter"
              className="flex w-16 flex-col items-center gap-1 rounded-2xl px-1 py-2.5 text-[11px] font-semibold text-muted transition hover:bg-surface-high hover:text-primary-bright">
              <IconeTrait chemins={["M9 5H5v14h4", "M15 8l4 4-4 4", "M19 12H9"]} />Sortir
            </button>
          ) : (
            <Link href="/connexion" aria-label="Se connecter"
              className="flex w-16 flex-col items-center gap-1 rounded-2xl px-1 py-2.5 text-[11px] font-semibold text-muted transition hover:bg-surface-high hover:text-primary-bright">
              <IconeTrait chemins={["M14 10a4 4 0 1 0-4 4c.5 0 1-.1 1.4-.3L20 20v-3h-3v-3h-3l-1.4-1.4c.2-.4.4-.9.4-1.6z"]} />Connexion
            </Link>
          )}
        </div>
      </aside>

      {/* En-tete mobile (maquette Matteo 2026-12-29) : plus de bandeau
          plein, deux pilules flottantes en verre + fondu sombre en haut. */}
      <div className="cc-fondu-haut" aria-hidden />
      <header className="fixed inset-x-3 top-[calc(10px+env(safe-area-inset-top))] z-30 flex items-center justify-between gap-2 lg:hidden">
        <Link href="/" aria-label="CardCollector — accueil"
          className="verre cc-pilule min-w-0 font-display text-primary-bright">
          <Logo taille={24} />
          <span className="truncate">CardCollector</span>
        </Link>
        <div className="verre cc-pilule shrink-0 !px-3">
          {email && solde !== null && (
            <Link href="/boutique" aria-label={`Solde : ${solde} Coins — boutique`}
              className="flex min-h-11 items-center gap-1.5 font-bold text-primary-bright">
              <span aria-hidden className="h-4 w-4 rounded-full bg-[radial-gradient(circle_at_35%_30%,#fff,#b9bec8_55%,#6b707a)]" />
              {solde}
            </Link>
          )}
          <div className="relative">
            <button onClick={() => setMenuCompte(m => !m)} aria-expanded={menuCompte}
              aria-label={email ? "Menu compte" : "Menu"}
              className="flex h-11 w-11 items-center justify-center rounded-full text-primary-bright">
              <IconeTrait chemins={LIENS[4].chemins} />
            </button>
            {menuCompte && (
              <>
                <button aria-hidden tabIndex={-1} onClick={() => setMenuCompte(false)}
                  className="fixed inset-0 z-10 cursor-default" />
                <div className="verre absolute right-0 top-full z-20 mt-2 w-56 max-w-[calc(100vw-1.5rem)] rounded-3xl p-2">
                  {email && (
                    <p className="truncate px-3 py-2 font-display text-sm font-bold text-primary-bright">
                      {email.split("@")[0]}
                    </p>
                  )}
                  <Link href="/classement" onClick={() => setMenuCompte(false)}
                    className="flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold text-foreground/85">
                    Classement
                  </Link>
                  {[["/collection","Collection"],["/rarete","Rareté et chances"],["/pass","Passe premium"],["/communaute","Communauté et échanges"],["/combat","Combat"]].map(([href,nom]) => (
                    <Link key={href} href={href} onClick={() => setMenuCompte(false)}
                      className="flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold text-foreground/85">{nom}</Link>
                  ))}
                  <Link href="/credits" onClick={() => setMenuCompte(false)}
                    className="flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold text-foreground/85">
                    Crédits photos
                  </Link>
                  {email ? (
                    <button onClick={async () => { await deconnecter(); location.href = "/"; }}
                      className="flex min-h-11 w-full items-center rounded-xl px-3 text-left text-sm font-semibold text-foreground/85">
                      Déconnexion
                    </button>
                  ) : (
                    <Link href="/connexion" onClick={() => setMenuCompte(false)}
                      className="flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold text-primary-bright">
                      Connexion
                    </Link>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </header>
      {/* Place reservee aux pilules flottantes sur mobile. */}
      <div aria-hidden className="h-[calc(64px+env(safe-area-inset-top))] lg:hidden" />

      {/* Barre d'onglets mobile : pilule flottante en verre, icones au
          trait, goutte qui glisse avec un leger rebond (maquette). */}
      <nav aria-label="Navigation principale"
        className="verre fixed inset-x-3.5 bottom-[calc(12px+env(safe-area-inset-bottom))] z-20 mx-auto flex h-[66px] max-w-[460px] rounded-full p-[5px] lg:hidden">
        <div aria-hidden className="cc-goutte"
          style={{ transform: `translateX(${indexActif * 100}%)` }} />
        {LIENS.map(l => (
          <Link key={l.href} href={l.href}
            aria-label={l.href === "/jeu" && badge > 0 ? `${l.nom}, ${badge} duel à jouer ou résultat non vu` : l.nom}
            aria-current={l.actif(pathname) ? "page" : undefined}
            className={`cc-tab relative z-[1] flex min-h-11 min-w-0 flex-1 flex-col items-center justify-center gap-[3px] text-[11px] font-semibold ${
              l.actif(pathname) ? "text-primary-bright" : "text-foreground/75"}`}>
            <IconeTrait chemins={l.chemins} />
            <span className="max-w-full truncate">{l.nom}</span>
            {l.href === "/jeu" && badge > 0 && (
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
