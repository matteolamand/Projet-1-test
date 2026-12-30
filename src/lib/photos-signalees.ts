"use client";
import { useSyncExternalStore } from "react";

// Photos signalées « mauvais maillot » depuis /controle-photos
// (Matteo, section 2) : un joueur signalé prend la silhouette dorée.
// Persistance locale au navigateur (localStorage), sans logique
// serveur : le signalement vaut sur cet appareil, et la page de
// contrôle permet d'exporter la liste (JSON / copie) pour la traiter
// ensuite dans photos-audit.ts. CarteNiveau lit ce même stockage :
// même rendu album, ouverture, récap et vitrine dans ce navigateur.
export interface PhotoSignalee {
  album: string;
  joueur: string;
  club: string;
  photo?: string;
  date: string;
}
export type PhotosSignalees = Record<string, PhotoSignalee>;

const CLE = "cardcollector:photos-signalees:v1";
const EVENEMENT = "cardcollector:photos-signalees";
const VIDE: PhotosSignalees = {};

let brutCache: string | null = null;
let valeurCache: PhotosSignalees = VIDE;

export function lirePhotosSignalees(): PhotosSignalees {
  if (typeof window === "undefined") return VIDE;
  try {
    const brut = window.localStorage.getItem(CLE);
    if (brut === brutCache) return valeurCache;
    brutCache = brut;
    const parse: unknown = brut ? JSON.parse(brut) : {};
    valeurCache = parse && typeof parse === "object" && !Array.isArray(parse)
      ? (parse as PhotosSignalees) : VIDE;
  } catch {
    valeurCache = VIDE;
  }
  return valeurCache;
}

function ecrire(signalees: PhotosSignalees) {
  try {
    window.localStorage.setItem(CLE, JSON.stringify(signalees));
  } catch { /* stockage plein ou bloqué : le signalement reste en mémoire */ }
  brutCache = null;
  window.dispatchEvent(new Event(EVENEMENT));
}

export function signalerPhoto(carteId: string, infos: Omit<PhotoSignalee, "date">) {
  ecrire({ ...lirePhotosSignalees(),
    [carteId]: { ...infos, date: new Date().toISOString() } });
}
export function retirerSignalement(carteId: string) {
  const copie = { ...lirePhotosSignalees() };
  delete copie[carteId];
  ecrire(copie);
}
export function toutRetirerSignalements() {
  ecrire({});
}

/** Vrai si cette photo est signalée pour ce club (même photo réutilisée
 *  dans un autre album du même club : silhouette aussi ; autre club :
 *  pas concerné, le maillot peut y être le bon). */
export function photoSignalee(signalees: PhotosSignalees,
  club: string, photo?: string, carteId?: string): boolean {
  if (carteId && signalees[carteId]) return true;
  if (!photo) return false;
  return Object.values(signalees).some(s => s.photo === photo && s.club === club);
}

function abonner(callback: () => void) {
  window.addEventListener(EVENEMENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(EVENEMENT, callback);
    window.removeEventListener("storage", callback);
  };
}
export function usePhotosSignalees(): PhotosSignalees {
  return useSyncExternalStore(abonner, lirePhotosSignalees, () => VIDE);
}
