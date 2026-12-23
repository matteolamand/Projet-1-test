"use client";
import { couleursClub, DRAPEAUX } from "@/lib/couleurs-clubs";
import { logoClub } from "@/lib/logos-clubs";
import { nationaliteFr } from "@/lib/traductions";
import type { InfoJoueur } from "@/lib/infos-joueurs";

// APERÇU nouveau design de carte (références Matteo 2026-12-23 :
// Nuno Mendes bordure dorée, Saliba bordure argentée). Inventaire exact
// des références : cadre géométrique couleurs du club, coins coupés,
// panneaux latéraux anguleux, drapeau en hexagone haut centre, numéro de
// maillot à gauche, logo du club petit à droite intégré au cadre, double
// image (portrait grand derrière + joueur en action devant), poste en
// trapèze bas centre (codes LB/CB…), nom prénom + NOM en capitales.
// Pas encore généralisé : échantillon seulement, en attente du jugement
// de Matteo. Aucune image des références copiée : photos existantes
// TheSportsDB (thumb = portrait/fond, cutout = joueur devant).
export default function CarteNouveauDesign({ joueur, club, photo, photoAction, info,
  numeroMaillot, codePoste, bordure = "or", categorie = "joueur", eager = false }: {
  joueur: string; club: string; photo?: string; photoAction?: string; info?: InfoJoueur;
  numeroMaillot?: number; codePoste: string; bordure?: "or" | "argent";
  categorie?: "joueur" | "icone" | "coach"; eager?: boolean;
}) {
  const cc = couleursClub(club);
  const nationalite = nationaliteFr(info?.nationalite);
  const drapeau = info?.nationalite
    ? (DRAPEAUX[info.nationalite] ?? (nationalite ? DRAPEAUX[nationalite] : undefined))
    : undefined;
  const nomComplet = info?.nomComplet ?? joueur;
  const mots = nomComplet.split(" ");
  const prenom = mots[0];
  const nom = mots.length > 1 ? mots[mots.length - 1] : "";
  const logo = logoClub(club, joueur, categorie);
  const metal = bordure === "or"
    ? "linear-gradient(150deg,#8a6414,#f6e27a 30%,#d4af37 52%,#fff3b0 72%,#7a5510)"
    : "linear-gradient(150deg,#6b7280,#f8fafc 30%,#cbd5e1 52%,#ffffff 72%,#64748b)";
  const coupe = "polygon(7% 0,93% 0,100% 5%,100% 95%,93% 100%,7% 100%,0 95%,0 5%)";
  return (
    <div className="relative w-full" style={{ filter: "drop-shadow(0 18px 34px rgba(0,0,0,.65))" }}>
      {/* Bordure métallique, coins coupés */}
      <div className="p-[6px]" style={{ background: metal, clipPath: coupe }}>
        {/* Cadre géométrique couleurs du club */}
        <div className="relative p-[10px]" style={{ background: `linear-gradient(165deg, ${cc.accent} 0%, #0a0a12 58%, ${cc.accent} 135%)`, clipPath: coupe }}>
          {/* Panneaux anguleux latéraux */}
          <span aria-hidden className="absolute inset-y-0 left-0 z-10 w-[15%]"
            style={{ background: `linear-gradient(180deg, ${cc.accent}, rgba(0,0,0,.55))`, clipPath: "polygon(0 0,100% 8%,38% 38%,100% 62%,38% 92%,100% 100%,0 100%)", opacity: .92 }} />
          <span aria-hidden className="absolute inset-y-0 right-0 z-10 w-[15%]"
            style={{ background: `linear-gradient(180deg, ${cc.accent2}, rgba(0,0,0,.55))`, clipPath: "polygon(100% 0,0 8%,62% 38%,0 62%,62% 92%,0 100%,100% 100%)", opacity: .85 }} />
          {/* Fenêtre centrale */}
          <div className="relative aspect-[3/4.05] overflow-hidden text-white"
            style={{ background: cc.fond, clipPath: "polygon(6% 0,94% 0,100% 4%,100% 96%,94% 100%,6% 100%,0 96%,0 4%)" }}>
            {/* Portrait grand derrière (thumb) */}
            {photoAction && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photoAction} alt="" aria-hidden loading={eager ? "eager" : "lazy"}
                className="absolute inset-0 h-full w-full scale-[1.04] object-cover object-[50%_8%] opacity-90"
                style={{ filter: "brightness(.92) saturate(1.18) contrast(1.06)" }} />
            )}
            <div aria-hidden className="absolute inset-0"
              style={{ background: `radial-gradient(90% 62% at 50% 30%, transparent 40%, rgba(0,0,0,.55) 100%), linear-gradient(180deg, rgba(0,0,0,.34), transparent 30%, transparent 56%, rgba(0,0,0,.72))` }} />
            {/* Joueur en action devant (cutout) */}
            {photo && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photo} alt={joueur} loading={eager ? "eager" : "lazy"}
                className="absolute bottom-[10%] left-1/2 h-[66%] max-w-none -translate-x-[38%] object-contain object-bottom"
                style={{ filter: "drop-shadow(0 16px 22px rgba(0,0,0,.75)) brightness(1.05) saturate(1.1)" }} />
            )}
            {/* Drapeau hexagone haut centre */}
            {drapeau && (
              <span title={nationalite} className="absolute left-1/2 top-0 z-20 flex h-9 w-16 -translate-x-1/2 items-center justify-center text-xl leading-none ring-1 ring-white/40"
                style={{ background: `linear-gradient(90deg, ${cc.accent}, rgba(0,0,0,.72), ${cc.accent2})`, clipPath: "polygon(18% 0,82% 0,100% 50%,82% 100%,18% 100%,0 50%)" }}>
                {drapeau}
              </span>
            )}
            {/* Numéro de maillot à gauche */}
            {numeroMaillot !== undefined && (
              <span className="absolute left-[4%] top-[42%] z-20 font-display text-4xl font-black leading-none text-white drop-shadow-[0_3px_10px_rgba(0,0,0,.9)] sm:text-5xl">
                {numeroMaillot}
              </span>
            )}
            {/* Logo du club petit à droite, intégré au cadre */}
            {logo && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logo} alt={club} loading={eager ? "eager" : "lazy"}
                className="absolute right-[3.5%] top-[44%] z-20 w-[13%] object-contain drop-shadow-[0_4px_10px_rgba(0,0,0,.8)]" />
            )}
            {categorie === "icone" && (
              <span className="absolute left-[4%] top-[13%] z-20 rounded-full bg-gradient-to-r from-white via-[#f6e27a] to-[#d4af37] px-2.5 py-1 font-label text-[10px] font-black uppercase tracking-[0.18em] text-[#2a1f00] shadow">
                ★ Icône
              </span>
            )}
            {/* Bas : poste trapèze + nom */}
            <div className="absolute inset-x-0 bottom-0 z-20">
              <div className="mx-auto w-fit px-7 py-1 text-center font-display text-base font-black tracking-[0.2em] text-white ring-1 ring-white/35"
                style={{ background: "rgba(5,8,20,.88)", clipPath: "polygon(14% 0,86% 0,100% 100%,0 100%)" }}>
                {codePoste}
              </div>
              <div className="px-3 pb-2.5 pt-1.5 text-center"
                style={{ background: `linear-gradient(90deg, ${cc.accent} 0%, rgba(0,0,0,.92) 82%)`, clipPath: "polygon(0 22%,10% 0,90% 0,100% 22%,100% 100%,0 100%)" }}>
                <p className="truncate font-display text-[15px] font-black leading-tight drop-shadow sm:text-2xl">
                  {prenom}{nom && <> <span className="uppercase">{nom}</span></>}
                </p>
                <p className="truncate text-[10px] font-bold uppercase tracking-[0.22em] text-white/80">{club}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
