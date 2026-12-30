import DrapeauAlbum from "@/components/DrapeauAlbum";
import Logo from "@/components/Logo";
import type { DesignPack } from "@/lib/designs-pack";

// Sachet de pack commun paramétré (designs-pack.ts) : même forme
// sertie pour tous les albums, couleurs/motif/emblème/nom par album.
// Rendu DOM léger pour le carrousel accueil ; la texture du sachet 3D
// d'ouverture reprend les mêmes paramètres.
function Motif({ design }: { design: DesignPack }) {
  const a = design.accent;
  if (design.motif === "rayures" || design.motif === "terrain")
    return (
      <svg aria-hidden viewBox="0 0 100 150" preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full opacity-25">
        {design.motif === "terrain" ? (
          <>
            <circle cx="50" cy="78" r="26" fill="none" stroke={a} strokeWidth="1" />
            <path d="M0 78h100M28 150V118h44v32M28 0v24h44V0" fill="none" stroke={a} strokeWidth="1" />
          </>
        ) : Array.from({ length: 9 }, (_, i) => (
          <path key={i} d={`M${-30 + i * 18} 150 L${30 + i * 18} 0`} stroke={a} strokeWidth="5" opacity="0.35" />
        ))}
      </svg>
    );
  // Étoiles / laurier / signature / continents : semis d'étoiles fines,
  // plus dense au centre — jamais de rond ni de confetti.
  // Premium : étoiles aux teintes arc-en-ciel discrètes sur noir/or.
  const palette = ["#f3d577", "#ff9d9d", "#ffc98a", "#a8e6a1", "#9fd8ff", "#c9b8ff"];
  const etoiles = Array.from({ length: 42 }, (_, i) => {
    const x = (i * 37.7) % 100, y = (i * 53.3) % 150, r = 0.7 + ((i * 7) % 10) / 9;
    return { x, y, r, o: 0.25 + ((i * 13) % 10) / 14,
      c: design.premium ? palette[i % palette.length] : a };
  });
  return (
    <svg aria-hidden viewBox="0 0 100 150" preserveAspectRatio="none"
      className="absolute inset-0 h-full w-full">
      {etoiles.map((e, i) => (
        <path key={i} opacity={e.o} fill={e.c}
          d={`M${e.x} ${e.y - e.r * 2} L${e.x + e.r * 0.55} ${e.y - e.r * 0.55} L${e.x + e.r * 2} ${e.y} L${e.x + e.r * 0.55} ${e.y + e.r * 0.55} L${e.x} ${e.y + e.r * 2} L${e.x - e.r * 0.55} ${e.y + e.r * 0.55} L${e.x - e.r * 2} ${e.y} L${e.x - e.r * 0.55} ${e.y - e.r * 0.55} Z`} />
      ))}
      {design.motif === "signature" && (
        <path d="M18 116c10-14 16 4 24-8s14 6 22-4 12 2 18-6" fill="none"
          stroke={a} strokeWidth="1.6" strokeLinecap="round" opacity="0.85" />
      )}
      {design.motif === "laurier" && (
        <>
          <path d="M22 128c-6-22-2-46 10-64M78 128c6-22 2-46-10-64" fill="none"
            stroke={a} strokeWidth="1.4" opacity="0.7" />
          {Array.from({ length: 6 }, (_, i) => (
            <g key={i} fill={a} opacity="0.75">
              <ellipse cx={20 + i * 2.2} cy={118 - i * 10} rx="4.5" ry="2"
                transform={`rotate(-38 ${20 + i * 2.2} ${118 - i * 10})`} />
              <ellipse cx={80 - i * 2.2} cy={118 - i * 10} rx="4.5" ry="2"
                transform={`rotate(38 ${80 - i * 2.2} ${118 - i * 10})`} />
            </g>
          ))}
        </>
      )}
    </svg>
  );
}

