"use client";
// Stockage local du POC : compte, session et collection.
// Sera remplacé par MongoDB Atlas dès que MONGODB_URI est branchée.
export interface Utilisateur { nom: string; email: string; hash: string }
const lire = <T,>(cle: string, defaut: T): T => {
  try { const v = localStorage.getItem(cle); return v ? JSON.parse(v) as T : defaut; } catch { return defaut; }
};
const ecrire = (cle: string, v: unknown) => localStorage.setItem(cle, JSON.stringify(v));
export async function hacher(motDePasse: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(motDePasse));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
}
export const utilisateurs = () => lire<Utilisateur[]>("cc-utilisateurs", []);
export function inscrire(u: Utilisateur) { ecrire("cc-utilisateurs", [...utilisateurs(), u]); ecrire("cc-session", u.email); }
export function connecter(email: string) { ecrire("cc-session", email); }
export function deconnecter() { localStorage.removeItem("cc-session"); }
export const session = () => lire<string | null>("cc-session", null);
export const collection = () => lire<string[]>("cc-collection", []);
export function ajouterCollection(slug: string) {
  const c = collection(); if (!c.includes(slug)) ecrire("cc-collection", [...c, slug]);
}

export interface Offre { slug: string; montant: number; email: string; date: number }
export const offres = () => lire<Offre[]>("cc-offres", []);
export function placerOffre(o: Offre) { ecrire("cc-offres", [...offres(), o]); }
export function debutEncheres(): number {
  const existant = lire<number | null>("cc-encheres-debut", null);
  if (existant) return existant;
  const maintenant = Date.now(); ecrire("cc-encheres-debut", maintenant); return maintenant;
}
