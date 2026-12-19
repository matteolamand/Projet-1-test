import { PALIERS, palier } from "@/lib/albums";
import Logo from "@/components/Logo";
import type { InfoJoueur } from "@/lib/infos-joueurs";

// Carte Cards Collector — échelons de rareté inspirés des visuels de Matteo :
// Verte moderne géométrique → Bleue renforcée → Violette étoilée ornements dorés
// → Noire premium signature → Dorée paillettes trophées → Diamant holographique.
// Photo détourée TheSportsDB si `photo`, sinon silhouette + initiales.
export default function CarteAlbum({ numero, joueur, club, poste, photo, exemplaires, mention, grand, photoContain, info }: {
  numero?: number; joueur: string; club: string; poste?: string; photo?: string;
  exemplaires: number; mention?: string; grand?: boolean; photoContain?: boolean; info?: InfoJoueur;
}) {
  const { actuel, suivant } = palier(exemplaires);
  const niveau = actuel ? PALIERS.indexOf(actuel) : -1;
  const initiales = joueur.split(/[\s-]+/).map(m => m[0]).slice(0, 2).join("").toUpperCase();
  const cadre = !actuel
    ? { background: "linear-gradient(150deg,#333333,#000000)" }
    : niveau === 5
      ? { boxShadow: "0 0 34px rgba(127,231,255,.55)" }
      : { background: actuel.fond, boxShadow: actuel.reflet ? `0 0 26px ${actuel.couleur}66` : "0 6px 18px rgba(0,0,0,.5)" };
  return (
    <div className={`relative overflow-hidden rounded-2xl ${niveau >= 4 ? "p-[7px]" : "p-[5px]"} ${grand ? "w-64 sm:w-72" : "w-full"} ${niveau === 5 ? "cc-holo" : ""}`} style={cadre}>
      {niveau === 4 && <div aria-hidden className="cc-paillettes pointer-events-none absolute inset-0" />}
      {actuel?.reflet && niveau < 5 && (
        <div aria-hidden className="cc-brillance pointer-events-none absolute inset-y-0 w-1/3 bg-white/25 blur-md" />
      )}
      <div className="relative flex aspect-[3/4.1] flex-col overflow-hidden rounded-xl"
        style={{ background: niveau >= 3 ? "#0d0b08" : "#fadfb5", color: niveau >= 3 ? "#f7ecd2" : "#1a1a1a" }}>
        {/* Bandeau haut */}
        <div className="relative z-10 flex items-center justify-between px-3 py-1.5 text-white" style={{ background: "#000000" }}>
          <span className={`font-label font-bold tracking-widest ${niveau >= 1 ? "text-sm text-[#f6e27a]" : "text-[11px]"}`}>
            {numero !== undefined ? `#${numero}` : "CC"}
          </span>
          <span className="font-label text-[10px] uppercase tracking-[0.2em] text-[#d4af37]">Cards Collector</span>
          {actuel
            ? <span className="rounded-full px-2 py-0.5 text-[10px] font-black text-black" style={{ background: actuel.couleur }}>{actuel.nom}</span>
            : <span className="rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-bold">?</span>}
        </div>
        {/* Zone photo */}
        <div className={`relative flex-1 overflow-hidden ${niveau === 2 || niveau >= 4 ? "cc-etoiles" : ""}`}
          style={{ background: actuel ? actuel.fond : "linear-gradient(160deg,#3a3a3a,#161616)" }}>
          {/* Coins géométriques (base moderne) / ornements dorés (violette et +) */}
          {actuel && niveau <= 1 && (<>
            <span aria-hidden className="absolute left-0 top-0 h-8 w-8" style={{ background: actuel.couleur, clipPath: "polygon(0 0,100% 0,0 100%)", opacity: .85 }} />
            <span aria-hidden className="absolute bottom-0 right-0 h-8 w-8" style={{ background: actuel.couleur, clipPath: "polygon(100% 0,100% 100%,0 100%)", opacity: .85 }} />
          </>)}
          {actuel && niveau >= 2 && (<>
            <span aria-hidden className="absolute left-1.5 top-1 text-[#f6e27a]">✦</span>
            <span aria-hidden className="absolute right-1.5 top-1 text-[#f6e27a]">✦</span>
            <span aria-hidden className="absolute bottom-1 left-1.5 text-[#f6e27a]">✦</span>
            <span aria-hidden className="absolute bottom-1 right-1.5 text-[#f6e27a]">✦</span>
          </>)}
          {photo && actuel ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photo} alt={joueur} loading="lazy"
              className={`absolute inset-0 h-full w-full ${photoContain === false ? "object-cover" : "object-contain object-bottom pt-2"}`} />
          ) : actuel ? (
            <>
              <svg viewBox="0 0 100 100" className="absolute inset-x-0 bottom-0 mx-auto h-[92%]" aria-hidden>
                <circle cx="50" cy="30" r="15" fill="rgba(0,0,0,0.55)" />
                <path d="M14 100c3-24 18-34 36-34s33 10 36 34z" fill="rgba(0,0,0,0.55)" />
              </svg>
              <span className={`absolute left-1/2 top-[16%] -translate-x-1/2 font-display font-black ${grand ? "text-5xl" : "text-3xl"}`}
                style={{ color: actuel.texte, textShadow: "0 2px 10px rgba(0,0,0,.6)" }}>{initiales}</span>
            </>
          ) : (
            <span className="absolute inset-0 flex items-center justify-center font-display text-5xl font-black text-white/40">?</span>
          )}
          {niveau === 5 && <div aria-hidden className="cc-holo-voile pointer-events-none absolute inset-0" />}
          {actuel && niveau >= 1 && poste && (
            <span className="absolute bottom-1.5 left-2 rounded bg-black/70 px-1.5 py-0.5 font-label text-[10px] font-bold uppercase tracking-wider text-[#f6e27a]">{poste}</span>
          )}
          {actuel && niveau >= 4 && (
            <span aria-hidden className="absolute right-2 top-6 text-lg drop-shadow">🏆</span>
          )}
          {actuel && niveau >= 4 && info?.faitMarquant && (
            <span className="absolute inset-x-2 bottom-1.5 rounded bg-black/75 px-2 py-1 text-center text-[10px] font-bold leading-tight text-[#f6e27a]">
              🏆 {info.faitMarquant}
            </span>
          )}
        </div>
        {/* Bandeau bas : nom, club, signature (noire et +), mention */}
        <div className="relative px-3 py-2 text-white"
          style={{ background: niveau >= 3 ? "linear-gradient(90deg,#000,#241a08,#000)" : "#2d4d31" }}>
          {actuel && niveau >= 3 && (
            <p aria-hidden className={`font-signature leading-none text-[#f6e27a] ${grand ? "text-3xl" : "text-xl"}`}>{joueur}</p>
          )}
          <p className={`truncate font-display font-black uppercase leading-tight ${grand ? "text-2xl" : "text-base"} ${niveau >= 3 ? "text-[#f7ecd2]" : ""}`}>
            {actuel ? joueur : "À découvrir"}
          </p>
          <p className="truncate text-xs opacity-90">{club}{poste && niveau < 1 ? ` · ${poste}` : ""}</p>
          <p className="mt-0.5 truncate text-[11px] font-semibold" style={{ color: "#fadfb5" }}>
            {mention ?? (actuel
              ? `${exemplaires} exemplaire${exemplaires > 1 ? "s" : ""}${suivant ? ` · +${suivant.seuil - exemplaires} pour ${suivant.nom}` : " · palier max !"}`
              : "Ouvre un pack pour la révéler")}
          </p>
        </div>
      </div>
    </div>
  );
}

