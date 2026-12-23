"use client";
import { useRef, useState } from "react";
import { PALIERS, palier } from "@/lib/albums";
import { couleursClub, DRAPEAUX } from "@/lib/couleurs-clubs";
import { logoClub } from "@/lib/logos-clubs";
import Logo from "@/components/Logo";
import type { InfoJoueur } from "@/lib/infos-joueurs";
import { nationaliteFr, posteFr } from "@/lib/traductions";

// Carte Cards Collector, fidèle aux références de Matteo, niveaux nommés :
// - Niveau 1 Recrue façon Saliba / Nuno Mendes / PSG : photo plein cadre,
//   cadre géométrique aux couleurs du club, joueur posé fond uni.
// - Niveaux 2 Titulaire / 3 Star : fond stade flouté, zoom et éclairage,
//   ornements dorés, fond étoilé, signature stylisée.
// - Niveau 4 Élite : halo doré. Niveau 5 Légende façon Zidane/Haaland :
//   paillettes, trophée, stats réelles, joueur débordant du cadre.
// - Niveau 6 GOAT : holographique animé + inclinaison 3D souris/doigt.
// Aucun logo de club officiel reproduit ; photo TheSportsDB ou silhouette.
export default function CarteAlbum({ joueur, club, poste, photo, photoAction, exemplaires, mention, grand, photoContain, info, tiltActif = true, eager = false, categorie = "joueur" }: {
  numero?: number; joueur: string; club: string; poste?: string; photo?: string; categorie?: "joueur" | "icone" | "coach";
  exemplaires: number; mention?: string; grand?: boolean; photoContain?: boolean; photoAction?: string; info?: InfoJoueur; tiltActif?: boolean;
  eager?: boolean;
}) {
  const { actuel, suivant } = palier(exemplaires);
  const niveau = actuel ? PALIERS.indexOf(actuel) : -1;
  const cc = couleursClub(club);
  const initiales = joueur.split(/[\s-]+/).map(m => m[0]).slice(0, 2).join("").toUpperCase();
  const nationalite = nationaliteFr(info?.nationalite);
  const drapeau = info?.nationalite ? (DRAPEAUX[info.nationalite] ?? (nationalite ? DRAPEAUX[nationalite] : undefined)) : undefined;
  const posteCourt = posteFr(poste)?.replace("Défenseur", "Déf.").replace("Attaquant", "Att.").replace("Milieu", "Mil.");
  const matchs = info?.carriere?.reduce((s, e) => s + (e.matchs ?? 0), 0) ?? 0;
  const buts = info?.carriere?.reduce((s, e) => s + (e.buts ?? 0), 0) ?? 0;
  const premium = niveau >= 3;
  const photoPrincipale = photo;
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const refCarte = useRef<HTMLDivElement>(null);
  const inclinable = niveau === 5 && tiltActif;
  function incliner(e: React.PointerEvent) {
    if (!inclinable || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = refCarte.current?.getBoundingClientRect(); if (!r) return;
    setTilt({ x: ((e.clientY - r.top) / r.height - .5) * -14, y: ((e.clientX - r.left) / r.width - .5) * 16 });
  }
  const cadre = categorie === "icone" && actuel
    ? { background: "linear-gradient(150deg,#ffffff,#d4af37 45%,#fff8dc 60%,#b8860b)", boxShadow: "0 0 34px rgba(246,226,122,.85)" }
    : categorie === "coach" && actuel
      ? { background: "linear-gradient(150deg,#3a3a3a,#d4af37 55%,#111111)", boxShadow: "0 0 24px rgba(212,175,55,.55)" }
      : !actuel
        ? { background: "linear-gradient(150deg,#3a3a3a,#0a0a0a)" }
    : niveau === 5
      ? { boxShadow: "0 0 36px rgba(127,231,255,.6)" }
      : niveau >= 3
        ? { background: "linear-gradient(150deg,#8a6414,#d4af37 45%,#f6e27a 60%,#8a6414)", boxShadow: "0 0 28px rgba(212,175,55,.5)" }
        : { background: `linear-gradient(150deg, ${cc.accent}, ${cc.accent2} 55%, ${cc.accent})`, boxShadow: "0 8px 22px rgba(0,0,0,.55)" };
  const fond = categorie === "icone" && actuel
    ? "linear-gradient(165deg,#fdf8ea 0%,#f3e3b3 46%,#d9b45c 100%)"
    : categorie === "coach" && actuel
      ? "linear-gradient(165deg,#141210 0%,#000000 78%)"
      : !actuel
        ? "linear-gradient(165deg,#2e2e2e,#101010 75%)"
        : niveau === 2 ? "linear-gradient(165deg,#3d1445,#16081f 78%)"
        : niveau >= 3 ? "linear-gradient(165deg,#1c1508,#000000 78%)"
        : cc.fond;
  return (
    <div ref={refCarte} onPointerMove={incliner} onPointerLeave={() => setTilt({ x: 0, y: 0 })}
      className={`relative rounded-[1.1rem] ${niveau >= 4 ? "p-[7px]" : "p-[5px]"} ${grand ? "w-64 sm:w-72" : "w-full"} ${niveau === 5 ? "cc-holo cc-tilt" : "overflow-hidden"}`}
      style={{ ...cadre, ...(inclinable ? { transform: `perspective(700px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` } : {}) }}>
      {niveau >= 4 && <div aria-hidden className="cc-paillettes pointer-events-none absolute inset-0 z-20" />}
      {actuel?.reflet && niveau < 5 && (
        <div aria-hidden className="cc-brillance pointer-events-none absolute inset-y-0 z-20 w-1/3 bg-white/25 blur-md" />
      )}
      <div className="relative aspect-[3/4.2] overflow-hidden rounded-[0.85rem] text-white" style={{ background: fond }}>
        {niveau >= 2 && <div aria-hidden className="cc-etoiles absolute inset-0" />}
        {photoAction && actuel && photoContain !== false && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photoAction} alt="" aria-hidden loading={eager ? "eager" : "lazy"}
              className="absolute inset-0 h-full w-full scale-110 object-cover"
              style={{ opacity: [0.3,0.38,0.46,0.54,0.62,0.7][Math.max(0,niveau)],
                filter: "blur(7px) brightness(0.62) saturate(1.1)" }} />
            <div aria-hidden className="absolute inset-0"
              style={{ background: "radial-gradient(ellipse at 50% 42%, transparent 42%, rgba(0,0,0,.62) 100%), linear-gradient(180deg, rgba(0,0,0,.42), transparent 34%, transparent 62%, rgba(0,0,0,.55))" }} />
          </>
        )}
        <div aria-hidden className={`cc-stade absolute inset-0 ${niveau === 0 ? "opacity-40" : ""}`} />
        {/* Logo du club en grand fond, ~50 % de transparence, derrière le
            joueur (demande Matteo 2026-12-23) */}
        {actuel && logoClub(club, joueur, categorie) && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logoClub(club, joueur, categorie)} alt="" aria-hidden loading={eager ? "eager" : "lazy"}
            className="pointer-events-none absolute left-1/2 top-[13%] w-[74%] max-w-none -translate-x-1/2 object-contain opacity-50"
            style={{ filter: "drop-shadow(0 6px 18px rgba(0,0,0,.55))" }} />
        )}
        {actuel && <div aria-hidden className="cc-vitesse absolute inset-0" style={{ opacity: [0.25,0.45,0.6,0.75,0.9,1][Math.max(0,niveau)] }} />}
        {niveau >= 3 && <div aria-hidden className="cc-halo-joueur absolute inset-0" />}
        {/* Panneaux géométriques latéraux aux couleurs du club */}
        <span aria-hidden className="absolute inset-y-0 left-0 w-[13%]"
          style={{ background: `linear-gradient(180deg, ${cc.accent} 0%, transparent 130%)`, clipPath: "polygon(0 0,100% 6%,55% 50%,100% 94%,0 100%)", opacity: niveau >= 3 ? .35 : .9 }} />
        <span aria-hidden className="absolute inset-y-0 right-0 w-[13%]"
          style={{ background: `linear-gradient(180deg, ${cc.accent2} 0%, transparent 130%)`, clipPath: "polygon(100% 0,0 6%,45% 50%,0 94%,100% 100%)", opacity: niveau >= 3 ? .35 : .8 }} />
        {/* Photo plein cadre */}
        {photoPrincipale && actuel ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photoPrincipale} alt={joueur} loading={eager ? "eager" : "lazy"}
              className={`absolute inset-0 h-full w-full ${photoContain === false ? "scale-[1.04] object-cover object-[50%_20%]" : "object-contain object-bottom"} ${photoContain === false ? "" : niveau === 0 ? "scale-[1.18] -rotate-1" : niveau === 1 ? "scale-[1.26] -rotate-2" : niveau === 2 ? "scale-[1.34] -rotate-2" : niveau === 3 ? "scale-[1.38] -rotate-3" : "scale-[1.46] -translate-y-[3%] -rotate-3"}`}
              style={{ filter: niveau >= 3 ? "drop-shadow(0 0 22px rgba(246,226,122,.75)) brightness(1.08)" : niveau >= 1 ? "drop-shadow(0 12px 20px rgba(0,0,0,.7)) brightness(1.06) saturate(1.12)" : "drop-shadow(0 10px 18px rgba(0,0,0,.65))" }} />
            {photoContain === false && (
              <div aria-hidden className="absolute inset-0"
                style={{ background: "linear-gradient(180deg, rgba(0,0,0,.38), transparent 30%, transparent 58%, rgba(0,0,0,.62))" }} />
            )}
          </>
        ) : actuel ? (
          <>
            <svg viewBox="0 0 100 100" className="absolute inset-x-0 bottom-[13%] mx-auto h-[80%]" aria-hidden>
              <circle cx="50" cy="28" r="16" fill="rgba(0,0,0,0.6)" />
              <path d="M10 100c4-26 20-37 40-37s36 11 40 37z" fill="rgba(0,0,0,0.6)" />
            </svg>
            <span className={`absolute left-1/2 top-[20%] -translate-x-1/2 font-display font-black ${grand ? "text-6xl" : "text-4xl"}`}
              style={{ color: cc.texte, textShadow: "0 2px 12px rgba(0,0,0,.7)" }}>{initiales}</span>
          </>
        ) : (
          <span className="absolute inset-0 flex items-center justify-center font-display text-6xl font-black text-white/35">?</span>
        )}
        {niveau === 5 && <div aria-hidden className="cc-holo-voile pointer-events-none absolute inset-0 z-10" />}
        {/* Ornements dorés (violette et +) */}
        {niveau >= 2 && (<>
          <span aria-hidden className="absolute left-2 top-1.5 z-10 text-[#f6e27a] drop-shadow">✦</span>
          <span aria-hidden className="absolute right-2 top-1.5 z-10 text-[#f6e27a] drop-shadow">✦</span>
          <span aria-hidden className="absolute left-2 top-[62%] z-10 text-[#f6e27a] drop-shadow">✦</span>
          <span aria-hidden className="absolute right-2 top-[62%] z-10 text-[#f6e27a] drop-shadow">✦</span>
        </>)}
        {/* Haut : drapeau centré, palier à droite */}
        <div className="absolute inset-x-0 top-0 z-10 flex items-start justify-between px-2.5 pt-2">
          <span className="rounded bg-black/55 px-1.5 py-0.5 font-label text-[9px] font-bold uppercase tracking-[0.18em] text-[#f6e27a]">
            {!actuel ? "?" : categorie === "icone" ? "★ ICÔNE" : categorie === "coach" ? "🧠 COACH" : `Niv. ${actuel.niveau} ${actuel.nom}`}
          </span>
          {drapeau && actuel && (
            <span className="rounded-b-lg bg-black/60 px-2.5 pb-1 pt-0.5 text-base leading-none ring-1 ring-white/25"
              style={{ clipPath: "polygon(0 0,100% 0,88% 100%,12% 100%)" }} title={nationalite}>{drapeau}</span>
          )}
          <span className="rounded bg-black/55 px-1.5 py-0.5 font-label text-[9px] font-bold uppercase tracking-[0.18em] text-white/85">
            CC
          </span>
        </div>
        {niveau >= 4 && <span aria-hidden className="absolute right-[5%] top-[24%] z-10 text-xl drop-shadow">🏆</span>}
        {/* Bas : signature, badge poste, nom, club, stats premium */}
        <div className="absolute inset-x-0 bottom-0 z-10">
          {actuel && niveau >= 2 && (
            <p aria-hidden className={`px-4 text-center font-signature leading-none text-[#f6e27a] drop-shadow-[0_2px_8px_rgba(0,0,0,.9)] ${grand ? "text-4xl" : "text-2xl"}`}>
              {info?.nomComplet ?? joueur}
            </p>
          )}
          <div className="relative mt-1 px-3 pb-2.5 pt-5"
            style={{ background: categorie === "icone" && actuel
              ? "linear-gradient(90deg,#fff8dc,#d4af37 55%,#fff3b0)"
              : premium
              ? "linear-gradient(90deg,#000000,#241a08 50%,#000000)"
              : `linear-gradient(90deg, ${cc.accent} 0%, rgba(0,0,0,.88) 78%)`,
              clipPath: "polygon(0 18%, 12% 0, 88% 0, 100% 18%, 100% 100%, 0 100%)" }}>
            {actuel && posteCourt && (
              <span className="absolute top-0.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-black/80 px-2.5 py-0.5 font-label text-[10px] font-black uppercase tracking-widest text-[#f6e27a] ring-1 ring-[#d4af37]/70">
                {posteCourt}
              </span>
            )}
            <p className={`text-center font-display font-black uppercase leading-tight drop-shadow ${grand ? "text-[1.3rem] sm:text-[1.45rem]" : "truncate text-[15px] sm:text-lg"}`} style={categorie === "icone" && actuel ? { color: "#2a1f00" } : undefined}>
              {actuel ? (info?.nomComplet ?? joueur) : "À découvrir"}
            </p>
            <p className="truncate text-center text-[11px] font-semibold uppercase tracking-wider text-white/85" style={categorie === "icone" && actuel ? { color: "#4a3808" } : undefined}>
              {club}{nationalite ? ` · ${nationalite}` : ""}
            </p>
            {niveau >= 4 && (matchs > 0 || buts > 0) && (
              <p className="mt-1 text-center font-label text-[11px] font-bold uppercase tracking-wider text-[#f6e27a]">
                {matchs > 0 && <>{matchs} matchs connus</>}{matchs > 0 && buts > 0 && " · "}{buts > 0 && <>{buts} buts</>}
              </p>
            )}
            {niveau >= 4 && info?.faitMarquant && (
              <p className="mt-0.5 truncate text-center text-[10px] font-semibold text-[#fadfb5]">🏆 {info.faitMarquant}</p>
            )}
            <p className="mt-0.5 truncate text-center text-[11px] font-bold" style={{ color: premium ? "#f6e27a" : "#fadfb5" }}>
              {mention ?? (actuel
                ? `${exemplaires} exemplaire${exemplaires > 1 ? "s" : ""}${suivant ? ` · +${suivant.seuil - exemplaires} pour Niveau ${suivant.niveau} ${suivant.nom}` : " · niveau max !"}`
                : "Ouvre un pack pour la révéler")}
            </p>
            {niveau >= 4 && (
              <p className="mt-1 border-t border-[#d4af37]/50 pt-1 text-center font-label text-[9px] font-black uppercase tracking-[0.3em] text-[#f6e27a]">
                Collection Premium
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Dos de carte : logo de Matteo sur noir et doré, diagonale holographique.
export function DosCarte({ grand }: { grand?: boolean }) {
  return (
    <div className="cc-holo relative overflow-hidden rounded-[1.1rem] p-[5px]" style={{ width: grand ? undefined : "100%" }}>
      <div className={`relative flex aspect-[3/4.2] flex-col items-center justify-center gap-3 overflow-hidden rounded-[0.85rem] ring-1 ring-[#d4af37]/70 ${grand ? "w-64 sm:w-72" : "w-full"}`}
        style={{ background: "radial-gradient(circle at 50% 42%, #241a08 0%, #000000 76%)" }}>
        <div aria-hidden className="cc-holo-voile pointer-events-none absolute inset-0" />
        <span aria-hidden className="absolute left-2 top-1.5 text-[#f6e27a]">✦</span>
        <span aria-hidden className="absolute right-2 top-1.5 text-[#f6e27a]">✦</span>
        <span aria-hidden className="absolute bottom-2 left-2 text-[#f6e27a]">✦</span>
        <span aria-hidden className="absolute bottom-2 right-2 text-[#f6e27a]">✦</span>
        <Logo taille={grand ? 66 : 48} />
        <span className="relative rounded-sm bg-black px-3 py-1 font-label text-[10px] font-bold uppercase tracking-[0.25em] text-[#f6e27a] ring-1 ring-[#d4af37]/70">
          Card Collector
        </span>
      </div>
    </div>
  );
}

// Dos de carte possédée : identité, carrière, fait marquant (données réelles
// uniquement, voir infos-joueurs.ts). Logo CC en filigrane, noir et doré.
export function DosInfos({ joueur, club, info, grand }: {
  joueur: string; club: string; info?: InfoJoueur; grand?: boolean;
}) {
  const age = info?.dateNaissance
    ? Math.floor((Date.now() - new Date(info.dateNaissance).getTime()) / 31557600000)
    : null;
  const identite = [
    info?.nationalite && ["Nationalité", nationaliteFr(info.nationalite) ?? info.nationalite],
    info?.poste && ["Poste", posteFr(info.poste) ?? info.poste],
    age !== null && age > 10 && age < 60 && ["Âge", `${age} ans`],
    info?.taille && ["Taille", info.taille],
  ].filter(Boolean) as [string, string][];
  const carriere = info?.carriere ?? [];
  const t = grand ? "text-sm" : "text-[8.5px] leading-tight sm:text-[10px]";
  return (
    <div className="relative h-full overflow-hidden rounded-2xl p-[5px]"
      style={{ background: "linear-gradient(150deg,#8a6414,#d4af37 55%,#f6e27a)" }}>
      <div className="relative flex h-full flex-col overflow-hidden rounded-xl px-3 py-2.5 text-[#f7ecd2] ring-1 ring-[#d4af37]/60"
        style={{ background: "radial-gradient(circle at 50% 30%, #241a08 0%, #000000 78%)" }}>
        <div aria-hidden className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.13]">
          <Logo taille={grand ? 96 : 68} />
        </div>
        <div className="relative">
          <p className={`truncate font-display font-black uppercase leading-tight text-[#f6e27a] ${grand ? "text-2xl" : "text-[11px] sm:text-sm"}`}>
            {info?.nomComplet ?? joueur}
          </p>
          <p className={`${t} opacity-80`}>{club}</p>
        </div>
        {identite.length > 0 && (
          <dl className={`relative mt-2 grid grid-cols-2 gap-x-2 gap-y-1 ${t}`}>
            {identite.map(([k, v]) => (
              <div key={k}>
                <dt className="font-label uppercase tracking-wider text-[#d4af37]">{k}</dt>
                <dd className="font-semibold leading-tight">{v}</dd>
              </div>
            ))}
          </dl>
        )}
        {carriere.length > 0 && (
          <div className="relative mt-2 min-h-0 flex-1 overflow-hidden">
            <p className={`font-label font-bold uppercase tracking-wider text-[#d4af37] ${t}`}>Carrière</p>
            <ol className={`mt-0.5 space-y-0.5 ${t} leading-tight max-sm:[&>li:nth-child(n+5)]:hidden`}>
              {carriere.slice(-7).map((e, i) => (
                <li key={i} className="flex items-baseline justify-between gap-2">
                  <span className="truncate">
                    {e.club}
                    {e.annees && <span className="opacity-60"> · {e.annees}</span>}
                  </span>
                  {(e.matchs !== undefined || e.buts !== undefined) && (
                    <span className="shrink-0 font-semibold text-[#f6e27a]">
                      {e.matchs !== undefined ? `${e.matchs} m.` : ""}{e.buts !== undefined ? ` ${e.buts} b.` : ""}
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </div>
        )}
        {info?.faitMarquant && (
          <p className={`relative mt-2 rounded bg-[#d4af37]/15 px-2 py-1 font-semibold leading-tight text-[#f6e27a] ${t}`}>
            🏆 {info.faitMarquant}
          </p>
        )}
        {!info && (
          <p className={`relative mt-3 ${t} opacity-80`}>
            Fiche en cours de remplissage pour ce joueur.
          </p>
        )}
        <p className={`relative mt-auto pt-1 text-center font-label uppercase tracking-[0.2em] text-[#d4af37] ${grand ? "text-[10px]" : "text-[8px]"}`}>
          ↩ Touche pour revenir
        </p>
      </div>
    </div>
  );
}
