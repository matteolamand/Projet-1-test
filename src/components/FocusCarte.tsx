"use client";
import { useEffect, useState } from "react";
import CarteAlbum, { DosInfos } from "@/components/CarteAlbum";
import type { CarteAlbum as Carte } from "@/lib/cartes-ldc";
import { COUTS_AMELIORATION, NIVEAUX_CARTES, niveauAffiche } from "@/lib/config-jeu";
import { ameliorerCarte } from "@/lib/store";

// Mode focus album (demande Matteo 2026-12-23) : la carte collectionnée
// s'agrandit en plein écran sur fond assombri, deuxième tap = retournement
// dos infos joueur (français, sans miroir), tap dos = retour face, croix
// haut-droite, bouton retour, Échap et tap sur le fond pour fermer.
// Étape 3 : panneau Améliorer sous la carte (albums à boosters) — jauge
// de progression vers le niveau suivant, aperçu du prochain niveau,
// confirmation avant de dépenser les points communs.
export default function FocusCarte({ carte, exemplaires, onFermer, niveauForce,
  albumId, soldePoints, onAmeliore }: {
  carte: Carte; exemplaires: number; onFermer: () => void; niveauForce?: number;
  albumId?: string; soldePoints?: number;
  onAmeliore?: (carteId: string, niveau: number, solde: number) => void;
}) {
  const [retournee, setRetournee] = useState(false);
  const [niveau, setNiveau] = useState(niveauForce ?? niveauAffiche(exemplaires, carte.categorie));
  const [solde, setSolde] = useState(soldePoints ?? 0);
  const [confirmation, setConfirmation] = useState(false);
  const [enCours, setEnCours] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => {
    const touche = (e: KeyboardEvent) => { if (e.key === "Escape") onFermer(); };
    window.addEventListener("keydown", touche);
    return () => window.removeEventListener("keydown", touche);
  }, [onFermer]);
  const nom = carte.info?.nomComplet ?? carte.joueur;
  const ameliorable = !!albumId && soldePoints !== undefined;
  const cout = niveau < 8 ? COUTS_AMELIORATION[niveau] : null;
  const progression = cout ? Math.min(100, Math.round(solde / cout * 100)) : 100;

  async function ameliorer() {
    if (!albumId || cout === null) return;
    setEnCours(true); setMessage("");
    try {
      const d = await ameliorerCarte(carte.id, albumId, niveau);
      setNiveau(d.niveau); setSolde(d.solde); setConfirmation(false);
      setMessage(`✨ ${nom} passe au niveau ${d.niveau} ${d.nomNiveau} ! Elle rejoint ta Vitrine pour toujours.`);
      onAmeliore?.(carte.id, d.niveau, d.solde);
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Erreur.");
      setConfirmation(false);
    } finally { setEnCours(false); }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto cc-liquid-modal p-4"
      role="dialog" aria-modal="true" aria-label={`Carte de ${nom} en plein écran`}
      onClick={onFermer}>
      <button type="button" onClick={onFermer} autoFocus
        aria-label="Fermer et revenir à l'album"
        className="cc-bouton absolute right-4 top-4 z-10 flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-2xl font-black text-white ring-1 ring-white/30">
        ✕
      </button>
      {!retournee && <>
        <div aria-hidden className="cc-halo-pulse pointer-events-none absolute left-1/2 top-1/2 h-[130vmin] w-[130vmin] rounded-full" />
        <div aria-hidden className="cc-poussieres pointer-events-none absolute inset-0" />
      </>}
      <div className="relative my-auto flex w-full max-w-[375px] flex-col items-center" onClick={e => e.stopPropagation()}>
        <div className={retournee ? "" : "cc-boucle-carte"}>
        <button type="button" onClick={() => setRetournee(r => !r)}
          aria-pressed={retournee}
          aria-label={retournee
            ? `Dos de la carte de ${nom}. Appuyer pour revenir sur la face.`
            : `Carte de ${nom}. Appuyer pour la retourner et voir ses informations.`}
          className={`cc-bloc cc-flip cc-entree-carte block cursor-pointer rounded-[1.1rem] text-left ${retournee ? "cc-flip-retourne" : ""}`}>
          <span className={`cc-flip-inner block ${ameliorable ? "w-[min(58vw,240px)]" : "w-[min(78vw,340px)]"}`}>
            <span className="cc-face block" aria-hidden={retournee}>
              <CarteAlbum joueur={carte.joueur} club={carte.club} poste={carte.poste}
                photo={carte.photo} photoAction={carte.photoAction} photoContain={carte.photoContain}
                exemplaires={exemplaires} mention="" info={carte.info} categorie={carte.categorie}
                numeroMaillot={carte.numeroMaillot} tiltActif={!retournee} vivante={!retournee} eager niveauForce={niveau} />
            </span>
            <span className="cc-face cc-face-dos block" aria-hidden={!retournee}>
              <span className="block aspect-[72/100]">
                <DosInfos joueur={carte.joueur} club={carte.club} info={carte.info} grand />
              </span>
            </span>
          </span>
        </button>
        </div>
        {/* Point 5 : pastille niveau sous la carte, hors retournement. */}
        <p className="mt-4 rounded-full bg-white/10 px-4 py-1.5 text-center text-sm font-bold text-[#fadfb5] ring-1 ring-white/15">
          Niveau {niveau} {NIVEAUX_CARTES[niveau - 1].nom} · {exemplaires} exemplaire{exemplaires > 1 ? "s" : ""}
          {ameliorable && <> · ⭐ {solde} points</>}
        </p>

        {ameliorable && (
          <div className="mt-4 w-full rounded-[var(--radius-card)] bg-white/5 p-4 ring-1 ring-primary/40">
            {cout === null ? (
              <p className="text-center font-display font-bold text-[#f6e27a]">
                🌈 Niveau maximum Holographique atteint !
              </p>
            ) : (
              <>
                <div className="flex items-start gap-4">
                  <div className="w-20 shrink-0" aria-hidden>
                    <CarteAlbum joueur={carte.joueur} club={carte.club} poste={carte.poste}
                      photo={carte.photo} photoAction={carte.photoAction} photoContain={carte.photoContain}
                      exemplaires={exemplaires} mention="" info={carte.info} categorie={carte.categorie}
                      numeroMaillot={carte.numeroMaillot} tiltActif={false} niveauForce={niveau + 1} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-display font-bold text-white">
                      Prochain niveau : {niveau + 1} {NIVEAUX_CARTES[niveau].nom}
                    </p>
                    <p className="mt-1 text-sm text-white/70">
                      Coût : <strong className="text-[#f6e27a]">{cout} points</strong> communs à tous tes albums
                      {" "}(tu en as {solde}).
                    </p>
                    <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-white/10"
                      role="progressbar" aria-valuenow={progression} aria-valuemin={0} aria-valuemax={100}
                      aria-label={`Progression vers le niveau suivant : ${solde} sur ${cout} points`}>
                      <div className="h-full origin-left bg-primary transition-transform"
                        style={{ transform: `scaleX(${progression / 100})` }} />
                    </div>
                    <p className="mt-1 text-xs text-white/60">{progression} % du coût</p>
                  </div>
                </div>
                {!confirmation ? (
                  <button type="button" onClick={() => setConfirmation(true)}
                    disabled={solde < cout || enCours}
                    className="cc-bouton mt-4 w-full rounded-full bg-primary px-6 py-3 font-semibold text-on-primary disabled:opacity-40">
                    {solde < cout
                      ? `⬆️ Améliorer — il te manque ${cout - solde} points`
                      : `⬆️ Améliorer pour ${cout} points`}
                  </button>
                ) : (
                  <div className="mt-4 text-center">
                    <p className="text-sm font-semibold text-white">
                      Dépenser {cout} points pour passer {nom} en {NIVEAUX_CARTES[niveau].nom} ?
                    </p>
                    <div className="mt-3 flex gap-2">
                      <button type="button" onClick={ameliorer} disabled={enCours}
                        className="cc-bouton flex-1 rounded-full bg-primary px-4 py-3 font-semibold text-on-primary disabled:opacity-40">
                        {enCours ? "Amélioration…" : "Oui, améliorer"}
                      </button>
                      <button type="button" onClick={() => setConfirmation(false)} disabled={enCours}
                        className="cc-bouton flex-1 rounded-full bg-white/10 px-4 py-3 font-semibold text-white ring-1 ring-white/25">
                        Annuler
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
            {message && <p className="mt-3 text-center text-sm font-semibold text-[#f6e27a]" aria-live="polite">{message}</p>}
          </div>
        )}

        <p className="mt-4 text-center font-display font-bold text-[#f6e27a]">
          {retournee ? "👆 Touche la carte pour revenir sur la face" : "👆 Touche la carte pour la retourner"}
        </p>
        <button type="button" onClick={onFermer}
          className="cc-bouton mt-3 rounded-full bg-white/10 px-6 py-2.5 font-semibold text-white ring-1 ring-white/25">
          ← Retour à l&apos;album
        </button>
      </div>
    </div>
  );
}
