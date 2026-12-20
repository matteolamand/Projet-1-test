// Offres d'achat de Coins en argent réel (prix validés par Matteo le 2026-12-20).
// Le prix est TOUJOURS relu ici côté serveur : le client n'envoie que l'id de l'offre.
export interface OffreCoins { id: string; coins: number; prixCentimes: number }
export const OFFRES_COINS: OffreCoins[] = [
  { id: "coins-1000", coins: 1000, prixCentimes: 499 },
  { id: "coins-2500", coins: 2500, prixCentimes: 999 },
  { id: "coins-6000", coins: 6000, prixCentimes: 1999 },
  { id: "coins-15000", coins: 15000, prixCentimes: 3999 },
];
export const offreParId = (id: unknown) => OFFRES_COINS.find(o => o.id === id) ?? null;
export const prixFormate = (centimes: number) =>
  (centimes / 100).toLocaleString("fr-FR", { style: "currency", currency: "EUR" });
