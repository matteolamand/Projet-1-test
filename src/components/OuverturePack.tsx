"use client";
import { useEffect, useRef, useState } from "react";
import CarteAlbum, { DosCarte } from "@/components/CarteAlbum";
import Logo from "@/components/Logo";
import { couleursClub } from "@/lib/couleurs-clubs";
import type { InfoJoueur } from "@/lib/infos-joueurs";

export interface CarteTiree {
  id: string; club: string; joueur: string; numero: number; poste?: string; photo?: string;
  photoContain?: boolean; photoAction?: string; info?: InfoJoueur;
  exemplaires: number; nouveau: boolean; niveauCarte?: number; palier: string | null; palierMonte: boolean; categorie?: "joueur" | "icone" | "coach" | "star"; numeroMaillot?: number;
}

const ETINCELLES = [
  { dx: "-110px", dy: "-140px", d: "0ms" }, { dx: "100px", dy: "-160px", d: "60ms" },
  { dx: "-150px", dy: "-50px", d: "120ms" }, { dx: "150px", dy: "-60px", d: "40ms" },
  { dx: "-60px", dy: "-190px", d: "160ms" }, { dx: "60px", dy: "-200px", d: "100ms" },
];

// Sachet métallisé noir mat et or (point 2, demande Matteo 2026-12-25) :
// bords crantés haut et bas, grand logo CC au centre, nom de l'album
// dessous, reflet qui suit le doigt (prop rotation = position du drag).
// Aucun cadre ovale, aucun petit texte, aucune épaisseur en faux 3D.
export function Sachet({ albumNom, ouvert, rotation = 0, elastique = false }: {
  albumNom: string; ouvert?: boolean; rotation?: number; elastique?: boolean;
}) {
  return (
    <div className="relative w-60 max-w-[78vw] sm:w-64">
      <div className="cc-sachet-crante relative overflow-hidden shadow-[0_34px_58px_-18px_rgba(0,0,0,.94)]"
        style={{
          transform: `rotate(${rotation * 0.045}deg)`,
          transition: elastique ? "transform .6s cubic-bezier(.2,1.4,.35,1)" : "transform .08s linear",
        }}>
        {/* Bord cranté supérieur serti */}
        <div aria-hidden className={`cc-crantage relative z-20 h-10 ${ouvert ? "cc-bande-ouvre" : ""}`}>
          <div className="absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-[#7a5510] via-[#fff3b0] to-[#7a5510]" />
        </div>
        {/* Film métallisé noir mat et or */}
        <div className="cc-sachet-metal relative overflow-hidden">
          {/* Reflet qui suit le doigt */}
          <div aria-hidden className="cc-sachet-reflet pointer-events-none absolute inset-0 z-20"
            style={{ transform: `translateX(${rotation * 3.2}px)`, opacity: 0.55 + Math.abs(rotation) / 60 }} />
          <div className="relative z-10 flex aspect-[3/3.55] flex-col items-center justify-center px-6 py-4 text-center">
            <Logo taille={112} variante="pack" />
            <p className="cc-or-foil -mt-3 font-display text-lg font-black uppercase leading-tight tracking-[0.14em]">
              {albumNom}
            </p>
          </div>
        </div>
        {/* Bord cranté inférieur serti */}
        <div aria-hidden className="cc-crantage relative z-20 h-10">
          <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#7a5510] via-[#fff3b0] to-[#7a5510]" />
        </div>
      </div>
      <div aria-hidden className="cc-pack-sol pointer-events-none absolute -bottom-7 left-1/2 h-9 w-[112%] rounded-[50%]"
        style={{ transform: `translateX(-50%) scaleX(${1 - Math.abs(rotation) / 160})`,
          opacity: 1 - Math.abs(rotation) / 200 }} />
    </div>
  );
}

