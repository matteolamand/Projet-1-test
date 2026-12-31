"use client";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Nav from "@/components/Nav";
import FeuilleInfo from "@/components/FeuilleInfo";
import IconeJeu from "@/components/IconesJeu";
import CarteNiveau from "@/components/CarteNiveau";
import { NIVEAUX_CARTES } from "@/lib/config-jeu";
import {
  COMPOSITION_DECK, LIBELLES_POSTE_CODE, STATUTS_COUP, ZONES_COUP,
  bilanCoup, conditionVisible, coutCoup, joueOrdinateurCoup, mainDepart,
  maxCartesZone, melanger, puissanceBase, puissancesCoup,
  CONDITIONS_COUP, type CarteCoup, type PosteCode,
} from "@/lib/coup-denvoi";

// « Coup d'envoi » (remplace « Le ballon ») — étape 1 entraînement
// ordinateur. Règles du prototype de Matteo telles quelles ; le
// serveur fait foi en connecté, ?demo=1 est une démo locale fictive
// pour montrer le jeu sans compte ni collection.

interface ZoneVue {
  zone: number;
  condition: { nom: string; description: string; max: number } | null;
  max: number;
  moi: { carte: CarteCoup; puissance: number }[];
  adversaire: { carte: CarteCoup; puissance: number }[];
  totalMoi: number; totalAdversaire: number;
}
interface MatchVue {
  id: string; tour: number; energie: number; mise: number;
  donne: boolean; propositionIA: boolean; fini: boolean;
  resultat: string | null; gain: number | null; message: string | null;
  main: CarteCoup[]; deckRestant: number; mainAdversaire: number;
  zones: ZoneVue[]; zonesGagneesMoi: number;
  zonesGagneesAdversaire: number; totalMoi: number;
  totalAdversaire: number; dernieresPoses: string[]; totalPoints: number;
}
interface EtatVue {
  connecte: boolean; collection: CarteCoup[];
  comptePostes: Record<PosteCode, number>;
  deckEnregistre: string[] | null; suggestion: string[];
  totalPoints: number; match: MatchVue | null;
}
interface Pose { carte: CarteCoup; zone: number }

