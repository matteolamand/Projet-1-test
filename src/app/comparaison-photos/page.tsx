import Nav from "@/components/Nav";
import CarteAlbum from "@/components/CarteAlbum";
import { PHOTOS_COMPARAISON, photoApiFootball } from "@/lib/photos-comparaison";

export const metadata = { title: "Comparaison photos joueurs — Cards Collector" };

function Resume({ titre, points }: { titre: string; points: string[] }) {
  return (
    <div className="rounded-[var(--radius-card)] bg-surface p-5 ring-1 ring-white/10">
      <h2 className="font-display text-xl font-black">{titre}</h2>
      <ul className="mt-3 space-y-2 text-sm text-muted">
        {points.map(p => <li key={p}>• {p}</li>)}
      </ul>
    </div>
  );
}

export default function ComparaisonPhotos() {
  const mbappe = PHOTOS_COMPARAISON[0];
  return (
    <>
      <Nav />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <h1 className="font-display text-4xl font-black">📸 Quelle source de photos ?</h1>
        <p className="mt-3 max-w-3xl text-muted">
          Matteo, voici les mêmes joueurs dans ta vraie carte, avec les deux sources.
          À gauche <strong className="text-foreground">TheSportsDB</strong> (image détourée sur le fond couleur du palier),
          à droite <strong className="text-foreground">API-Football</strong> (portrait officiel sur fond blanc).
          Regarde le rendu, puis dis à Athéna laquelle tu préfères : on branchera celle-là sur tout l'album et on améliorera cette base.
        </p>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <Resume titre="A · TheSportsDB" points={[
            "Deux variantes : détourée (cutout, fond transparent, ~500-700 px) et photo d'action/portrait (thumb, 700 px).",
            "La détourée épouse le fond couleur de chaque palier : très « carte Panini ».",
            "Qualité variable selon le joueur (base communautaire) ; les 6 stars ci-dessous sont bonnes.",
            "Couverture des 432 cartes : probablement bonne pour les grands clubs, à vérifier joueur par joueur, silhouette en secours.",
            "Coût : gratuit pour développer/tester, ~9 $/mois personnel, 20 $/mois commercial. Droits des photos tierces à vérifier avant lancement payant.",
          ]} />
          <Resume titre="B · API-Football (API-Sports)" points={[
            "Un seul format : portrait officiel détouré sur fond blanc, 150×150 px seulement.",
            "Rendu propre et homogène, mais fond blanc qui tranche avec les paliers colorés, et image un peu floue en grand format.",
            "Couverture des 432 cartes : très bonne en principe, mais il faut une clé API pour récupérer les IDs de tous les joueurs.",
            "Coût : gratuit 100 requêtes/jour avec un compte + clé, Pro 19 $/mois. Notice IP : les images restent soumises aux droits de leurs propriétaires.",
          ]} />
        </div>

        {PHOTOS_COMPARAISON.map(j => (
          <section key={j.joueur} className="mt-10">
            <h2 className="font-display text-2xl font-black">{j.joueur} <span className="text-base font-semibold text-muted">· {j.club}</span></h2>
            <div className="mt-4 grid gap-6 sm:grid-cols-2">
              <div>
                <p className="mb-2 font-label text-xs font-bold uppercase tracking-widest text-primary">A · TheSportsDB — détourée</p>
                <div className="max-w-xs">
                  <CarteAlbum numero={j.numero} joueur={j.joueur} club={j.club} poste={j.poste}
                    photo={j.sportsdb.cutout} photoContain exemplaires={1} mention="Niveau 1 Recrue · TheSportsDB" />
                </div>
                <div className="mt-3 flex items-end gap-3">
                  <figure>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={j.sportsdb.thumb} alt={`${j.joueur} (photo)`} className="h-24 w-24 rounded-lg object-cover ring-1 ring-white/10" />
                    <figcaption className="mt-1 text-xs text-muted">Variante photo (thumb)</figcaption>
                  </figure>
                  <figure>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={j.sportsdb.cutout} alt={`${j.joueur} (détourée)`} className="h-24 w-24 rounded-lg object-contain ring-1 ring-white/10" style={{ background: "#2d4d31" }} />
                    <figcaption className="mt-1 text-xs text-muted">Variante détourée (cutout)</figcaption>
                  </figure>
                </div>
              </div>
              <div>
                <p className="mb-2 font-label text-xs font-bold uppercase tracking-widest text-primary">B · API-Football — portrait</p>
                <div className="max-w-xs">
                  <CarteAlbum numero={j.numero} joueur={j.joueur} club={j.club} poste={j.poste}
                    photo={photoApiFootball(j.apiFootballId)} exemplaires={1} mention="Niveau 1 Recrue · API-Football" />
                </div>
                <p className="mt-3 text-xs text-muted">Portrait 150×150 px, fond blanc d'origine.</p>
              </div>
            </div>
          </section>
        ))}

        <section className="mt-12">
          <h2 className="font-display text-2xl font-black">Et en carte Légende ?</h2>
          <p className="mt-2 text-muted">Le même Mbappé au niveau 5 Légende (20 exemplaires) : la détourée laisse voir le fond doré, le portrait garde son fond blanc.</p>
          <div className="mt-4 grid gap-6 sm:grid-cols-2">
            <div className="max-w-xs">
              <p className="mb-2 font-label text-xs font-bold uppercase tracking-widest text-primary">A · TheSportsDB</p>
              <CarteAlbum numero={mbappe.numero} joueur={mbappe.joueur} club={mbappe.club} poste={mbappe.poste}
                photo={mbappe.sportsdb.cutout} photoContain exemplaires={20} mention="Niveau 5 Légende · TheSportsDB" />
            </div>
            <div className="max-w-xs">
              <p className="mb-2 font-label text-xs font-bold uppercase tracking-widest text-primary">B · API-Football</p>
              <CarteAlbum numero={mbappe.numero} joueur={mbappe.joueur} club={mbappe.club} poste={mbappe.poste}
                photo={photoApiFootball(mbappe.apiFootballId)} exemplaires={20} mention="Niveau 5 Légende · API-Football" />
            </div>
          </div>
        </section>

        <div className="mt-12 rounded-[var(--radius-card)] bg-surface p-6 text-center ring-1 ring-primary/40">
          <p className="font-display text-2xl font-black">Alors, A ou B ? 🤔</p>
          <p className="mx-auto mt-2 max-w-xl text-muted">
            Dis à Athéna dans le chat : « je préfère TheSportsDB » ou « je préfère API-Football ».
            Ensuite on branche la source choisie sur les 432 cartes de l'album et on améliore cette base ensemble.
          </p>
        </div>
      </main>
    </>
  );
}
