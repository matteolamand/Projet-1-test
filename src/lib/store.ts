"use client";
// Client API : toutes les données vivent dans MongoDB Atlas via /api.
// localStorage ne garde qu'un miroir de l'e-mail pour l'affichage.
export const session = () => { try { return JSON.parse(localStorage.getItem("cc-session") ?? "null") as string | null; } catch { return null; } };
export function memoriserSession(email: string | null) {
  if (email) localStorage.setItem("cc-session", JSON.stringify(email));
  else localStorage.removeItem("cc-session");
}
async function api(chemin: string, options?: RequestInit) {
  const r = await fetch(chemin, { headers: { "Content-Type": "application/json" }, ...options });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.erreur ?? "Une erreur est survenue.");
  return data;
}
export async function inscrire(nom: string, email: string, motDePasse: string,
  clubCoeur?: string, nationalite?: string) {
  const d = await api("/api/auth/inscription", { method: "POST",
    body: JSON.stringify({ nom, email, motDePasse, clubCoeur, nationalite }) });
  memoriserSession(d.email); return d;
}
export async function connecter(email: string, motDePasse: string) {
  const d = await api("/api/auth/connexion", { method: "POST", body: JSON.stringify({ email, motDePasse }) });
  memoriserSession(d.email); return d;
}
export async function deconnecter() {
  await api("/api/auth/deconnexion", { method: "POST" }).catch(() => {});
  memoriserSession(null);
}
export const acheter = (slug: string) => api("/api/commandes", { method: "POST", body: JSON.stringify({ slug }) });
export const maCollection = () => api("/api/collection");
export const etatEncheres = () => api("/api/encheres");
export const placerOffre = (slug: string, montant: number) =>
  api("/api/encheres", { method: "POST", body: JSON.stringify({ slug, montant }) });
export interface EtatEnchere { slug: string; fin: number; terminee: boolean; offreActuelle: number; nbOffres: number; jeMene: boolean; jaiEncheri: boolean; pasMinimum: number }
export const mesAlbums = () => api("/api/albums");
// Sachets (2026-12-30) : album = seulement ses cartes, premium commun =
// toutes les cartes de tous les albums actifs, x1/x5/x10 en Coins aux
// prix du catalogue (GET /api/coins). x1 album à boosters sans
// payerCoins consomme le stock quotidien/bonus/acheté. Chaque ouverture
// porte une cleIdempotence (générée ici si absente) : réessayer avec la
// même clé rejoue le même résultat sans double débit ni tirage.
export type TypePack = "album" | "premium";
export type QuantitePack = 1 | 5 | 10;
export const nouvelleCleIdempotence = () =>
  globalThis.crypto?.randomUUID?.()
  ?? `cle-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
export interface OptionsOuverturePack {
  quantite?: QuantitePack; payerCoins?: boolean; cleIdempotence?: string;
}
export const ouvrirPacks = (params: { type: TypePack; album?: string } & OptionsOuverturePack) =>
  api("/api/packs", { method: "POST", body: JSON.stringify({
    type: params.type, album: params.album,
    quantite: params.quantite ?? 1, payerCoins: params.payerCoins ?? false,
    cleIdempotence: params.cleIdempotence ?? nouvelleCleIdempotence(),
  }) });
export const ouvrirPack = (album: string, options: OptionsOuverturePack = {}) =>
  ouvrirPacks({ type: "album", album, ...options });
export const ouvrirPackPremium = (quantite: QuantitePack = 1, cleIdempotence?: string) =>
  ouvrirPacks({ type: "premium", quantite, payerCoins: true, cleIdempotence });
export const ameliorerCarte = (carteId: string, album: string, niveauAttendu: number) =>
  api("/api/ameliorer", { method: "POST", body: JSON.stringify({ carteId, album, niveauAttendu }) });
// Points communs à tous les albums : aucun choix d'album pour les gains.
export const nouvellePartie = (mode: string = "intermediaire") => api("/api/jeu/nouvelle", { method: "POST", body: JSON.stringify({ mode }) });
export const repondreJeu = (partieId: string, manche: number, action: "indice" | "reponse" | "abandon", choix?: string) =>
  api("/api/jeu/repondre", { method: "POST", body: JSON.stringify({ partieId, manche, action, choix }) });
export const classement = () => api("/api/classement");
export const nouvellePartieMorpion = (mode: string = "intermediaire", adversaire: string = "ordinateur") =>
  api("/api/jeu/morpion/nouvelle", { method: "POST", body: JSON.stringify({ mode, adversaire }) });
export const choisirCritereMorpion = (partieId: string, type: string, cle: string) =>
  api("/api/jeu/morpion/draft", { method: "POST", body: JSON.stringify({ partieId, type, cle }) });
export const repondreMorpion = (partieId: string, caseIndex: number, choix?: string, action: "repondre" | "timeout" = "repondre") =>
  api("/api/jeu/morpion/repondre", { method: "POST", body: JSON.stringify({ partieId, caseIndex, choix, action }) });
export const mesDuels = (marquerResultatsVus = false) =>
  api(`/api/duels${marquerResultatsVus ? "?marquerResultatsVus=1" : ""}`);
export const badgeDuels = () => api("/api/duels/badge");
export const defier = (adversaireId: string, niveau: string) =>
  api("/api/duels", { method: "POST", body: JSON.stringify({ adversaireId, niveau }) });
export const revancheDuel = (revancheDe: string) =>
  api("/api/duels", { method: "POST", body: JSON.stringify({ revancheDe }) });
export const commencerDuel = (duelId: string) =>
  api("/api/duels/repondre", { method: "POST", body: JSON.stringify({ duelId, action: "commencer" }) });
export const repondreDuel = (duelId: string, choix: number, indexAttendu: number) =>
  api("/api/duels/repondre", { method: "POST", body: JSON.stringify({ duelId, choix, indexAttendu }) });
export const nouvellePartieIndices = (mode: string = "intermediaire") =>
  api("/api/jeu/indices/nouvelle", { method: "POST", body: JSON.stringify({ mode }) });
export const repondreIndices = (partieId: string, manche: number,
  action: "indice" | "reponse" | "abandon", choix?: string) =>
  api("/api/jeu/indices/repondre", { method: "POST", body: JSON.stringify({ partieId, manche, action, choix }) });
export const nouvellePartieQuiz = (niveau: string) => api("/api/jeu/quiz/nouvelle", { method: "POST", body: JSON.stringify({ niveau }) });
export const repondreQuiz = (partieId: string, choix: number) =>
  api("/api/jeu/quiz/repondre", { method: "POST", body: JSON.stringify({ partieId, choix }) });
export const mesCoins = () => api("/api/coins");
// Achat de stock album à boosters (LDC/Ligue 1) en Coins, prix x1/x5/x10
// du catalogue. Premium et albums spéciaux : ouverture directe via
// ouvrirPackPremium / ouvrirPack(..., { payerCoins: true }), pas de stock.
export const acheterPackCoins = (quantite: number,
  options: { album?: string; cleIdempotence?: string } = {}) =>
  api("/api/coins", { method: "POST", body: JSON.stringify({
    type: "album", quantite, album: options.album,
    cleIdempotence: options.cleIdempotence ?? nouvelleCleIdempotence(),
  }) });
export const acheterCoins = (offre: string) =>
  api("/api/stripe/checkout", { method: "POST", body: JSON.stringify({ offre }) });
