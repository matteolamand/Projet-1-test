"use client";
import { useEffect, useId, useState, type ReactNode } from "react";

// Bouton « i » + feuille en bas d'écran (ergonomie Matteo 2026-12-29) :
// les explications longues vivent ici, pas dans le flux principal.
export default function FeuilleInfo({ titre, children, libelle = "Informations" }:
  { titre: string; children: ReactNode; libelle?: string }) {
  const [ouverte, setOuverte] = useState(false);
  const id = useId();
  useEffect(() => {
    if (!ouverte) return;
    const touche = (e: KeyboardEvent) => { if (e.key === "Escape") setOuverte(false); };
    addEventListener("keydown", touche);
    return () => removeEventListener("keydown", touche);
  }, [ouverte]);
  return (
    <>
      <button type="button" onClick={() => setOuverte(true)} aria-haspopup="dialog"
        aria-expanded={ouverte} aria-controls={id} aria-label={libelle}
        className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface-high text-primary-bright ring-1 ring-white/15">
        <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor"
          strokeWidth="1.8" strokeLinecap="round" aria-hidden>
          <circle cx="12" cy="12" r="9" /><path d="M12 11v5" /><path d="M12 8h.01" />
        </svg>
      </button>
      {ouverte && (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center" role="presentation">
          <button type="button" aria-label="Fermer" onClick={() => setOuverte(false)}
            className="absolute inset-0 bg-black/60" />
          <section id={id} role="dialog" aria-modal="true" aria-label={titre}
            className="verre cc-feuille relative max-h-[82dvh] w-full max-w-lg overflow-y-auto rounded-t-[2rem] p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:rounded-[2rem]">
            <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-white/35 sm:hidden" aria-hidden />
            <div className="flex items-start justify-between gap-4">
              <h2 className="font-display text-xl font-bold">{titre}</h2>
              <button type="button" onClick={() => setOuverte(false)} aria-label="Fermer"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-xl">×</button>
            </div>
            <div className="mt-3 grid gap-3 text-sm leading-relaxed text-foreground/90">{children}</div>
          </section>
        </div>
      )}
    </>
  );
}
