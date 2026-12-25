import Nav from "@/components/Nav";
import CarteAlbum from "@/components/CarteAlbum";
import CarteNouveauDesign from "@/components/CarteNouveauDesign";
import DemoOuverture from "@/components/DemoOuverture";
import DemoFocus from "@/components/DemoFocus";
import CadreCarteJoueur from "@/components/CadreCarteJoueur";
import CarteNiveau from "@/components/CarteNiveau";
import { NIVEAUX_CARTES } from "@/lib/config-jeu";
import { LOGOS_CLUBS } from "@/lib/logos-clubs";
import { Pack3DDemo } from "@/components/OuverturePack";
import { ALBUMS, PALIERS } from "@/lib/albums";
import type { CarteTiree } from "@/components/OuverturePack";

export const metadata = { title: "Aperçu ouverture + nouveau design — Cards Collector" };

// Aperçu tranche 2026-12-23 (Matteo) : ouverture façon Pokémon TCG Pocket
// (ligne à tracer, badge NEW, Icône dos + inspection) et NOUVEAU design
// de carte d'après ses références Nuno Mendes / Saliba (doré partout, correction Matteo 2026-12-24),
// en échantillon seulement, côte à côte avec le design actuel.
// Numéros de maillot vérifiés : Nuno Mendes 25, Saliba 2, Haaland 9,
// Mbappé 10 et Yamal 10 (depuis 2025-26), Zidane 5 au Real Madrid.
const NOUVEAU = [
  { id: "ldc-paris-saint-germain-nuno-mendes", numeroMaillot: 25, codePoste: "LB", bordure: "or" as const, pays: "PT" as const,
    action: "https://r2.thesportsdb.com/images/media/player/render/30a21v1659776719.png" },
  { id: "ldc-arsenal-saliba", numeroMaillot: 2, codePoste: "CB", bordure: "or" as const, pays: "FR" as const,
    action: "https://r2.thesportsdb.com/images/media/player/render/h9bd261609697470.png" },
];

