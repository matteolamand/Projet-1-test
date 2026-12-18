import { palier } from "@/lib/albums";

// Design de base identique pour toutes les cartes (palette du document de Matteo) :
// seule la couleur évolue avec les doublons — Verte, Bleue, Violette, Noire, Dorée, Diamant.
export default function CarteAlbum({ numero, joueur, club, exemplaires, mention }: {
  numero?: number; joueur: string; club: string; exemplaires: number; mention?: string;
}) {
  const { actuel, suivant } = palier(exemplaires);
  if (!actuel) {
    return (
      <div className="relative overflow-hidden rounded-xl p-4 opacity-60 ring-1 ring-white/10"
        style={{ background: "linear-gradient(150deg, #262626 0%, #141414 100%)", color: "#9a9a9a" }}>
        <div className="flex items-center justify-between">
          <span className="font-label text-[11px]">{numero !== undefined ? `#${numero}` : ""}</span>
          <span className="text-lg">⚽</span>
        </div>
        <p className="mt-2 font-display text-2xl font-bold">?</p>
        <p className="text-sm">{club}</p>
        <p className="mt-2 text-xs">À découvrir dans un pack</p>
      </div>
    );
  }
  return (
    <div className="relative overflow-hidden rounded-xl p-4 ring-2 transition"
      style={{ background: actuel.fond, color: actuel.texte, ["--tw-ring-color" as string]: actuel.couleur,
        boxShadow: actuel.reflet ? `0 0 18px ${actuel.couleur}55` : undefined }}>
      {actuel.reflet && (
        <div aria-hidden className="pointer-events-none absolute inset-0"
          style={{ background: "linear-gradient(115deg, transparent 30%, rgba(255,255,255,0.28) 48%, transparent 62%)" }} />
      )}
      <div className="relative">
        <div className="flex items-center justify-between">
          <span className="font-label text-[11px] opacity-80">{numero !== undefined ? `#${numero}` : ""}</span>
          <span className="rounded-full px-2 py-0.5 text-[11px] font-bold text-black" style={{ background: actuel.couleur }}>
            {actuel.nom}
          </span>
        </div>
        <p className="mt-3 text-2xl">⚽</p>
        <p className="mt-1 font-display font-bold leading-tight">{joueur}</p>
        <p className="text-sm opacity-85">{club}</p>
        <p className="mt-2 text-xs font-semibold opacity-90">
          {mention ?? `${exemplaires} exemplaire${exemplaires > 1 ? "s" : ""}${suivant ? ` · plus que ${suivant.seuil - exemplaires} pour ${suivant.nom}` : " · palier max !"}`}
        </p>
      </div>
    </div>
  );
}