export default function CoupDenvoi() {
  const [demo, setDemo] = useState(false);
  const [etat, setEtat] = useState<EtatVue | null>(null);
  const [match, setMatch] = useState<MatchVue | null>(null);
  const [selection, setSelection] = useState<string[]>([]);
  const [slotOuvert, setSlotOuvert] = useState<number | null>(null);
  const [recherche, setRecherche] = useState("");
  const [carteSel, setCarteSel] = useState<string | null>(null);
  const [poses, setPoses] = useState<Pose[]>([]);
  const [erreur, setErreur] = useState("");
  const [occupe, setOccupe] = useState(false);
  const [masquees, setMasquees] = useState<string[]>([]);
  const [texteRevelation, setTexteRevelation] = useState("");
  const [guide, setGuide] = useState(false);
  const [conditionOuverte, setConditionOuverte] = useState<number | null>(null);
  const demoRef = useRef<DemoInterne | null>(null);

  const charger = useCallback(async () => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("demo") === "1") {
      setDemo(true);
      const d = etatDemo();
      setEtat(d); setSelection(d.deckEnregistre ?? d.suggestion);
      if (params.get("partie") === "1") {
        const deck = (d.deckEnregistre ?? d.suggestion)
          .map(id => d.collection.find(c => c.carteId === id)!)
          .filter(Boolean);
        demoRef.current = creerDemo(deck);
        setMatch(demoRef.current.vue);
        setGuide(true);
      }
      return;
    }
    try {
      const r = await fetch("/api/jeu/coup-denvoi");
      const d = await r.json();
      if (!d.connecte) { setEtat({ ...etatVide(), connecte: false }); return; }
      setEtat(d);
      setSelection(d.deckEnregistre?.length === 11
        ? d.deckEnregistre : d.suggestion);
      if (d.match && !d.match.fini) setMatch(d.match);
    } catch { setErreur("Impossible de charger le jeu."); }
  }, []);
  useEffect(() => {
    if (!match) return;
    const avant = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = avant; };
  }, [match]);
  useEffect(() => {
    const t = setTimeout(() => { void charger(); }, 0);
    return () => clearTimeout(t);
  }, [charger]);

  async function action(nom: string, corps: object = {}) {
    const r = await fetch("/api/jeu/coup-denvoi", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: nom, ...corps }),
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.erreur ?? "Erreur serveur.");
    return d;
  }

  const collection = useMemo(() => etat?.collection ?? [], [etat]);
  const parId = useMemo(() => new Map(collection.map(c => [c.carteId, c])),
    [collection]);
  const deck = selection.map(id => parId.get(id)).filter(Boolean) as CarteCoup[];
  const deckValide = deck.length === 11
    && deck.every((c, i) => c.posteCode === COMPOSITION_DECK[i])
    && new Set(selection).size === 11;
  const manquants = (["G", "D", "M", "A"] as PosteCode[]).filter(p =>
    (etat?.comptePostes[p] ?? 0)
    < COMPOSITION_DECK.filter(x => x === p).length);

  async function jouer() {
    setErreur(""); setOccupe(true);
    try {
      if (demo) {
        demoRef.current = creerDemo(deck);
        setMatch(demoRef.current.vue);
      } else {
        await action("deck", { carteIds: selection });
        const d = await action("demarrer");
        setMatch(d.match);
      }
      setPoses([]); setCarteSel(null);
      setGuide(localStorage.getItem("coup-denvoi-guide-vu") !== "1");
    } catch (e) { setErreur(e instanceof Error ? e.message : "Erreur."); }
    finally { setOccupe(false); }
  }
  function fermerGuide() {
    localStorage.setItem("coup-denvoi-guide-vu", "1");
    setGuide(false);
  }

  const energieRestante = match
    ? match.tour - poses.reduce((s, p) => s + coutCoup(p.carte), 0) : 0;
  const mainVisible = match
    ? match.main.filter(c => !poses.some(p => p.carte.carteId === c.carteId))
    : [];

  function toucherZone(zone: number) {
    if (!match || match.fini || match.propositionIA) return;
    if (carteSel) {
      const carte = mainVisible.find(c => c.carteId === carteSel);
      if (!carte || coutCoup(carte) > energieRestante) return;
      const deja = match.zones[zone].moi.length
        + poses.filter(p => p.zone === zone).length;
      if (deja >= match.zones[zone].max) return;
      setPoses([...poses, { carte, zone }]); setCarteSel(null);
    } else if (poses.some(p => p.zone === zone)) {
      const dernier = [...poses].reverse().find(p => p.zone === zone)!;
      setPoses(poses.filter(p => p !== dernier));
    }
  }

  async function valider() {
    if (!match || occupe) return;
    setErreur(""); setOccupe(true);
    const avantAdv = new Set(match.zones.flatMap(z =>
      z.adversaire.map(x => x.carte.carteId)));
    try {
      let suivant: MatchVue;
      if (demo) suivant = validerDemo(demoRef, poses);
      else {
        const d = await action("valider", {
          poses: poses.map(p => ({ carteId: p.carte.carteId, zone: p.zone })),
        });
        suivant = d.match;
      }
      const nouvellesAdv = suivant.zones.flatMap(z => z.adversaire
        .filter(x => !avantAdv.has(x.carte.carteId))
        .map(x => ({ carte: x.carte, zone: z.zone })));
      setPoses([]); setCarteSel(null);
      setMasquees(nouvellesAdv.map(x => x.carte.carteId));
      setMatch(suivant);
      setTexteRevelation("Révélation…");
      await new Promise(r => setTimeout(r, 500));
      for (const x of nouvellesAdv) {
        setTexteRevelation(`L'adversaire pose ${x.carte.joueur} en ${
          ZONES_COUP[x.zone].toLowerCase()}`);
        setMasquees(m => m.filter(id => id !== x.carte.carteId));
        await new Promise(r => setTimeout(r, 800));
      }
      if (!nouvellesAdv.length) {
        setTexteRevelation("L'adversaire passe");
        await new Promise(r => setTimeout(r, 700));
      }
      setTexteRevelation("");
      if (guide) fermerGuide();
    } catch (e) { setErreur(e instanceof Error ? e.message : "Erreur."); }
    finally { setOccupe(false); setMasquees([]); setTexteRevelation(""); }
  }
  async function toutDonner() {
    setErreur(""); setOccupe(true);
    try {
      if (demo) setMatch(toutDonnerDemo(demoRef));
      else { const d = await action("tout-donner"); setMatch(d.match); }
    } catch (e) { setErreur(e instanceof Error ? e.message : "Erreur."); }
    finally { setOccupe(false); }
  }
  async function repondreProposition(accepter: boolean) {
    setErreur(""); setOccupe(true);
    try {
      if (demo) setMatch(propositionDemo(demoRef, accepter));
      else {
        const d = await action("proposition", { accepter });
        setMatch(d.match);
      }
    } catch (e) { setErreur(e instanceof Error ? e.message : "Erreur."); }
    finally { setOccupe(false); }
  }
  async function abandonner() {
    if (!demo) await action("abandonner").catch(() => {});
    demoRef.current = null; setMatch(null); setPoses([]); charger();
  }
  function modifierDeck() {
    demoRef.current = null; setMatch(null); setPoses([]);
  }

  const carteChoisie = mainVisible.find(c => c.carteId === carteSel) ?? null;
  const peutJouer = mainVisible.some(c => coutCoup(c) <= energieRestante
    && match?.zones.some((z, i) => z.moi.length
      + poses.filter(p => p.zone === i).length < z.max));
  const consigne = !match ? "" : match.fini ? "Coup de sifflet final"
    : texteRevelation ? texteRevelation
    : carteChoisie
      ? `Pose ${carteChoisie.joueur} : touche la zone conseillée ★`
    : peutJouer
      ? `À toi : choisis une carte à poser · il te reste ⚡ ${energieRestante}`
    : poses.length ? "Bien joué : termine le tour pour révéler ses cartes"
    : `Aucune carte payable avec ⚡ ${energieRestante} : passe ce tour`;
  function puissancesAffichees(zone: number) {
    const z = match!.zones[zone];
    const condition = z.condition
      ? CONDITIONS_COUP.find(c => c.nom === z.condition!.nom) ?? null : null;
    const miennes = [...z.moi.map(x => x.carte),
      ...poses.filter(p => p.zone === zone).map(p => p.carte)];
    const adverses = z.adversaire.map(x => x.carte)
      .filter(c => !masquees.includes(c.carteId));
    return { condition, miennes, adverses,
      valeurs: puissancesCoup(miennes, adverses, zone, condition) };
  }
  function gainZone(zone: number) {
    if (!carteChoisie) return null;
    const { condition, miennes, adverses, valeurs } =
      puissancesAffichees(zone);
    const [avec] = puissancesCoup([...miennes, carteChoisie], adverses,
      zone, condition);
    return avec.reduce((a, b) => a + b, 0)
      - valeurs[0].reduce((a, b) => a + b, 0);
  }
  // Analyse lisible de chaque zone pour la carte choisie : gain,
  // score avant → après, et zone conseillée (plus gros gain, bon
  // poste en départage). Aucune règle nouvelle, juste l'explication.
  const analyses = match && carteChoisie ? [0, 1, 2].map(zone => {
    const z = match.zones[zone];
    const { valeurs } = puissancesAffichees(zone);
    const avant = valeurs[0].reduce((a, b) => a + b, 0);
    const adversaire = valeurs[1].reduce((a, b) => a + b, 0);
    const gain = gainZone(zone) ?? 0;
    const libre = z.moi.length
      + poses.filter(p => p.zone === zone).length < z.max;
    return { zone, gain, avant, apres: avant + gain, adversaire, libre,
      bonPoste: BONNE_POSTE[carteChoisie.posteCode] === zone };
  }) : [];
  const zoneConseillee = analyses.filter(a => a.libre)
    .sort((a, b) => b.gain - a.gain
      || Number(b.bonPoste) - Number(a.bonPoste))[0]?.zone ?? null;
  function raisonConseil(a: typeof analyses[number]) {
    if (!carteChoisie) return "";
    if (a.apres > a.adversaire && a.avant <= a.adversaire)
      return "tu passes devant ici";
    if (a.bonPoste && a.gain > puissanceBase(carteChoisie))
      return "son poste + bonus";
    if (a.bonPoste) return "c'est son poste";
    if (a.gain > puissanceBase(carteChoisie)) return "bonus de zone";
    return "plus gros gain ici";
  }
  const etapeGuide = !guide || !match || match.fini ? 0
    : carteChoisie ? 2 : poses.length ? 3 : 1;

  return (
    <>
      {!match && <Nav />}
      <main className={match
        ? "mx-auto flex h-[100dvh] w-full max-w-[760px] flex-col overflow-hidden px-2 pb-2 pt-2"
        : "mx-auto w-full max-w-4xl flex-1 px-3 pb-28 pt-4 sm:px-6 lg:pb-10"}>
        {!match && (<div className="flex items-start justify-between gap-3 px-1">
          <div>
            <p className="font-label text-xs uppercase tracking-[0.3em] text-primary">
              Mini-jeu{demo ? " · démo locale" : " · entraînement"}
            </p>
            <h1 className="mt-1.5 flex items-center gap-2 font-display text-4xl font-black">
              <span className="text-primary-bright">
                <IconeJeu nom="ballon" taille={34} />
              </span>
              Coup d&apos;envoi
            </h1>
            <p className="mt-1.5 text-muted">
              Le but est simple : <strong className="text-cream">gagne
              2 zones sur 3</strong> (défense, milieu, attaque).
              À chaque tour, pose des cartes pour faire monter ton score
              dans une zone, puis l&apos;ordinateur révèle les siennes.
            </p>
          </div>
          <FeuilleInfo titre="Règles de « Coup d'envoi »"
            libelle="Règles de Coup d'envoi">
            <p>Deck de <strong>11 cartes</strong> de ta collection :
              1 gardien, 3 défenseurs, 4 milieux, 3 attaquants.
              <strong> 6 tours</strong>, 3 zones (défense, milieu, attaque),
              il faut en gagner <strong>2</strong> ; à égalité de zones,
              le total de puissance départage.</p>
            <p>À chaque tour, tu reçois autant d&apos;énergie ⚡ que le
              numéro du tour (tour 1 = ⚡1, tour 2 = ⚡2…), sans report.
              Chaque carte affiche son <strong>coût ⚡</strong> et sa
              <strong> force 💪</strong> : Effectif ⚡1/💪2, Confirmé
              ⚡2/💪4, Star ⚡4/💪8, Icône ⚡5/💪11, Légende ⚡6/💪14.
              Le niveau de la carte (★ Bronze à Holographique) ajoute
              un bonus de force de +0 à +3. Les deux joueurs posent en
              même temps, cartes cachées, puis révélation.
              4 cartes maximum par joueur et par zone.</p>
            <p>Pose chaque joueur à son poste : ailleurs, il perd
              <strong> 3 de force</strong>. Bonus possibles : +1 par
              coéquipier du même club ou pays dans la zone (max +3),
              gardien +4 en défense, milieu +1 aux autres, deux
              défenseurs +2, attaquant +3 si sa zone est menée.
              Chaque zone a aussi un bonus de match, révélé tour par
              tour et expliqué en touchant son nom. La zone marquée
              <strong> ★ Conseillée</strong> est celle qui rapporte le
              plus à la carte choisie.</p>
            <p><strong>« Tout donner »</strong> dès le tour 3 : la partie
              passe de 2 à 4 points, l&apos;adversaire accepte ou abandonne.
              Aucun argent réel ni mise de cartes.</p>
          </FeuilleInfo>
        </div>)}

        {erreur && (
          <p className="mt-4 rounded-2xl bg-red-500/15 p-3 text-sm text-red-200 ring-1 ring-red-400/40">
            {erreur}
          </p>
        )}
        {!etat && <p className="mt-8 px-1 text-muted">Chargement…</p>}

        {etat && !etat.connecte && (
          <section className="cc-bloc mt-6 rounded-[1.5rem] bg-surface p-6 text-center ring-1 ring-white/10">
            <p className="font-display text-xl font-bold">Connecte-toi pour jouer</p>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted">
              « Coup d&apos;envoi » se joue avec les cartes de ta collection.
              En attendant, essaie la démo locale.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              <Link href="/connexion"
                className="cc-bouton min-h-11 rounded-full bg-primary px-5 py-3 font-bold text-black">
                Se connecter
              </Link>
              <Link href="/jeu/coup-denvoi?demo=1"
                className="cc-bouton min-h-11 rounded-full px-5 py-3 font-bold ring-1 ring-primary/50">
                Démo locale
              </Link>
            </div>
          </section>
        )}

        {etat?.connecte && !match && (
          <section className="mt-5 rounded-[1.5rem] bg-surface p-4 ring-1 ring-primary/30">
            <h2 className="font-display text-lg font-black">
              Comment lire une carte ?
            </h2>
            <div className="mt-3 grid gap-2 text-sm sm:grid-cols-3">
              <p className="rounded-2xl bg-black/30 p-3">
                <strong className="text-sky-300">⚡ Coût</strong><br />
                L&apos;énergie à payer pour poser la carte.
                Tour 1 = ⚡1, tour 2 = ⚡2…
              </p>
              <p className="rounded-2xl bg-black/30 p-3">
                <strong className="text-primary-bright">💪 Force</strong><br />
                Les points ajoutés au score de la zone.
                Plus c&apos;est haut, mieux c&apos;est.
              </p>
              <p className="rounded-2xl bg-black/30 p-3">
                <strong className="text-amber-200">★ Niveau</strong><br />
                Bronze, Argent, Or… Un niveau élevé donne
                un petit bonus de force.
              </p>
            </div>
            <p className="mt-3 text-sm text-muted">
              Astuce : pose chaque joueur <strong className="text-cream">
              à son poste</strong> (un milieu au milieu). Ailleurs,
              il perd 3 points de force. Pendant la partie, la zone
              conseillée sera marquée d&apos;une étoile ★.
            </p>
          </section>
        )}

        {etat?.connecte && !match && (
          <section className="mt-5">
            <div className="flex flex-wrap items-end justify-between gap-2 px-1">
              <div>
                <h2 className="font-display text-2xl font-black">Ton deck</h2>
                <p className="text-sm text-muted">
                  1 gardien · 3 défenseurs · 4 milieux · 3 attaquants
                  {" "}· {etat.totalPoints} pts d&apos;entraînement
                </p>
              </div>
              <button onClick={() => setSelection(etat.suggestion)}
                className="cc-bouton min-h-11 rounded-full px-4 py-2 text-sm font-bold ring-1 ring-primary/50">
                Deck suggéré
              </button>
            </div>
            {manquants.length > 0 && (
              <p className="mt-3 rounded-2xl bg-amber-500/15 p-3 text-sm text-amber-100 ring-1 ring-amber-400/40">
                Il te manque des cartes : {manquants.map(p =>
                  `${LIBELLES_POSTE_CODE[p]}s (${etat.comptePostes[p]}/${
                    COMPOSITION_DECK.filter(x => x === p).length})`).join(", ")}.
                Ouvre des packs pour compléter ton deck.
              </p>
            )}
            {(["G", "D", "M", "A"] as PosteCode[]).map(poste => (
              <div key={poste} className="mt-4">
                <h3 className="px-1 font-label text-xs uppercase tracking-[0.25em] text-primary">
                  {LIBELLES_POSTE_CODE[poste]}s
                </h3>
                <div className="mt-2 grid grid-cols-4 gap-2">
                  {COMPOSITION_DECK.map((p, i) => p !== poste ? null : (
                    <button key={i} onClick={() => {
                      setSlotOuvert(slotOuvert === i ? null : i);
                      setRecherche("");
                    }}
                      className={`rounded-2xl p-1.5 ring-1 transition ${
                        slotOuvert === i ? "ring-primary"
                          : "ring-white/10 hover:ring-primary/50"}`}>
                      {deck[i] ? <MiniCarte carte={deck[i]} /> : (
                        <span className="flex aspect-[5/7] items-center justify-center rounded-xl bg-black/40 font-display text-2xl font-black text-muted">
                          {poste}
                        </span>
                      )}
                      <span className="mt-1 block truncate text-xs font-bold">
                        {deck[i]?.joueur ?? "Choisir"}
                      </span>
                      {deck[i] && (<>
                        <span className="block text-[11px] font-bold">
                          <span className="text-sky-300">
                            ⚡{coutCoup(deck[i])} coût</span>
                          {" · "}
                          <span className="text-primary-bright">
                            💪{puissanceBase(deck[i])} force</span>
                        </span>
                        <span className="block truncate text-[11px] text-amber-200">
                          {STATUTS_COUP[deck[i].statut].libelle} · ★
                          {deck[i].niveauCarte} {nomNiveau(deck[i])}
                        </span>
                      </>)}
                    </button>
                  ))}
                </div>
              </div>
            ))}
            {slotOuvert !== null && (
              <ChoixCarte collection={collection}
                poste={COMPOSITION_DECK[slotOuvert]} selection={selection}
                recherche={recherche} setRecherche={setRecherche}
                onChoisir={id => {
                  const suivante = [...selection];
                  const deja = suivante.indexOf(id);
                  if (deja >= 0 && deja !== slotOuvert)
                    suivante[deja] = suivante[slotOuvert];
                  suivante[slotOuvert] = id;
                  setSelection(suivante); setSlotOuvert(null);
                }} />
            )}
            <button disabled={!deckValide || occupe} onClick={jouer}
              className="cc-bouton mt-5 min-h-12 w-full rounded-full bg-primary px-5 py-3 font-display text-lg font-black text-black disabled:opacity-40">
              {occupe ? "Coup d'envoi…" : "Jouer contre l'ordinateur"}
            </button>
            <p className="mt-2 text-center text-xs text-muted">
              Entraînement : aucun argent réel ni mise de cartes.
              L&apos;en ligne contre des amis viendra ensuite.
            </p>
          </section>
        )}

        {match && (
          <section className="flex min-h-0 flex-1 flex-col gap-1.5" id="coup-match">
            <header className="flex shrink-0 items-center justify-between gap-2 px-1">
              <span className="font-display text-[15px] font-black text-primary-bright">
                Coup d&apos;envoi
              </span>
              <span className="flex items-center gap-1" aria-label={`Tour ${match.tour} sur 6`}>
                {[1, 2, 3, 4, 5, 6].map(t => (
                  <i key={t} className={`h-[5px] w-3.5 rounded-full ${
                    t <= match.tour ? "bg-primary" : "bg-white/15"}`} />
                ))}
              </span>
              <span className="flex items-center gap-2 text-xs font-bold">
                <span className="hidden sm:inline">{match.totalPoints} pts</span>
                {!match.fini && (
                  <button onClick={() => setGuide(true)}
                    className="min-h-7 rounded-full px-2.5 py-1 ring-1 ring-primary/50">
                    Guide
                  </button>
                )}
                {!match.fini && (
                  <button onClick={abandonner} aria-label="Abandonner la partie"
                    className="flex h-7 w-7 items-center justify-center rounded-full ring-1 ring-white/20">
                    ✕
                  </button>
                )}
              </span>
            </header>
            <p className="shrink-0 rounded-[10px] bg-primary/15 px-2 py-[7px] text-center text-sm font-bold ring-1 ring-primary/35">
              Tour {match.tour}/6 · {consigne}
            </p>
            {etapeGuide > 0 && (
              <div className="flex shrink-0 items-start gap-2 rounded-[10px] bg-sky-400/15 px-2.5 py-2 text-[13px] leading-snug ring-1 ring-sky-300/40">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sky-300 font-black text-black">
                  {etapeGuide}
                </span>
                <p className="min-w-0 flex-1">
                  {etapeGuide === 1 && (<>
                    <strong>Première partie, je te guide.</strong>{" "}
                    Touche une carte en bas. ⚡ = énergie à payer,
                    💪 = force ajoutée à une zone. Ce tour-ci,
                    tu as ⚡{match.tour}.
                  </>)}
                  {etapeGuide === 2 && carteChoisie && (<>
                    <strong>{carteChoisie.joueur}</strong> coûte
                    ⚡{coutCoup(carteChoisie)} et apporte environ
                    💪{puissanceBase(carteChoisie)}. Touche la zone
                    marquée <strong>★ Conseillée</strong> : tu y verras
                    ton score avant → après.
                  </>)}
                  {etapeGuide === 3 && (<>
                    <strong>Carte posée !</strong> Tu peux encore poser
                    avec l&apos;énergie restante, reprendre la carte en
                    la touchant, ou terminer le tour pour révéler
                    les cartes de l&apos;ordinateur.
                  </>)}
                </p>
                <button onClick={fermerGuide}
                  className="shrink-0 rounded-full px-2 py-1 text-xs font-bold ring-1 ring-white/30">
                  Passer
                </button>
              </div>
            )}
            {conditionOuverte !== null
              && match.zones[conditionOuverte].condition && (
              <p className="shrink-0 rounded-[10px] bg-white/[0.06] px-2.5 py-2 text-center text-[13px] ring-1 ring-white/15">
                <strong>{ZONES_COUP[conditionOuverte]} ·{" "}
                {match.zones[conditionOuverte].condition!.nom} :</strong>{" "}
                {descriptionSimple(
                  match.zones[conditionOuverte].condition!.nom,
                  match.zones[conditionOuverte].condition!.description)}
              </p>
            )}
            {match.message && !match.fini && !texteRevelation
              && etapeGuide === 0 && (
              <p className="shrink-0 truncate text-center text-xs font-bold text-primary-bright">
                {match.message}
              </p>
            )}

            <div className="grid min-h-0 flex-1 grid-cols-3 gap-1.5">
              {[0, 1, 2].map(zone => {
                const z = match.zones[zone];
                const { adverses, valeurs } = puissancesAffichees(zone);
                const totalMoi = valeurs[0].reduce((a, b) => a + b, 0);
                const totalAdv = valeurs[1].reduce((a, b) => a + b, 0);
                const posesZone = poses.filter(p => p.zone === zone);
                const libre = z.moi.length + posesZone.length < z.max;
                const peutPoser = !!carteChoisie && libre && !match.fini && !occupe;
                const analyse = analyses.find(a => a.zone === zone);
                const gain = peutPoser ? analyse?.gain ?? null : null;
                const bonPoste = carteChoisie
                  && BONNE_POSTE[carteChoisie.posteCode] === zone;
                const conseillee = peutPoser && zone === zoneConseillee;
                return (
                  <section key={zone} onClick={() => !occupe && toucherZone(zone)}
                    className={`flex min-h-0 flex-col overflow-hidden rounded-[14px] bg-white/[0.04] p-[5px] text-center ring-1 transition ${
                      conseillee
                        ? "cursor-pointer bg-emerald-400/10 ring-[3px] ring-emerald-300 shadow-[inset_0_0_18px_rgba(52,211,153,0.45)]"
                        : peutPoser
                          ? "cursor-pointer ring-2 ring-primary shadow-[inset_0_0_14px_rgba(231,194,92,0.4)]"
                          : "ring-white/10"}`}
                    style={{ borderTop: `4px solid ${COULEURS_ZONE[zone]}` }}>
                    <h2 className="text-[13px] font-black uppercase"
                      style={{ color: COULEURS_ZONE[zone] }}>
                      {ICONES_ZONE[zone]} {ZONES_COUP[zone]}
                    </h2>
                    {z.condition ? (
                      <button type="button"
                        onClick={e => { e.stopPropagation();
                          setConditionOuverte(conditionOuverte === zone
                            ? null : zone); }}
                        className="mx-auto mt-0.5 min-h-6 max-w-full rounded-full bg-white/[0.07] px-1.5 py-0.5 text-[10.5px] font-bold leading-tight text-cream ring-1 ring-white/15">
                        {z.condition.nom} ⓘ
                      </button>
                    ) : (
                      <p className="mt-0.5 flex min-h-6 items-center justify-center text-[11px] text-muted">
                        Bonus révélé plus tard
                      </p>
                    )}
                    <div className="flex min-h-0 flex-1 flex-col justify-end gap-[3px] overflow-hidden">
                      {adverses.map((carte, j) => (
                        <ChipCoup key={carte.carteId} carte={carte}
                          puissance={valeurs[1][j]}
                          nouvelle={match.dernieresPoses.includes(carte.carteId)} />
                      ))}
                    </div>
                    <div className="my-[5px] shrink-0 border-y border-white/10 py-[3px] font-display text-[22px] font-black leading-[1.15]"
                      aria-label={`Score ${ZONES_COUP[zone]} : lui ${totalAdv}, toi ${totalMoi}`}>
                      <div className={totalAdv > totalMoi ? "text-primary-bright" : ""}>
                        <small className="text-[11px] font-bold text-muted">Lui </small>
                        {totalAdv}
                        {totalAdv > totalMoi && <small className="text-[11px]"> 👑</small>}
                      </div>
                      <div className={totalMoi > totalAdv ? "text-primary-bright" : ""}>
                        <small className="text-[11px] font-bold text-muted">Toi </small>
                        {totalMoi}
                        {totalMoi > totalAdv && <small className="text-[11px]"> 👑</small>}
                      </div>
                    </div>
                    <div className="flex min-h-0 flex-1 flex-col gap-[3px] overflow-hidden">
                      {z.moi.map(({ carte }, j) => (
                        <ChipCoup key={carte.carteId} carte={carte}
                          puissance={valeurs[0][j]}
                          nouvelle={match.dernieresPoses.includes(carte.carteId)} />
                      ))}
                      {posesZone.map((pose, j) => (
                        <ChipCoup key={pose.carte.carteId} carte={pose.carte}
                          puissance={valeurs[0][z.moi.length + j]} enAttente
                          onReprendre={() => {
                            if (occupe) return;
                            setPoses(poses.filter(p => p !== pose));
                          }} />
                      ))}
                      {Array.from({ length: Math.max(0,
                        z.max - z.moi.length - posesZone.length) }).map((_, j) => (
                        <div key={`libre-${j}`} aria-hidden
                          className="min-h-[22px] flex-[0_1_30px] rounded-[7px] border border-dashed border-white/15" />
                      ))}
                    </div>
                    {gain !== null && analyse && (
                      <div className={`mt-[3px] shrink-0 rounded-lg px-1 py-1.5 text-xs font-black leading-tight ${
                        conseillee ? "bg-emerald-300 text-black"
                          : bonPoste ? "bg-primary text-black"
                          : "bg-[#5b2a22] text-[#ffd9cf]"}`}>
                        {conseillee ? "★ Conseillée" : "Poser ici"} : +{gain}
                        <span className="block text-[11px] font-bold">
                          Toi {analyse.avant} → {analyse.apres}
                          {" · "}Lui {analyse.adversaire}
                        </span>
                        <span className="block text-[11px] font-bold">
                          {conseillee ? raisonConseil(analyse)
                            : !bonPoste ? "mauvais poste : −3"
                            : analyse.apres > analyse.adversaire
                              ? "tu passes devant"
                              : analyse.apres === analyse.adversaire
                                ? "égalité ici" : "encore derrière"}
                        </span>
                      </div>
                    )}
                  </section>
                );
              })}
            </div>

            {!match.fini && (
              <>
                <div className="flex shrink-0 gap-[5px] overflow-x-auto px-0.5 py-1 [justify-content:safe_center]">
                  {mainVisible.map(carte => {
                    const jouable = coutCoup(carte) <= energieRestante
                      && match.zones.some((z, i) => z.moi.length
                        + poses.filter(p => p.zone === i).length < z.max);
                    return (
                      <button key={carte.carteId} disabled={!jouable || occupe}
                        onClick={() => setCarteSel(
                          carteSel === carte.carteId ? null : carte.carteId)}
                        aria-label={`${carte.joueur}, ${LIBELLES_POSTE_CODE[carte.posteCode]}, ${STATUTS_COUP[carte.statut].libelle}, niveau ${nomNiveau(carte)}, coût ${coutCoup(carte)} énergie, force ${puissanceBase(carte)}${jouable ? "" : ", pas assez d'énergie"}`}
                        className={`relative h-[140px] w-[96px] shrink-0 rounded-[12px] bg-gradient-to-br from-[#2b2411] to-[#0c0b0e] p-1.5 text-center ring-2 transition ${
                          carteSel === carte.carteId
                            ? "-translate-y-[3px] ring-primary shadow-[0_0_18px_rgba(201,151,34,0.8)]"
                            : "ring-white/15"} ${!jouable ? "opacity-45" : ""}`}
                        style={{ borderColor: COULEURS_STATUT[carte.statut] }}>
                        <span className="flex items-center justify-between gap-1">
                          <span className="rounded-full bg-[#2e7fc0] px-1.5 py-0.5 text-[11px] font-black text-white">
                            ⚡{coutCoup(carte)} coût
                          </span>
                          <span className="rounded-full bg-primary/20 px-1.5 py-0.5 text-[11px] font-black text-primary-bright ring-1 ring-primary/40">
                            💪{puissanceBase(carte)}
                          </span>
                        </span>
                        <span className="mt-1.5 block truncate text-[13px] font-black leading-tight">
                          {carte.joueur}
                        </span>
                        <span className="mt-0.5 block text-[11px] font-black"
                          style={{ color: COULEURS_ZONE[BONNE_POSTE[carte.posteCode]] }}>
                          {ICONES_ZONE[BONNE_POSTE[carte.posteCode]]}{" "}
                          {LIBELLES_POSTE_CODE[carte.posteCode]}
                        </span>
                        <span className="block truncate text-[11px] font-bold text-cream">
                          {STATUTS_COUP[carte.statut].libelle}
                        </span>
                        <span className="block text-[10px] leading-tight tracking-[-1px] text-amber-200"
                          title={`Niveau ${carte.niveauCarte} sur 8`}>
                          {"★".repeat(Math.min(8, carte.niveauCarte))}
                        </span>
                        <span className="block truncate text-[11px] font-bold text-amber-200">
                          {nomNiveau(carte)}
                        </span>
                        {!jouable && (
                          <span className="block text-[10px] font-bold text-red-200">
                            trop chère ce tour
                          </span>
                        )}
                      </button>
                    );
                  })}
                  {!mainVisible.length && (
                    <p className="py-6 text-sm text-muted">
                      Main vide : finis le tour.
                    </p>
                  )}
                </div>
                <footer className="flex shrink-0 gap-2">
                  <button disabled={match.donne || match.tour < 3
                      || occupe || match.propositionIA}
                    onClick={toutDonner}
                    title={match.tour < 3
                      ? "Disponible à partir du tour 3 : la partie vaudra 4 points au lieu de 2"
                      : "Doubler l'enjeu : la partie vaudra 4 points au lieu de 2"}
                    className="cc-bouton min-h-11 flex-[0.55] rounded-full px-3 py-2 text-sm font-bold ring-1 ring-primary/60 disabled:opacity-40">
                    {match.mise > 2 ? `Enjeu : ${match.mise} pts`
                      : <>Tout donner<span className="block text-[11px] font-semibold">
                          {match.tour < 3 ? "dès le tour 3" : "enjeu 2 → 4 pts"}
                        </span></>}
                  </button>
                  <button disabled={occupe || match.propositionIA}
                    onClick={valider}
                    className={`cc-bouton min-h-11 flex-1 rounded-full px-4 py-3 text-sm font-black disabled:opacity-40 ${
                      poses.length || !peutJouer
                        ? "bg-primary text-black"
                        : "ring-1 ring-primary/50"}`}>
                    {poses.length
                      ? `Terminer le tour (${poses.length} carte${poses.length > 1 ? "s" : ""} posée${poses.length > 1 ? "s" : ""}) ▶`
                      : peutJouer ? "Passer sans poser ▶"
                      : "Passer le tour ▶"}
                  </button>
                </footer>
              </>
            )}

            {match.fini && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-5">
                <section className="w-full max-w-sm rounded-[1.5rem] bg-surface p-6 text-center ring-1 ring-primary/50">
                  <h2 className="font-display text-3xl font-black text-primary-bright">
                    {match.resultat === "victoire" ? "Victoire !"
                      : match.resultat === "defaite" ? "Défaite"
                      : match.resultat === "nul" ? "Match nul"
                      : match.resultat === "adversaire-abandonne"
                        ? "Il abandonne !" : "Abandon"}
                  </h2>
                  <p className="mt-2 text-muted">{match.message}</p>
                  <p className="mt-1 font-bold">
                    {(match.gain ?? 0) > 0 ? "+" : ""}{match.gain} points
                    {" "}· total {match.totalPoints} pts
                  </p>
                  <div className="mt-4 flex flex-wrap justify-center gap-2">
                    <button onClick={jouer} disabled={occupe}
                      className="cc-bouton min-h-11 rounded-full bg-primary px-5 py-3 font-black text-black disabled:opacity-40">
                      Revanche
                    </button>
                    <button onClick={modifierDeck}
                      className="cc-bouton min-h-11 rounded-full px-5 py-3 font-bold ring-1 ring-primary/50">
                      Modifier le deck
                    </button>
                    <Link href="/"
                      className="cc-bouton min-h-11 rounded-full px-5 py-3 font-bold ring-1 ring-white/20">
                      🏠 Accueil
                    </Link>
                  </div>
                </section>
              </div>
            )}
          </section>
        )}

        {match?.propositionIA && !match.fini && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-5">
            <section className="w-full max-w-sm rounded-[1.5rem] bg-surface p-6 text-center ring-1 ring-primary/50">
              <h2 className="font-display text-2xl font-black text-primary-bright">
                Ton adversaire donne tout !
              </h2>
              <p className="mt-2 text-muted">
                Accepte pour jouer 4 points, ou abandonne et perds 2 points.
              </p>
              <div className="mt-4 flex gap-2">
                <button onClick={() => repondreProposition(true)}
                  disabled={occupe}
                  className="cc-bouton min-h-12 flex-1 rounded-full bg-primary px-4 py-3 font-black text-black disabled:opacity-40">
                  Accepter
                </button>
                <button onClick={() => repondreProposition(false)}
                  disabled={occupe}
                  className="cc-bouton min-h-12 flex-1 rounded-full px-4 py-3 font-bold ring-1 ring-white/25 disabled:opacity-40">
                  Abandonner
                </button>
              </div>
            </section>
          </div>
        )}
      </main>
    </>
  );
}

