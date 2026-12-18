"use client";
import { useEffect, useState } from "react";
export default function CompteRebours({ fin }: { fin: number }) {
  const [reste, setReste] = useState(fin - Date.now());
  useEffect(() => {
    const t = setInterval(() => setReste(fin - Date.now()), 1000);
    return () => clearInterval(t);
  }, [fin]);
  if (reste <= 0) return <span className="font-semibold text-red-400">Terminée</span>;
  const s = Math.floor(reste / 1000);
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  return <span className="font-label">{h > 0 ? `${h}h ` : ""}{String(m).padStart(2, "0")}m {String(sec).padStart(2, "0")}s</span>;
}