// Dos de carte : logo de Matteo sur noir et doré.
export function DosCarte({ grand }: { grand?: boolean }) {
  return (
    <div className={`cc-holo relative overflow-hidden rounded-2xl p-[5px] ${grand ? "w-64 sm:w-72" : "w-full"}`}>
      <div className="flex aspect-[3/4.1] flex-col items-center justify-center gap-3 rounded-xl ring-1 ring-[#d4af37]/60"
        style={{ background: "radial-gradient(circle at 50% 42%, #241a08 0%, #000000 74%)" }}>
        <Logo taille={grand ? 112 : 80} />
        <span className="rounded-sm bg-black px-3 py-1 font-label text-[10px] font-bold uppercase tracking-[0.25em] text-[#f6e27a] ring-1 ring-[#d4af37]/60">
          Cards Collector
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
    info?.nationalite && ["Nationalité", info.nationalite],
    info?.poste && ["Poste", info.poste],
    age !== null && age > 10 && age < 60 && ["Âge", `${age} ans`],
    info?.taille && ["Taille", info.taille],
  ].filter(Boolean) as [string, string][];
  const carriere = info?.carriere ?? [];
  const t = grand ? "text-sm" : "text-[10px]";
  return (
    <div className="relative h-full overflow-hidden rounded-2xl p-[5px]"
      style={{ background: "linear-gradient(150deg,#8a6414,#d4af37 55%,#f6e27a)" }}>
      <div className="relative flex h-full flex-col overflow-hidden rounded-xl px-3 py-2.5 text-[#f7ecd2] ring-1 ring-[#d4af37]/60"
        style={{ background: "radial-gradient(circle at 50% 30%, #241a08 0%, #000000 78%)" }}>
        <div aria-hidden className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.13]">
          <Logo taille={grand ? 170 : 120} />
        </div>
        <div className="relative">
          <p className={`truncate font-display font-black uppercase leading-tight text-[#f6e27a] ${grand ? "text-2xl" : "text-sm"}`}>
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
            <ol className={`mt-0.5 space-y-0.5 ${t} leading-tight`}>
              {carriere.slice(-8).map((e, i) => (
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
