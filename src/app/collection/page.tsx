"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import Nav from "@/components/Nav";
import CarteAlbum from "@/components/CarteAlbum";
import IconeJeu, { type NomIconeJeu } from "@/components/IconesJeu";
import { ALBUMS } from "@/lib/albums";
import { normaliserRecherche } from "@/lib/rarete";
import { mesAlbums } from "@/lib/store";

// Collection : toutes les cartes des albums actifs (LDC, Ligue 1, Icônes,
// Coachs, Stars signées) avec les exemplaires du joueur, via /api/albums
// (exemplaires + niveaux de la saison en cours) croisés avec les données
// ALBUMS côté client — même principe que la Vitrine et AlbumDetail.
// Grille 3 colonnes sur mobile, rendu plafonné pour rester fluide.
const LIMITE_RENDU = 60;

type FiltrePossession = "toutes" | "possedees" | "manquantes";
type Tri = "nom" | "rarete" | "exemplaires";

// Catégorie affichée : catégorie de tirage pour LDC/Ligue 1, catégorie
// spéciale pour Icônes/Stars/Coachs. L'ordre sert au tri par rareté.
const CATEGORIES: { id: string; nom: string; rang: number }[] = [
  { id: "icone", nom: "Icône", rang: 0 },
  { id: "star", nom: "Star", rang: 1 },
  { id: "confirme", nom: "Confirmé", rang: 2 },
  { id: "coach", nom: "Coach", rang: 3 },
  { id: "effectif", nom: "Effectif", rang: 4 },
];
const categorieCarte = (c: { categorieTirage?: string; categorie?: string }) =>
  c.categorieTirage ?? (c.categorie && c.categorie !== "joueur" ? c.categorie : "effectif");
const nomCategorie = (id: string) => CATEGORIES.find(c => c.id === id)?.nom ?? id;
const rangCategorie = (id: string) => CATEGORIES.find(c => c.id === id)?.rang ?? 99;

const ALBUMS_ACTIFS = ALBUMS.filter(a => a.actif && a.cartes.length > 0);

