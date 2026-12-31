"use client";
import { useState } from "react";
import Nav from "@/components/Nav";
import { ALBUMS } from "@/lib/albums";
import { estPhotoDetouree } from "@/lib/cadrage-photos";
import {
  photoSignalee, retirerSignalement, signalerPhoto,
  toutRetirerSignalements, usePhotosSignalees,
} from "@/lib/photos-signalees";

// Page de contrôle des photos (Matteo, section 2) : tous les joueurs
// d'un album, photo / nom / club, pour signaler les mauvais maillots
// (ancien club, autre joueur). Un joueur signalé prend la silhouette
// dorée partout dans ce navigateur (album, ouverture, récap, vitrine,
// via CarteNiveau) ; le signalement est gardé en localStorage et la
// liste est exportable pour être traitée durablement dans
// photos-audit.ts. Seules les photos détourées /cutout/ ou /render/
// existent ici : les autres cartes sont déjà en silhouette.
const PAR_PAGE = 60;
type Filtre = "toutes" | "photo" | "silhouette" | "signalees";

// Silhouette joueur de Matteo (2026-12-31), reprise telle quelle.
function SilhouetteDoree() {
  return (
    <svg viewBox="0 0 500 500" className="h-full w-full" role="img"
      aria-label="Silhouette joueur, pas de photo détourée">
      <defs>
        <linearGradient id="sil-c" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4a3c1c" /><stop offset="1" stopColor="#15110a" />
        </linearGradient>
        <linearGradient id="sil-l" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8c6415" /><stop offset=".5" stopColor="#f3d577" />
          <stop offset="1" stopColor="#8c6415" />
        </linearGradient>
      </defs>
      <g fill="url(#sil-c)" stroke="url(#sil-l)" strokeWidth="3" strokeLinejoin="round">
        <path d="M250 52C203 52 176 85 178 134C178 146 181 157 184 164C175 161 172 172 176 185C179 198 186 206 193 206C199 229 209 246 220 257L218 293C200 306 162 314 125 329C89 344 73 376 64 425L52 500H448L436 425C427 376 411 344 375 329C338 314 300 306 282 293L280 257C291 246 301 229 307 206C314 206 321 198 324 185C328 172 325 161 316 164C319 157 322 146 322 134C324 85 297 52 250 52Z" />
        <path fill="none" d="M214 297C222 322 236 336 250 340C264 336 278 322 286 297M128 330C143 372 146 430 138 500M372 330C357 372 354 430 362 500" />
      </g>
    </svg>
  );
}

