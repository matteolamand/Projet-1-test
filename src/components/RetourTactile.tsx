"use client";
import { useEffect } from "react";

// Retour tactile global : légère vibration quand l'appareil la propose.
// La compression visuelle est en CSS (button:active / .cc-bouton:active).
export default function RetourTactile() {
  useEffect(() => {
    const surToucher = (e: PointerEvent) => {
      if (e.pointerType !== "touch") return;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const cible = (e.target as Element | null)?.closest("button, a, [role='button']");
      if (!cible || (cible as HTMLButtonElement).disabled) return;
      navigator.vibrate?.(8);
    };
    addEventListener("pointerdown", surToucher, { passive: true });
    return () => removeEventListener("pointerdown", surToucher);
  }, []);
  return null;
}