const COULEURS_ZONE = ["#5aa9ff", "#5fd38a", "#ff7a5c"];
const ICONES_ZONE = ["🛡️", "⚽", "🎯"];
const nomNiveau = (carte: CarteCoup) =>
  NIVEAUX_CARTES[Math.max(1, Math.min(8, carte.niveauCarte)) - 1].nom;
// Conditions expliquées en français simple (mêmes effets, libellés
// pédagogiques seulement).
const DESCRIPTIONS_SIMPLES: Record<string, string> = {
  "Derby": "si tu poses ici deux joueurs du même pays, chacun gagne +3 de force.",
  "Pluie": "les attaquants posés ici perdent 2 de force.",
  "Soir européen": "les Stars, Icônes et Légendes posées ici gagnent +3 de force.",
  "Jeunes pousses": "les joueurs Effectif posés ici gagnent +3 de force.",
  "Terrain lourd": "3 cartes maximum par joueur dans cette zone.",
  "Public en feu": "la première carte posée ici gagne +4 de force.",
  "Jeu de couloirs": "les milieux posés ici gagnent +3 de force.",
};
const descriptionSimple = (nom: string, repli: string) =>
  DESCRIPTIONS_SIMPLES[nom] ?? repli;
const COULEURS_STATUT: Record<CarteCoup["statut"], string> = {
  effectif: "#8d7b5a", confirme: "#c9ced8", star: "#e7c25c",
  icone: "#b277ff", legende: "#ff5d73",
};
const BONNE_POSTE: Record<PosteCode, number> = { G: 0, D: 0, M: 1, A: 2 };
const ABREVIATIONS: Record<PosteCode, string> = {
  G: "GB", D: "DÉF", M: "MIL", A: "ATT",
};
function ChipCoup({ carte, puissance, nouvelle = false, enAttente = false,
  onReprendre }: {
  carte: CarteCoup; puissance: number; nouvelle?: boolean;
  enAttente?: boolean; onReprendre?: () => void;
}) {
  const contenu = (
    <>
      <em className="text-[10px] font-black not-italic"
        title={`${LIBELLES_POSTE_CODE[carte.posteCode]} · ${STATUTS_COUP[carte.statut].libelle} · niveau ${nomNiveau(carte)}`}
        style={{ color: COULEURS_ZONE[BONNE_POSTE[carte.posteCode]] }}>
        {ABREVIATIONS[carte.posteCode]}
      </em>
      <b className="min-w-0 flex-1 truncate text-left text-xs">
        {carte.joueur}
        <span className="block truncate text-[10px] font-bold text-amber-200">
          ★{carte.niveauCarte} {nomNiveau(carte)}
        </span>
      </b>
      <u className="text-base font-black text-primary-bright no-underline"
        title="Force dans cette zone">
        {puissance}
      </u>
    </>
  );
  const classes = `flex min-h-[32px] flex-[0_1_38px] items-center gap-1 overflow-hidden whitespace-nowrap rounded-[7px] bg-[#171309] px-[5px] py-0.5 ${
    nouvelle ? "cc-apparition" : ""}`;
  const style = { border: `1.5px ${enAttente ? "dashed" : "solid"} ${
    COULEURS_STATUT[carte.statut]}` };
  return enAttente ? (
    <button type="button" onClick={e => { e.stopPropagation(); onReprendre?.(); }}
      aria-label={`Reprendre ${carte.joueur}`} className={classes} style={style}>
      {contenu}
    </button>
  ) : (
    <div className={classes} style={style}>{contenu}</div>
  );
}

