"use client";
import { useRef, useState } from "react";
import { couleursClub } from "@/lib/couleurs-clubs";
import { logoClub } from "@/lib/logos-clubs";
import type { InfoJoueur } from "@/lib/infos-joueurs";

// Carte Star signée (Matteo 2026-12-24), sobre comme sa référence
// Baturina : cadre doré épais, liseré couleur du club, photo d'action
// plein cadre, bandeau bas sombre aux couleurs du club, nom en capitales
// et signature dorée stylisée par-dessus (police manuscrite, jamais la
// vraie signature copiée). Rien d'autre : pas de numéro, pas de poste.
export default function CarteStar({ joueur, club, photo, photoAction, photoContain,
  exemplaires, mention, grand = false, info, eager = false, vivante = false }: {
  joueur: string; club: string; photo?: string; photoAction?: string;
  photoContain?: boolean; exemplaires: number; mention?: string;
  grand?: boolean; info?: InfoJoueur; eager?: boolean; vivante?: boolean;
}) {
  const cc = couleursClub(club);
  const inconnu = exemplaires === 0;
  const nomComplet = info?.nomComplet ?? joueur;
  const logo = logoClub(club, joueur, "star");
  // Photo d'action plein cadre si dispo, sinon la photo principale.
  const imgAction = photoAction && photoAction !== photo ? photoAction : undefined;
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const ref = useRef<HTMLDivElement>(null);
  function incliner(e: React.PointerEvent) {
    if (!vivante || inconnu || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = ref.current?.getBoundingClientRect(); if (!r) return;
    setTilt({ x: ((e.clientY - r.top) / r.height - .5) * -13,
      y: ((e.clientX - r.left) / r.width - .5) * 15 });
  }
  return (
    <div ref={ref} onPointerMove={incliner} onPointerLeave={() => setTilt({ x: 0, y: 0 })}
      className={`cc-carte-anim relative [container-type:inline-size] ${grand ? "w-64 sm:w-72" : "w-full"} ${vivante ? "cc-tilt" : ""}`}
      style={{ filter: "drop-shadow(0 22px 38px rgba(212,175,55,.35))",
        ...(vivante && !inconnu ? { transform: `perspective(700px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` } : {}) }}>
      {/* Cadre doré épais */}
      <div className="relative aspect-[72/100] overflow-hidden rounded-[6%/4.4%] p-[3.4%]"
        style={{ background: inconnu
          ? "linear-gradient(150deg,#3a3a3a,#141414 55%,#2e2e2e)"
          : "linear-gradient(150deg,#7a5510,#f6e27a 26%,#c9972f 50%,#fff3b0 72%,#8a6414)" }}>
        <span aria-hidden className="cc-bordure-pailletee pointer-events-none absolute inset-y-0 left-0 z-40 w-[2%]" />
        <span aria-hidden className="cc-bordure-pailletee pointer-events-none absolute inset-y-0 right-0 z-40 w-[2%]" />
        <div className="relative h-full w-full overflow-hidden rounded-[3.5%/2.6%]"
          style={{ background: `linear-gradient(172deg, ${cc.cadre} 0%, ${cc.cadre2} 135%)`,
            boxShadow: `inset 0 0 0 2px ${inconnu ? "#2e2e2e" : cc.accent}` }}>
          {/* Photo action plein cadre */}
          <div className="absolute inset-x-[3%] bottom-[17%] top-[3%] overflow-hidden rounded-[2%/1.6%]"
            style={{ background: cc.fond, boxShadow: `inset 0 0 0 2px ${cc.accent}` }}>
            {!inconnu && imgAction ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={imgAction} alt={joueur} loading={eager ? "eager" : "lazy"}
                className="absolute inset-0 h-full w-full object-cover object-[50%_22%]"
                style={{ filter: "saturate(1.15) contrast(1.06)" }} />
            ) : !inconnu && photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photo} alt={joueur} loading={eager ? "eager" : "lazy"}
                className={photoContain
                  ? "absolute bottom-0 left-1/2 h-[96%] max-w-none -translate-x-1/2 object-contain object-bottom"
                  : "absolute inset-0 h-full w-full object-cover object-[50%_22%]"}
                style={{ filter: "saturate(1.15) contrast(1.06) drop-shadow(0 16px 20px rgba(0,0,0,.7))" }} />
            ) : inconnu ? (
              <span className="absolute inset-0 flex items-center justify-center font-display text-[24cqw] font-black text-white/30">?</span>
            ) : (
              <svg viewBox="0 0 100 100" className="absolute inset-x-0 bottom-[2%] mx-auto h-[84%]" aria-hidden>
                <circle cx="50" cy="28" r="16" fill="rgba(0,0,0,0.62)" />
                <path d="M10 100c4-26 20-37 40-37s36 11 40 37z" fill="rgba(0,0,0,0.62)" />
              </svg>
            )}
            <span aria-hidden className="absolute inset-0 pointer-events-none"
              style={{ boxShadow: "inset 0 -36px 44px rgba(0,0,0,.45)" }} />
            {vivante && !inconnu && <span aria-hidden className="cc-eclat-carte pointer-events-none absolute inset-0 z-20" />}
          </div>
          {/* Bandeau bas : nom capitales + signature dorée (référence) */}
          <div className="absolute inset-x-[3%] bottom-[2.5%] flex h-[13.5%] flex-col items-center justify-center text-center">
            <p className="max-w-full truncate font-display text-[7.6cqw] font-black uppercase leading-none tracking-wide text-white"
              style={{ textShadow: "0 3px 10px rgba(0,0,0,.65)" }}>
              {inconnu ? "À découvrir" : nomComplet}
            </p>
            {!inconnu && (
              <p aria-hidden className="-mt-[1.2cqw] max-w-[92%] truncate font-signature text-[8.6cqw] leading-none text-[#f6e27a]"
                style={{ textShadow: "0 2px 10px rgba(0,0,0,.95)", transform: "rotate(-3deg)" }}>
                {nomComplet}
              </p>
            )}
            <p className="mt-[0.6cqw] flex max-w-full items-center gap-[1.5cqw] truncate text-[3.2cqw] font-bold uppercase tracking-[0.18em] text-[#fadfb5]">
              {logo && !inconnu && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={logo} alt="" aria-hidden loading="lazy" className="h-[4.4cqw] w-[4.4cqw] object-contain" />
              )}
              <span className="truncate">{mention ?? (inconnu ? "Ouvre un pack pour la révéler" : `✍️ Star signée · ${club}`)}</span>
            </p>
          </div>
          <span aria-hidden className="cc-reflet-carte pointer-events-none absolute inset-0 z-30" />
        </div>
      </div>
    </div>
  );
}