export default function Apercu() {
  const ldc = ALBUMS[0].cartes;
  const icones = ALBUMS.find(a => a.id === "icones")?.cartes ?? [];
  const zidane = icones.find(c => c.joueur === "Zidane");
  const stars = ALBUMS.find(a => a.id === "stars-signees")?.cartes ?? [];
  const starDemo = stars.find(c => c.club === "Paris Saint-Germain");
  const dembele = starDemo;
  const demo: CarteTiree[] = [
    ...["ldc-paris-saint-germain-nuno-mendes", "ldc-arsenal-saliba", "ldc-manchester-city-haaland"]
      .map((id, i) => {
        const c = ldc.find(x => x.id === id)!;
        return { ...c, exemplaires: i === 0 ? 1 : 3 + i, nouveau: i % 2 === 0,
          palier: i === 0 ? "Niveau 1 — Recrue" : "Niveau 2 — Titulaire", palierMonte: i === 1 };
      }),
    ...(starDemo ? [{ ...starDemo, exemplaires: 1, nouveau: true, palier: null, palierMonte: false }] : []),
    ...(zidane ? [{ ...zidane, exemplaires: 1, nouveau: true, palier: null, palierMonte: false }] : []),
  ];
  return (
    <>
      <Nav />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <h1 className="font-display text-4xl font-black">🎴 Ouverture TCG Pocket + nouveau design de carte</h1>
        <p className="mt-3 max-w-3xl text-muted">
          Matteo, voici la tranche : ouverture inspirée de ta vidéo, en noir mat et doré —
          tourne le pack foil 3D de droite à gauche au doigt ou à la souris (sertissages striés haut et bas, film brillant, vraie épaisseur !), puis trace la ligne dorée, le haut du pack s&apos;envole, étincelles et rayons de lumière noir et doré jaillissent en haut, confettis
          en fontaine, cartes une par une sur fond couleur du club, badge <strong>NEW</strong> en
          haut à gauche quand la carte est nouvelle, niveau qui pop en bas à gauche, et la
          carte Icône qui arrive dos visible, se retourne lentement, puis s&apos;incline au doigt
          avec reflet holographique.
        </p>

        <section className="mt-10 overflow-hidden rounded-[var(--radius-card)] bg-[#0a0a0c] px-4 py-10 ring-1 ring-[#d4af37]/50">
          <h2 className="text-center font-display text-3xl font-black text-[#f6e27a]">Étape 1 — Les 8 niveaux de cartes</h2>
          <p className="mx-auto mt-3 max-w-2xl text-center text-sm text-white/80">
            Même joueur, Nuno Mendes, aux 8 niveaux : Bronze, Argent et Or aux
            couleurs du club, puis Or noir, Émeraude, Rubis, Diamant et
            Holographique en couleurs fixes, avec 1 à 8 étoiles. Ces designs
            sont maintenant appliqués à toutes les cartes de ton album.
          </p>
          {(() => { const c = ldc.find(x => x.id === "ldc-paris-saint-germain-nuno-mendes");
            return c ? (
            <div className="mx-auto mt-8 grid max-w-5xl grid-cols-2 gap-4 md:grid-cols-4">
              {NIVEAUX_CARTES.map(n => (
                <figure key={n.niveau}>
                  <CarteNiveau joueur={c.joueur} club={c.club} niveau={n.niveau}
                    numero={25} poste="LB" nationalite={c.info?.nationalite}
                    portrait={c.photo}
                    action="https://r2.thesportsdb.com/images/media/player/render/30a21v1659776719.png" />
                  <figcaption className="mt-2 text-center text-sm font-bold">
                    Niveau {n.niveau} — {n.nom}
                    <span className="block text-xs font-semibold text-[#f6e27a]">{"★".repeat(n.etoiles)}</span>
                  </figcaption>
                </figure>
              ))}
            </div>) : null; })()}
          <h3 className="mt-10 text-center font-display text-xl font-black">Les couleurs de chaque club (niveau 3 Or)</h3>
          <p className="mx-auto mt-2 max-w-2xl text-center text-sm text-white/80">
            Cadre et fond prennent les couleurs du club : Marseille, Monaco,
            Madrid et Arsenal ci-dessous, et les 36 clubs de Ligue des
            champions sont déjà dans la configuration.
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

        <section className="mt-10 overflow-hidden rounded-[var(--radius-card)] bg-[#0a0a0c] px-4 py-10 ring-1 ring-[#d4af37]/50">
          <h2 className="text-center font-display text-3xl font-black text-[#f6e27a]">Cadre SVG validé, appliqué à toutes les cartes</h2>
          <p className="mx-auto mt-3 max-w-2xl text-center text-sm text-white/80">
            Le cadre final que tu as validé est maintenant appliqué à tous les
            joueurs : album Ligue des champions, Icônes, Coachs, Stars signées,
            ouverture, récap, mode focus et vitrine des niveaux. Écusson de
            chaque club à droite, couleurs du cadre aux tons réels de chaque
            club, drapeau du pays en haut, numéro à gauche, poste et nom en bas,
            avec les photos des joueurs en couches sous le cadre.
          </p>
          <div className="mx-auto mt-8 w-[min(88vw,460px)]">
            <CadreCarteJoueur numero={25} pays="PT" poste="LB" prenom="Nuno" nom="MENDES"
              logoClub={LOGOS_CLUBS["Paris Saint-Germain"]} />
          </div>
          <p className="mx-auto mt-6 max-w-2xl text-center text-xs text-white/60">
            Exemple ci-dessus : Nuno Mendes, bleu nuit du PSG. Regarde ton album
            pour voir les autres clubs, chacun avec son écusson et ses couleurs.
          </p>
        </section>

        <section className="mt-10 overflow-hidden rounded-[var(--radius-card)] bg-black px-4 py-10 ring-1 ring-[#d4af37]/50">
          <h2 className="text-center font-display text-3xl font-black text-[#f6e27a]">✍️ Aperçu Star signée célébration — Ousmane Dembélé</h2>
          <p className="mx-auto mt-3 max-w-2xl text-center text-sm text-white/80">
            Une seule carte pour valider, comme tu l&apos;as demandé : cadre fidèle
            numéro <strong>10 à gauche</strong>, logo PSG à droite, drapeau France en haut,
            poste RW au-dessus du nom, signature dorée, photo plein cadre ambiance
            nocturne. Animation visible en boucle façon ta vidéo : gros plan incliné
            qui recule et se redresse, flottement, halo doré qui pulse, reflets
            holographiques sur les bordures, éclat qui glisse, poussières dorées.
            Touche ou survole la carte pour l&apos;incliner au doigt.
          </p>
          {dembele && (
            <div className="relative mx-auto mt-10 flex max-w-md justify-center py-8">
              <div aria-hidden className="cc-halo-pulse pointer-events-none absolute left-1/2 top-1/2 h-[125%] w-[125%] rounded-full" />
              <div aria-hidden className="cc-poussieres pointer-events-none absolute inset-0" />
              <div className="cc-boucle-carte relative w-[min(78vw,340px)]">
                <div className="cc-bordure-holo">
                  <CarteAlbum joueur={dembele.joueur} club={dembele.club} poste={dembele.poste}
                    photo={dembele.photo} photoAction={dembele.photoAction} photoContain={dembele.photoContain}
                    exemplaires={1} info={dembele.info} categorie="star" numeroMaillot={10}
                    codePoste="RW" pleinCadre vivante eager />
                </div>
              </div>
            </div>
          )}
          <p className="mx-auto max-w-2xl text-center text-xs text-white/60">
            Photo : TheSportsDB (portrait nocturne plein cadre, inspecté) — la source
            ne propose pas de fanart de sa célébration téléphone sous la pluie, donc
            je n&apos;ai pas copié ta photo protégée ; ambiance la plus proche disponible.
            Les autres Stars gardent leurs photos actuelles tant que tu n&apos;as pas validé.
          </p>
        </section>

        <section className="mt-10 flex flex-col items-center gap-5">
          <h2 className="font-display text-2xl font-black">L&apos;ouverture, à essayer</h2>
          <Pack3DDemo albumNom="Ligue des champions" />
          <DemoOuverture cartes={demo} />
          <p className="max-w-xl text-center text-sm text-muted">
            La démo contient une ✍️ Star signée puis une carte Icône en dernière
            position pour que tu voies les animations spéciales : arrivée en gros
            plan incliné qui recule et se redresse, halo doré qui pulse, éclat qui
            glisse, poussières dorées, inclinaison au doigt. Dans un vrai pack,
            la Star tombe 1 pack sur 15 et l&apos;Icône 1 pack sur 25, à n&apos;importe
            quelle position.
          </p>
        </section>

        <section className="mt-14">
          <h2 className="font-display text-2xl font-black">Nouveau design fidèle — Nuno Mendes et Saliba</h2>
          <p className="mt-2 max-w-3xl text-sm text-muted">
            Reprise au plus proche de tes deux visuels : portrait très grand derrière,
            montage action en pied devant, fond dramatique, et le cadre lui-même
            porte les infos comme sur ton image : drapeau en trapèze allongé en haut,
            numéro grand blanc dans le panneau latéral gauche, logo du club dans le
            panneau latéral droit, poste en trapèze juste au-dessus du nom, cadre
            aux couleurs du club avec diagonales et bordure dorée. Refonte de A à Z du cadre (2026-12-24) : panneaux latéraux segmentés, diagonales dorées multiples aux coins, fines rayures verticales, drapeau plein cadre, tons réels de chaque club.
          </p>
          <div className="mx-auto mt-6 grid max-w-4xl grid-cols-1 gap-6 sm:grid-cols-2">
            {NOUVEAU.map(({ id, numeroMaillot, codePoste, bordure, pays, action }) => {
              const c = ldc.find(x => x.id === id);
              if (!c) return null;
              return (
                <CarteNouveauDesign key={id} joueur={c.joueur} club={c.club} portrait={c.photo}
                  action={action} info={c.info} numeroMaillot={numeroMaillot}
                  codePoste={codePoste} bordure={bordure} pays={pays} eager />
              );
            })}
          </div>
          <h3 className="mt-10 font-display text-xl font-black">Les tons de chaque club</h3>
          <p className="mt-2 max-w-3xl text-sm text-muted">
            Le cadre prend le vrai ton du club : bleu marine pour le PSG, rouge
            vif et panneaux marine pour Arsenal, rouge cramoisi pour le Bayern
            (différent du bordeaux de Liverpool), bleu ciel pour Manchester City.
          </p>
          <div className="mx-auto mt-6 grid max-w-4xl grid-cols-2 gap-6">
            {["ldc-manchester-city-haaland", "ldc-bayern-munich-musiala"].map(id => {
              const c = ldc.find(x => x.id === id);
              if (!c) return null;
              return (
                <CarteAlbum key={id} joueur={c.joueur} club={c.club} poste={c.poste}
                  photo={c.photo} photoAction={c.photoAction} photoContain={c.photoContain}
                  exemplaires={1} info={c.info} eager />
              );
            })}
          </div>
        </section>

        <section className="mt-14">
          <h2 className="font-display text-2xl font-black">✍️ Album Stars signées — le meilleur joueur de chaque club</h2>
          <p className="mt-2 max-w-3xl text-sm text-muted">
            36 cartes avec le même cadre fidèle que les autres : numéro à gauche,
            logo du club à droite, drapeau en haut, poste au-dessus du nom, bordure
            dorée pailletée et signature dorée stylisée. Dembélé, Mbappé, Yamal, Kane, Salah, Haaland… une par club.
            Elles tombent dans les packs <strong>1 fois sur 15</strong>, à position
            aléatoire, badge NEW si c&apos;est ta première, et valent
            <strong> +150 points</strong> au classement. Album dédié avec progression,
            mode focus animé et dos infos comme les autres.
          </p>
          <div className="mx-auto mt-6 grid max-w-4xl grid-cols-2 gap-4 md:grid-cols-4">
            {["Paris Saint-Germain", "Real Madrid", "FC Barcelone", "Galatasaray"].map(club => {
              const c = stars.find(x => x.club === club);
              if (!c) return null;
              return (
                <CarteAlbum key={c.id} joueur={c.joueur} club={c.club} poste={c.poste}
                  photo={c.photo} photoAction={c.photoAction} photoContain={c.photoContain}
                  exemplaires={1} info={c.info} categorie="star" numeroMaillot={c.numeroMaillot} vivante eager />
              );
            })}
          </div>
          <p className="mt-4 max-w-3xl text-sm text-muted">
            Animations façon ta vidéo : en mode focus et à l&apos;ouverture, la carte
            arrive en gros plan incliné, recule et se redresse en flottant, halo
            doré qui pulse, reflets sur les bordures, éclat qui glisse, poussières
            dorées — et elle s&apos;incline au doigt ou à la souris. Dans l&apos;album,
            léger reflet au survol et au toucher.
          </p>
        </section>

        <section className="mt-14">
          <h2 className="font-display text-2xl font-black">Les 6 niveaux, sur la même carte : Lamine Yamal</h2>
          <p className="mt-2 max-w-3xl text-sm text-muted">
            Matteo, l&apos;écriture que tu as vue sur la carte de Yamal, c&apos;est sa
            <strong> signature stylisée</strong> : elle apparaît à partir du
            <strong> Niveau 3 Star</strong> (6 exemplaires), comme sur les vraies cartes
            premium. Voici le même joueur aux 6 niveaux, pour voir les différences :
            Niveau 1 Recrue bordure dorée pailletée et couleurs du club ; Niveau 2 Titulaire bordure
            bleue, étoiles et gemmes bleues aux coins ; Niveau 3 Star violet, signature,
            diamants incrustés sur les côtés et reflet qui balaye la bordure ; Niveau 4 Élite
            noir et or, diamants or et halo doré ; Niveau 5 Légende or dense de
            paillettes, diamants, trophée et stats ; Niveau 6 GOAT holographique
            arc-en-ciel, diamants partout, qui s&apos;incline au
            doigt ou à la souris. Les seuils sont le nombre d&apos;exemplaires de la
            même carte dans ta collection.
          </p>
          <div className="mt-5">
            {(() => { const c = ldc.find(x => x.id === "ldc-fc-barcelone-lamine-yamal");
              return c ? <DemoFocus carte={c} /> : null; })()}
          </div>
          <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3">
            {PALIERS.map(palier => {
              const c = ldc.find(x => x.id === "ldc-fc-barcelone-lamine-yamal");
              if (!c) return null;
              return (
                <figure key={palier.niveau}>
                  <CarteNouveauDesign joueur={c.joueur} club={c.club} photo={c.photo}
                    photoAction={c.photoAction} photoContain={c.photoContain} info={c.info}
                    numeroMaillot={c.numeroMaillot} poste={c.poste}
                    exemplaires={palier.seuil} eager />
                  <figcaption className="mt-2 text-center text-sm font-bold">
                    Niveau {palier.niveau} — {palier.nom}
                    <span className="block text-xs font-semibold text-muted">{palier.seuil} exemplaire{palier.seuil > 1 ? "s" : ""} et +</span>
                    <span className="block text-xs font-semibold text-[#f6e27a]">{["Bordure dorée pailletée","Gemmes bleues + étoiles","Diamants violets + signature + reflet","Diamants or + halo","Paillettes denses + diamants + trophée","Diamants holographiques + inclinaison"][palier.niveau - 1]}</span>
                  </figcaption>
                </figure>
              );
            })}
          </div>
        </section>

        <section className="mt-14">
          <h2 className="font-display text-2xl font-black">Le nouveau design est maintenant dans l&apos;album</h2>
          <div className="mx-auto mt-5 grid max-w-4xl grid-cols-2 gap-4">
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
            Le nouveau design est appliqué dans l&apos;album, l&apos;ouverture et le récap.
            Dans l&apos;album, touche une carte que tu possèdes : elle s&apos;agrandit en
            plein écran, touche-la encore pour la retourner, croix en haut à droite
            pour revenir. La double image dépend des photos disponibles — les cartes
            sans photo restent en silhouette propre dans le nouveau cadre.
          </p>
        </section>
      </main>
    </>
  );
}
