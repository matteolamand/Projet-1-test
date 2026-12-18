import { palier } from "@/lib/albums";

// Carte Cards Collector, design repris du document de Matteo :
// cadre extérieur à la couleur du palier, panneau crème #fadfb5, bandeau haut
// (numéro + palier), grande zone photo, bandeau bas vert foncé #2d4d31 / noir
// avec le nom du joueur, club et poste. Design de base identique pour toutes,
// seule la couleur du cadre évolue avec les doublons :
// Verte → Bleue → Violette → Noire → Dorée → Diamant.
// Zone photo : photo licenciée si `photo` est fourni, sinon silhouette + initiales
// (en attendant une source de photos avec droits d'image).
export default function CarteAlbum({ numero, joueur, club, poste, photo, exemplaires, mention, grand, photoContain }: {
  numero?: number; joueur: string; club: string; poste?: string; photo?: string;
  exemplaires: number; mention?: string; grand?: boolean; photoContain?: boolean;
}) {
  const { actuel, suivant } = palier(exemplaires);
  const initiales = joueur.split(/[\s-]+/).map(m => m[0]).slice(0, 2).join("").toUpperCase();
  const cadre = actuel
    ? { background: actuel.fond, boxShadow: actuel.reflet ? `0 0 26px ${actuel.couleur}66` : "0 6px 18px rgba(0,0,0,.45)" }
    : { background: "linear-gradient(150deg,#333333,#000000)" };
  return (
    <div className={`relative overflow-hidden rounded-2xl p-[6px] ${grand ? "w-64 sm:w-72" : "w-full"}`} style={cadre}>
      {actuel?.reflet && (
        <div aria-hidden className="cc-brillance pointer-events-none absolute inset-y-0 w-1/3 bg-white/25 blur-md" />
      )}
      <div className="relative flex aspect-[3/4.1] flex-col overflow-hidden rounded-xl" style={{ background: "#fadfb5", color: "#1a1a1a" }}>
        {/* Bandeau haut */}
        <div className="flex items-center justify-between px-3 py-1.5 text-white" style={{ background: "#000000" }}>
          <span className="font-label text-[11px] font-bold tracking-widest">{numero !== undefined ? `#${numero}` : "CC"}</span>
          <span className="font-label text-[10px] uppercase tracking-[0.2em] opacity-80">Cards Collector</span>
          {actuel
            ? <span className="rounded-full px-2 py-0.5 text-[10px] font-black text-black" style={{ background: actuel.couleur }}>{actuel.nom}</span>
            : <span className="rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-bold">?</span>}
        </div>
        {/* Zone photo */}
        <div className="relative flex-1 overflow-hidden"
          style={{ background: actuel ? actuel.fond : "linear-gradient(160deg,#3a3a3a,#161616)" }}>
          {photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photo} alt={joueur} className={`absolute inset-0 h-full w-full ${photoContain ? "object-contain object-bottom pt-2" : "object-cover"}`} />
          ) : actuel ? (
            <>
              <svg viewBox="0 0 100 100" className="absolute inset-x-0 bottom-0 mx-auto h-[92%]" aria-hidden>
                <circle cx="50" cy="30" r="15" fill="rgba(0,0,0,0.55)" />
                <path d="M14 100c3-24 18-34 36-34s33 10 36 34z" fill="rgba(0,0,0,0.55)" />
              </svg>
              <span className={`absolute left-1/2 top-[16%] -translate-x-1/2 font-display font-black ${grand ? "text-5xl" : "text-3xl"}`}
                style={{ color: actuel.texte, textShadow: "0 2px 10px rgba(0,0,0,.6)" }}>{initiales}</span>
              <span className="absolute bottom-1.5 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-black font-display text-[10px] font-black text-white ring-2 ring-white/80">CC</span>
            </>
          ) : (
            <span className="absolute inset-0 flex items-center justify-center font-display text-5xl font-black text-white/40">?</span>
          )}
        </div>
        {/* Bandeau bas : nom, club, poste */}
        <div className="px-3 py-2 text-white" style={{ background: "#2d4d31" }}>
          <p className={`truncate font-display font-black uppercase leading-tight ${grand ? "text-2xl" : "text-base"}`}>
            {actuel ? joueur : "À découvrir"}
          </p>
          <p className="truncate text-xs opacity-90">{club}{poste ? ` · ${poste}` : ""}</p>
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

// Dos de carte : logo CC de Matteo (cercle crème sur noir, ruban Cards Collector).
export function DosCarte({ grand }: { grand?: boolean }) {
  return (
    <div className={`relative overflow-hidden rounded-2xl bg-black p-[6px] ${grand ? "w-64 sm:w-72" : "w-full"}`}>
      <div className="flex aspect-[3/4.1] flex-col items-center justify-center gap-3 rounded-xl ring-1 ring-white/25"
        style={{ background: "radial-gradient(circle at 50% 42%, #2d4d31 0%, #000000 72%)" }}>
        <div className="flex h-28 w-28 items-center justify-center rounded-full bg-white ring-4 ring-black">
          <span className="font-display text-4xl font-black text-black">CC</span>
        </div>
        <span className="rounded-sm bg-black px-3 py-1 font-label text-[10px] font-bold uppercase tracking-[0.25em] text-white ring-1 ring-white/40">
          Cards Collector
        </span>
      </div>
    </div>
  );
}
