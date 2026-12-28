"use client";
import { useEffect, useRef, useState } from "react";
import CarteAlbum from "@/components/CarteAlbum";
import Pack3D from "@/components/Pack3D";
import type { InfoJoueur } from "@/lib/infos-joueurs";
import { logoClub } from "@/lib/logos-clubs";
import { codePays } from "@/lib/couleurs-clubs";
import { nationaliteFr } from "@/lib/traductions";
import { drapeauUrl } from "@/components/CarteNiveau";

export interface CarteTiree {
  id: string; club: string; joueur: string; numero: number; poste?: string; photo?: string;
  photoContain?: boolean; photoAction?: string; info?: InfoJoueur;
  exemplaires: number; nouveau: boolean; niveauCarte?: number; palier: string | null;
  palierMonte: boolean; points?: number; categorie?: "joueur" | "icone" | "coach" | "star"; numeroMaillot?: number;
}

// Démo du sachet 3D (page d'aperçu) : rotation au doigt, face et dos
// (soudure verticale + liseré doré), découpe au glissement. Aucun pack
// réel consommé ; après découpe, bouton pour refaire la démo.
export function Pack3DDemo({ albumNom }: { albumNom: string }) {
  const [dos, setDos] = useState(false);
  const [cle, setCle] = useState(0);
  const [decoupe, setDecoupe] = useState(false);
  return (
    <div className="flex w-full max-w-[375px] flex-col items-center">
      {!decoupe ? (
        <Pack3D key={`${cle}-${dos ? "dos" : "face"}`} albumNom={albumNom} demo dosInitial={dos}
          onDecoupe={() => setDecoupe(true)} />
      ) : (
        <p className="flex h-[min(64dvh,560px)] items-center text-center font-display text-xl font-bold text-[#f6e27a]">
          Sachet découpé ✨
        </p>
      )}
      <div className="mt-2 flex flex-wrap justify-center gap-2">
        <button onClick={() => { setDos(false); setDecoupe(false); setCle(c => c + 1); }}
          className="cc-bouton rounded-full bg-white/10 px-5 py-2 font-semibold text-white ring-1 ring-white/25">
          Face du sachet
        </button>
        <button onClick={() => { setDos(true); setDecoupe(false); setCle(c => c + 1); }}
          className="cc-bouton rounded-full bg-white/10 px-5 py-2 font-semibold text-white ring-1 ring-white/25">
          Dos du sachet
        </button>
      </div>
      <p className="mt-3 text-center text-sm text-white/70">
        Glisse pour tourner le sachet, glisse sur la ligne dorée pour le découper.
      </p>
    </div>
  );
}