function MiniCarte({ carte }: { carte: CarteCoup }) {
  return (
    <CarteNiveau joueur={carte.joueur} club={carte.club}
      niveau={carte.niveauCarte} numero={carte.numeroMaillot}
      poste={carte.poste} nationalite={carte.pays}
      portrait={carte.photo} carteId={carte.carteId} />
  );
}

function ChoixCarte({ collection, poste, selection, recherche,
  setRecherche, onChoisir }: {
  collection: CarteCoup[]; poste: PosteCode; selection: string[];
  recherche: string; setRecherche: (s: string) => void;
  onChoisir: (id: string) => void;
}) {
  const q = recherche.normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
  const candidats = collection.filter(c => c.posteCode === poste)
    .filter(c => !q || c.joueur.normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "").toLowerCase().includes(q)
      || c.club.toLowerCase().includes(q))
    .sort((a, b) => puissanceBase(b) - puissanceBase(a));
  return (
    <section className="cc-bloc mt-4 rounded-[1.5rem] bg-surface p-4 ring-1 ring-primary/30">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-display text-lg font-black">
          Choisir un {LIBELLES_POSTE_CODE[poste].toLowerCase()}
        </h3>
        <input value={recherche} onChange={e => setRecherche(e.target.value)}
          placeholder="Rechercher…" aria-label="Rechercher une carte"
          className="min-h-11 w-40 rounded-full bg-black/40 px-3 text-sm ring-1 ring-white/15" />
      </div>
      <div className="mt-3 grid max-h-80 gap-2 overflow-y-auto sm:grid-cols-2">
        {candidats.map(carte => (
          <button key={carte.carteId} onClick={() => onChoisir(carte.carteId)}
            className={`flex min-h-11 items-center gap-3 rounded-2xl p-2 text-left ring-1 transition ${
              selection.includes(carte.carteId)
                ? "bg-primary/15 ring-primary"
                : "ring-white/10 hover:ring-primary/50"}`}>
            <span className="w-10 shrink-0"><MiniCarte carte={carte} /></span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-bold">{carte.joueur}</span>
              <span className="block truncate text-xs text-muted">
                {carte.club} · {STATUTS_COUP[carte.statut].libelle}
                {selection.includes(carte.carteId) ? " · dans le deck" : ""}
              </span>
              <span className="block truncate text-xs text-amber-200">
                {"★".repeat(Math.min(8, carte.niveauCarte))}{" "}
                Niveau {carte.niveauCarte} · {nomNiveau(carte)}
              </span>
            </span>
            <span className="shrink-0 text-right text-xs font-black">
              <span className="block text-sky-300">
                ⚡{coutCoup(carte)} coût</span>
              <span className="block text-primary-bright">
                💪{puissanceBase(carte)} force
              </span>
            </span>
          </button>
        ))}
        {!candidats.length && (
          <p className="text-sm text-muted">Aucune carte à ce poste.</p>
        )}
      </div>
    </section>
  );
}

