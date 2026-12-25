"use client";
import { useState } from "react";
import OuverturePack, { type CarteTiree } from "@/components/OuverturePack";

// Démo d'ouverture sur la page d'aperçu : aucun pack réel consommé,
// cartes d'exemple dont une Icône et des nouveautés (mention « Nouveau » sous la carte).
export default function DemoOuverture({ cartes }: { cartes: CarteTiree[] }) {
  const [ouvert, setOuvert] = useState(false);
  return (
    <>
      <button onClick={() => setOuvert(true)}
        className="cc-bouton rounded-full bg-primary px-8 py-3 font-display font-black text-on-primary">
        🎴 Essayer l&apos;ouverture (démo, aucun pack consommé)
      </button>
      {ouvert && <OuverturePack cartes={cartes} albumNom="Ligue des champions" onFermer={() => setOuvert(false)} />}
    </>
  );
}