// Démo interactive du sachet (page d'aperçu) : glisser fait suivre le
// reflet, retour élastique, flèches clavier. Ne consomme aucun pack.
export function Pack3DDemo({ albumNom }: { albumNom: string }) {
  const [rotation, setRotation] = useState(0);
  const [elastique, setElastique] = useState(false);
  const drag = useRef<{ x0: number; actif: boolean }>({ x0: 0, actif: false });
  const reduit = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return (
    <div role="slider" aria-label="Sachet — glisse pour faire suivre le reflet" aria-valuemin={-34} aria-valuemax={34}
      aria-valuenow={Math.round(rotation)} tabIndex={0}
      className="cursor-grab touch-none select-none rounded-md outline-none focus-visible:ring-2 focus-visible:ring-[#d4af37] active:cursor-grabbing"
      onDragStart={e => e.preventDefault()}
      onPointerDown={e => { drag.current = { x0: e.clientX, actif: true }; setElastique(false);
        (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId); }}
      onPointerMove={e => { if (!drag.current.actif || reduit) return;
        setRotation(Math.max(-34, Math.min(34, (e.clientX - drag.current.x0) * 0.22))); }}
      onPointerUp={() => { drag.current.actif = false; setElastique(true); setRotation(0); }}
      onPointerCancel={() => { drag.current.actif = false; setElastique(true); setRotation(0); }}
      onKeyDown={e => { if (reduit) return;
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault();
          setElastique(false); setRotation(e.key === "ArrowLeft" ? -26 : 26);
          setTimeout(() => { setElastique(true); setRotation(0); }, 450); } }}>
      <Sachet albumNom={albumNom} rotation={rotation} elastique={elastique} />
    </div>
  );
}

// Confettis en fontaine vers le HAUT depuis le haut du pack : noirs et
// dorés en basique, blancs et dorés si le pack contient une carte Icône.
const CONFETTIS = Array.from({ length: 48 }, (_, i) => {
  const t = i / 47 - 0.5;
  return {
    dx: `${Math.round(t * 340 + ((i % 5) - 2) * 14)}px`,
    dy: `${-(185 + (i % 7) * 30 - Math.abs(t) * 95)}px`,
    rot: `${(i * 67) % 540 - 270}deg`,
    delai: `${(i % 9) * 40}ms`,
    taille: 6 + (i % 4) * 3,
    rond: i % 3 === 0,
  };
});
export function Confettis({ icone, haut = "top-[2%]" }: { icone: boolean; haut?: string }) {
  const couleurs = icone
    ? ["#ffffff", "#f6e27a", "#d4af37", "#fff8dc"]
    : ["#111111", "#d4af37", "#f6e27a", "#2a2416"];
  return (
    <div aria-hidden className={`pointer-events-none absolute left-1/2 ${haut} z-30`}>
      {CONFETTIS.map((c, i) => (
        <span key={i} className="cc-confetti absolute"
          style={{
            width: c.taille, height: c.rond ? c.taille : c.taille * 0.45,
            background: couleurs[i % couleurs.length],
            borderRadius: c.rond ? "50%" : 2,
            boxShadow: "0 0 6px rgba(212,175,55,.65)",
            ["--dx" as string]: c.dx, ["--dy" as string]: c.dy, ["--rot" as string]: c.rot,
            animationDelay: c.delai,
          }} />
      ))}
    </div>
  );
}

