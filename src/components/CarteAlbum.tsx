"use client";
import CarteNouveauDesign from "@/components/CarteNouveauDesign";
import CarteStar from "@/components/CarteStar";
import Logo from "@/components/Logo";
import type { InfoJoueur } from "@/lib/infos-joueurs";
import { nationaliteFr, posteFr } from "@/lib/traductions";

// Face de carte : nouveau design généralisé fidèle aux références de
// Matteo (Nuno Mendes / Saliba), feu vert 2026-12-23. Voir
// CarteNouveauDesign.tsx pour l'inventaire et les niveaux 1 à 6.
export default function CarteAlbum({ joueur, club, poste, photo, photoAction, exemplaires, mention, grand, photoContain, info, tiltActif = true, eager = false, categorie = "joueur", numeroMaillot, vivante = false, pleinCadre = false, codePoste, niveauForce, carteId }: {
  numero?: number; joueur: string; club: string; poste?: string; photo?: string; carteId?: string; categorie?: "joueur" | "icone" | "coach" | "star";
  exemplaires: number; mention?: string; grand?: boolean; photoContain?: boolean; photoAction?: string; info?: InfoJoueur; tiltActif?: boolean;
  eager?: boolean; numeroMaillot?: number; vivante?: boolean; pleinCadre?: boolean; codePoste?: string; niveauForce?: number;
}) {
  if (categorie === "star") return (
    <CarteStar joueur={joueur} club={club} poste={poste} photo={photo} photoAction={photoAction}
      photoContain={photoContain} exemplaires={exemplaires} mention={mention}
      grand={grand} info={info} eager={eager} vivante={vivante}
      numeroMaillot={numeroMaillot} codePoste={codePoste} pleinCadre={pleinCadre} carteId={carteId} />
  );
  return (
    <CarteNouveauDesign joueur={joueur} club={club} poste={poste} photo={photo}
      photoAction={photoAction} photoContain={photoContain} exemplaires={exemplaires}
      mention={mention} grand={grand} info={info} tiltActif={tiltActif} eager={eager}
      categorie={categorie} numeroMaillot={numeroMaillot} vivante={vivante} niveauForce={niveauForce} carteId={carteId} />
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
