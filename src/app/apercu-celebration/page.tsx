import Nav from "@/components/Nav";
import CarteAlbum from "@/components/CarteAlbum";
import CarteNouveauDesign from "@/components/CarteNouveauDesign";
import DemoOuverture from "@/components/DemoOuverture";
import { Sachet } from "@/components/OuverturePack";
import { ALBUMS } from "@/lib/albums";
import type { CarteTiree } from "@/components/OuverturePack";

export const metadata = { title: "Aperçu ouverture + nouveau design — Cards Collector" };

// Aperçu tranche 2026-12-23 (Matteo) : ouverture façon Pokémon TCG Pocket
// (ligne à tracer, badge NEW, Icône dos + inspection) et NOUVEAU design
// de carte d'après ses références Nuno Mendes (doré) / Saliba (argenté),
// en échantillon seulement, côte à côte avec le design actuel.
// Numéros de maillot vérifiés : Nuno Mendes 25, Saliba 2, Haaland 9,
// Mbappé 10 et Yamal 10 (depuis 2025-26), Zidane 5 au Real Madrid.
const NOUVEAU = [
  { id: "ldc-paris-saint-germain-nuno-mendes", numeroMaillot: 25, codePoste: "LB", bordure: "or" as const },
  { id: "ldc-arsenal-saliba", numeroMaillot: 2, codePoste: "CB", bordure: "argent" as const },
  { id: "ldc-manchester-city-haaland", numeroMaillot: 9, codePoste: "ST", bordure: "or" as const },
  { id: "ldc-real-madrid-mbappe", numeroMaillot: 10, codePoste: "ST", bordure: "or" as const },
  { id: "ldc-fc-barcelone-lamine-yamal", numeroMaillot: 10, codePoste: "RW", bordure: "argent" as const },
];

export default function Apercu() {
  const ldc = ALBUMS[0].cartes;
  const icones = ALBUMS.find(a => a.id === "icones")?.cartes ?? [];
  const zidane = icones.find(c => c.joueur === "Zidane");
  const demo: CarteTiree[] = [
    ...["ldc-paris-saint-germain-nuno-mendes", "ldc-arsenal-saliba", "ldc-manchester-city-haaland", "ldc-fc-barcelone-lamine-yamal"]
      .map((id, i) => {
        const c = ldc.find(x => x.id === id)!;
        return { ...c, exemplaires: i === 0 ? 1 : 3 + i, nouveau: i % 2 === 0,
          palier: i === 0 ? "Niveau 1 — Recrue" : "Niveau 2 — Titulaire", palierMonte: i === 1 };
      }),
    ...(zidane ? [{ ...zidane, exemplaires: 1, nouveau: true, palier: null, palierMonte: false }] : []),
  ];
  return (
    <>
      <Nav />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <h1 className="font-display text-4xl font-black">🎴 Ouverture TCG Pocket + nouveau design de carte</h1>
        <p className="mt-3 max-w-3xl text-muted">
          Matteo, voici la tranche : ouverture inspirée de ta vidéo, en noir mat et doré —
          trace la ligne dorée au doigt ou à la souris, le haut du pack s&apos;envole, confettis
          en fontaine, cartes une par une sur fond couleur du club, badge <strong>NEW</strong> en
          haut à gauche quand la carte est nouvelle, niveau qui pop en bas à gauche, et la
          carte Icône qui arrive dos visible, se retourne lentement, puis s&apos;incline au doigt
          avec reflet holographique.
        </p>

        <section className="mt-10 flex flex-col items-center gap-5">
          <h2 className="font-display text-2xl font-black">L&apos;ouverture, à essayer</h2>
          <Sachet albumNom="Ligue des champions" />
          <DemoOuverture cartes={demo} />
          <p className="max-w-xl text-center text-sm text-muted">
            La démo contient une carte Icône en dernière position pour que tu voies
            l&apos;animation spéciale. Dans un vrai pack, elle peut tomber à n&apos;importe
            quelle position, 1 pack sur 25.
          </p>
        </section>

        <section className="mt-14">
          <h2 className="font-display text-2xl font-black">Nouveau design de carte — échantillon</h2>
          <p className="mt-2 max-w-3xl text-sm text-muted">
            D&apos;après tes visuels : cadre géométrique couleurs du club, drapeau en hexagone
            en haut, numéro de maillot à gauche, logo du club à droite, double image portrait
            derrière + joueur devant, poste en trapèze, prénom + NOM. Pas encore généralisé :
            tu valides d&apos;abord sur cet échantillon.
          </p>
          <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
            {NOUVEAU.map(({ id, numeroMaillot, codePoste, bordure }) => {
              const c = ldc.find(x => x.id === id);
              if (!c) return null;
              return (
                <CarteNouveauDesign key={id} joueur={c.joueur} club={c.club} photo={c.photo}
                  photoAction={c.photoAction} info={c.info} numeroMaillot={numeroMaillot}
                  codePoste={codePoste} bordure={bordure} eager />
              );
            })}
            {zidane && (
              <CarteNouveauDesign joueur={zidane.joueur} club="Real Madrid" photo={zidane.photo}
                info={zidane.info} numeroMaillot={5} codePoste="CAM" bordure="or" categorie="icone" eager />
            )}
          </div>
        </section>

        <section className="mt-14">
          <h2 className="font-display text-2xl font-black">Design actuel, pour comparer</h2>
          <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
            {NOUVEAU.map(({ id }) => {
              const c = ldc.find(x => x.id === id);
              if (!c) return null;
              return (
                <CarteAlbum key={id} joueur={c.joueur} club={c.club} poste={c.poste}
                  photo={c.photo} photoAction={c.photoAction} photoContain={c.photoContain}
                  exemplaires={3} info={c.info} eager />
              );
            })}
            {zidane && (
              <CarteAlbum joueur={zidane.joueur} club={zidane.club} poste={zidane.poste} photo={zidane.photo}
                photoContain={zidane.photoContain} exemplaires={1} info={zidane.info} categorie="icone" eager />
            )}
          </div>
          <p className="mt-6 max-w-3xl text-sm text-muted">
            Limites pour généraliser aux 986 cartes : il faudra récupérer les numéros de
            maillot et codes de poste de tous les joueurs, et la double image dépend des
            photos disponibles (portrait + détouré) — 121 cartes sont encore en silhouette.
            On peut le faire petit à petit, club par club, comme tu l&apos;as proposé.
          </p>
        </section>
      </main>
    </>
  );
}