// Ouverture adaptée du modèle de Matteo : sachet 3D poussière d'or,
// rotation au doigt, découpe en glissant sur la ligne, puis les 5 vraies
// cartes à leur niveau, une par une au glissement ou au toucher, puis
// récap. Images préchargées et décodées avant l'animation. Aucun cadre
// ovale, aucun texte du milieu, aucun rayon, aucun confetti.
export default function OuverturePack({ cartes, albumNom, onFermer }: {
  cartes: CarteTiree[]; albumNom: string; onFermer: () => void;
}) {
  const [phase, setPhase] = useState<"preparation" | "sachet" | "cartes" | "recap">("preparation");
  const [index, setIndex] = useState(0);
  const [part, setPart] = useState(0); // -1/1 : carte qui sort
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const carte = cartes[index];
  const reduit = typeof window !== "undefined"
    && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  useEffect(() => {
    let annule = false;
    // Point 4 fluidite : on precharge et decode AVANT l'animation les
    // 5 bustes affiches, les logos, les drapeaux et le fond partage.
    const sources = [...new Set([
      "/cartes-niveaux/fond.svg",
      ...cartes.flatMap(c => [
        c.photoContain === false ? c.photoAction ?? c.photo : c.photo,
        logoClub(c.club, c.joueur, c.categorie),
        drapeauUrl(codePays(nationaliteFr(c.info?.nationalite) ?? c.info?.nationalite)
          ?? c.info?.nationalite?.toLowerCase()),
      ]),
    ].filter(Boolean) as string[])];
    const precharger = Promise.allSettled(sources.map(src => new Promise<void>(resolve => {
      const i = new Image();
      i.decoding = "async";
      i.fetchPriority = "high";
      i.onload = () => { i.decode?.().then(() => resolve(), () => resolve()); };
      i.onerror = () => resolve();
      i.src = src;
    })));
    const delaiMax = new Promise<void>(r => setTimeout(r, 2500));
    void Promise.race([precharger, delaiMax]).then(() => { if (!annule) setPhase(p => p === "preparation" ? "sachet" : p); });
    return () => { annule = true; };
  }, [cartes]);

  function suivante(dir: number) {
    if (part || phase !== "cartes") return;
    if (index + 1 >= cartes.length) { setPhase("recap"); return; }
    navigator.vibrate?.(12);
    setPart(dir);
    timers.current.push(setTimeout(() => { setIndex(i => i + 1); setPart(0); }, reduit ? 40 : 280));
  }
  // Point 5 etiquettes : UNE seule mention par carte, toujours hors de
  // la carte (sous elle), aucun badge pose dessus. « Nouveau » n'apparait
  // qu'une fois, combine a la categorie si besoin.
  const mention = (c: CarteTiree) => {
    const categorie = c.categorie === "icone" ? "★ Carte Icône"
      : c.categorie === "star" ? "✍️ Star signée"
      : c.categorie === "coach" ? "🧠 Carte Coach" : null;
    const etat = c.nouveau ? "✨ Nouveau"
      : c.palierMonte ? `⬆️ ${c.palier}`
      : `Doublon ×${c.exemplaires}${c.points ? ` · +${c.points} points` : ""}`;
    return categorie ? `${categorie} · ${etat}` : etat;
  };
  // Étape 4 : seule la carte ouverte en grand est animée selon son
  // niveau (vivante), jamais les 5 du récap ni les grilles d'album.
  const rendreCarte = (c: CarteTiree) => (
    <CarteAlbum grand vivante numero={c.numero} joueur={c.joueur} club={c.club}
      poste={c.poste} photo={c.photo} photoAction={c.photoAction} photoContain={c.photoContain}
      exemplaires={c.exemplaires} mention="" info={c.info} categorie={c.categorie}
      numeroMaillot={c.numeroMaillot} niveauForce={c.niveauCarte} />
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden cc-liquid-modal p-3"
      role="dialog" aria-label="Ouverture de pack">
      <div className="relative flex max-h-full w-full max-w-3xl flex-col items-center overflow-y-auto py-2">
        {(phase === "preparation" || phase === "sachet") && (
          <>
            <p className="mt-1 text-center font-display text-xl font-bold text-white" aria-live="polite">
              {phase === "preparation" ? "Préparation du pack…" : "Fais tourner le pack · glisse sur la ligne pour le découper"}
            </p>
            {phase === "sachet"
              ? <Pack3D albumNom={albumNom} onDecoupe={() => setPhase("cartes")} />
              : <div className="h-[min(64dvh,560px)] w-full max-w-[375px]" aria-hidden />}
            <button onClick={() => setPhase("recap")}
              className="cc-bouton mt-3 rounded-full bg-white/10 px-6 py-2.5 font-semibold text-white ring-1 ring-white/25">
              Passer l&apos;animation
            </button>
          </>
        )}

        {phase === "cartes" && carte && (
          <>
            <p className="font-label text-xs uppercase tracking-[0.3em] text-white/70">
              Carte {index + 1} / {cartes.length}
            </p>
            <button
              onClick={() => suivante(1)}
              onPointerDown={e => { drag.current = { x: e.clientX, y: e.clientY }; }}
              onPointerUp={e => {
                const d = drag.current; drag.current = null;
                if (d && Math.abs(e.clientX - d.x) > 45) suivante(e.clientX < d.x ? -1 : 1);
              }}
              className="cc-bloc relative mt-4 block touch-pan-y select-none rounded-[1.1rem]"
              style={part ? {
                transform: `translateX(${part * 110}%) rotate(${part * 8}deg)`,
                opacity: 0, transition: "transform .28s ease-in, opacity .28s ease-in",
              } : undefined}
              aria-label={`${carte.info?.nomComplet ?? carte.joueur} — glisse ou touche pour ${index + 1 >= cartes.length ? "le récap" : "la carte suivante"}`}>
              <span key={index} className="cc-entree-carte block">{rendreCarte(carte)}</span>
            </button>
            <p className="mt-6 text-center font-display text-2xl font-black text-white">
              {carte.info?.nomComplet ?? carte.joueur}
            </p>
            <p className={`mt-2 rounded-full px-4 py-1.5 text-center font-display text-sm font-black uppercase tracking-widest ring-1 ${
              carte.nouveau
                ? "bg-[#ff2e7e] text-white ring-white/80"
                : "bg-white/10 text-[#fadfb5] ring-white/15"}`}>
              {mention(carte)}
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
              <p className="font-display font-bold text-[#f6e27a]">
                Glisse ou touche pour {index + 1 >= cartes.length ? "le récap" : "la suivante"}
              </p>
              <button onClick={() => setPhase("recap")}
                className="cc-bouton rounded-full bg-white/10 px-6 py-3 font-semibold text-white ring-1 ring-white/25">
                Passer l&apos;animation
              </button>
            </div>
          </>
        )}

        {phase === "recap" && (
          <>
            <h2 className="text-center font-display text-3xl font-black text-white">Tes 5 cartes</h2>
            <p className="mt-1 text-sm text-white/70">{albumNom}</p>
            <div className="mt-6 grid w-full min-w-0 grid-cols-2 gap-3 sm:grid-cols-5">
              {cartes.map((c, i) => (
                <div key={i} className="cc-apparition min-w-0" style={{ animationDelay: `${i * 90}ms` }}>
                  <CarteAlbum numero={c.numero} joueur={c.joueur} club={c.club} poste={c.poste}
                    photo={c.photo} photoAction={c.photoAction} photoContain={c.photoContain}
                    exemplaires={c.exemplaires} mention="" info={c.info} categorie={c.categorie}
                    numeroMaillot={c.numeroMaillot} niveauForce={c.niveauCarte} />
                  <p className={`mx-auto mt-2 w-fit max-w-full truncate rounded-full px-3 py-1 text-center font-display text-[11px] font-black uppercase tracking-widest ring-1 ${
                    c.nouveau
                      ? "bg-[#ff2e7e] text-white ring-white/80"
                      : "bg-white/10 text-[#fadfb5] ring-white/15"}`}>
                    {mention(c)}
                  </p>
                </div>
              ))}
            </div>
            <p className="mt-5 text-sm text-white/80">Cartes ajoutées à ton album !</p>
            <button onClick={onFermer}
              className="cc-bouton mt-4 rounded-full bg-primary px-8 py-3 font-semibold text-on-primary">
              Retour à l&apos;album
            </button>
          </>
        )}
      </div>
    </div>
  );
}
