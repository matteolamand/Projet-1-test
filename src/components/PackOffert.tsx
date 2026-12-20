"use client";
import { useEffect, useState } from "react";

// Compte à rebours du prochain pack offert (toutes les 12 h, stock max 2).
export default function PackOffert({ offerts, prochain, onPret, compact }: {
  offerts: number; prochain: string | null; onPret?: () => void; compact?: boolean;
}) {
  const [reste, setReste] = useState<number | null>(null);
  useEffect(() => {
    if (!prochain) { setReste(null); return; }
    const cible = new Date(prochain).getTime();
    const tick = () => {
      const r = cible - Date.now();
      setReste(r);
      if (r <= 0) onPret?.();
    };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prochain]);
  const texte = offerts >= 2
    ? "🎴 2 packs offerts en stock — ouvre-en un !"
    : reste !== null && reste > 0
      ? `🎁 Prochain pack offert dans ${Math.floor(reste / 3600000)} h ${String(Math.floor(reste / 60000) % 60).padStart(2, "0")} min ${String(Math.floor(reste / 1000) % 60).padStart(2, "0")} s`
      : "🎁 Un pack offert t'attend !";
  return (
    <p className={compact ? "text-xs font-semibold text-primary-bright" : "mt-2 text-sm font-semibold text-primary-bright"}
      role="timer" aria-label={texte}>
      {texte}{offerts > 0 && offerts < 2 ? ` · ${offerts} en stock` : ""}
    </p>
  );
}
