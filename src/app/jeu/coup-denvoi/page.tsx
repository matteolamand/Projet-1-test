"use client";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Nav from "@/components/Nav";
import FeuilleInfo from "@/components/FeuilleInfo";
import IconeJeu from "@/components/IconesJeu";
import CarteNiveau from "@/components/CarteNiveau";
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
        // Un premier tour joué pour montrer la révélation en capture.
        validerDemo(demoRef, []);
        setMatch(demoRef.current.vue);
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
    } catch (e) { setErreur(e instanceof Error ? e.message : "Erreur."); }
    finally { setOccupe(false); }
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
    : carteChoisie ? `② Touche une zone pour poser ${carteChoisie.joueur}`
    : peutJouer ? `① Choisis une carte · ⚡ ${energieRestante} énergie`
    : poses.length ? "③ Appuie sur « Fin du tour »"
    : `Aucune carte assez peu chère : passe ce tour (⚡ ${energieRestante})`;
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
              6 tours, 3 zones à gagner : pose tes cartes cachées,
              l&apos;ordinateur révèle en même temps.
            </p>
          </div>
          <FeuilleInfo titre="Règles de « Coup d'envoi »"
            libelle="Règles de Coup d'envoi">
            <p>Deck de <strong>11 cartes</strong> de ta collection :
              1 gardien, 3 défenseurs, 4 milieux, 3 attaquants.
              <strong> 6 tours</strong>, 3 zones (défense, milieu, attaque),
              il faut en gagner <strong>2</strong> ; à égalité de zones,
              le total de puissance départage.</p>
            <p>Énergie égale au numéro du tour, non reportée.
              Coût / puissance : Effectif 1/2, Confirmé 2/4, Star 4/8,
              Icône 5/11, Légende 6/14, bonus de niveau +0 à +3.
              Les deux joueurs posent en même temps, cartes cachées,
              puis révélation. 4 cartes maximum par joueur et par zone.</p>
            <p>Mauvais poste <strong>-3</strong>, collectif +1 par coéquipier
              du même club ou pays dans la zone (max +3), gardien +4 en
              défense, milieu +1 aux autres, deux défenseurs +2,
              attaquant +3 si sa zone est menée. Une condition de match
              par zone, révélée tour par tour.</p>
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
                      <span className="mt-1 block truncate text-[11px] font-bold">
                        {deck[i]?.joueur ?? "Choisir"}
                      </span>
                      {deck[i] && (
                        <span className="block text-[11px] text-primary-bright">
                          ⚡{coutCoup(deck[i])} · puissance {puissanceBase(deck[i])}
                        </span>
                      )}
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
                {match.totalPoints} pts
                {!match.fini && (
                  <button onClick={abandonner} aria-label="Abandonner la partie"
                    className="flex h-7 w-7 items-center justify-center rounded-full ring-1 ring-white/20">
                    ✕
                  </button>
                )}
              </span>
            </header>
            <p className="shrink-0 rounded-[10px] bg-primary/15 px-2 py-[7px] text-center text-sm font-bold ring-1 ring-primary/35">
              {consigne}
            </p>
            {match.message && !match.fini && !texteRevelation && (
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
                const gain = peutPoser ? gainZone(zone) : null;
                const bonPoste = carteChoisie
                  && BONNE_POSTE[carteChoisie.posteCode] === zone;
                return (
                  <section key={zone} onClick={() => !occupe && toucherZone(zone)}
                    className={`flex min-h-0 flex-col overflow-hidden rounded-[14px] bg-white/[0.04] p-[5px] text-center ring-1 transition ${
                      peutPoser ? "cursor-pointer ring-2 ring-primary shadow-[inset_0_0_14px_rgba(231,194,92,0.4)]"
                        : "ring-white/10"}`}
                    style={{ borderTop: `4px solid ${COULEURS_ZONE[zone]}` }}>
                    <h2 className="text-xs font-black uppercase tracking-wider"
                      style={{ color: COULEURS_ZONE[zone] }}>
                      {ZONES_COUP[zone]}
                    </h2>
                    <p className="h-[26px] overflow-hidden text-[10px] leading-[13px] text-muted">
                      {z.condition
                        ? <><strong className="text-cream">{z.condition.nom}</strong>
                            {" · "}{z.condition.description}</>
                        : "Condition mystère"}
                    </p>
                    <div className="flex min-h-0 flex-1 flex-col justify-end gap-[3px] overflow-hidden">
                      {adverses.map((carte, j) => (
                        <ChipCoup key={carte.carteId} carte={carte}
                          puissance={valeurs[1][j]}
                          nouvelle={match.dernieresPoses.includes(carte.carteId)} />
                      ))}
                    </div>
                    <div className="my-[5px] shrink-0 border-y border-white/10 py-[3px] font-display text-xl font-black leading-[1.15]">
                      <div className={totalAdv > totalMoi ? "text-primary-bright" : ""}>
                        <small className="text-[10px] font-semibold text-muted">ADV </small>
                        {totalAdv}
                      </div>
                      <div className={totalMoi > totalAdv ? "text-primary-bright" : ""}>
                        <small className="text-[10px] font-semibold text-muted">TOI </small>
                        {totalMoi}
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
                    {gain !== null && (
                      <div className={`mt-[3px] shrink-0 rounded-lg px-0.5 py-1.5 text-xs font-black ${
                        bonPoste ? "bg-primary text-black"
                          : "bg-[#5b2a22] text-[#ffd9cf]"}`}>
                        Poser ici : +{gain}
                        {!bonPoste && <><br />mauvais poste</>}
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
                        className={`relative h-[88px] w-[78px] shrink-0 rounded-[10px] bg-gradient-to-br from-[#2b2411] to-[#0c0b0e] p-1 text-center ring-2 transition ${
                          carteSel === carte.carteId
                            ? "-translate-y-[3px] ring-primary shadow-[0_0_18px_rgba(201,151,34,0.8)]"
                            : "ring-white/15"} ${!jouable ? "opacity-35" : ""}`}
                        style={{ borderColor: COULEURS_STATUT[carte.statut] }}>
                        <span className="absolute left-[3px] top-[3px] flex h-[19px] w-[19px] items-center justify-center rounded-full bg-[#2e7fc0] text-xs font-black text-white">
                          {coutCoup(carte)}
                        </span>
                        <span className="absolute right-[5px] top-[3px] text-[19px] font-black leading-none text-primary-bright">
                          {puissanceBase(carte)}
                        </span>
                        <span className="mt-[25px] block truncate text-xs font-bold">
                          {carte.joueur}
                        </span>
                        <span className="mt-0.5 block text-[10px] font-black"
                          style={{ color: COULEURS_ZONE[BONNE_POSTE[carte.posteCode]] }}>
                          {LIBELLES_POSTE_CODE[carte.posteCode]}
                        </span>
                        <span className="block truncate text-[10px] text-muted">
                          {carte.pays}
                        </span>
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
                    className="cc-bouton min-h-11 flex-[0.55] rounded-full px-3 py-3 text-sm font-bold ring-1 ring-primary/60 disabled:opacity-40">
                    {match.mise > 2 ? `Enjeu : ${match.mise} pts` : "Tout donner ×2"}
                  </button>
                  <button disabled={occupe || match.propositionIA}
                    onClick={valider}
                    className={`cc-bouton min-h-11 flex-1 rounded-full px-4 py-3 text-sm font-black disabled:opacity-40 ${
                      poses.length || !peutJouer
                        ? "bg-primary text-black"
                        : "ring-1 ring-primary/50"}`}>
                    {poses.length ? "Fin du tour ▶" : "Passer le tour ▶"}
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
      <em className="text-[9px] font-black not-italic"
        style={{ color: COULEURS_ZONE[BONNE_POSTE[carte.posteCode]] }}>
        {ABREVIATIONS[carte.posteCode]}
      </em>
      <b className="min-w-0 flex-1 truncate text-left text-[11px]">
        {carte.joueur}
      </b>
      <u className="text-sm font-black text-primary-bright no-underline">
        {puissance}
      </u>
    </>
  );
  const classes = `flex min-h-[22px] flex-[0_1_30px] items-center gap-1 overflow-hidden whitespace-nowrap rounded-[7px] bg-[#171309] px-[5px] ${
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
                {" "}· niveau {carte.niveauCarte}
                {selection.includes(carte.carteId) ? " · dans le deck" : ""}
              </span>
            </span>
            <span className="text-right text-xs font-black">
              <span className="block text-sky-300">⚡{coutCoup(carte)}</span>
              <span className="block text-primary-bright">
                {puissanceBase(carte)}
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
