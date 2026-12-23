import Nav from "@/components/Nav";
import CarteAlbum from "@/components/CarteAlbum";
import { Confettis, Sachet } from "@/components/OuverturePack";
import { ALBUMS } from "@/lib/albums";

export const metadata = { title: "Aperçu pack + cartes — Cards Collector" };

// Aperçu des corrections du 2026-12-22 (Matteo) : pack épuré noir mat/doré
// au double CC intégré, ouverture façon Pokémon TCG Pocket, retour au
// design de base des cartes (détouré premier plan, fond action, couleurs
// du club). Échantillon : stars + joueurs moins connus, niveaux variés.
const ECHANTILLON = [
  { id: "ldc-paris-saint-germain-dembele", exemplaires: 20 },
  { id: "ldc-paris-saint-germain-doue", exemplaires: 6 },
  { id: "ldc-real-madrid-mbappe", exemplaires: 35 },
  { id: "ldc-manchester-city-haaland", exemplaires: 10 },
  { id: "ldc-paris-saint-germain-nuno-mendes", exemplaires: 1 },
  { id: "ldc-ajax-baas", exemplaires: 3 },
];

export default function Apercu() {
  const cartes = ALBUMS[0].cartes;
  return (
    <>
      <Nav />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <h1 className="font-display text-4xl font-black">🎴 Confettis, Icônes, Coachs, effectifs complets</h1>
        <p className="mt-3 max-w-3xl text-muted">
          Matteo, voici tes corrections : pack noir mat et doré épuré, double CC intégré au
          sachet comme imprimé dans la matière, ouverture façon Pokémon TCG Pocket — la bande
          du haut glisse, les cartes sortent face visible et s&apos;enchaînent en un tap. Les
          cartes reviennent au design de base : joueur détouré au premier plan, fond
          d&apos;action derrière, couleurs du club, logo du club en grand fond à 50 % de transparence, aucun numéro d&apos;album.
        </p>

        <section className="mt-10 flex flex-col items-center gap-4">
          <h2 className="font-display text-2xl font-black">Le pack</h2>
          <div className="relative pt-4">
            <Confettis icone={false} />
            <Sachet albumNom="Ligue des champions" />
          </div>
          <p className="max-w-xl text-center text-sm text-muted">
            À l&apos;ouverture : confettis noirs et dorés en fontaine vers le haut depuis le haut du pack —
            et confettis blancs et dorés avec halo si une carte ★ Icône s&apos;y cache !
          </p>
          <p className="max-w-xl text-center text-sm text-muted">
            Dans l&apos;ouverture réelle : touche le pack, la bande supérieure glisse vers le
            haut, la pile sort face visible, puis chaque tap envoie la carte et révèle la
            suivante. Plus de dos ni de retournement pendant l&apos;ouverture.
          </p>
        </section>

        <section className="mt-12">
          <h2 className="font-display text-2xl font-black">Les cartes, design de base</h2>
          <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
            {ECHANTILLON.map(({ id, exemplaires }) => {
              const c = cartes.find(x => x.id === id);
              if (!c) return null;
              return (
                <CarteAlbum key={id} joueur={c.joueur} club={c.club} poste={c.poste}
                  photo={c.photo} photoAction={c.photoAction} photoContain={c.photoContain}
                  exemplaires={exemplaires} info={c.info} eager />
              );
            })}
          </div>
        </section>

        <section className="mt-12">
          <h2 className="font-display text-2xl font-black">★ Cartes Icônes et 🧠 Coachs</h2>
          <p className="mt-2 max-w-3xl text-sm text-muted">
            Les Icônes (20 légendes, blanc et doré) peuvent tomber dans n&apos;importe quel
            pack, 1 pack sur 25, à n&apos;importe quelle position. Les Coachs (36 entraîneurs)
            tombent dans 1 pack sur 10. Chacun a son album dédié.
          </p>
          <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
            {[...(ALBUMS.find(a => a.id === "icones")?.cartes.slice(0, 3) ?? []),
              ...(ALBUMS.find(a => a.id === "coachs")?.cartes.filter(c => c.club === "Paris Saint-Germain") ?? [])]
              .map(c => (
                <CarteAlbum key={c.id} joueur={c.joueur} club={c.club} poste={c.poste}
                  photo={c.photo} photoContain={c.photoContain}
                  exemplaires={1} info={c.info} categorie={c.categorie} eager />
              ))}
          </div>
        </section>
      </main>
    </>
  );
}
