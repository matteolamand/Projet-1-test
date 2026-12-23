"use client";
import { useState } from "react";
import FocusCarte from "@/components/FocusCarte";
import type { CarteAlbum } from "@/lib/cartes-ldc";

// Démo du mode focus album sur la page d'aperçu, sans compte ni pack.
export default function DemoFocus({ carte }: { carte: CarteAlbum }) {
  const [ouvert, setOuvert] = useState(false);
  return (
    <>
      <button onClick={() => setOuvert(true)}
        className="cc-bouton rounded-full bg-primary px-8 py-3 font-semibold text-on-primary">
        🔍 Essayer le mode focus sur {carte.info?.nomComplet ?? carte.joueur}
      </button>
      {ouvert && <FocusCarte carte={carte} exemplaires={6} onFermer={() => setOuvert(false)} />}
    </>
  );
}
