import Nav from "@/components/Nav";
import { LICENCES_PHOTOS } from "@/lib/licences-photos";
import CreditsListe from "@/components/CreditsListe";
import { PHOTOS } from "@/lib/config-jeu";
import { CORRECTIONS_PHOTOS } from "@/lib/photos-audit";
import { ALBUMS } from "@/lib/albums";

export const metadata = { title: "Crédits photos — CardCollector" };

// Page Crédits (demande Matteo 2026-12-25) : source, auteur et licence de
// chaque photo joueur utilisée, avec la valeur du champ strCreativeCommons
// de TheSportsDB enregistrée telle quelle. Aucune licence inventée : quand
// la source ne précise pas, c'est dit « non précisée / inconnu ».
export default function Credits() {
  const entrees = Object.entries(LICENCES_PHOTOS)
    .sort(([, a], [, b]) => a.joueur.localeCompare(b.joueur, "fr"));
  const total = entrees.length;
  const verifiees = entrees.filter(([, l]) => l.verifiee);
  const ccYes = entrees.filter(([, l]) => l.creativeCommons === "Yes").length;
  const ccNo = entrees.filter(([, l]) => l.creativeCommons === "No").length;
  const ccInconnu = entrees.filter(([, l]) => l.creativeCommons === null).length;
  const avecAuteur = entrees.filter(([, l]) => l.auteur).length;
  const parSource = new Map<string, number>();
  for (const [, l] of entrees) parSource.set(l.source, (parSource.get(l.source) ?? 0) + 1);

  return (
    <>
      <Nav />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 pb-28 lg:pb-8">
        <p className="font-label text-xs uppercase tracking-[0.3em] text-primary">Sources et licences</p>
        <h1 className="mt-2 font-display text-4xl font-black">Crédits</h1>
        <div className="mt-4 max-w-3xl space-y-3 text-muted">
          <p>
            Les photos des joueurs proviennent principalement de{" "}
            <a className="text-primary hover:underline" href="https://www.thesportsdb.com"
              target="_blank" rel="noreferrer">TheSportsDB</a>{" "}
            (thesportsdb.com), base communautaire sportive. Pour chaque photo, nous
            enregistrons la valeur du champ <code>strCreativeCommons</code> de la fiche
            du joueur, ainsi que l&apos;auteur et la licence quand la source les fournit
            (champ d&apos;attribution). Certaines photos d&apos;entraîneurs viennent de{" "}
            <a className="text-primary hover:underline" href="https://commons.wikimedia.org"
              target="_blank" rel="noreferrer">Wikimedia Commons</a>, avec auteur et licence
            relevés sur la page du fichier. Les drapeaux viennent de la bibliothèque{" "}
            <a className="text-primary hover:underline" href="https://github.com/lipis/flag-icons"
              target="_blank" rel="noreferrer">flag-icons</a> (licence MIT). Les écussons des
            clubs restent la propriété de leurs clubs respectifs.
          </p>
          <p>
            Honnêtement : « vérifiée » signifie seulement que la source déclare la photo
            en Creative Commons et que cette image précise figure sur la fiche du joueur.
            Cela ne remplace pas une vérification juridique avant un lancement commercial,
            notamment pour les photos déclarées « No » ou sans information.
          </p>
        </div>

        <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            [`${verifiees.length} / ${total}`, "photos à licence libre vérifiée"],
            [`Yes ${ccYes} · No ${ccNo}`, "valeurs strCreativeCommons"],
            [`${ccInconnu}`, "photos sans information de licence"],
            [`${avecAuteur}`, "photos avec auteur connu"],
          ].map(([valeur, libelle]) => (
            <div key={libelle} className="rounded-[var(--radius-card)] bg-surface p-5 ring-1 ring-primary/20">
              <p className="font-display text-2xl font-black text-primary-bright">{valeur}</p>
              <p className="mt-1 text-sm text-muted">{libelle}</p>
            </div>
          ))}
        </section>
        <p className="mt-4 text-sm text-muted">
          Par source : {[...parSource].map(([s, n]) => `${s} (${n})`).join(" · ")}.
          Réglage actuel : les photos sans licence vérifiée sont{" "}
          <strong className="text-foreground">
            {PHOTOS.masquerSansLicenceVerifiee ? "masquées" : "affichées"}
          </strong>{" "}
          (réglage <code>PHOTOS.masquerSansLicenceVerifiee</code> dans la configuration du jeu).
        </p>

        <section className="mt-8 rounded-[var(--radius-card)] bg-surface p-5 ring-1 ring-primary/20">
          <h2 className="font-display text-xl font-black">Audit des maillots (point 6)</h2>
          <p className="mt-2 text-sm text-muted">
            Chaque photo doit montrer le maillot du club de la carte.{" "}
            {Object.keys(CORRECTIONS_PHOTOS).length} photos douteuses avérées ont été
            corrigées quand une photo au bon maillot existait, sinon remplacées par la
            silhouette dorée unique (homonymes, ancien club, sélection nationale,
            licence « No »). Seules les photos détourées à fond transparent
            (strCutout, sinon strRender) sont affichées, jamais les photos
            d&apos;action ou avec décor. Une licence simplement pas encore collectée ne retire pas la
            photo : la collecte TheSportsDB est limitée et se poursuit petit à petit.{" "}
            {ALBUMS.filter(a => a.actif).reduce((n, a) => n + a.cartes.filter(c => !c.photo).length, 0)} cartes
            sont en silhouette, liste complète dans{" "}
            <a className="text-primary hover:underline" href="/audit-photos.json">audit-photos.json</a>.{" "}
            Pour signaler un mauvais maillot, page{" "}
            <a className="text-primary hover:underline" href="/controle-photos">contrôle des photos</a>.
          </p>
        </section>

        <CreditsListe />
      </main>
    </>
  );
}
