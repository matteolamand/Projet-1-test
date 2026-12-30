"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import Nav from "@/components/Nav";
import IconeJeu from "@/components/IconesJeu";
import {
  ALBUMS_RARETE, formaterPourcent, normaliserRecherche, rareteAlbum,
  type CategorieRarete,
} from "@/lib/rarete";

// Rareté et chances : les probabilités exactes du tirage, calculées depuis
// config-jeu.ts (chances par catégorie) et les effectifs réels de chaque
// album — voir src/lib/rarete.ts. Liste légère (pas de CarteNiveau) pour
// rester fluide avec ~1 000 cartes.
const LIMITE_SECTION = 40;

export default function Rarete() {
  const [albumId, setAlbumId] = useState(ALBUMS_RARETE[0]?.id ?? "");
  const [recherche, setRecherche] = useState("");
  const [depliees, setDepliees] = useState<Set<CategorieRarete>>(new Set());

  const donnees = useMemo(() => rareteAlbum(albumId), [albumId]);
  const q = normaliserRecherche(recherche);
  const sections = useMemo(() => {
    if (!donnees) return [];
    return donnees.sections
      .map(s => ({
        ...s,
        visibles: q
          ? s.cartes.filter(({ carte }) =>
              normaliserRecherche(`${carte.joueur} ${carte.club}`).includes(q))
          : s.cartes,
      }))
      .filter(s => s.visibles.length > 0);
  }, [donnees, q]);
  const totalVisibles = sections.reduce((n, s) => n + s.visibles.length, 0);

  const changerAlbum = (id: string) => { setAlbumId(id); setDepliees(new Set()); };
  const basculer = (cat: CategorieRarete) =>
    setDepliees(prev => {
      const suivant = new Set(prev);
      if (suivant.has(cat)) suivant.delete(cat); else suivant.add(cat);
      return suivant;
    });

  return (
    <>
      <Nav />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-28 pt-4 sm:px-6 lg:pb-10">
        <p className="font-label text-xs uppercase tracking-[0.3em] text-primary">Boosters · Transparence</p>
        <h1 className="mt-2 flex items-center gap-2.5 font-display text-4xl font-black">
          <span className="text-primary-bright"><IconeJeu nom="etoile" taille={32} /></span>
          Rareté et chances
        </h1>
        <p className="mt-1.5 max-w-2xl text-muted">
          Les chances exactes de chaque carte, telles qu&apos;elles sont tirées dans les boosters :
          d&apos;abord la catégorie, puis un joueur au hasard dans cette catégorie.
        </p>

        {/* Sélecteur d'album */}
        <div className="mt-5 flex flex-wrap gap-2" role="tablist" aria-label="Choisir un album">
          {ALBUMS_RARETE.map(a => (
            <button key={a.id} type="button" role="tab" aria-selected={a.id === albumId}
              onClick={() => changerAlbum(a.id)}
              className={`min-h-11 rounded-full px-5 py-2.5 text-sm font-bold ring-1 transition ${
                a.id === albumId
                  ? "bg-primary text-on-primary ring-primary"
                  : "bg-surface text-foreground ring-white/15 hover:ring-primary/60"}`}>
              {a.nom}
            </button>
          ))}
        </div>

        {donnees && (
          <>
            {/* Bloc principal en verre : le résumé des 4 catégories */}
            <section className="verre mt-5 rounded-[var(--radius-card)] p-5" aria-label="Chances par catégorie">
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                {donnees.sections.map(s => (
                  <div key={s.categorie} className="rounded-2xl bg-black/35 p-4 ring-1 ring-white/10">
                    <p className="font-label text-[11px] uppercase tracking-[0.2em] text-primary-bright">{s.nom}</p>
                    <p className="mt-1 font-display text-3xl font-black">{formaterPourcent(s.chanceCategorie)}</p>
                    <p className="mt-1 text-xs text-muted">
                      par carte tirée · {s.nombre} carte{s.nombre > 1 ? "s" : ""} dans l&apos;album
                    </p>
                    {s.nombre > 0 && (
                      <p className="mt-2 text-xs">
                        <span className="font-semibold text-primary-bright">
                          {formaterPourcent(s.cartes[0].parCarte)}
                        </span>{" "}
                        <span className="text-muted">pour une carte précise, par tirage</span>
                      </p>
                    )}
                  </div>
                ))}
              </div>
              <p className="mt-4 text-xs leading-relaxed text-muted">
                Album {donnees.album.nom} : {donnees.totalCartes} cartes, booster de {donnees.cartesParBooster} cartes.
                Chance d&apos;une carte précise par tirage = chance de sa catégorie ÷ nombre de cartes de la catégorie.
                La chance « par booster » est la probabilité d&apos;en obtenir au moins un exemplaire dans un booster,
                calculée en supposant les {donnees.cartesParBooster} tirages indépendants : 1 − (1 − p)
                <sup>{donnees.cartesParBooster}</sup> (approximation).
              </p>
            </section>

            {/* Recherche */}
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
            <p className="mt-2 text-xs text-muted" aria-live="polite">
              {q
                ? `${totalVisibles} carte${totalVisibles > 1 ? "s" : ""} trouvée${totalVisibles > 1 ? "s" : ""}, triées par rareté puis par nom.`
                : "Toutes les cartes, triées par rareté puis par nom."}
            </p>

            {sections.length === 0 && (
              <div className="cc-bloc mt-6 rounded-[var(--radius-card)] bg-surface p-8 text-center ring-1 ring-white/10">
                <p className="text-muted">Aucune carte ne correspond à « {recherche} » dans cet album.</p>
              </div>
            )}

            {sections.map(s => {
              const depliee = depliees.has(s.categorie) || !!q;
              const affichees = depliee ? s.visibles : s.visibles.slice(0, LIMITE_SECTION);
              return (
                <section key={s.categorie} className="mt-8" aria-label={`Cartes ${s.nom}`}>
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <h2 className="font-display text-2xl font-black">{s.nom}</h2>
                    <p className="text-sm text-muted">
                      {formaterPourcent(s.chanceCategorie)} par carte tirée · {s.nombre} carte{s.nombre > 1 ? "s" : ""}
                      {q && s.visibles.length !== s.nombre ? ` · ${s.visibles.length} trouvée${s.visibles.length > 1 ? "s" : ""}` : ""}
                    </p>
                  </div>
                  <ul className="mt-3 divide-y divide-white/5 overflow-hidden rounded-[var(--radius-card)] bg-surface/80 ring-1 ring-white/10">
                    {affichees.map(({ carte, parCarte, parBooster }) => (
                      <li key={carte.id} className="flex items-center gap-3 px-4 py-2.5">
                        <span aria-hidden
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-black/40 font-display text-xs font-black text-primary-bright ring-1 ring-primary/40">
                          {carte.joueur.replace(/[^A-Za-zÀ-ÿ]/g, "").slice(0, 2).toUpperCase()}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-semibold">{carte.joueur}</span>
                          <span className="block truncate text-xs text-muted">{carte.club} · {s.nom}</span>
                        </span>
                        <span className="shrink-0 text-right">
                          <span className="block text-sm font-bold text-primary-bright">{formaterPourcent(parCarte)}</span>
                          <span className="block text-[11px] text-muted">par tirage</span>
                        </span>
                        <span className="w-20 shrink-0 text-right">
                          <span className="block text-sm font-bold">{formaterPourcent(parBooster)}</span>
                          <span className="block text-[11px] text-muted">par booster ≈</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                  {!q && s.visibles.length > LIMITE_SECTION && (
                    <button type="button" onClick={() => basculer(s.categorie)}
                      className="mt-3 inline-flex min-h-11 items-center rounded-full bg-surface px-5 py-2.5 text-sm font-bold ring-1 ring-white/15 transition hover:ring-primary/60">
                      {depliee
                        ? "Réduire la liste"
                        : `Afficher les ${s.visibles.length} cartes ${s.nom}`}
                    </button>
                  )}
                </section>
              );
            })}

            <p className="mt-10 text-sm text-muted">
              Envie de tenter ta chance ?{" "}
              <Link href={`/albums/${donnees.album.id}`} className="font-semibold text-primary">
                Ouvrir un booster {donnees.album.nom} →
              </Link>
            </p>
          </>
        )}
      </main>
    </>
  );
}