export default function ControlePhotos() {
  const albums = ALBUMS.filter(a => a.actif && a.cartes.length > 0);
  const [albumId, setAlbumId] = useState(albums[0]?.id ?? "");
  const [filtre, setFiltre] = useState<Filtre>("toutes");
  const [recherche, setRecherche] = useState("");
  const [limite, setLimite] = useState(PAR_PAGE);
  const [copie, setCopie] = useState(false);
  const signalees = usePhotosSignalees();
  const album = albums.find(a => a.id === albumId) ?? albums[0];

  const q = recherche.normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().trim();
  const cartes = (album?.cartes ?? []).filter(c => {
    const photo = estPhotoDetouree(c.photo);
    const signalee = photoSignalee(signalees, c.club, c.photo, c.id);
    if (filtre === "photo" && (!photo || signalee)) return false;
    if (filtre === "silhouette" && photo && !signalee) return false;
    if (filtre === "signalees" && !signalee) return false;
    if (!q) return true;
    const texte = `${c.info?.nomComplet ?? c.joueur} ${c.club}`
      .normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    return texte.includes(q);
  });

  const nbSignalees = Object.keys(signalees).length;
  const exporter = () => {
    const blob = new Blob([JSON.stringify(signalees, null, 2)],
      { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "photos-signalees.json";
    a.click();
    URL.revokeObjectURL(a.href);
  };
  const copier = async () => {
    const lignes = Object.entries(signalees).map(([id, s]) =>
      `${id} — ${s.joueur} (${s.club}, album ${s.album})`);
    try {
      await navigator.clipboard.writeText(lignes.join("\n"));
      setCopie(true);
      setTimeout(() => setCopie(false), 2000);
    } catch { /* presse-papiers bloqué : l'export JSON reste possible */ }
  };
  const choisir = (id: string) => { setAlbumId(id); setLimite(PAR_PAGE); };

  return (
    <>
      <Nav />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-28 pt-4 sm:px-6 lg:pb-10">
        <p className="font-label text-xs uppercase tracking-[0.3em] text-primary">
          Contrôle qualité
        </p>
        <h1 className="mt-2 font-display text-4xl font-black">Contrôle des photos</h1>
        <p className="mt-2 max-w-3xl text-muted">
          Tous les joueurs d&apos;un album : signale ceux dont le maillot
          n&apos;est pas celui du club de la carte. Un joueur signalé prend
          la silhouette dorée partout dans ce navigateur (album, ouverture,
          récap, vitrine). Le signalement est gardé sur cet appareil ;
          exporte la liste pour la traiter durablement.
        </p>

        <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Choisir un album">
          {albums.map(a => (
            <button key={a.id} onClick={() => choisir(a.id)}
              aria-pressed={a.id === album?.id}
              className={`cc-bouton min-h-11 rounded-full px-4 py-2 text-sm font-bold ring-1 ${
                a.id === album?.id
                  ? "bg-primary text-on-primary ring-primary"
                  : "bg-white/10 text-white ring-white/20"}`}>
              {a.nom} ({a.cartes.length})
            </button>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          {([["toutes", "Toutes"], ["photo", "Avec photo"],
            ["silhouette", "Silhouette"], ["signalees", "Signalées"]] as [Filtre, string][])
            .map(([f, libelle]) => (
              <button key={f} onClick={() => { setFiltre(f); setLimite(PAR_PAGE); }}
                aria-pressed={filtre === f}
                className={`min-h-11 rounded-full px-3.5 py-2 text-[13px] font-bold ring-1 ${
                  filtre === f ? "bg-white text-black ring-white"
                    : "bg-white/10 text-white ring-white/20"}`}>
                {libelle}
              </button>
            ))}
          <input value={recherche} onChange={e => { setRecherche(e.target.value); setLimite(PAR_PAGE); }}
            placeholder="Chercher un joueur ou un club…"
            aria-label="Chercher un joueur ou un club"
            className="min-h-11 min-w-52 flex-1 rounded-full bg-white/10 px-4 py-2 text-sm text-white ring-1 ring-white/20 placeholder:text-white/50" />
        </div>

        <p className="mt-4 text-sm text-muted" aria-live="polite">
          {album?.nom} : {album?.cartes.filter(c => estPhotoDetouree(c.photo)).length} photos
          détourées, {album?.cartes.filter(c => !estPhotoDetouree(c.photo)).length} silhouettes
          sur {album?.cartes.length} cartes · {cartes.length} affichée{cartes.length > 1 ? "s" : ""} ·{" "}
          {nbSignalees} signalement{nbSignalees > 1 ? "s" : ""} sur cet appareil
        </p>
        {nbSignalees > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            <button onClick={exporter}
              className="cc-bouton min-h-11 rounded-full bg-primary px-4 py-2 text-sm font-bold text-on-primary">
              Exporter la liste (JSON)
            </button>
            <button onClick={copier}
              className="min-h-11 rounded-full bg-white/10 px-4 py-2 text-sm font-bold text-white ring-1 ring-white/20">
              {copie ? "Copiée ✓" : "Copier la liste"}
            </button>
            <button onClick={() => toutRetirerSignalements()}
              className="min-h-11 rounded-full bg-white/10 px-4 py-2 text-sm font-bold text-white ring-1 ring-white/20">
              Tout retirer
            </button>
          </div>
        )}

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {cartes.slice(0, limite).map(c => {
            const photo = estPhotoDetouree(c.photo) ? c.photo : undefined;
            const signalee = photoSignalee(signalees, c.club, c.photo, c.id);
            const nom = c.info?.nomComplet ?? c.joueur;
            return (
              <article key={c.id}
                className={`overflow-hidden rounded-[var(--radius-card)] bg-surface ring-1 ${
                  signalee ? "ring-2 ring-red-400" : "ring-white/10"}`}>
                <div className="relative aspect-[4/5] bg-[#0a0a0c]">
                  {photo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={photo} alt={`${nom}, ${c.club}`} loading="lazy"
                      decoding="async" className="block h-full w-full"
                      style={{ objectFit: "contain", objectPosition: "center top" }} />
                  ) : (
                    <div className="mx-auto h-full w-1/2 py-2"><SilhouetteDoree /></div>
                  )}
                  <span className={`absolute left-2 top-2 rounded-full px-2 py-0.5 text-[11px] font-black ${
                    signalee ? "bg-red-500 text-white"
                      : photo ? "bg-black/70 text-[#f6e27a]" : "bg-black/70 text-white/80"}`}>
                    {signalee ? "Signalée → silhouette" : photo ? "Photo détourée" : "Silhouette"}
                  </span>
                </div>
                <div className="p-3">
                  <p className="truncate font-display text-base font-black">{nom}</p>
                  <p className="truncate text-sm text-muted">{c.club}</p>
                  {photo && (
                    <button
                      onClick={() => signalee
                        ? retirerSignalement(c.id)
                        : signalerPhoto(c.id, { album: album.id, joueur: nom, club: c.club, photo })}
                      aria-pressed={signalee}
                      className={`mt-2.5 min-h-11 w-full rounded-full px-3 py-2 text-sm font-bold ring-1 ${
                        signalee ? "bg-white/10 text-white ring-white/25"
                          : "bg-red-500/15 text-red-200 ring-red-400/50"}`}>
                      {signalee ? "Annuler le signalement" : "Signaler : mauvais maillot"}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
        {cartes.length === 0 && (
          <p className="mt-8 text-center text-muted">Aucune carte dans ce filtre.</p>
        )}
        {limite < cartes.length && (
          <button onClick={() => setLimite(l => l + PAR_PAGE)}
            className="cc-bouton mx-auto mt-6 block min-h-11 rounded-full bg-primary px-6 py-2.5 font-bold text-on-primary">
            Afficher plus ({cartes.length - limite} restantes)
          </button>
        )}
      </main>
    </>
  );
}