export default function SachetPack({ design, boostersRestants }: {
  design: DesignPack;
  boostersRestants?: number | null;
}) {
  const bientot = design.statut === "bientot";
  return (
    <div aria-hidden className="relative mx-auto aspect-[10/17] w-full max-w-[150px] select-none"
      style={{
        background: `linear-gradient(165deg, ${design.fond1} 0%, ${design.fond2} 58%, ${design.fond1} 130%)`,
        clipPath: "polygon(0 1.6%, 4% 0, 8% 1.6%, 12% 0, 16% 1.6%, 20% 0, 24% 1.6%, 28% 0, 32% 1.6%, 36% 0, 40% 1.6%, 44% 0, 48% 1.6%, 52% 0, 56% 1.6%, 60% 0, 64% 1.6%, 68% 0, 72% 1.6%, 76% 0, 80% 1.6%, 84% 0, 88% 1.6%, 92% 0, 96% 1.6%, 100% 0, 100% 98.4%, 96% 100%, 92% 98.4%, 88% 100%, 84% 98.4%, 80% 100%, 76% 98.4%, 72% 100%, 68% 98.4%, 64% 100%, 60% 98.4%, 56% 100%, 52% 98.4%, 48% 100%, 44% 98.4%, 40% 100%, 36% 98.4%, 32% 100%, 28% 98.4%, 24% 100%, 20% 98.4%, 16% 100%, 12% 98.4%, 8% 100%, 4% 98.4%, 0 100%)",
        boxShadow: "0 18px 34px rgba(0,0,0,.55)",
        filter: bientot ? "saturate(.82)" : undefined,
      }}>
      {/* Sertissages haut/bas */}
      <div className="absolute inset-x-0 top-0 h-[7%]"
        style={{ background: `repeating-linear-gradient(90deg, ${design.accent} 0 3px, rgba(0,0,0,.45) 3px 6px)`, opacity: 0.9 }} />
      <div className="absolute inset-x-0 bottom-0 h-[7%]"
        style={{ background: `repeating-linear-gradient(90deg, ${design.accent} 0 3px, rgba(0,0,0,.45) 3px 6px)`, opacity: 0.9 }} />
      <Motif design={design} />
      {design.premium && (
        <>
          {/* Voile arc-en-ciel discret + liseré sous le sertissage */}
          <div className="absolute inset-0 mix-blend-screen"
            style={{ background: "linear-gradient(125deg, rgba(255,90,90,.13), rgba(255,190,90,.10) 22%, rgba(255,240,150,.08) 40%, rgba(140,230,160,.10) 58%, rgba(120,190,255,.13) 76%, rgba(190,150,255,.13))" }} />
          <div className="absolute inset-x-0 top-[7%] h-[3px]"
            style={{ background: "linear-gradient(90deg,#ff8a8a,#ffc98a,#fff3a6,#a8e6a1,#9fd8ff,#c9b8ff)", opacity: 0.75 }} />
          <div className="absolute inset-x-0 bottom-[7%] h-[3px]"
            style={{ background: "linear-gradient(90deg,#c9b8ff,#9fd8ff,#a8e6a1,#fff3a6,#ffc98a,#ff8a8a)", opacity: 0.75 }} />
        </>
      )}
      {/* Reflet foil */}
      <div className="absolute inset-0"
        style={{ background: "linear-gradient(112deg, transparent 30%, rgba(255,255,255,.16) 45%, transparent 60%)" }} />
      <div className="absolute inset-0 flex flex-col items-center px-2.5 pb-[15%] pt-[12%] text-center">
        {design.premium ? (
          <span className="rounded-full bg-black/55 px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.18em] text-[#f6e27a] ring-1 ring-[#d4af37]/60">
            Premium
          </span>
        ) : (
          <span className="rounded-md bg-black/35 px-1.5 py-1 ring-1 ring-white/15">
            <DrapeauAlbum id={design.albumId} nom={design.nom} />
          </span>
        )}
        <span className="mt-2 opacity-95"><Logo taille={28} /></span>
        <span className="mt-auto block">
          <span className="block font-display text-[12px] font-black uppercase leading-tight tracking-wide text-white">
            {design.nom}
          </span>
          <span className="mt-1 block text-[9px] font-semibold uppercase tracking-[0.08em]"
            style={{ color: design.accent }}>
            {bientot ? "Bientôt" : design.premium ? "Toutes les cartes · 5 par pack" : "5 cartes · booster"}
          </span>
          {!bientot && boostersRestants != null && (
            <span className="mt-1.5 inline-block rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-bold text-white ring-1 ring-white/20">
              {boostersRestants > 0
                ? `${boostersRestants} booster${boostersRestants > 1 ? "s" : ""} du jour`
                : "Boosters du jour ouverts"}
            </span>
          )}
        </span>
      </div>
    </div>
  );
}
