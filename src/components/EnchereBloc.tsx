"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import CompteRebours from "./CompteRebours";
import { eur } from "@/lib/cartes";
import { ENCHERES, PAS_MINIMUM } from "@/lib/encheres";
import { ajouterCollection, debutEncheres, offres, placerOffre, session } from "@/lib/store";

export function etatEnchere(slug: string) {
  const seed = ENCHERES.find(e => e.slug === slug);
  if (!seed) return null;
  const fin = debutEncheres() + seed.dureeMinutes * 60000;
  const miennes = offres().filter(o => o.slug === slug);
  const meilleureMienne = miennes.length ? Math.max(...miennes.map(o => o.montant)) : 0;
  const offreActuelle = Math.max(seed.offreDepart, meilleureMienne);
  return { seed, fin, offreActuelle, nbOffres: seed.nbOffres + miennes.length,
           jeMene: meilleureMienne > seed.offreDepart, terminee: Date.now() >= fin };
}

export default function EnchereBloc({ slug }: { slug: string }) {
  const [etat, setEtat] = useState<ReturnType<typeof etatEnchere>>(null);
  const [montant, setMontant] = useState("");
  const [message, setMessage] = useState("");
  const [connecte, setConnecte] = useState(false);
  const rafraichir = () => setEtat(etatEnchere(slug));
  useEffect(() => { rafraichir(); setConnecte(!!session());
    const t = setInterval(rafraichir, 5000); return () => clearInterval(t); }, [slug]);
  useEffect(() => {
    if (etat?.terminee && etat.jeMene) ajouterCollection(slug);
  }, [etat?.terminee, etat?.jeMene, slug]);
  if (!etat) return null;
  function enchérir(e: React.FormEvent) {
    e.preventDefault();
    const m = Number(montant);
    if (!m || m < etat!.offreActuelle + PAS_MINIMUM) {
      setMessage(`Ton offre doit dépasser ${eur(etat!.offreActuelle)} d'au moins ${PAS_MINIMUM} €.`);
      return;
    }
    placerOffre({ slug, montant: m, email: session()!, date: Date.now() });
    setMontant(""); setMessage("🎉 Tu es le meilleur enchérisseur !"); rafraichir();
  }
  return (
    <div className="mt-6 rounded-[var(--radius-card)] bg-surface p-5 ring-1 ring-primary/40">
      <div className="flex items-center justify-between">
        <p className="font-label text-xs uppercase tracking-widest text-primary">
          {etat.terminee ? "Enchère terminée" : "🔴 Live Auction"}
        </p>
        <CompteRebours fin={etat.fin} />
      </div>
      <p className="mt-3 text-sm text-muted">Offre actuelle · {etat.nbOffres} offres</p>
      <p className="font-display text-3xl font-bold">{eur(etat.offreActuelle)}</p>
      {etat.jeMene && !etat.terminee && <p className="mt-1 text-sm font-semibold text-primary-bright">✓ Tu mènes l'enchère</p>}
      {etat.terminee ? (
        <p className="mt-3 font-semibold">{etat.jeMene
          ? "🏆 Tu as gagné cette carte ! Elle est dans ta collection."
          : "Cette enchère est terminée."}</p>
      ) : connecte ? (
        <form onSubmit={enchérir} className="mt-4 flex gap-2">
          <input type="number" min={etat.offreActuelle + PAS_MINIMUM} step={PAS_MINIMUM}
            value={montant} onChange={e => setMontant(e.target.value)}
            placeholder={`Min. ${eur(etat.offreActuelle + PAS_MINIMUM)}`}
            className="w-full rounded-full bg-background px-4 py-3 ring-1 ring-white/10" />
          <button className="shrink-0 rounded-full bg-primary px-6 py-3 font-semibold text-on-primary">Bid Now</button>
        </form>
      ) : (
        <Link href="/inscription" className="mt-4 block rounded-full bg-primary py-3 text-center font-semibold text-on-primary">
          Créer un compte pour enchérir
        </Link>
      )}
      {message && <p className="mt-3 text-sm text-primary-bright">{message}</p>}
    </div>
  );
}
