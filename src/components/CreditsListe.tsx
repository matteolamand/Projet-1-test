"use client";
import { useState } from "react";
import type { LicencePhoto } from "@/lib/licences-photos";

// Liste complète des licences, chargée à la demande depuis le JSON statique
// (public/licences-photos.json) pour garder la page /credits légère.
export default function CreditsListe() {
  const [entrees, setEntrees] = useState<[string, LicencePhoto][] | null>(null);
  const [recherche, setRecherche] = useState("");
  const [filtre, setFiltre] = useState<"toutes" | "verifiees" | "non">("toutes");
  const [erreur, setErreur] = useState(false);
  async function charger() {
    try {
      const r = await fetch("/licences-photos.json");
      const d = await r.json() as Record<string, LicencePhoto>;
      setEntrees(Object.entries(d).sort(([, a], [, b]) => a.joueur.localeCompare(b.joueur, "fr")));
    } catch { setErreur(true); }
  }
  if (!entrees) return (
    <div className="mt-8 rounded-[var(--radius-card)] bg-surface p-5 ring-1 ring-primary/20">
      <h2 className="font-display text-xl font-black">Liste complète, photo par photo</h2>
      <p className="mt-2 text-sm text-muted">
        Joueur, source, auteur, licence et valeur <code>strCreativeCommons</code> pour
        chacune des photos utilisées.
      </p>
      <button onClick={charger}
        className="mt-4 rounded-full bg-primary px-5 py-2.5 font-semibold text-on-primary transition hover:brightness-110">
        Afficher la liste complète
      </button>
      {erreur && <p className="mt-3 text-sm text-red-300">Chargement impossible, réessaie.</p>}
    </div>
  );
  const q = recherche.trim().toLowerCase();
  const liste = entrees.filter(([, l]) =>
    (filtre === "toutes" || (filtre === "verifiees") === l.verifiee) &&
    (!q || `${l.joueur} ${l.club ?? ""} ${l.source} ${l.auteur ?? ""} ${l.licence ?? ""}`
      .toLowerCase().includes(q)));
  return (
    <section className="mt-8 rounded-[var(--radius-card)] bg-surface p-5 ring-1 ring-primary/20">
      <h2 className="font-display text-xl font-black">Liste complète, photo par photo</h2>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <input value={recherche} onChange={e => setRecherche(e.target.value)}
          placeholder="Rechercher un joueur, un auteur, une licence…"
          className="min-w-64 flex-1 rounded-full bg-background px-4 py-2.5 text-sm ring-1 ring-white/15 outline-none focus:ring-primary" />
        {([["toutes", "Toutes"], ["verifiees", "Vérifiées"], ["non", "Non vérifiées"]] as const).map(([v, nom]) => (
          <button key={v} onClick={() => setFiltre(v)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${filtre === v
              ? "bg-primary text-on-primary" : "bg-white/10 text-muted hover:text-foreground"}`}>
            {nom}
          </button>
        ))}
      </div>
      <p className="mt-3 text-sm text-muted">
        {liste.length} photo{liste.length > 1 ? "s" : ""}
        {liste.length > 200 ? " — 200 premières affichées, affine la recherche" : ""}
      </p>
      <div className="mt-2 overflow-x-auto">
        <table className="w-full min-w-[44rem] text-left text-sm">
          <thead><tr className="font-label text-xs uppercase tracking-wider text-muted">
            <th className="py-2 pr-3">Joueur</th><th className="py-2 pr-3">Source</th>
            <th className="py-2 pr-3">Auteur</th><th className="py-2 pr-3">Licence</th>
            <th className="py-2 pr-3">strCreativeCommons</th><th className="py-2 pr-3">État</th>
            <th className="py-2">Liens</th></tr></thead>
          <tbody>
            {liste.slice(0, 200).map(([url, l]) => (
              <tr key={url} className="border-t border-white/10 align-top">
                <td className="py-2 pr-3 font-semibold">{l.joueur}
                  {l.club && <span className="block text-xs font-normal text-muted">{l.club}</span>}</td>
                <td className="py-2 pr-3">{l.source}</td>
                <td className="py-2 pr-3">{l.auteur ?? <span className="text-muted">inconnu</span>}</td>
                <td className="py-2 pr-3">{l.licence ?? <span className="text-muted">non précisée</span>}
                  {l.attribution && <span className="block text-xs text-muted">{l.attribution}</span>}
                  {l.note && <span className="block text-xs text-muted">{l.note}</span>}</td>
                <td className="py-2 pr-3">{l.creativeCommons ?? <span className="text-muted">absent</span>}</td>
                <td className="py-2 pr-3">{l.verifiee
                  ? <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-xs font-bold text-emerald-300">vérifiée</span>
                  : <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs font-bold text-muted">non vérifiée</span>}</td>
                <td className="whitespace-nowrap py-2">
                  <a className="text-primary hover:underline" href={url} target="_blank" rel="noreferrer">photo</a>
                  {l.fiche && <> · <a className="text-primary hover:underline" href={l.fiche} target="_blank" rel="noreferrer">fiche</a></>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
