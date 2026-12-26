import Nav from "@/components/Nav";
import CarteNiveau from "@/components/CarteNiveau";
import DemoOuverture from "@/components/DemoOuverture";
import { Pack3DDemo } from "@/components/OuverturePack";
import type { CarteTiree } from "@/components/OuverturePack";
import { NIVEAUX_CARTES } from "@/lib/config-jeu";
import { ALBUMS } from "@/lib/albums";

export const metadata = { title: "Aperçu cartes et pack — Cards Collector" };

// Aperçu local du prompt couleurs + pack (Matteo, 2026-12-25) :
// cadre selon le niveau, jamais le club ; poussière d'étoiles aux
// couleurs du club niveaux 1 à 3 ; sachet 3D poussière d'or.
export default function Apercu() {
  const ldc = ALBUMS[0].cartes;
  const nuno = ldc.find(c => c.id === "ldc-paris-saint-germain-nuno-mendes");
  const demo: CarteTiree[] = [
    ["ldc-paris-saint-germain-nuno-mendes", 1],
    ["ldc-arsenal-saliba", 2],
    ["ldc-manchester-city-haaland", 3],
    ["ldc-real-madrid-mbappe", 4],
    ["ldc-fc-barcelone-lamine-yamal", 6],
  ].map(([id, niveau], i) => {
    const c = ldc.find(x => x.id === id)!;
    return { ...c, exemplaires: 1, nouveau: i % 2 === 0, niveauCarte: niveau as number,
      palier: `Niveau ${niveau}`, palierMonte: false };
  });
  return (
    <>
      <Nav />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <h1 className="font-display text-4xl font-black">🎴 Cartes par niveau et nouveau pack</h1>
        <p className="mt-3 max-w-3xl text-muted">
          Le cadre dépend du niveau, jamais du club. Pour les niveaux 1 à 3,
          seule la poussière d&apos;étoiles à l&apos;intérieur prend les couleurs du
          club ; les niveaux 4 à 8 sont fixes. Le nouveau sachet 3D
          poussière d&apos;or se tourne au doigt et se découpe en glissant sur
          la ligne dorée.
        </p>

        <section className="mt-10 overflow-hidden rounded-[var(--radius-card)] bg-[#0a0a0c] px-4 py-10 ring-1 ring-[#d4af37]/50">
          <h2 className="text-center font-display text-3xl font-black text-[#f6e27a]">Les 8 niveaux de cartes</h2>
          <p className="mx-auto mt-3 max-w-2xl text-center text-sm text-white/80">
            Même joueur, Nuno Mendes : Bronze, Argent, Or, Or noir, Émeraude,
            Rubis, Diamant et Holographique, avec 1 à 8 étoiles. Le cadre
            change avec le niveau, pas avec le club. Étape 4, les animations
            par niveau tournent ici en démo ; dans le jeu, seule la carte
            ouverte en grand (focus, ouverture) est animée, jamais les
            grilles d&apos;album.
          </p>
          {nuno && (
            <div className="mx-auto mt-8 grid max-w-5xl grid-cols-2 gap-4 md:grid-cols-4">
              {NIVEAUX_CARTES.map(n => (
                <figure key={n.niveau}>
                  <CarteNiveau animee joueur={nuno.joueur} club={nuno.club} niveau={n.niveau}
                    numero={25} poste="LB" nationalite={nuno.info?.nationalite}
                    portrait={nuno.photo} />
                  <figcaption className="mt-2 text-center text-sm font-bold">
                    Niveau {n.niveau} — {n.nom}
                    <span className="block text-xs font-semibold text-[#f6e27a]">{"★".repeat(n.etoiles)}</span>
                    <span className="block text-xs font-semibold text-white/70">
                      {["Aucune animation", "Aucune animation", "Reflet qui balaie",
                        "Particules dorées + halo", "Halo émeraude", "Halo rubis",
                        "Éclats qui scintillent", "Couleurs à l'inclinaison"][n.niveau - 1]}
                    </span>
                  </figcaption>
                </figure>
              ))}
            </div>
          )}
          <h3 className="mt-10 text-center font-display text-xl font-black">
            Poussière d&apos;étoiles par club (niveau 3 Or)
          </h3>
          <p className="mx-auto mt-2 max-w-2xl text-center text-sm text-white/80">
            Même cadre Or pour tous : Marseille, Monaco, Madrid et Arsenal ne
            changent que la poussière d&apos;étoiles à l&apos;intérieur.
          </p>
          <div className="mx-auto mt-6 grid max-w-5xl grid-cols-2 gap-4 md:grid-cols-4">
            {[["ldc-marseille-greenwood", "RW"], ["ldc-monaco-akliouche", "RW"],
              ["ldc-real-madrid-mbappe", "ST"], ["ldc-arsenal-saliba", "CB"]].map(([id, poste]) => {
              const c = ldc.find(x => x.id === id);
              return c ? (
                <figure key={c.id}>
                  <CarteNiveau joueur={c.joueur} club={c.club} niveau={3}
                    numero={c.numeroMaillot} poste={poste as string}
                    nationalite={c.info?.nationalite} portrait={c.photo} />
                  <figcaption className="mt-2 text-center text-sm font-bold">{c.club}</figcaption>
                </figure>) : null;
            })}
          </div>
        </section>

        <section className="mt-10 flex flex-col items-center gap-5">
          <h2 className="font-display text-2xl font-black">Le nouveau pack, à essayer</h2>
          <Pack3DDemo albumNom="Ligue des champions" />
          <DemoOuverture cartes={demo} />
          <p className="max-w-xl text-center text-sm text-muted">
            Sachet 3D long et fin, poussière d&apos;or, dos avec soudure verticale
            et liseré doré au milieu. La démo montre les 5 vraies cartes à
            leur niveau, puis le récap. Aucun pack réel n&apos;est consommé.
          </p>
        </section>
      </main>
    </>
  );
}
