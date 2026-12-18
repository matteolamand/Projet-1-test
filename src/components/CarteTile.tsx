import Link from "next/link";
import { Carte, eur } from "@/lib/cartes";
export default function CarteTile({ carte, possedee }: { carte: Carte; possedee?: boolean }) {
  const initiales = carte.joueur.split(" ").map(m => m[0]).slice(0, 2).join("");
  return (
    <Link href={`/cartes/${carte.slug}`} className="group overflow-hidden rounded-[var(--radius-card)] bg-surface ring-1 ring-white/10 transition hover:ring-primary/60">
      <div className={`relative flex h-44 items-end bg-gradient-to-br p-4 ${carte.gradient}`}>
        <span className="absolute right-3 top-3 rounded-full bg-black/50 px-2 py-1 font-label text-xs text-primary-bright">{carte.note} OVR</span>
        <span className="font-display text-6xl font-black text-white/90">{initiales}</span>
      </div>
      <div className="space-y-1 p-4">
        <p className="font-label text-[11px] uppercase tracking-widest text-primary">{carte.rarete} · {carte.club}</p>
        <h3 className="font-display font-semibold group-hover:text-primary-bright">{carte.joueur}</h3>
        <p className="text-sm text-muted">{carte.edition}</p>
        <div className="flex items-center justify-between pt-2">
          <span className="font-semibold">{eur(carte.prix)}</span>
          <span className={carte.variation >= 0 ? "text-sm text-primary" : "text-sm text-red-400"}>
            {carte.variation >= 0 ? "+" : ""}{carte.variation}%
          </span>
        </div>
        {possedee && <p className="pt-1 text-xs font-semibold text-primary-bright">✓ Dans ma collection</p>}
      </div>
    </Link>
  );
}
