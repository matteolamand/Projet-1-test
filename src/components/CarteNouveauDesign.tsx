"use client";
import { couleursClub } from "@/lib/couleurs-clubs";
import { logoClub } from "@/lib/logos-clubs";
import type { InfoJoueur } from "@/lib/infos-joueurs";

// Aperçu fidèle aux références de Matteo (2026-12-23, Nuno Mendes /
// Saliba) — inventaire pixel par pixel : carte portrait ~72/100, bordure
// métallique dorée/argentée texturée coins arrondis, cadre géométrique
// couleurs du club à panneaux latéraux anguleux et diagonales métal,
// fenêtre centrale, portrait très grand derrière remplissant le haut,
// montage deuxième photo action en pied devant en bas, fond dramatique
// lueur/particules, drapeau pays hexagone haut centre intégré au cadre,
// numéro de maillot grand à gauche sur le panneau, logo club petit à
// droite intégré au cadre, poste trapèze juste au-dessus du nom, nom bas
// prénom + NOM capitales sur bandeau club. Échantillon 2 cartes seulement,
// aucune image des références copiée (photos TheSportsDB existantes :
// cutout = portrait derrière, render = action en pied devant).
export default function CarteNouveauDesign({ joueur, club, photo, photoAction, portrait, action,
  info, numeroMaillot, codePoste, bordure = "or", pays, categorie = "joueur", eager = false }: {
  joueur: string; club: string; photo?: string; photoAction?: string;
  portrait?: string; action?: string; info?: InfoJoueur;
  numeroMaillot?: number; codePoste: string; bordure?: "or" | "argent";
  pays?: "PT" | "FR"; categorie?: "joueur" | "icone" | "coach"; eager?: boolean;
}) {
  const cc = couleursClub(club);
  const nomComplet = info?.nomComplet ?? joueur;
  const mots = nomComplet.split(" ");
  const prenom = mots[0];
  const nom = mots.length > 1 ? mots[mots.length - 1] : "";
  const logo = logoClub(club, joueur, categorie);
  const imgPortrait = portrait ?? photo;
  const imgAction = action ?? photo;
  const or = bordure === "or";
  const metal = or
    ? "linear-gradient(150deg,#8a6414,#e8c766 28%,#b98a24 52%,#f6e27a 74%,#7a5510)"
    : "linear-gradient(150deg,#6b7280,#e2e8f0 28%,#94a3b8 52%,#ffffff 74%,#64748b)";
  const metalFin = or ? "#e8c766" : "#e2e8f0";
  const cadre = club === "Arsenal"
    ? "linear-gradient(160deg,#c4000d 0%,#7a0008 42%,#101c3a 78%,#c4000d 125%)"
    : "linear-gradient(160deg,#123a7d 0%,#081a3d 48%,#050d24 78%,#123a7d 125%)";
  const fondFenetre = club === "Arsenal"
    ? "radial-gradient(85% 58% at 30% 22%, rgba(255,70,60,.85), transparent 58%), radial-gradient(75% 55% at 82% 30%, rgba(16,28,58,.95), transparent 65%), linear-gradient(165deg,#8f0f1d,#16060d 72%)"
    : "radial-gradient(80% 55% at 68% 26%, rgba(255,92,40,.78), transparent 58%), radial-gradient(70% 50% at 22% 18%, rgba(218,41,28,.5), transparent 62%), linear-gradient(170deg,#2a0d08,#070b1d 74%)";
  return (
    <div className="relative w-full [container-type:inline-size]"
      style={{ filter: "drop-shadow(0 22px 38px rgba(0,0,0,.7))" }}>
      <div className="relative aspect-[72/100] overflow-hidden rounded-[7%/5%] p-[1.6%]"
        style={{ background: metal }}>
        {/* Cadre géométrique couleurs du club */}
        <div className="relative h-full w-full overflow-hidden rounded-[6%/4.4%]" style={{ background: cadre }}>
          {/* Diagonales métal du cadre */}
          <span aria-hidden className="absolute left-0 top-0 z-10 h-[6.5%] w-[28%]"
            style={{ background: metal, clipPath: "polygon(0 0,100% 0,58% 100%,0 42%)", opacity: .95 }} />
          <span aria-hidden className="absolute right-0 top-0 z-10 h-[6.5%] w-[28%]"
            style={{ background: metal, clipPath: "polygon(0 0,100% 0,100% 42%,42% 100%)", opacity: .95 }} />
          <span aria-hidden className="absolute bottom-0 left-0 z-10 h-[10%] w-[24%]"
            style={{ background: metal, clipPath: "polygon(0 58%,42% 0,100% 100%,0 100%)", opacity: .9 }} />
          <span aria-hidden className="absolute bottom-0 right-0 z-10 h-[10%] w-[24%]"
            style={{ background: metal, clipPath: "polygon(58% 0,100% 58%,100% 100%,0 100%)", opacity: .9 }} />
          {/* Panneaux latéraux anguleux */}
          <span aria-hidden className="absolute left-0 top-[16%] z-10 h-[62%] w-[13.5%]"
            style={{ background: `linear-gradient(180deg, ${club === "Arsenal" ? "#c4000d" : "#123a7d"}, rgba(0,0,0,.62))`,
              clipPath: "polygon(0 0,100% 7%,30% 34%,100% 52%,30% 78%,100% 100%,0 100%)" }} />
          <span aria-hidden className="absolute right-0 top-[16%] z-10 h-[62%] w-[13.5%]"
            style={{ background: `linear-gradient(180deg, ${club === "Arsenal" ? "#16265e" : cc.accent}, rgba(0,0,0,.62))`,
              clipPath: "polygon(100% 0,0 7%,70% 34%,0 52%,70% 78%,0 100%,100% 100%)" }} />
          {/* Rayures fines sur panneaux */}
          <span aria-hidden className="absolute left-[1.2%] top-[24%] z-10 h-[44%] w-[3.5%] opacity-70"
            style={{ background: `repeating-linear-gradient(180deg, ${metalFin} 0 2px, transparent 2px 7px)` }} />
          <span aria-hidden className="absolute right-[1.2%] top-[24%] z-10 h-[44%] w-[3.5%] opacity-70"
            style={{ background: `repeating-linear-gradient(180deg, ${metalFin} 0 2px, transparent 2px 7px)` }} />

          {/* Fenêtre centrale */}
          <div className="absolute bottom-[12.5%] left-[11%] right-[11%] top-[7.2%] overflow-hidden"
            style={{ background: fondFenetre,
              clipPath: "polygon(7% 0,93% 0,100% 5%,100% 94%,88% 100%,12% 100%,0 94%,0 5%)",
              boxShadow: `inset 0 0 0 2px ${metalFin}` }}>
            {/* Particules / étincelles */}
            <span aria-hidden className="absolute inset-0 opacity-35"
              style={{ backgroundImage: "radial-gradient(rgba(255,214,140,.95) 1.2px, transparent 1.8px), radial-gradient(rgba(255,255,255,.8) 1px, transparent 1.6px)",
                backgroundSize: "53px 47px, 37px 61px", backgroundPosition: "8px 14px, 22px 4px" }} />
            {/* Logo club en filigrane dramatique */}
            {logo && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logo} alt="" aria-hidden loading={eager ? "eager" : "lazy"}
                className="absolute -right-[16%] top-[4%] w-[72%] object-contain opacity-[.07] mix-blend-screen" />
            )}
            {/* Portrait très grand derrière */}
            {imgPortrait && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={imgPortrait} alt="" aria-hidden loading={eager ? "eager" : "lazy"}
                className="absolute -top-[6%] right-[-36%] h-[100%] max-w-none object-contain object-top"
                style={{ filter: "drop-shadow(-14px 18px 26px rgba(0,0,0,.8)) saturate(1.22) contrast(1.08) brightness(1.04)",
                  maskImage: "linear-gradient(180deg,#000 76%,transparent 99%)",
                  WebkitMaskImage: "linear-gradient(180deg,#000 76%,transparent 99%)" }} />
            )}
            {/* Explosion / lueur basse */}
            <span aria-hidden className="absolute inset-x-[-10%] bottom-[3%] h-[34%]"
              style={{ background: "radial-gradient(62% 92% at 50% 100%, rgba(255,224,170,.98), rgba(255,122,40,.72) 42%, transparent 74%)",
                filter: "blur(2px)" }} />
            <span aria-hidden className="absolute inset-x-0 bottom-0 h-[18%]"
              style={{ background: "linear-gradient(180deg,transparent,rgba(20,8,4,.88))",
                clipPath: "polygon(0 58%,18% 38%,38% 55%,58% 34%,78% 52%,100% 40%,100% 100%,0 100%)" }} />
            {/* Montage action en pied devant */}
            {imgAction && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={imgAction} alt={joueur} loading={eager ? "eager" : "lazy"}
                className="absolute bottom-[-3%] left-1/2 z-20 h-[90%] max-w-none -translate-x-[47%] object-contain object-bottom"
                style={{ filter: "drop-shadow(0 18px 20px rgba(0,0,0,.85)) saturate(1.18) contrast(1.07)" }} />
            )}
            <span aria-hidden className="absolute inset-0 z-30 pointer-events-none"
              style={{ boxShadow: `inset 0 0 0 2px ${metalFin}, inset 0 -42px 52px rgba(0,0,0,.42)` }} />
          </div>

          {/* Pays hexagone haut centre, intégré au cadre */}
          {pays && (
            <span aria-label={pays === "PT" ? "Portugal" : "France"}
              className="absolute left-1/2 top-[1.1%] z-30 flex h-[6.2%] w-[25%] -translate-x-1/2 items-center justify-center overflow-hidden"
              style={{ clipPath: "polygon(18% 0,82% 0,100% 50%,82% 100%,18% 100%,0 50%)",
                boxShadow: `0 0 0 2px ${metalFin}` }}>
              {pays === "PT" ? (
                <span className="relative flex h-full w-full">
                  <span className="h-full w-[40%] bg-[#046a38]" />
                  <span className="h-full flex-1 bg-[#da291c]" />
                  <span className="absolute left-[40%] top-1/2 flex h-[58%] aspect-square -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#ffe900] text-[3.2cqw] font-black text-[#da291c] ring-1 ring-black/30">✦</span>
                </span>
              ) : (
                <span className="flex h-full w-full">
                  <span className="h-full flex-1 bg-[#0055a4]" />
                  <span className="h-full flex-1 bg-white" />
                  <span className="h-full flex-1 bg-[#ef4135]" />
                </span>
              )}
            </span>
          )}
          {/* Numéro de maillot grand à gauche */}
          {numeroMaillot !== undefined && (
            <span className="absolute left-[2.2%] top-[40%] z-30 w-[10%] text-center font-display text-[11.5cqw] font-black leading-none tracking-tighter text-white"
              style={{ textShadow: "0 4px 14px rgba(0,0,0,.95), 0 0 2px rgba(0,0,0,.9)" }}>
              {numeroMaillot}
            </span>
          )}
          {/* Logo club petit à droite, intégré au cadre */}
          {logo && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logo} alt={club} loading={eager ? "eager" : "lazy"}
              className="absolute right-[1.4%] top-[43%] z-30 w-[11%] object-contain"
              style={{ filter: "drop-shadow(0 5px 10px rgba(0,0,0,.9))" }} />
          )}

          {/* Poste trapèze juste au-dessus du nom */}
          <div className="absolute bottom-[8.6%] left-1/2 z-30 -translate-x-1/2 px-[9cqw] py-[1.1cqw] text-center font-display text-[5.2cqw] font-black tracking-[0.14em] text-white"
            style={{ background: club === "Arsenal" ? "#101c3a" : "#050d24",
              clipPath: "polygon(16% 0,84% 0,100% 100%,0 100%)",
              boxShadow: `inset 0 0 0 1px ${metalFin}` }}>
            {codePoste}
          </div>
          {/* Nom bas sur bandeau club */}
          <div className="absolute inset-x-[3%] bottom-[1.6%] z-20 px-[4%] pb-[2.6%] pt-[4.6%] text-center"
            style={{ background: club === "Arsenal"
                ? "linear-gradient(90deg,#8f000b,#d40010 52%,#8f000b)"
                : "linear-gradient(90deg,#081a3d,#123a7d 52%,#081a3d)",
              clipPath: "polygon(0 30%,12% 0,88% 0,100% 30%,97% 100%,3% 100%)" }}>
            <p className="truncate font-display text-[7.4cqw] font-black leading-none text-white"
              style={{ textShadow: "0 3px 10px rgba(0,0,0,.65)" }}>
              {prenom}{nom && <> <span className="uppercase">{nom}</span></>}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