// Ouverture façon Pokémon TCG Pocket, thème noir mat/doré (inspiration
// vidéo de Matteo 2026-12-23) : « Trace la ligne pour ouvrir », ligne
// dorée lumineuse parcourue au doigt/souris (tap en secours), haut du
// pack qui s'envole, rayons + confettis fontaine, pack qui descend, pile
// qui émerge, carte centrée inclinée sur fond couleur du club, chevrons,
// tap pivot 3D vers la suivante, étincelles, badge NEW haut-gauche si
// carte nouvelle (serveur fait foi), niveau pop bas-gauche. Carte Icône :
// dos visible, retournement lent, confettis blancs/dorés + halo, puis
// inspection inclinaison holographique au doigt/souris, tap pour continuer.
export default function OuverturePack({ cartes, albumNom, onFermer }: {
  cartes: CarteTiree[]; albumNom: string; onFermer: () => void;
}) {
  const [phase, setPhase] = useState<"sachet" | "ouverture" | "sortie" | "cartes" | "recap">("sachet");
  const [index, setIndex] = useState(0);
  const [part, setPart] = useState(false);
  const [trace, setTrace] = useState(0); // progression de la ligne 0..1
  const [iconeEtape, setIconeEtape] = useState<"dos" | "retourne" | "inspecte" | null>(null);
  const [inclinaison, setInclinaison] = useState({ x: 0, y: 0 });
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const drag = useRef<{ x0: number; actif: boolean }>({ x0: 0, actif: false });
  const [rotation, setRotation] = useState(0);
  const [elastique, setElastique] = useState(false);
  const dragPack = useRef<{ x0: number; actif: boolean; bouge: boolean }>({ x0: 0, actif: false, bouge: false });
  const supprimeClic = useRef(false);
  const carte = cartes[index];
  const packAvecIcone = cartes.some(c => c.categorie === "icone");
  const suivanteCarte = cartes[index + 1];
  const reduit = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  useEffect(() => {
    setIconeEtape(carte?.categorie === "icone" ? "dos" : null);
    setInclinaison({ x: 0, y: 0 });
  }, [index, carte?.categorie]);

  function ouvrir() {
    if (phase !== "sachet") return;
    setRotation(0); setElastique(true);
    setTrace(1);
    setPhase("ouverture");
    timers.current.push(setTimeout(() => setPhase("sortie"), reduit ? 60 : 850));
    timers.current.push(setTimeout(() => setPhase("cartes"), reduit ? 140 : 1900));
  }
  function suivante() {
    if (part) return;
    if (iconeEtape === "dos") {
      setIconeEtape("retourne");
      timers.current.push(setTimeout(() => setIconeEtape("inspecte"), reduit ? 60 : 950));
      return;
    }
    if (index + 1 >= cartes.length) { setPhase("recap"); return; }
    setPart(true);
    timers.current.push(setTimeout(() => { setIndex(i => i + 1); setPart(false); }, reduit ? 40 : 340));
  }
  // Drag sur le sachet = reflet qui suit le doigt, retour
  // élastique au relâcher ; tap simple = ouvrir. La ligne dorée a son
  // propre drag (trace) par-dessus, sans conflit.
  function packDown(e: React.PointerEvent) {
    if (phase !== "sachet") return;
    dragPack.current = { x0: e.clientX, actif: true, bouge: false };
    setElastique(false);
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
  }
  function packMove(e: React.PointerEvent) {
    if (!dragPack.current.actif || phase !== "sachet" || reduit) return;
    const dx = e.clientX - dragPack.current.x0;
    if (Math.abs(dx) > 7) dragPack.current.bouge = true;
    setRotation(Math.max(-34, Math.min(34, dx * 0.22)));
  }
  function packUp() {
    if (!dragPack.current.actif) return;
    const bouge = dragPack.current.bouge;
    dragPack.current.actif = false;
    setElastique(true); setRotation(0);
    if (bouge) supprimeClic.current = true;
    else if (phase === "sachet") ouvrir(); // tap simple
  }
  // Ligne à tracer : glisser horizontal sur la ligne elle-même.
  function ligneDown(e: React.PointerEvent) {
    if (phase !== "sachet") return;
    e.stopPropagation();
    drag.current = { x0: e.clientX, actif: true };
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
  }
  function ligneMove(e: React.PointerEvent) {
    if (!drag.current.actif || phase !== "sachet") return;
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    setTrace(p);
    if (p >= 0.92) { drag.current.actif = false; ouvrir(); }
  }
  function ligneUp(e: React.PointerEvent) {
    e.stopPropagation();
    if (!drag.current.actif) return;
    drag.current.actif = false;
    if (phase === "sachet" && trace < 0.92) {
      if (trace <= 0.04) ouvrir();
      else setTrace(0);
    }
  }
  function inclinerIcone(e: React.PointerEvent) {
    if (iconeEtape !== "inspecte" || reduit) return;
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    setInclinaison({
      x: ((e.clientY - r.top) / r.height - .5) * -16,
      y: ((e.clientX - r.left) / r.width - .5) * 20,
    });
  }
  const mention = (c: CarteTiree) =>
    c.categorie === "icone" ? "★ CARTE ICÔNE !"
    : c.categorie === "star" ? "✍️ Star signée !"
    : c.categorie === "coach" ? "🧠 Carte Coach !"
    : c.nouveau ? "✨ Nouveau !" : c.palierMonte ? `⬆️ ${c.palier} !` : `Doublon ×${c.exemplaires}`;
  const rendreCarte = (c: CarteTiree, eager = false) => (
    <CarteAlbum grand numero={c.numero} joueur={c.joueur} club={c.club}
      poste={c.poste} photo={c.photo} photoAction={c.photoAction} photoContain={c.photoContain}
      exemplaires={c.exemplaires} mention={mention(c)} info={c.info} eager={eager} categorie={c.categorie} numeroMaillot={c.numeroMaillot} vivante niveauForce={c.niveauCarte} />
  );
  const fondClub = carte ? couleursClub(carte.club) : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-black/90 p-3 backdrop-blur-sm sm:p-4" role="dialog" aria-label="Ouverture de pack">
      {/* Fond dégradé couleur du club de la carte affichée */}
      {phase === "cartes" && fondClub && (
        <div key={`fond-${index}`} aria-hidden className="cc-fond-club pointer-events-none absolute inset-0"
          style={{ background: iconeEtape
            ? "radial-gradient(90% 70% at 50% 42%, rgba(255,248,220,.34), rgba(212,175,55,.16) 46%, rgba(0,0,0,.94) 100%)"
            : `radial-gradient(90% 70% at 50% 42%, ${fondClub.accent}55, rgba(0,0,0,.92) 100%)` }} />
      )}
      <div className="cc-apparition relative flex max-h-full w-full max-w-3xl flex-col items-center overflow-y-auto py-3">
        {(phase === "sachet" || phase === "ouverture" || phase === "sortie") && (
          <>
            <p className="mt-2 text-center font-display text-xl font-bold text-white" aria-live="polite">
              {phase === "sachet" ? "✨ Trace la ligne pour ouvrir !" : "✨ Les cartes sortent du pack…"}
            </p>
            <div className="relative mt-6 flex flex-col items-center">
              {phase !== "sachet" && (
                <>
                  <div aria-hidden className="cc-lumiere pointer-events-none absolute left-1/2 top-[34%] z-20 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full" />
                  <div aria-hidden className="cc-rayons pointer-events-none absolute bottom-[58%] left-1/2 z-20 h-72 w-[30rem] max-w-none" />
                  {phase === "ouverture" && <Confettis icone={packAvecIcone} />}
                  {ETINCELLES.map((e, i) => (
                    <span key={i} aria-hidden className={`cc-etincelle pointer-events-none absolute left-1/2 top-[34%] z-20 text-2xl ${i % 3 === 2 ? "text-black drop-shadow-[0_0_5px_rgba(246,226,122,.95)]" : "text-[#f6e27a] drop-shadow-[0_0_8px_rgba(212,175,55,.95)]"}`}
                      style={{ ["--dx" as string]: e.dx, ["--dy" as string]: e.dy, animationDelay: e.d }}>✦</span>
                  ))}
                </>
              )}
              {phase === "sortie" && cartes[0] && (
                <div className="cc-pile-sort relative z-10 -mb-28">
                  {rendreCarte(cartes[0], true)}
                </div>
              )}
              <div className="relative">
                <button onClick={() => { if (supprimeClic.current) { supprimeClic.current = false; return; } if (trace <= 0.04) ouvrir(); }}
                  onDragStart={e => e.preventDefault()}
                  onPointerDown={packDown} onPointerMove={packMove} onPointerUp={packUp} onPointerCancel={packUp}
                  onKeyDown={e => { if (phase !== "sachet" || reduit) return;
                    if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault();
                      setElastique(false); setRotation(e.key === "ArrowLeft" ? -26 : 26);
                      timers.current.push(setTimeout(() => { setElastique(true); setRotation(0); }, 450)); } }}
                  disabled={phase !== "sachet"}
                  className={`cc-bloc relative z-0 block touch-none select-none rounded-md ${phase === "sortie" ? "cc-pack-tombe" : ""} ${phase === "sachet" ? "cc-sachet-pret cursor-pointer" : ""}`}
                  aria-label="Trace la ligne dorée ou touche le sachet pour ouvrir">
                  <Sachet albumNom={albumNom} ouvert={phase !== "sachet"} rotation={rotation} elastique={elastique} />
                </button>
                {/* Ligne dorée lumineuse à tracer, sous la bande sertie */}
                {phase === "sachet" && (
                  <div aria-hidden onPointerDown={ligneDown} onPointerMove={ligneMove} onPointerUp={ligneUp} onPointerCancel={ligneUp}
                    className="absolute inset-x-1 top-8 z-30 h-9 cursor-ew-resize touch-none">
                    <div className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-white/20" />
                    <div className="absolute left-0 top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-gradient-to-r from-[#d4af37] via-[#fff3b0] to-white shadow-[0_0_14px_rgba(246,226,122,.95)]"
                      style={{ width: `${Math.max(trace, 0.06) * 100}%` }} />
                    <span className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_18px_rgba(246,226,122,1)] ring-2 ring-[#d4af37]"
                      style={{ left: `${Math.max(trace, 0.06) * 100}%` }} />
                  </div>
                )}
              </div>
            </div>
            {phase === "sachet" && (
              <button onClick={() => setPhase("recap")} className="cc-bouton mt-8 rounded-full bg-white/10 px-6 py-2.5 font-semibold text-white ring-1 ring-white/25">
                Passer l&apos;animation
              </button>
            )}
          </>
        )}

        {phase === "cartes" && carte && (
          <>
            <p className="font-label text-xs uppercase tracking-[0.3em] text-white/70">Carte {index + 1} / {cartes.length}</p>
            <div className="relative mt-4">
              <div aria-hidden className="cc-halo-pulse pointer-events-none absolute left-1/2 top-1/2 z-0 h-[150%] w-[150%] rounded-full" />
              <div aria-hidden className="cc-poussieres pointer-events-none absolute -inset-16 z-0" />
              {/* Chevrons latéraux façon TCG Pocket */}
              <span aria-hidden className="absolute -left-9 top-1/2 z-20 -translate-y-1/2 text-4xl font-light text-white/45 sm:-left-14">‹</span>
              <span aria-hidden className="absolute -right-9 top-1/2 z-20 -translate-y-1/2 text-4xl font-light text-white/45 sm:-right-14">›</span>
              {carte.categorie === "icone" && iconeEtape !== "dos" && (
                <>
                  <div aria-hidden className="cc-halo-icone pointer-events-none absolute left-1/2 top-1/2 z-0 h-[130%] w-[130%] -translate-x-1/2 -translate-y-1/2 rounded-full" />
                  <Confettis key={`icone-${index}`} icone />
                </>
              )}
              {suivanteCarte && !iconeEtape && (
                <div aria-hidden className="absolute inset-0 translate-x-3 rotate-2 opacity-80">
                  {rendreCarte(suivanteCarte)}
                </div>
              )}
              {/* Étincelles de transition */}
              {ETINCELLES.map((e, i) => (
                <span key={`${index}-${i}`} aria-hidden className="cc-etincelle pointer-events-none absolute left-1/2 top-[38%] z-30 text-base text-white"
                  style={{ ["--dx" as string]: e.dx, ["--dy" as string]: e.dy, animationDelay: e.d }}>✦</span>
              ))}
              <button onClick={suivante} onPointerMove={inclinerIcone}
                onPointerLeave={() => setInclinaison({ x: 0, y: 0 })}
                className={`cc-bloc relative block rounded-[1.1rem] ${part ? "cc-carte-pivote" : "cc-entree-carte"}`}
                style={iconeEtape === "inspecte" && !reduit
                  ? { transform: `perspective(760px) rotateX(${inclinaison.x}deg) rotateY(${inclinaison.y}deg)`, transition: "transform .16s ease-out" }
                  : undefined}
                aria-label={iconeEtape === "dos"
                  ? "Carte Icône face cachée — touche pour la retourner"
                  : `${carte.info?.nomComplet ?? carte.joueur} — touche pour ${index + 1 >= cartes.length ? "le récap" : "la carte suivante"}`}>
                {iconeEtape === "dos" ? (
                  <span className="cc-carte-arrive block w-64 sm:w-72"><DosCarte grand /></span>
                ) : iconeEtape === "retourne" ? (
                  <span className="cc-icone-retourne block">{rendreCarte(carte, true)}</span>
                ) : (
                  rendreCarte(carte, true)
                )}
                {iconeEtape === "inspecte" && (
                  <span aria-hidden className="cc-holo-voile pointer-events-none absolute inset-0 z-30 rounded-[1.1rem]" />
                )}
                {/* Badge NEW haut-gauche, chevauche le coin, s'estompe */}
                {carte.nouveau && iconeEtape !== "dos" && (
                  <span key={`new-${index}`} className="cc-badge-new absolute -left-3 -top-3 z-40 rounded-full bg-[#ff2e7e] px-4 py-1.5 font-display text-sm font-black uppercase tracking-widest text-white shadow-[0_8px_22px_rgba(255,46,126,.55)] ring-2 ring-white/80">
                    New
                  </span>
                )}
              </button>
              {/* Niveau qui pop en bas à gauche */}
              {iconeEtape !== "dos" && (
                <span key={`pop-${index}`} className="cc-niveau-pop absolute -bottom-4 -left-3 z-40 rounded-full bg-black/85 px-4 py-1.5 font-label text-xs font-black uppercase tracking-widest text-[#f6e27a] ring-1 ring-[#d4af37]/80">
                  {carte.categorie === "icone" ? "★ Icône" : carte.categorie === "star" ? "✍️ Star signée" : carte.categorie === "coach" ? "🧠 Coach" : carte.palier ?? ""}
                </span>
              )}
            </div>
            <p className="mt-7 text-center font-display text-2xl font-black text-white">
              {iconeEtape === "dos" ? "★ Une carte Icône…" : (carte.info?.nomComplet ?? carte.joueur)}
              {iconeEtape !== "dos" && <span className="ml-2 text-base font-semibold text-[#fadfb5]">{mention(carte)}</span>}
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
              <p className="font-display font-bold text-[#f6e27a]">
                {iconeEtape === "dos" ? "👆 Touche la carte pour la retourner"
                  : iconeEtape === "inspecte" ? "✨ Incline-la au doigt, puis touche pour continuer"
                  : `👆 Touche la carte pour ${index + 1 >= cartes.length ? "le récap" : "la suivante"}`}
              </p>
              <button onClick={() => setPhase("recap")} className="cc-bouton rounded-full bg-white/10 px-6 py-3 font-semibold text-white ring-1 ring-white/25">
                Tout révéler
              </button>
            </div>
          </>
        )}

        {phase === "recap" && (
          <>
            <h2 className="text-center font-display text-3xl font-black text-white">🎴 Ton pack {albumNom}</h2>
            <div className="mt-6 grid w-full min-w-0 grid-cols-2 gap-3 sm:grid-cols-5">
              {cartes.map((c, i) => (
                <div key={i} className="cc-apparition relative min-w-0" style={{ animationDelay: `${i * 120}ms` }}>
                  <CarteAlbum numero={c.numero} joueur={c.joueur} club={c.club} poste={c.poste} photo={c.photo} photoAction={c.photoAction}
                    photoContain={c.photoContain} exemplaires={c.exemplaires} mention={mention(c)} info={c.info} categorie={c.categorie} numeroMaillot={c.numeroMaillot} niveauForce={c.niveauCarte} />
                  {c.nouveau && (
                    <span className="absolute -left-2 -top-2 z-40 rounded-full bg-[#ff2e7e] px-3 py-1 font-display text-[11px] font-black uppercase tracking-widest text-white ring-2 ring-white/80">
                      New
                    </span>
                  )}
                </div>
              ))}
            </div>
            <p className="mt-5 text-sm text-white/80">Cartes ajoutées à ton album !</p>
            <button onClick={onFermer} className="cc-bouton mt-4 rounded-full bg-primary px-8 py-3 font-semibold text-on-primary">
              Retour à l&apos;album
            </button>
          </>
        )}
      </div>
    </div>
  );
}