// --- Démo locale (données fictives du prototype) ---------------------------
interface DemoInterne {
  tour: number; conditions: string[]; mise: number; donne: boolean;
  iaDonne: boolean; propositionIA: boolean; fini: boolean;
  resultat: string | null; gain: number | null; message: string | null;
  moi: { deck: CarteCoup[]; main: CarteCoup[]; zones: CarteCoup[][] };
  ia: { deck: CarteCoup[]; main: CarteCoup[]; zones: CarteCoup[][] };
  dernieresPoses: string[]; totalPoints: number; vue: MatchVue;
}
const NOMS_DEMO = ["Aubert", "Benali", "Costa", "Diallo", "Evrard",
  "Ferreira", "Garnier", "Haddad", "Ivanov", "Jensen", "Kouassi",
  "Lambert", "Moreau", "Novak", "Okafor", "Pereira", "Quentin", "Rossi",
  "Silva", "Traoré", "Urbain", "Vidal"];
const PLAN_DEMO: [PosteCode, CarteCoup["statut"]][] = [
  ["G", "confirme"], ["D", "effectif"], ["D", "effectif"], ["D", "star"],
  ["M", "effectif"], ["M", "confirme"], ["M", "star"], ["M", "effectif"],
  ["A", "confirme"], ["A", "icone"], ["A", "legende"]];
