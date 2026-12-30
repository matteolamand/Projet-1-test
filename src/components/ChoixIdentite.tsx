"use client";
import { useMemo, useState } from "react";
import { CLUBS_COEUR, NATIONALITES } from "@/lib/onboarding";
import "flag-icons/css/flag-icons.min.css";

const normaliser = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export default function ChoixIdentite({ club, nationalite, onClub, onNationalite }: {
  club: string; nationalite: string;
  onClub: (v: string) => void; onNationalite: (v: string) => void;
}) {
  const [rechercheClub, setRechercheClub] = useState("");
  const [recherchePays, setRecherchePays] = useState("");
  const clubs = useMemo(() => CLUBS_COEUR.filter(c =>
    normaliser(c.nom).includes(normaliser(rechercheClub))), [rechercheClub]);
  const pays = useMemo(() => NATIONALITES.filter(n =>
    normaliser(n.nom).includes(normaliser(recherchePays))), [recherchePays]);
  return (
    <div className="space-y-6">
      <section aria-label="Choisis ton club de cœur">
        <h2 className="font-display text-xl font-black">Ton club de cœur</h2>
        <p className="mt-1 text-sm text-muted">Touche le logo de ton club. Il apparaîtra sur ton profil et tes objectifs.</p>
        <input value={rechercheClub} onChange={e => setRechercheClub(e.target.value)}
          placeholder="Rechercher un club…" aria-label="Rechercher un club"
          className="mt-3 min-h-11 w-full rounded-full bg-background px-4 ring-1 ring-white/10" />
        <div className="mt-3 grid max-h-72 grid-cols-4 gap-2 overflow-y-auto pr-1 sm:grid-cols-6">
          {clubs.map(c => (
            <button key={c.nom} type="button" onClick={() => onClub(c.nom)}
              aria-pressed={club === c.nom} title={c.nom}
              className={`cc-bouton flex min-h-20 flex-col items-center justify-center gap-1 rounded-2xl p-2 ring-1 ${club === c.nom ? "bg-primary/20 ring-2 ring-[#d4af37]" : "bg-surface-high ring-white/10"}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={c.logo} alt={`Logo ${c.nom}`} className="h-10 w-10 object-contain" loading="lazy" />
              <span className="line-clamp-2 text-center text-[10px] font-semibold leading-tight">{c.nom}</span>
            </button>
          ))}
        </div>
        {club && <p className="mt-2 text-sm font-semibold text-primary-bright">Club choisi : {club}</p>}
      </section>
      <section aria-label="Choisis ta nationalité">
        <h2 className="font-display text-xl font-black">Ta nationalité</h2>
        <p className="mt-1 text-sm text-muted">Touche ton drapeau. Il apparaîtra sur ton profil.</p>
        <input value={recherchePays} onChange={e => setRecherchePays(e.target.value)}
          placeholder="Rechercher un pays…" aria-label="Rechercher un pays"
          className="mt-3 min-h-11 w-full rounded-full bg-background px-4 ring-1 ring-white/10" />
        <div className="mt-3 grid max-h-72 grid-cols-4 gap-2 overflow-y-auto pr-1 sm:grid-cols-6">
          {pays.map(n => (
            <button key={n.nom} type="button" onClick={() => onNationalite(n.nom)}
              aria-pressed={nationalite === n.nom} title={n.nom}
              className={`cc-bouton flex min-h-20 flex-col items-center justify-center gap-1.5 rounded-2xl p-2 ring-1 ${nationalite === n.nom ? "bg-primary/20 ring-2 ring-[#d4af37]" : "bg-surface-high ring-white/10"}`}>
              <span aria-hidden className={`fi fi-${n.code} shrink-0`}
                style={{ width: 48, height: 36, backgroundSize: "cover" }} />
              <span className="line-clamp-2 text-center text-[10px] font-semibold leading-tight">{n.nom}</span>
            </button>
          ))}
        </div>
        {nationalite && <p className="mt-2 text-sm font-semibold text-primary-bright">Nationalité choisie : {nationalite}</p>}
      </section>
    </div>
  );
}