export default function Collection() {
  const [exemplaires, setExemplaires] = useState<Record<string, number> | null>(null);
  const [niveaux, setNiveaux] = useState<Record<string, number>>({});
  const [connecte, setConnecte] = useState<boolean | null>(null);
  const [recherche, setRecherche] = useState("");
  const [albumFiltre, setAlbumFiltre] = useState("tous");
  const [categorieFiltre, setCategorieFiltre] = useState("toutes");
  const [possession, setPossession] = useState<FiltrePossession>("toutes");
  const [tri, setTri] = useState<Tri>("nom");
  const [limite, setLimite] = useState(LIMITE_RENDU);

  useEffect(() => {
    mesAlbums()
      .then(d => { setExemplaires(d.exemplaires ?? {}); setNiveaux(d.niveaux ?? {}); setConnecte(d.connecte); })
      .catch(() => { setExemplaires({}); setConnecte(false); });
  }, []);
  // Tout changement de filtre repart du premier lot rendu.
  useEffect(() => { setLimite(LIMITE_RENDU); },
    [recherche, albumFiltre, categorieFiltre, possession, tri]);

  const toutes = useMemo(() => ALBUMS_ACTIFS.flatMap(album =>
    album.cartes.map(carte => ({
      carte, album,
      categorie: categorieCarte(carte),
      nombre: exemplaires?.[carte.id] ?? 0,
    }))), [exemplaires]);

  const totalExemplaires = toutes.reduce((n, x) => n + x.nombre, 0);
  const totalPossedees = toutes.filter(x => x.nombre > 0).length;

  const visibles = useMemo(() => {
    const q = normaliserRecherche(recherche);
    const filtrees = toutes.filter(x =>
      (albumFiltre === "tous" || x.album.id === albumFiltre) &&
      (categorieFiltre === "toutes" || x.categorie === categorieFiltre) &&
      (possession === "toutes" || (possession === "possedees" ? x.nombre > 0 : x.nombre === 0)) &&
      (!q || normaliserRecherche(`${x.carte.joueur} ${x.carte.club}`).includes(q)));
    const parNom = (a: typeof filtrees[number], b: typeof filtrees[number]) =>
      a.carte.joueur.localeCompare(b.carte.joueur, "fr");
    return [...filtrees].sort((a, b) =>
      tri === "rarete" ? rangCategorie(a.categorie) - rangCategorie(b.categorie) || parNom(a, b)
      : tri === "exemplaires" ? b.nombre - a.nombre || parNom(a, b)
      : parNom(a, b));
  }, [toutes, recherche, albumFiltre, categorieFiltre, possession, tri]);

  const portfolios: { href: string; nom: string; detail: string; icone: NomIconeJeu }[] = [
    { href: "/vitrine", nom: "Ma Vitrine", icone: "vitrine",
      detail: "Tes cartes améliorées, pour toujours" },
    { href: "/albums", nom: "Mes albums", icone: "pack",
      detail: `${totalPossedees} / ${toutes.length} cartes obtenues` },
    { href: "/rarete", nom: "Rareté et chances", icone: "etoile",
      detail: "Les chances exactes de chaque carte" },
  ];

  const selectClasse =
    "min-h-11 rounded-full bg-surface px-4 py-2.5 text-sm font-semibold ring-1 ring-white/15 outline-none focus:ring-primary/70";

  return (
    <>
      <Nav />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-28 pt-4 sm:px-6 lg:pb-10">
        <p className="font-label text-xs uppercase tracking-[0.3em] text-primary">Collection · Saison en cours</p>
        <h1 className="mt-2 font-display text-4xl font-black">Ma collection</h1>

        {exemplaires === null ? (
          <div className="mt-6 grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-5" aria-label="Chargement de ta collection">
            {[0, 1, 2, 3, 4, 5].map(i => <div key={i} className="cc-squelette aspect-[3/4.2]" aria-hidden />)}
          </div>
        ) : connecte === false ? (
          <div className="cc-bloc mt-8 rounded-[var(--radius-card)] bg-surface p-8 text-center ring-1 ring-white/10">
            <p className="text-muted">Connecte-toi pour voir ta collection.</p>
            <Link href="/connexion"
              className="cc-bouton mt-4 inline-flex min-h-11 items-center rounded-full bg-primary px-7 py-3 font-semibold text-on-primary">
              Connexion
            </Link>
          </div>
        ) : (
          <>
            {/* Compteur principal en verre */}
            <section className="verre mt-5 rounded-[var(--radius-card)] p-5" aria-label="Résumé de ta collection">
              <div className="flex flex-wrap items-end gap-x-8 gap-y-3">
                <div>
                  <p className="font-display text-4xl font-black text-primary-bright">{totalExemplaires}</p>
                  <p className="mt-0.5 text-xs text-muted">exemplaire{totalExemplaires > 1 ? "s" : ""} au total</p>
                </div>
                <div>
                  <p className="font-display text-2xl font-black">{totalPossedees} / {toutes.length}</p>
                  <p className="mt-0.5 text-xs text-muted">cartes différentes obtenues</p>
                </div>
                <div>
                  <p className="font-display text-2xl font-black">
                    {toutes.length > 0 ? Math.round((totalPossedees / toutes.length) * 100) : 0} %
                  </p>
                  <p className="mt-0.5 text-xs text-muted">de la collection complétée</p>
                </div>
              </div>
            </section>

            {/* Portfolios */}
            <nav className="mt-4 grid grid-cols-3 gap-3" aria-label="Portfolios">
              {portfolios.map(p => (
                <Link key={p.href} href={p.href}
                  className="cc-bloc rounded-[var(--radius-card)] bg-surface p-4 ring-1 ring-white/10 transition hover:ring-primary/60">
                  <span className="text-primary-bright"><IconeJeu nom={p.icone} taille={24} /></span>
                  <span className="mt-2 block font-display text-sm font-bold sm:text-base">{p.nom}</span>
                  <span className="mt-0.5 block text-[11px] leading-snug text-muted sm:text-xs">{p.detail}</span>
                </Link>
              ))}
            </nav>

            {/* Recherche et filtres */}
            <label className="mt-5 flex min-h-11 items-center gap-2.5 rounded-full bg-surface px-4 ring-1 ring-white/15 focus-within:ring-primary/70">
              <span className="text-muted"><IconeJeu nom="recherche" taille={18} /></span>
              <input value={recherche} onChange={e => setRecherche(e.target.value)}
                type="search" placeholder="Chercher un joueur ou un club…"
                aria-label="Chercher un joueur ou un club"
                className="w-full bg-transparent py-2.5 text-sm outline-none placeholder:text-muted" />
              {recherche && (
                <button type="button" onClick={() => setRecherche("")} aria-label="Effacer la recherche"
                  className="flex min-h-11 min-w-11 items-center justify-center text-muted">
                  <IconeJeu nom="croix" taille={16} />
                </button>
              )}
            </label>

            <div className="mt-3 flex flex-wrap gap-2">
              <select value={albumFiltre} onChange={e => setAlbumFiltre(e.target.value)}
                aria-label="Filtrer par album" className={selectClasse}>
                <option value="tous">Tous les albums</option>
                {ALBUMS_ACTIFS.map(a => <option key={a.id} value={a.id}>{a.nom}</option>)}
              </select>
              <select value={categorieFiltre} onChange={e => setCategorieFiltre(e.target.value)}
                aria-label="Filtrer par catégorie" className={selectClasse}>
                <option value="toutes">Toutes catégories</option>
                {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.nom}</option>)}
              </select>
              <select value={tri} onChange={e => setTri(e.target.value as Tri)}
                aria-label="Trier les cartes" className={selectClasse}>
                <option value="nom">Tri : nom</option>
                <option value="rarete">Tri : rareté</option>
                <option value="exemplaires">Tri : exemplaires</option>
              </select>
            </div>

            <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Filtrer par possession">
              {([["toutes", "Toutes"], ["possedees", "Possédées"], ["manquantes", "Manquantes"]] as const).map(([id, nom]) => (
                <button key={id} type="button" aria-pressed={possession === id}
                  onClick={() => setPossession(id)}
                  className={`min-h-11 rounded-full px-5 py-2.5 text-sm font-bold ring-1 transition ${
                    possession === id
                      ? "bg-primary text-on-primary ring-primary"
                      : "bg-surface text-foreground ring-white/15 hover:ring-primary/60"}`}>
                  {nom}
                </button>
              ))}
            </div>

            <p className="mt-4 text-xs text-muted" aria-live="polite">
              {visibles.length} carte{visibles.length > 1 ? "s" : ""} affichée{visibles.length > 1 ? "s" : ""}
              {visibles.length > limite ? ` · ${limite} premières rendues` : ""}
            </p>

            {visibles.length === 0 ? (
              <div className="cc-bloc mt-4 rounded-[var(--radius-card)] bg-surface p-8 text-center ring-1 ring-white/10">
                <p className="text-muted">Aucune carte ne correspond à ces filtres.</p>
                <Link href="/albums"
                  className="cc-bouton mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-7 py-3 font-semibold text-on-primary">
                  <IconeJeu nom="pack" taille={18} /> Ouvrir des boosters
                </Link>
              </div>
            ) : (
              <>
                <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-5">
                  {visibles.slice(0, limite).map(({ carte, album, categorie, nombre }) => (
                    <div key={carte.id} className={nombre === 0 ? "opacity-55 saturate-50" : undefined}>
                      <Link href={`/albums/${album.id}`} aria-label={`${carte.joueur} — album ${album.nom}`}>
                        <CarteAlbum joueur={carte.joueur} club={carte.club} poste={carte.poste}
                          photo={carte.photo} photoAction={carte.photoAction} photoContain={carte.photoContain}
                          exemplaires={nombre} info={carte.info} categorie={carte.categorie}
                          numeroMaillot={carte.numeroMaillot} carteId={carte.id}
                          niveauForce={nombre > 0 ? niveaux[carte.id] : undefined} />
                      </Link>
                      <p className="mt-1 truncate text-center text-[11px] font-semibold">{carte.joueur}</p>
                      <p className="truncate text-center text-[11px] text-muted">
                        {album.nom} · {nomCategorie(categorie)}
                      </p>
                      <p className={`text-center text-[11px] font-bold ${nombre > 0 ? "text-primary-bright" : "text-muted"}`}>
                        {nombre > 0 ? `× ${nombre} exemplaire${nombre > 1 ? "s" : ""}` : "Manquante"}
                      </p>
                    </div>
                  ))}
                </div>
                {visibles.length > limite && (
                  <button type="button" onClick={() => setLimite(l => l + LIMITE_RENDU)}
                    className="mt-5 inline-flex min-h-11 items-center rounded-full bg-surface px-6 py-2.5 text-sm font-bold ring-1 ring-white/15 transition hover:ring-primary/60">
                    Afficher {Math.min(LIMITE_RENDU, visibles.length - limite)} cartes de plus
                    ({visibles.length - limite} restantes)
                  </button>
                )}
              </>
            )}
          </>
        )}
      </main>
    </>
  );
}