const CLUBS_DEMO = ["Nord FC", "AS Port", "Union Sud", "RC Vallée"];
const PAYS_DEMO = ["France", "Brésil", "Sénégal", "Italie"];
function deckDemo(decalage: number): CarteCoup[] {
  return PLAN_DEMO.map(([posteCode, statut], i) => ({
    carteId: `demo-${decalage + i}`, joueur: NOMS_DEMO[decalage + i],
    club: CLUBS_DEMO[(decalage + i) % 4], pays: PAYS_DEMO[(decalage + i * 3) % 4],
    poste: LIBELLES_POSTE_CODE[posteCode], posteCode, statut,
    niveauCarte: 1 + ((decalage + i * 3) % 8), album: "demo",
    numeroMaillot: i + 1,
  }));
}
function etatVide(): EtatVue {
  return { connecte: false, collection: [],
    comptePostes: { G: 0, D: 0, M: 0, A: 0 }, deckEnregistre: null,
    suggestion: [], totalPoints: 0, match: null };
}
function etatDemo(): EtatVue {
  const collection = [...deckDemo(0), ...deckDemo(11).map(c => ({
    ...c, carteId: `demo-alt-${c.carteId}`,
  }))];
  const comptePostes = { G: 0, D: 0, M: 0, A: 0 } as Record<PosteCode, number>;
  collection.forEach(c => comptePostes[c.posteCode]++);
  return { connecte: true, collection, comptePostes,
    deckEnregistre: deckDemo(0).map(c => c.carteId),
    suggestion: deckDemo(0).map(c => c.carteId), totalPoints: 0, match: null };
}
function vueDemo(d: DemoInterne): MatchVue {
  const bilan = bilanCoup(d.moi.zones, d.ia.zones, d.conditions, d.tour);
  return {
    id: "demo", tour: Math.min(d.tour, 6), energie: d.tour, mise: d.mise,
    donne: d.donne, propositionIA: d.propositionIA, fini: d.fini,
    resultat: d.resultat, gain: d.gain, message: d.message,
    main: d.moi.main, deckRestant: d.moi.deck.length,
    mainAdversaire: d.ia.main.length,
    zones: [0, 1, 2].map(i => {
      const condition = conditionVisible(d.conditions, i, d.tour);
      const [a, b] = puissancesCoup(d.moi.zones[i], d.ia.zones[i], i, condition);
      return { zone: i,
        condition: condition ? { nom: condition.nom,
          description: condition.description, max: condition.max ?? 4 } : null,
        max: maxCartesZone(d.conditions, i, d.tour),
        moi: d.moi.zones[i].map((carte, j) => ({ carte, puissance: a[j] })),
        adversaire: d.ia.zones[i].map((carte, j) =>
          ({ carte, puissance: b[j] })),
        totalMoi: bilan.totauxZones[i].moi,
        totalAdversaire: bilan.totauxZones[i].adversaire };
    }),
    zonesGagneesMoi: bilan.zonesMoi,
    zonesGagneesAdversaire: bilan.zonesAdversaire,
    totalMoi: bilan.totalMoi, totalAdversaire: bilan.totalAdversaire,
    dernieresPoses: d.dernieresPoses, totalPoints: d.totalPoints,
  };
}
function creerDemo(deck: CarteCoup[]): DemoInterne {
  const moi = mainDepart(melanger(deck));
  const ia = mainDepart(melanger(deckDemo(11)));
  const d = {
    tour: 1, conditions: melanger(CONDITIONS_COUP).slice(0, 3).map(c => c.id),
    mise: 2, donne: false, iaDonne: false, propositionIA: false,
    fini: false, resultat: null, gain: null, message: null,
    moi: { deck: moi.deck, main: moi.main, zones: [[], [], []] },
    ia: { deck: ia.deck, main: ia.main, zones: [[], [], []] },
    dernieresPoses: [], totalPoints: 0, vue: null as unknown as MatchVue,
  } as DemoInterne;
  d.vue = vueDemo(d);
  return d;
}
function terminerDemo(d: DemoInterne, gain: number, resultat: string,
  message: string) {
  d.fini = true; d.gain = gain; d.resultat = resultat; d.message = message;
  d.propositionIA = false;
  d.totalPoints = Math.max(0, d.totalPoints + gain);
  d.vue = vueDemo(d);
  return d.vue;
}
function validerDemo(ref: React.RefObject<DemoInterne | null>,
  poses: Pose[]): MatchVue {
  const d = ref.current!;
  const posesIA = joueOrdinateurCoup({ tour: d.tour, mainIA: d.ia.main,
    zonesIA: d.ia.zones, zonesMoi: d.moi.zones, conditions: d.conditions });
  for (const { carte, zone } of poses) {
    d.moi.zones[zone].push(carte);
    d.moi.main.splice(d.moi.main.findIndex(
      c => c.carteId === carte.carteId), 1);
  }
  d.dernieresPoses = [...poses, ...posesIA].map(p => p.carte.carteId);
  if (d.tour === 6) {
    const b = bilanCoup(d.moi.zones, d.ia.zones, d.conditions, 7);
    return terminerDemo(d, b.resultat * d.mise,
      b.resultat > 0 ? "victoire" : b.resultat < 0 ? "defaite" : "nul",
      `Zones : ${b.zonesMoi} - ${b.zonesAdversaire} · puissance `
      + `${b.totalMoi} - ${b.totalAdversaire}`);
  }
  d.tour++;
  for (const p of [d.moi, d.ia])
    if (p.deck.length && p.main.length < 7) p.main.push(p.deck.shift()!);
  const b = bilanCoup(d.moi.zones, d.ia.zones, d.conditions, d.tour);
  if (!d.iaDonne && !d.donne && d.tour >= 4 && b.resultat < 0
    && b.zonesAdversaire >= 2 && Math.random() < 0.6) {
    d.iaDonne = true; d.propositionIA = true;
  }
  d.vue = vueDemo(d);
  return d.vue;
}
function toutDonnerDemo(ref: React.RefObject<DemoInterne | null>): MatchVue {
  const d = ref.current!;
  d.donne = true;
  const b = bilanCoup(d.moi.zones, d.ia.zones, d.conditions, d.tour);
  if ((b.resultat > 0 && Math.random() < 0.65)
    || (b.resultat === 0 && Math.random() < 0.25))
    return terminerDemo(d, d.mise, "adversaire-abandonne",
      "Ton adversaire ne suit pas.");
  d.mise = 4; d.message = "Il suit ! La partie vaut maintenant 4 points.";
  d.vue = vueDemo(d);
  return d.vue;
}
function propositionDemo(ref: React.RefObject<DemoInterne | null>,
  accepter: boolean): MatchVue {
  const d = ref.current!;
  d.propositionIA = false;
  if (accepter) {
    d.mise = 4; d.message = "Tu suis : la partie vaut 4 points.";
    d.vue = vueDemo(d);
    return d.vue;
  }
  return terminerDemo(d, -2, "abandon", "Tu limites la casse.");
}
