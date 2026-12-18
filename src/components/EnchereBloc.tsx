"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import CompteRebours from "./CompteRebours";
import { eur } from "@/lib/cartes";
import { etatEncheres, placerOffre, session, type EtatEnchere } from "@/lib/store";

export default function EnchereBloc({ slug }: { slug: string }) {
  const [etat, setEtat] = useState<EtatEnchere | null>(null);
  const [montant, setMontant] = useState("");
  const [message, setMessage] = useState("");
  const [connecte, setConnecte] = useState(false);
  const rafraichir = () => etatEncheres()
    .then(d => setEtat(d.encheres.find((e: EtatEnchere) => e.slug === slug) ?? null))
    .catch(() => {});
  useEffect(() => { rafraichir(); setConnecte(!!session());
    const t = setInterval(rafraichir, 10000); return () => clearInterval(t); }, [slug]);
  if (!etat) return null;
  async function enchérir(e: React.FormEvent) {
    e.preventDefault();
    try {
      const d = await placerOffre(slug, Number(montant));
      setEtat(d.encheres.find((x: EtatEnchere) => x.slug === slug));
      setMontant(""); setMessage("🎉 Tu es le meilleur enchérisseur !");
    } catch (err) { setMessage(err instanceof Error ? err.message : "Erreur."); }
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
          <input type="number" min={etat.offreActuelle + etat.pasMinimum} step={etat.pasMinimum}
            value={montant} onChange={e => setMontant(e.target.value)}
            placeholder={`Min. ${eur(etat.offreActuelle + etat.pasMinimum)}`}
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
