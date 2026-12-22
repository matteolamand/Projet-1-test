import Nav from "@/components/Nav";
import CarteAlbum from "@/components/CarteAlbum";
import { Sachet } from "@/components/OuverturePack";
import { PHOTOS_LDC } from "@/lib/photos-ldc";
import { PHOTOS_ACTION_LDC } from "@/lib/photos-action-ldc";
import { INFOS_JOUEURS } from "@/lib/infos-joueurs";

export const metadata = { title: "Aperçu pack global + cartes célébration — Cards Collector" };

// Aperçu avant généralisation (2026-12-22, références Neymar / Dembélé /
// Doué de Matteo) : pack global noir mat/doré sans Noël, et cartes en mode
// célébration (photo plein cadre dominante) comparées à l'actuel, sur
// 4 stars + 2 joueurs moins connus. Images TheSportsDB déjà en cache
// (aucune photo Pinterest ni image envoyée intégrée). Type réel étiqueté
// par joueur : le tier gratuit ne renvoie pas de fanart de célébration.
const ECHANTILLON = [
  { id: "ldc-paris-saint-germain-dembele", joueur: "Dembélé", club: "Paris Saint-Germain", exemplaires: 20,
    type: "Portrait émotion (TheSportsDB thumb) — pas une célébration signature dans la source gratuite" },
  { id: "ldc-paris-saint-germain-doue", joueur: "Doué", club: "Paris Saint-Germain", exemplaires: 6,
    type: "Portrait émotion (TheSportsDB thumb) — pas une célébration signature dans la source gratuite" },
  { id: "ldc-real-madrid-mbappe", joueur: "Mbappé", club: "Real Madrid", exemplaires: 35,
    type: "Portrait émotion (TheSportsDB thumb) — pas une célébration signature dans la source gratuite" },
  { id: "ldc-manchester-city-haaland", joueur: "Haaland", club: "Manchester City", exemplaires: 10,
    type: "Portrait émotion (TheSportsDB thumb) — pas une célébration signature dans la source gratuite" },
  { id: "ldc-ajax-baas", joueur: "Baas", club: "Ajax", exemplaires: 1,
    type: "Action de jeu (TheSportsDB thumb)" },
  { id: "ldc-athletic-bilbao-guruzeta", joueur: "Guruzeta", club: "Athletic Bilbao", exemplaires: 3,
    type: "Action / présence terrain (TheSportsDB thumb)" },
];

export default function ApercuCelebration() {
  return (
    <>
      <Nav />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <h1 className="font-display text-4xl font-black">🎴 Pack global + cartes célébration</h1>
        <p className="mt-3 max-w-3xl text-muted">
          Matteo, voici l&apos;aperçu avant généralisation. Le pack garde le noir mat et doré de ton
          concept, sans les détails de Noël : coutures de ballon, cartes en éventail, lignes de
          terrain et étoiles gravés en doré fin, CC entrelacé au centre. Pour les cartes, la photo
          du joueur domine plein cadre, en émotion comme tes références Neymar, Dembélé et Doué —
          compare avec le rendu actuel à gauche.
        </p>
        <p className="mt-2 max-w-3xl text-sm text-muted">
          Limite honnête : notre source gratuite (TheSportsDB) ne fournit pas de photos de
          célébration signature (pas de fanart au tier gratuit, vérifié sur cet échantillon) ;
          les stars sont donc en portrait émotion plein cadre, les deux joueurs moins connus en
          action. Aucune photo Pinterest n&apos;est copiée dans l&apos;app.
        </p>

        <section className="mt-10 flex flex-col items-center gap-4">
          <h2 className="font-display text-2xl font-black">Le pack global</h2>
          <div className="pt-10">
            <Sachet albumNom="Ligue des champions" />
          </div>
          <p className="text-sm text-muted">Déchirure, lumière dorée et tap sur la carte : inchangés dans l&apos;ouverture réelle.</p>
        </section>

        {ECHANTILLON.map(j => {
          const cutout = PHOTOS_LDC[j.id];
          const action = PHOTOS_ACTION_LDC[j.id];
          const info = INFOS_JOUEURS[j.id];
          return (
            <section key={j.id} className="mt-12">
              <h2 className="font-display text-2xl font-black">
                {info?.nomComplet ?? j.joueur}{" "}
                <span className="text-base font-semibold text-muted">· {j.club}</span>
              </h2>
              <p className="mt-1 text-sm text-muted">Image : {j.type}</p>
              <div className="mt-4 grid gap-6 sm:grid-cols-2">
                <div>
                  <p className="mb-2 font-label text-xs font-bold uppercase tracking-widest text-primary">
                    Actuel — détouré + fond action
                  </p>
                  <div className="max-w-xs">
                    <CarteAlbum joueur={j.joueur} club={j.club} poste={cutout?.poste}
                      photo={cutout?.photo} photoContain={cutout?.cutout} photoAction={action}
                      exemplaires={j.exemplaires} info={info} eager />
                  </div>
                </div>
                <div>
                  <p className="mb-2 font-label text-xs font-bold uppercase tracking-widest text-primary">
                    Célébration — photo plein cadre dominante
                  </p>
                  <div className="max-w-xs">
                    <CarteAlbum joueur={j.joueur} club={j.club} poste={cutout?.poste}
                      photo={action} photoContain={false} celebration
                      exemplaires={j.exemplaires} info={info} eager />
                  </div>
                </div>
              </div>
            </section>
          );
        })}

        <p className="mt-12 max-w-3xl text-muted">
          Si ce rendu te convient, on généralise aux 432 cartes. Sinon, dis-moi ce qu&apos;il faut
          ajuster : cadrage, place du nom, intensité selon le niveau. Pour de vraies célébrations
          signature partout, il faudra une source d&apos;images plus riche (droits à vérifier avant
          tout lancement commercial).
        </p>
      </main>
    </>
  );
}
