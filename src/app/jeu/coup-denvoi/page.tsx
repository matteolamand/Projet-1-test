"use client";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Nav from "@/components/Nav";
import FeuilleInfo from "@/components/FeuilleInfo";
import IconeJeu from "@/components/IconesJeu";
import CarteNiveau from "@/components/CarteNiveau";
import { NIVEAUX_CARTES } from "@/lib/config-jeu";
import { FORMATIONS, famillePoste, type FormationId } from "@/lib/ballon";
import {
  COMPOSITION_BANC, LIBELLES_POSTE_CODE, STATUTS_COUP, TACTIQUES,
  ZONES_COUP, choisirAvantageCoup, choisirTactiqueCoup, collectifCarte,
  collectifTotal, coutCoup, creerMatchCoup, definitionAction,
  detailForce, divisionValeur, forceBase, jouerTempsCoup, liensEquipe,
  nomNormalise, preparerEquipe, repondreQuestionCoup, suggererEquipe,
  totalZone, valeurEquipe, vueMatchCoup,
  type CarteCoup, type CoachCoup, type CiblePose,
  type DefinitionAction, type EquipeCoup, type MatchCoupEtat,
  type PosteCode, type VueMatchCoup,
} from "@/lib/coup-denvoi";

// « Coup d'envoi » nouveau concept (Matteo, 2027-01-01) : équipe
// 11 titulaires + 8 remplaçants en vraies cartes, collectif façon FC
// (losanges + traits), 8 temps, main de 4 cartes à coût d'énergie,
// questions communes et cartes mystère. Serveur autoritaire en
// connecté ; ?demo=1 = vraies cartes du catalogue, partie locale.

interface EtatVue {
  connecte: boolean; demo?: boolean;
  collection: CarteCoup[]; coachs: CoachCoup[];
  equipe: EquipeCoup | null; adversaire?: EquipeCoup;
  equipeEnregistree?: boolean; totalPoints: number;
  match: (VueMatchCoup & { id?: string }) | null;
}
type Slot = { type: "titulaire" | "banc"; index: number };
interface Pose { carte: CarteCoup; zone: number }

const nomNiveau = (c: CarteCoup) =>
  NIVEAUX_CARTES[Math.max(1, Math.min(8, c.niveauCarte)) - 1].nom;
const COULEURS_ZONE = ["#5aa9ff", "#5fd38a", "#ff7a5c"];
const ICONES_ZONE = ["🛡️", "⚽", "🎯"];
const SECTEUR: Record<PosteCode, number> = { G: 0, D: 0, M: 1, A: 2 };

export default function CoupDenvoi() {
  const [demo, setDemo] = useState(false);
  const [etat, setEtat] = useState<EtatVue | null>(null);
  const [formation, setFormation] = useState<FormationId>("4-3-3");
  const [titulaireIds, setTitulaireIds] = useState<string[]>([]);
  const [bancIds, setBancIds] = useState<string[]>([]);
  const [leaders, setLeaders] = useState<string[]>([]);
  const [coachId, setCoachId] = useState<string | null>(null);
  const [coachChoix, setCoachChoix] = useState<"pays" | "championnat">(
    "championnat");
  const [slot, setSlot] = useState<Slot | null>(null);
  const [pickerOuvert, setPickerOuvert] = useState(false);
  const [recherche, setRecherche] = useState("");
  const [match, setMatch] = useState<VueMatchCoup | null>(null);
  const [carteSel, setCarteSel] = useState<string | null>(null);
  const [poses, setPoses] = useState<Pose[]>([]);
  const [actionSel, setActionSel] = useState<string | null>(null);
  const [cibleAction, setCibleAction] = useState<CiblePose>({});
  const [entreeBancId, setEntreeBancId] = useState<string | null>(null);
  const [erreur, setErreur] = useState("");
  const [occupe, setOccupe] = useState(false);
  const [guide, setGuide] = useState(false);
  const [masquees, setMasquees] = useState<string[]>([]);
  const [texteRevelation, setTexteRevelation] = useState("");
  const [secondes, setSecondes] = useState(12);
  const demoRef = useRef<MatchCoupEtat | null>(null);
  const reponduRef = useRef<string>("");

  const appliquerEquipe = useCallback((e: EquipeCoup) => {
    setFormation(e.formation);
    setTitulaireIds(e.titulaires.map(c => c.carteId));
    setBancIds(e.remplacants.map(c => c.carteId));
    setLeaders(e.leaders);
    setCoachId(e.coach?.carteId ?? null);
    setCoachChoix(e.coachChoix ?? "championnat");
  }, []);

  const charger = useCallback(async () => {
    const params = new URLSearchParams(window.location.search);
    const estDemo = params.get("demo") === "1";
    setDemo(estDemo);
    try {
      const r = await fetch(estDemo
        ? "/api/jeu/coup-denvoi?demo=1" : "/api/jeu/coup-denvoi");
      const d = await r.json() as EtatVue;
      if (!d.connecte) { setEtat({ ...d, collection: [], coachs: [],
        equipe: null, totalPoints: 0, match: null }); return; }
      setEtat(d);
      if (d.equipe) appliquerEquipe(d.equipe);
      if (d.match && !d.match.fini) setMatch(d.match);
      if (estDemo && d.equipe) {
        const ecran = params.get("ecran");
        if (ecran === "collectif") setSlot({ type: "titulaire", index: 2 });
        if (ecran && ["match", "question", "mystere", "actions"]
          .includes(ecran)) {
          const interne = creerMatchCoup(d.equipe,
            d.adversaire ?? d.equipe, rngDemo);
          demoRef.current = interne;
          if (ecran !== "match") {
            jouerTempsCoup(interne, { poses: [] }, d.collection, rngDemo);
            if (ecran !== "question" && interne.question) {
              interne.question.justeIa = false;
              repondreQuestionCoup(interne,
                interne.question.generee.bonne, Date.now(), rngDemo);
              if (ecran === "actions" && interne.choixAvantage) {
                choisirAvantageCoup(interne, "renforcer",
                  interne.choixAvantage.renforcer[0]);
              }
            }
          }
          setMatch(vueMatchCoup(interne, 0));
          setGuide(ecran === "match");
          if (ecran === "actions" && interne.moi.actions[0])
            setActionSel(interne.moi.actions[0].uid);
        }
      }
    } catch { setErreur("Impossible de charger le jeu."); }
  }, [appliquerEquipe]);
  useEffect(() => {
    const t = setTimeout(() => { void charger(); }, 0);
    return () => clearTimeout(t);
  }, [charger]);
  useEffect(() => {
    if (!match) return;
    const avant = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = avant; };
  }, [match]);

  const collection = useMemo(() => etat?.collection ?? [], [etat]);
  const parId = useMemo(() => new Map(collection.map(c => [c.carteId, c])),
    [collection]);
  const equipe: EquipeCoup | null = useMemo(() => {
    const titulaires = titulaireIds.map(id => parId.get(id))
      .filter(Boolean) as CarteCoup[];
    const remplacants = bancIds.map(id => parId.get(id))
      .filter(Boolean) as CarteCoup[];
    if (titulaires.length !== 11 || remplacants.length !== 8) return null;
    return preparerEquipe({ formation, titulaires, remplacants, leaders,
      coach: etat?.coachs.find(c => c.carteId === coachId) ?? null,
      coachChoix });
  }, [titulaireIds, bancIds, leaders, formation, coachId, coachChoix,
    parId, etat]);
  const nomsEquipe = useMemo(() => new Set(
    [...titulaireIds, ...bancIds].map(id =>
      nomNormalise(parId.get(id)?.joueur ?? ""))), [titulaireIds, bancIds, parId]);

  async function actionApi(nom: string, corps: object = {}) {
    const r = await fetch("/api/jeu/coup-denvoi", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: nom, ...corps }),
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.erreur ?? "Erreur serveur.");
    return d;
  }
  function majDemo() {
    if (demoRef.current) setMatch(vueMatchCoup(demoRef.current, 0));
  }
  async function jouer() {
    if (!equipe) return;
    setErreur(""); setOccupe(true);
    try {
      if (demo) {
        let adversaire = etat?.adversaire;
        const noms = new Set([...equipe.titulaires, ...equipe.remplacants]
          .map(c => nomNormalise(c.joueur)));
        if (!adversaire || [...adversaire.titulaires,
          ...adversaire.remplacants].some(c =>
            noms.has(nomNormalise(c.joueur)))) {
          adversaire = suggererEquipe(collection.filter(c =>
            !noms.has(nomNormalise(c.joueur))), formation) ?? equipe;
        }
        demoRef.current = creerMatchCoup(equipe, adversaire);
        majDemo();
      } else {
        await actionApi("equipe", { equipe: {
          formation, titulaireIds, remplacantIds: bancIds, leaders,
          coachId, coachChoix } });
        const d = await actionApi("demarrer");
        setMatch(d.match);
      }
      setPoses([]); setCarteSel(null); setActionSel(null);
      setCibleAction({}); setEntreeBancId(null);
      setGuide(localStorage.getItem("coup-denvoi-nouveau-guide") !== "1");
    } catch (e) { setErreur(e instanceof Error ? e.message : "Erreur."); }
    finally { setOccupe(false); }
  }
  function fermerGuide() {
    localStorage.setItem("coup-denvoi-nouveau-guide", "1");
    setGuide(false);
  }

  // --- Match : dérivés -------------------------------------------------------
  const carteEntree = match && entreeBancId
    ? match.banc.find(c => c.carteId === entreeBancId) ?? null : null;
  const mainVisible = match
    ? [...match.main, ...(carteEntree ? [carteEntree] : [])]
      .filter(c => !poses.some(p => p.carte.carteId === c.carteId))
    : [];
  const actionChoisie = match?.actions.find(a => a.uid === actionSel) ?? null;
  const defAction = actionChoisie
    ? definitionAction(actionChoisie.defId) : null;
  const coutPose = (carte: CarteCoup, index: number) => {
    if (!match) return coutCoup(carte);
    let cout = coutCoup(carte);
    if (index === 0 && match.fatigue) cout += 1;
    if (index === 0 && match.tactique === "pressing" && match.temps >= 5)
      cout += 1;
    if (match.tactique === "super-sub" && match.temps >= 5
      && match.equipe.remplacants.some(c => c.carteId === carte.carteId))
      cout = Math.max(0, cout - 1);
    return cout;
  };
  const energieDepensee = poses.reduce((s, p, i) => s + coutPose(p.carte, i), 0)
    + (defAction?.cout ?? 0);
  const budget = (match?.energie ?? 0)
    + (defAction?.id === "second-souffle" ? 2 : 0);
  const energieRestante = budget - energieDepensee;
  const carteChoisie = mainVisible.find(c => c.carteId === carteSel) ?? null;

  const pseudoEtat = useMemo(() => {
    if (!match) return null;
    const entrees = (cote: "moi" | "adversaire") => match.zones.map(z =>
      z[cote].map(e => ({ carte: e.carte, zone: z.zone,
        temps: e.temps, malus: 0 })));
    return {
      temps: match.temps,
      moi: { equipe: match.equipe, tactique: match.tactique ?? undefined },
      ia: { equipe: match.equipe, tactique: match.tactiqueIa ?? undefined },
      zonesMoi: entrees("moi"), zonesIa: entrees("adversaire"),
      effets: [],
    } as unknown as MatchCoupEtat;
  }, [match]);
  function gainZone(zone: number) {
    if (!match || !carteChoisie || !pseudoEtat) return null;
    const pendantes = poses.filter(p => p.zone === zone)
      .map(p => ({ carte: p.carte, zone, temps: match.temps, malus: 0 }));
    const avant = totalZone(pseudoEtat, "moi", zone, pendantes);
    const apres = totalZone(pseudoEtat, "moi", zone,
      [...pendantes, { carte: carteChoisie, zone,
        temps: match.temps, malus: 0 }]);
    const detail = detailForce(pseudoEtat, "moi", carteChoisie, zone,
      [...pseudoEtat.zonesMoi[zone], ...pendantes]);
    return { gain: apres - avant, avant, apres,
      adversaire: match.zones[zone].totalAdversaire, detail,
      libre: match.zones[zone].moi.length + pendantes.length < 4 };
  }
  const analyses = match && carteChoisie
    ? [0, 1, 2].map(z => ({ zone: z, ...gainZone(z)! })) : [];
  const zoneConseillee = analyses.filter(a => a.libre)
    .sort((a, b) => b.gain - a.gain
      || Number(SECTEUR[carteChoisie!.posteCode] === b.zone)
        - Number(SECTEUR[carteChoisie!.posteCode] === a.zone))[0]?.zone
    ?? null;

  function toucherZone(zone: number) {
    if (!match || match.phase !== "pose" || occupe) return;
    if (defAction?.cible === "zone") {
      setCibleAction({ zone }); return;
    }
    if (defAction?.cible === "carte-mienne" && cibleAction.carteId) {
      setCibleAction({ ...cibleAction, zone }); return;
    }
    if (carteChoisie) {
      const cout = coutPose(carteChoisie, poses.length);
      if (cout > energieRestante) {
        setErreur(`Pas assez d'énergie : ${carteChoisie.joueur} coûte ⚡${cout}, il te reste ⚡${energieRestante}.`);
        return;
      }
      if (match.zones[zone].moi.length
        + poses.filter(p => p.zone === zone).length >= 4) return;
      setErreur("");
      setPoses([...poses, { carte: carteChoisie, zone }]);
      setCarteSel(null);
    }
  }
  async function valider() {
    if (!match || occupe) return;
    if (defAction && defAction.cible !== "aucune"
      && !cibleAction.zone && cibleAction.zone !== 0
      && !cibleAction.carteId && !cibleAction.bancId) {
      setErreur(`Choisis la cible de « ${defAction.nom} ».`);
      return;
    }
    setErreur(""); setOccupe(true);
    const avantAdv = new Set(match.zones.flatMap(z =>
      z.adversaire.map(x => x.carte.carteId)));
    try {
      let suivant: VueMatchCoup;
      const corps = {
        poses: poses.map(p => ({ carteId: p.carte.carteId, zone: p.zone })),
        actionPosee: actionSel
          ? { uid: actionSel, cible: cibleAction } : null,
        entreeBancId,
      };
      if (demo && demoRef.current) {
        jouerTempsCoup(demoRef.current, {
          poses: corps.poses,
          action: corps.actionPosee,
          entreeBancId,
        }, collection);
        suivant = vueMatchCoup(demoRef.current, 0);
      } else {
        const d = await actionApi("valider", corps);
        suivant = d.match;
      }
      const nouvelles = suivant.zones.flatMap(z => z.adversaire
        .filter(x => !avantAdv.has(x.carte.carteId))
        .map(x => ({ carte: x.carte, zone: z.zone })));
      setPoses([]); setCarteSel(null); setActionSel(null);
      setCibleAction({}); setEntreeBancId(null);
      setMasquees(nouvelles.map(x => x.carte.carteId));
      setMatch(suivant);
      setTexteRevelation("Révélation…");
      await new Promise(r => setTimeout(r, 450));
      for (const x of nouvelles) {
        setTexteRevelation(`L'ordinateur pose ${x.carte.joueur} en ${
          ZONES_COUP[x.zone].toLowerCase()}`);
        setMasquees(m => m.filter(id => id !== x.carte.carteId));
        await new Promise(r => setTimeout(r, 750));
      }
      if (!nouvelles.length) {
        setTexteRevelation("L'ordinateur passe");
        await new Promise(r => setTimeout(r, 600));
      }
      setTexteRevelation("");
      if (guide) fermerGuide();
    } catch (e) { setErreur(e instanceof Error ? e.message : "Erreur."); }
    finally { setOccupe(false); setMasquees([]); setTexteRevelation(""); }
  }
  async function repondre(choix: number | null) {
    if (!match?.question || occupe) return;
    const cle = `${match.temps}-${match.question.debut}`;
    if (reponduRef.current === cle) return;
    reponduRef.current = cle;
    setOccupe(true); setErreur("");
    try {
      if (demo && demoRef.current) {
        repondreQuestionCoup(demoRef.current, choix, Date.now());
        majDemo();
      } else {
        const d = await actionApi("repondre", { choix });
        setMatch(d.match);
      }
    } catch (e) { setErreur(e instanceof Error ? e.message : "Erreur."); }
    finally { setOccupe(false); }
  }
  useEffect(() => {
    if (match?.phase !== "question" || !match.question) return;
    const debut = match.question.debut;
    const tick = () => {
      const reste = Math.max(0,
        12 - (Date.now() - debut) / 1000);
      setSecondes(Math.ceil(reste));
      if (reste <= 0) void repondre(null);
    };
    tick();
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [match?.phase, match?.question?.debut]);
  async function choisirAvantage(mode: "renforcer" | "gener", defId: string) {
    setOccupe(true); setErreur("");
    try {
      if (demo && demoRef.current) {
        choisirAvantageCoup(demoRef.current, mode, defId); majDemo();
      } else {
        const d = await actionApi("avantage", { mode, defId });
        setMatch(d.match);
      }
    } catch (e) { setErreur(e instanceof Error ? e.message : "Erreur."); }
    finally { setOccupe(false); }
  }
  async function choisirTactique(id: string) {
    setOccupe(true); setErreur("");
    try {
      if (demo && demoRef.current) {
        choisirTactiqueCoup(demoRef.current, id, collection); majDemo();
      } else {
        const d = await actionApi("tactique", { tactique: id });
        setMatch(d.match);
      }
    } catch (e) { setErreur(e instanceof Error ? e.message : "Erreur."); }
    finally { setOccupe(false); }
  }
  async function abandonner() {
    if (!demo) await actionApi("abandonner").catch(() => {});
    demoRef.current = null; setMatch(null); setPoses([]);
    void charger();
  }

  const etapeGuide = !guide || !match || match.fini ? 0
    : carteChoisie ? 2 : poses.length ? 3 : 1;
  const consigne = !match ? ""
    : texteRevelation ? texteRevelation
    : match.phase === "question" ? "Question commune : réponds vite et juste !"
    : match.phase === "avantage" ? "Choisis ton avantage"
    : match.phase === "tactique" ? "Mi-temps : choisis ta tactique"
    : match.fini ? "Coup de sifflet final"
    : carteChoisie ? `Pose ${carteChoisie.joueur} : touche la zone ★ conseillée`
    : defAction ? `« ${defAction.nom} » : choisis sa cible`
    : `À toi : choisis une carte · ⚡${energieRestante} restant`;

  return (
    <>
      {!match && <Nav />}
      <main className={match
        ? "mx-auto flex h-[100dvh] w-full max-w-[760px] flex-col overflow-hidden px-2 pb-2 pt-2"
        : "mx-auto w-full max-w-4xl flex-1 px-3 pb-28 pt-4 sm:px-6 lg:pb-10"}>
        {!match && (
          <div className="flex items-start justify-between gap-3 px-1">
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
                Compose ton équipe de <strong className="text-cream">
                11 titulaires + 8 remplaçants</strong>, puis gagne
                <strong className="text-cream"> 2 zones sur 3</strong> en
                8 temps. Tes joueurs sont tes cartes : chaque carte coûte
                de l&apos;énergie ⚡ et apporte de la force 💪.
              </p>
            </div>
            <FeuilleInfo titre="Règles de « Coup d'envoi »"
              libelle="Règles de Coup d'envoi">
              <p><strong>Équipe :</strong> 11 titulaires + 8 remplaçants
                (1 gardien, 2 défenseurs, 2 milieux, 2 attaquants,
                1 joker), 3 leaders, un coach en bonus. Le collectif
                ◆ façon FC compte club, pays et championnat dans tout
                le onze ; les traits montrent l&apos;entente des voisins.</p>
              <p><strong>Match :</strong> 8 temps, 3 zones, un but par
                zone contrôlée aux temps 4 et 8. Main de 4 cartes,
                énergie ⚡2 → ⚡9, report de 1 maximum. Poses cachées
                puis révélation. Remplaçants : 5 entrées maximum parmi
                les 8, aux temps 3 à 7.</p>
              <p><strong>Questions :</strong> aux temps 2, 5 et 7, même
                question pour les deux, 12 secondes. Le gagnant choisit
                entre renforcer son équipe (3 cartes mystère, en garder 1)
                ou gêner l&apos;adversaire (2 cartes de gêne, en choisir 1).</p>
              <p>Aucun argent réel, aucune carte de collection mise en jeu.</p>
            </FeuilleInfo>
          </div>
        )}
        {erreur && (
          <p className="mt-3 rounded-2xl bg-red-500/15 p-3 text-sm text-red-200 ring-1 ring-red-400/40">
            {erreur}
          </p>
        )}
        {!etat && <p className="mt-8 px-1 text-muted">Chargement…</p>}
        {etat && !etat.connecte && (
          <section className="cc-bloc mt-6 rounded-[1.5rem] bg-surface p-6 text-center ring-1 ring-white/10">
            <p className="font-display text-xl font-bold">Connecte-toi pour jouer</p>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted">
              « Coup d&apos;envoi » se joue avec les cartes de ta collection.
              En attendant, essaie la démo avec de vraies cartes.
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

        {etat?.connecte && !match && equipe && (
          <EcranEquipe equipe={equipe} collection={collection}
            coachs={etat.coachs} slot={slot} setSlot={s => {
              setSlot(s); setPickerOuvert(false);
            }}
            pickerOuvert={pickerOuvert} setPickerOuvert={setPickerOuvert}
            recherche={recherche} setRecherche={setRecherche}
            nomsEquipe={nomsEquipe}
            onFormation={f => setFormation(f)}
            onChoisir={(carte) => {
              const idsT = [...titulaireIds], idsB = [...bancIds];
              const actuel = slot!.type === "titulaire"
                ? idsT[slot!.index] : idsB[slot!.index];
              const iT = idsT.indexOf(carte.carteId);
              const iB = idsB.indexOf(carte.carteId);
              if (iT >= 0) idsT[iT] = actuel;
              if (iB >= 0) idsB[iB] = actuel;
              if (slot!.type === "titulaire") idsT[slot!.index] = carte.carteId;
              else idsB[slot!.index] = carte.carteId;
              setTitulaireIds(idsT); setBancIds(idsB);
              setPickerOuvert(false);
            }}
            onLeader={(id) => {
              if (leaders.includes(id)) return;
              setLeaders([...leaders.slice(1), id]);
            }}
            onCoach={(id, choix) => { setCoachId(id); setCoachChoix(choix); }}
            onSuggestion={() => {
              const s = suggererEquipe(collection, formation);
              if (s) appliquerEquipe({ ...s,
                coach: equipe.coach, coachChoix });
            }}
            occupe={occupe} onJouer={jouer}
            totalPoints={etat.totalPoints} demo={demo} />
        )}
        {etat?.connecte && !match && !equipe && (
          <section className="mt-6 rounded-[1.5rem] bg-amber-500/15 p-5 ring-1 ring-amber-400/40">
            <p className="font-display text-lg font-black">
              Il te faut 19 cartes différentes
            </p>
            <p className="mt-1 text-sm text-amber-100">
              Tu as {collection.length} cartes jouables. Ouvre des packs
              pour composer ton équipe de 11 titulaires + 8 remplaçants.
            </p>
          </section>
        )}

        {match && (
          <section className="flex min-h-0 flex-1 flex-col gap-1.5">
            <header className="flex shrink-0 items-center justify-between gap-2 px-1">
              <span className="font-display text-[15px] font-black text-primary-bright">
                Coup d&apos;envoi
              </span>
              <span className="flex items-center gap-1"
                aria-label={`Temps ${match.temps} sur 8`}>
                {[1, 2, 3, 4, 5, 6, 7, 8].map(t => (
                  <i key={t} className={`h-[5px] w-3 rounded-full ${
                    t <= match.temps ? "bg-primary" : "bg-white/15"}`} />
                ))}
              </span>
              <span className="flex items-center gap-2 text-xs font-bold">
                <span>⚽ {match.butsMoi}–{match.butsIa}</span>
                <span className="text-sky-300">⚡{match.energie}</span>
                {!match.fini && (
                  <button onClick={() => setGuide(true)}
                    className="min-h-7 rounded-full px-2.5 py-1 ring-1 ring-primary/50">
                    Guide
                  </button>
                )}
                {!match.fini && (
                  <button onClick={abandonner} aria-label="Abandonner"
                    className="flex h-7 w-7 items-center justify-center rounded-full ring-1 ring-white/20">
                    ✕
                  </button>
                )}
              </span>
            </header>
            <p className="shrink-0 rounded-[10px] bg-primary/15 px-2 py-[7px] text-center text-sm font-bold ring-1 ring-primary/35">
              Temps {match.temps}/8 · {consigne}
            </p>
            {etapeGuide > 0 && match.phase === "pose" && (
              <div className="flex shrink-0 items-start gap-2 rounded-[10px] bg-sky-400/15 px-2.5 py-2 text-[13px] leading-snug ring-1 ring-sky-300/40">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sky-300 font-black text-black">
                  {etapeGuide}
                </span>
                <p className="min-w-0 flex-1">
                  {etapeGuide === 1 && (<>
                    <strong>Je te guide.</strong> Gagne 2 zones sur 3.
                    Touche une carte en bas : ⚡ = énergie à payer,
                    💪 = force ajoutée. Ce temps-ci tu as ⚡{match.energie}.
                  </>)}
                  {etapeGuide === 2 && carteChoisie && (<>
                    <strong>{carteChoisie.joueur}</strong> coûte
                    ⚡{coutCoup(carteChoisie)} et apporte environ
                    💪{forceBase(carteChoisie)} plus ses bonus.
                    Touche la zone <strong>★ conseillée</strong> :
                    tu y vois ton score avant → après.
                  </>)}
                  {etapeGuide === 3 && (<>
                    <strong>Carte posée !</strong> Pose encore avec
                    l&apos;énergie restante, reprends la carte en la
                    touchant, ou termine le temps pour révéler
                    les cartes de l&apos;ordinateur.
                  </>)}
                </p>
                <button onClick={fermerGuide}
                  className="shrink-0 rounded-full px-2 py-1 text-xs font-bold ring-1 ring-white/30">
                  Passer
                </button>
              </div>
            )}
            {match.message && !texteRevelation && match.phase === "pose"
              && etapeGuide === 0 && (
              <p className="shrink-0 text-center text-xs font-bold text-primary-bright">
                {match.message}
              </p>
            )}

            {match.phase === "question" && match.question
              && !texteRevelation && (
              <EcranQuestion match={match} secondes={secondes}
                occupe={occupe} onRepondre={repondre} />
            )}
            {match.phase === "avantage" && match.choixAvantage && (
              <EcranAvantage match={match} occupe={occupe}
                onChoisir={choisirAvantage} />
            )}
            {match.phase === "tactique" && (
              <section className="min-h-0 flex-1 overflow-y-auto">
                <p className="px-1 text-sm text-muted">
                  Mi-temps, score ⚽ {match.butsMoi}–{match.butsIa}.
                  Ta tactique s&apos;applique en seconde mi-temps,
                  celle de l&apos;ordinateur est secrète jusqu&apos;au temps 5.
                </p>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {TACTIQUES.map(t => (
                    <button key={t.id} disabled={occupe}
                      onClick={() => choisirTactique(t.id)}
                      className="rounded-2xl bg-surface p-4 text-left ring-1 ring-primary/30 transition hover:ring-primary">
                      <span className="font-display text-lg font-black text-primary-bright">
                        {t.nom}
                      </span>
                      <span className="mt-1 block text-sm text-muted">
                        {t.description}
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            )}

            {(match.phase === "pose" || match.fini || texteRevelation) && (
              <>
                <div className="grid min-h-0 flex-1 grid-cols-3 gap-1.5">
                  {[0, 1, 2].map(zone => {
                    const z = match.zones[zone];
                    const posesZone = poses.filter(p => p.zone === zone);
                    const analyse = analyses.find(a => a.zone === zone);
                    const conseillee = !!carteChoisie && analyse?.libre
                      && zone === zoneConseillee;
                    const ciblee = cibleAction.zone === zone;
                    return (
                      <section key={zone}
                        onClick={() => toucherZone(zone)}
                        className={`flex min-h-0 flex-col overflow-hidden rounded-[14px] bg-white/[0.04] p-[5px] text-center ring-1 transition ${
                          conseillee
                            ? "cursor-pointer bg-emerald-400/10 ring-[3px] ring-emerald-300"
                            : ciblee
                              ? "cursor-pointer ring-[3px] ring-sky-300"
                              : carteChoisie || defAction?.cible === "zone"
                                ? "cursor-pointer ring-2 ring-primary"
                                : "ring-white/10"}`}
                        style={{ borderTop: `4px solid ${COULEURS_ZONE[zone]}` }}>
                        <h2 className="text-[13px] font-black uppercase"
                          style={{ color: COULEURS_ZONE[zone] }}>
                          {ICONES_ZONE[zone]} {ZONES_COUP[zone]}
                        </h2>
                        <div className="flex min-h-0 flex-1 flex-col justify-end gap-[3px] overflow-hidden">
                          {z.adversaire
                            .filter(e => !masquees.includes(e.carte.carteId))
                            .map(e => (
                              <ChipZone key={e.carte.carteId} carte={e.carte}
                                force={e.force}
                                onClick={defAction?.cible === "carte-adverse"
                                  ? () => setCibleAction(
                                      { carteId: e.carte.carteId })
                                  : undefined}
                                selectionnee={
                                  cibleAction.carteId === e.carte.carteId} />
                            ))}
                        </div>
                        <div className="my-[5px] shrink-0 border-y border-white/10 py-[3px] font-display text-[20px] font-black leading-[1.15]">
                          <div>
                            <small className="text-[11px] font-bold text-muted">Lui </small>
                            {z.totalAdversaire ?? "?"}
                          </div>
                          <div>
                            <small className="text-[11px] font-bold text-muted">Toi </small>
                            {z.totalMoi ?? "?"}
                          </div>
                        </div>
                        <div className="flex min-h-0 flex-1 flex-col gap-[3px] overflow-hidden">
                          {z.moi.map(e => (
                            <ChipZone key={e.carte.carteId} carte={e.carte}
                              force={e.force}
                              onClick={defAction?.cible === "carte-mienne"
                                ? () => setCibleAction(
                                    { carteId: e.carte.carteId })
                                : undefined}
                              selectionnee={
                                cibleAction.carteId === e.carte.carteId} />
                          ))}
                          {posesZone.map(p => (
                            <ChipZone key={p.carte.carteId} carte={p.carte}
                              force={analyse && p === posesZone[posesZone.length - 1]
                                ? analyse.gain : forceBase(p.carte)}
                              enAttente
                              onClick={() => setPoses(
                                poses.filter(x => x !== p))} />
                          ))}
                          {Array.from({ length: Math.max(0,
                            4 - z.moi.length - posesZone.length) })
                            .map((_, j) => (
                              <div key={j} aria-hidden
                                className="min-h-[20px] flex-[0_1_28px] rounded-[7px] border border-dashed border-white/15" />
                            ))}
                        </div>
                        {carteChoisie && analyse?.libre && (
                          <div className={`mt-[3px] shrink-0 rounded-lg px-1 py-1.5 text-xs font-black leading-tight ${
                            conseillee ? "bg-emerald-300 text-black"
                              : SECTEUR[carteChoisie.posteCode] === zone
                                ? "bg-primary text-black"
                                : "bg-[#5b2a22] text-[#ffd9cf]"}`}>
                            {conseillee ? "★ Conseillée" : "Poser ici"}
                            {" : +"}{analyse.gain}
                            <span className="block text-[11px] font-bold">
                              Toi {analyse.avant} → {analyse.apres}
                              {" · "}Lui {analyse.adversaire ?? "?"}
                            </span>
                            <span className="block text-[10.5px] font-bold">
                              {analyse.detail.raisons.join(" · ")
                                || "à son poste"}
                            </span>
                          </div>
                        )}
                      </section>
                    );
                  })}
                </div>

                {!match.fini && match.phase === "pose" && (
                  <>
                    {(match.actions.length > 0 || match.banc.length > 0) && (
                      <div className="flex shrink-0 gap-1.5 overflow-x-auto px-0.5 py-0.5">
                        {match.actions.map(a => (
                          <button key={a.uid}
                            onClick={() => {
                              setActionSel(actionSel === a.uid ? null : a.uid);
                              setCibleAction({});
                            }}
                            className={`min-w-[132px] shrink-0 rounded-xl p-2 text-left ring-2 ${
                              actionSel === a.uid ? "ring-sky-300"
                                : "ring-white/15"} ${
                              a.definition?.cote === "gener"
                                ? "bg-red-950/60" : "bg-emerald-950/60"}`}>
                            <span className="block text-xs font-black">
                              {a.definition?.cote === "gener" ? "😈 " : "✨ "}
                              {a.definition?.nom} · ⚡{a.definition?.cout}
                            </span>
                            <span className="block text-[10.5px] leading-tight text-muted">
                              {a.definition?.description}
                            </span>
                          </button>
                        ))}
                        {match.peutEntrerBanc && !entreeBancId
                          && match.banc.map(c => (
                            <button key={c.carteId}
                              onClick={() => defAction?.cible === "banc"
                                ? setCibleAction({ bancId: c.carteId })
                                : setEntreeBancId(c.carteId)}
                              className={`w-[62px] shrink-0 rounded-xl p-1 ring-1 ${
                                cibleAction.bancId === c.carteId
                                  ? "ring-sky-300" : "ring-white/15"}`}
                              aria-label={`Faire entrer ${c.joueur}`}>
                              <MiniCarte carte={c} />
                              <span className="block truncate text-[10px] font-bold">
                                Entrer
                              </span>
                            </button>
                          ))}
                        {entreeBancId && carteEntree && (
                          <p className="flex shrink-0 items-center rounded-xl bg-emerald-400/15 px-2 text-xs font-bold ring-1 ring-emerald-300/40">
                            {carteEntree.joueur} entre
                            ({match.entreesBanc + 1}/5)
                          </p>
                        )}
                      </div>
                    )}
                    <div className="flex shrink-0 gap-[5px] overflow-x-auto px-0.5 py-1 [justify-content:safe_center]">
                      {mainVisible.map(carte => {
                        const cout = coutPose(carte, poses.length);
                        const jouable = cout <= energieRestante;
                        return (
                          <button key={carte.carteId}
                            disabled={!jouable || occupe}
                            onClick={() => setCarteSel(
                              carteSel === carte.carteId ? null : carte.carteId)}
                            aria-label={`${carte.joueur}, coût ${cout} énergie, force ${forceBase(carte)}`}
                            className={`w-[84px] shrink-0 rounded-[12px] bg-gradient-to-br from-[#2b2411] to-[#0c0b0e] p-1 text-center ring-2 transition ${
                              carteSel === carte.carteId
                                ? "-translate-y-[3px] ring-primary"
                                : "ring-white/15"} ${!jouable ? "opacity-45" : ""}`}>
                            <span className="flex items-center justify-between">
                              <span className="rounded-full bg-[#2e7fc0] px-1.5 py-0.5 text-[11px] font-black text-white">
                                ⚡{cout}
                              </span>
                              <span className="rounded-full bg-primary/20 px-1.5 py-0.5 text-[11px] font-black text-primary-bright ring-1 ring-primary/40">
                                💪{forceBase(carte)}
                              </span>
                            </span>
                            <span className="mx-auto mt-1 block w-[62px]">
                              <MiniCarte carte={carte} />
                            </span>
                            <span className="block truncate text-[10.5px] font-bold text-amber-200">
                              {"★".repeat(carte.niveauCarte)} {nomNiveau(carte)}
                            </span>
                            <span className="block truncate text-[10.5px] text-muted">
                              {STATUTS_COUP[carte.statut].libelle} ·{" "}
                              {LIBELLES_POSTE_CODE[carte.posteCode]}
                            </span>
                            {!jouable && (
                              <span className="block text-[10px] font-bold text-red-200">
                                trop chère
                              </span>
                            )}
                          </button>
                        );
                      })}
                      <div className="flex w-[62px] shrink-0 flex-col items-center justify-center rounded-[12px] bg-black/40 p-1 text-center ring-1 ring-white/10">
                        <span className="text-[10px] font-bold uppercase text-muted">
                          Suivante
                        </span>
                        {match.prochaine ? (
                          <>
                            <span className="mt-1 w-[44px] opacity-80">
                              <MiniCarte carte={match.prochaine} />
                            </span>
                            <span className="block truncate text-[10px] font-bold">
                              {match.prochaine.joueur}
                            </span>
                          </>
                        ) : <span className="text-xs text-muted">—</span>}
                      </div>
                    </div>
                    <footer className="flex shrink-0 gap-2">
                      <p className="flex min-h-11 flex-[0.55] items-center justify-center rounded-full px-2 text-center text-xs font-bold ring-1 ring-white/15">
                        ⚡{energieRestante} restant
                        {match.energieProchainTemps
                          ? ` · prochain temps ⚡${match.energieProchainTemps}`
                          : ""}
                      </p>
                      <button disabled={occupe || !!texteRevelation}
                        onClick={valider}
                        className="cc-bouton min-h-11 flex-1 rounded-full bg-primary px-4 py-3 text-sm font-black text-black disabled:opacity-40">
                        {poses.length || actionSel
                          ? `Terminer le temps (${poses.length} carte${poses.length > 1 ? "s" : ""}${actionSel ? " + action" : ""}) ▶`
                          : "Passer sans poser ▶"}
                      </button>
                    </footer>
                  </>
                )}
              </>
            )}

            {match.fini && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-5">
                <section className="w-full max-w-sm rounded-[1.5rem] bg-surface p-6 text-center ring-1 ring-primary/50">
                  <h2 className="font-display text-3xl font-black text-primary-bright">
                    {match.resultat === "victoire" ? "Victoire !"
                      : match.resultat === "defaite" ? "Défaite" : "Match nul"}
                  </h2>
                  <p className="mt-2 font-display text-2xl font-black">
                    ⚽ {match.butsMoi} – {match.butsIa}
                  </p>
                  <p className="mt-1 text-sm text-muted">{match.message}</p>
                  <p className="mt-1 font-bold">
                    +{match.gain} points d&apos;entraînement
                    {" "}· total {match.totalPoints} pts
                  </p>
                  <div className="mt-4 flex flex-wrap justify-center gap-2">
                    <button onClick={jouer} disabled={occupe}
                      className="cc-bouton min-h-11 rounded-full bg-primary px-5 py-3 font-black text-black disabled:opacity-40">
                      Revanche
                    </button>
                    <button onClick={() => { setMatch(null); demoRef.current = null; }}
                      className="cc-bouton min-h-11 rounded-full px-5 py-3 font-bold ring-1 ring-primary/50">
                      Modifier l&apos;équipe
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
      </main>
    </>
  );
}

const rngDemo = (() => {
  let graine = 20270101;
  return () => {
    graine = (graine * 1103515245 + 12345) % 2147483648;
    return graine / 2147483648;
  };
})();

function MiniCarte({ carte }: { carte: CarteCoup }) {
  return (
    <CarteNiveau joueur={carte.joueur} club={carte.club}
      niveau={carte.niveauCarte} numero={carte.numeroMaillot}
      poste={carte.poste} nationalite={carte.pays}
      portrait={carte.photo} carteId={carte.carteId} />
  );
}
function Losanges({ n }: { n: number }) {
  return (
    <span aria-label={`Collectif ${n} sur 3`}
      className="text-[11px] tracking-[2px]">
      {[1, 2, 3].map(i => (
        <span key={i} className={i <= n ? "text-emerald-300" : "text-white/30"}>
          ◆
        </span>
      ))}
    </span>
  );
}
function ChipZone({ carte, force, enAttente = false, selectionnee = false,
  onClick }: {
  carte: CarteCoup; force: number; enAttente?: boolean;
  selectionnee?: boolean; onClick?: () => void;
}) {
  const contenu = (
    <>
      {carte.photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={carte.photo} alt="" className="h-7 w-6 shrink-0 object-cover object-top" />
      ) : (
        <span className="flex h-7 w-6 shrink-0 items-center justify-center text-sm">
          👤
        </span>
      )}
      <b className="min-w-0 flex-1 truncate text-left text-xs">
        {carte.joueur}
        <span className="block truncate text-[10px] font-bold text-amber-200">
          ★{carte.niveauCarte} {nomNiveau(carte)}
        </span>
      </b>
      <u className="text-base font-black text-primary-bright no-underline">
        {force}
      </u>
    </>
  );
  const classes = `flex min-h-[34px] flex-[0_1_40px] items-center gap-1 overflow-hidden whitespace-nowrap rounded-[7px] bg-[#171309] px-[5px] py-0.5 ring-1 ${
    selectionnee ? "ring-sky-300" : "ring-white/10"}`;
  const style = { border: `1.5px ${enAttente ? "dashed" : "solid"} #d4af37` };
  return onClick ? (
    <button type="button" onClick={e => { e.stopPropagation(); onClick(); }}
      className={classes} style={style}>{contenu}</button>
  ) : <div className={classes} style={style}>{contenu}</div>;
}

function EcranQuestion({ match, secondes, occupe, onRepondre }: {
  match: VueMatchCoup; secondes: number; occupe: boolean;
  onRepondre: (choix: number) => void;
}) {
  const q = match.question!;
  return (
    <section className="min-h-0 flex-1 overflow-y-auto">
      <div className="flex items-center justify-center gap-4">
        {[q.sujetMoi, q.sujetIa].map((sujet, i) => (
          <div key={sujet.carteId} className="w-[104px] text-center">
            <div className="overflow-hidden rounded-2xl bg-gradient-to-b from-[#2b2411] to-black ring-1 ring-primary/40">
              {sujet.photo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={sujet.photo} alt={`Photo de ${sujet.joueur}`}
                  className="h-[104px] w-full object-contain object-bottom" />
              ) : (
                <div className="flex h-[104px] items-center justify-center text-5xl">
                  👤
                </div>
              )}
            </div>
            <p className="mt-1 truncate text-sm font-black">{sujet.joueur}</p>
            <p className="text-[11px] font-bold text-muted">
              {i === 0 ? "Ton joueur" : "Son joueur"}
            </p>
          </div>
        ))}
      </div>
      <p className="mt-3 text-center">
        <span className={`inline-flex h-10 w-10 items-center justify-center rounded-full font-display text-lg font-black ring-2 ${
          secondes <= 3 ? "text-red-300 ring-red-400" : "ring-primary"}`}>
          {secondes}
        </span>
      </p>
      <h2 className="mt-2 text-center font-display text-xl font-black">
        {q.question}
      </h2>
      <p className="text-center text-xs font-bold uppercase tracking-widest text-primary">
        Même question pour l&apos;ordinateur
      </p>
      <div className="mx-auto mt-3 grid max-w-md gap-2">
        {q.reponses.map((reponse, i) => (
          <button key={i} disabled={occupe} onClick={() => onRepondre(i)}
            className="cc-bouton min-h-12 rounded-2xl bg-surface px-4 py-3 text-left font-bold ring-1 ring-primary/30 transition hover:ring-primary">
            {reponse}
          </button>
        ))}
      </div>
    </section>
  );
}
function CarteActionVue({ def, onClick, occupe }: {
  def: DefinitionAction; onClick: () => void; occupe: boolean;
}) {
  return (
    <button disabled={occupe} onClick={onClick}
      className={`rounded-2xl p-3 text-left ring-1 transition hover:ring-2 ${
        def.cote === "gener"
          ? "bg-red-950/60 ring-red-400/40 hover:ring-red-300"
          : "bg-emerald-950/60 ring-emerald-400/40 hover:ring-emerald-300"}`}>
      <span className="block font-display font-black">
        {def.cote === "gener" ? "😈 " : "✨ "}{def.nom}
        <span className="float-right text-sky-300">⚡{def.cout}</span>
      </span>
      <span className="mt-1 block text-xs leading-snug text-muted">
        {def.description}
      </span>
    </button>
  );
}
function EcranAvantage({ match, occupe, onChoisir }: {
  match: VueMatchCoup; occupe: boolean;
  onChoisir: (mode: "renforcer" | "gener", defId: string) => void;
}) {
  const choix = match.choixAvantage!;
  const resultat = match.question?.resultat;
  return (
    <section className="min-h-0 flex-1 overflow-y-auto">
      {resultat && (
        <div className="rounded-2xl bg-surface p-3 text-center ring-1 ring-primary/30">
          <p className="font-bold">{resultat.message}</p>
          <p className="mt-1 text-sm text-muted">
            Bonne réponse : <strong className="text-cream">
            {resultat.bonneReponse}</strong>. {resultat.explication}
          </p>
        </div>
      )}
      <h2 className="mt-3 font-display text-lg font-black text-emerald-300">
        ✨ Renforcer mon équipe — garde 1 carte sur 3
      </h2>
      <div className="mt-2 grid gap-2 sm:grid-cols-3">
        {choix.renforcer.filter(Boolean).map(def => (
          <CarteActionVue key={def!.id} def={def!} occupe={occupe}
            onClick={() => onChoisir("renforcer", def!.id)} />
        ))}
      </div>
      <h2 className="mt-4 font-display text-lg font-black text-red-300">
        😈 Gêner mon adversaire — choisis 1 carte sur 2
      </h2>
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        {choix.gener.filter(Boolean).map(def => (
          <CarteActionVue key={def!.id} def={def!} occupe={occupe}
            onClick={() => onChoisir("gener", def!.id)} />
        ))}
      </div>
    </section>
  );
}

function EcranEquipe(props: {
  equipe: EquipeCoup; collection: CarteCoup[]; coachs: CoachCoup[];
  slot: Slot | null; setSlot: (s: Slot | null) => void;
  pickerOuvert: boolean; setPickerOuvert: (b: boolean) => void;
  recherche: string; setRecherche: (s: string) => void;
  nomsEquipe: Set<string>;
  onFormation: (f: FormationId) => void;
  onChoisir: (c: CarteCoup) => void;
  onLeader: (id: string) => void;
  onCoach: (id: string | null, choix: "pays" | "championnat") => void;
  onSuggestion: () => void;
  occupe: boolean; onJouer: () => void;
  totalPoints: number; demo: boolean;
}) {
  const { equipe } = props;
  const collectif = collectifTotal(equipe);
  const valeur = valeurEquipe(equipe);
  const liens = liensEquipe(equipe);
  const postes = FORMATIONS[equipe.formation];
  const carteSlot = props.slot
    ? props.slot.type === "titulaire"
      ? equipe.titulaires[props.slot.index]
      : equipe.remplacants[props.slot.index]
    : null;
  const slotIndex = props.slot
    ? props.slot.type === "titulaire"
      ? props.slot.index : carteSlot?.slotIndex ?? 0
    : 0;
  const detail = carteSlot
    ? collectifCarte(equipe, carteSlot, slotIndex) : null;
  const familleSlot = props.slot?.type === "titulaire"
    ? postes[props.slot.index].ligne
    : props.slot ? COMPOSITION_BANC[props.slot.index] : null;
  const q = nomNormalise(props.recherche);
  const candidats = props.collection
    .filter(c => !q || nomNormalise(c.joueur).includes(q)
      || nomNormalise(c.club).includes(q))
    .sort((a, b) => {
      const exactA = familleSlot && familleSlot !== "J"
        && (famillePoste(a.poste) === familleSlot
          || a.posteCode === familleSlot) ? 1 : 0;
      const exactB = familleSlot && familleSlot !== "J"
        && (famillePoste(b.poste) === familleSlot
          || b.posteCode === familleSlot) ? 1 : 0;
      return exactB - exactA || forceBase(b) - forceBase(a)
        || b.niveauCarte - a.niveauCarte;
    })
    .slice(0, 60);
  const styleLien = (score: number) => [
    { stroke: "#ffffff33", width: 1.5, dash: "4 5" },
    { stroke: "#f6c453", width: 2.5, dash: "" },
    { stroke: "#69e58a", width: 3.5, dash: "" },
    { stroke: "#00e68c", width: 5, dash: "" },
  ][score];
  return (
    <section className="mt-4">
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="flex gap-1.5" role="group" aria-label="Formation">
          {(Object.keys(FORMATIONS) as FormationId[]).map(f => (
            <button key={f} onClick={() => props.onFormation(f)}
              className={`min-h-9 rounded-full px-3 py-1.5 text-sm font-black ring-1 ${
                equipe.formation === f
                  ? "bg-primary text-black ring-primary"
                  : "ring-white/20"}`}>
              {f}
            </button>
          ))}
        </div>
        <div className="flex gap-1.5 text-xs font-bold">
          <span className="rounded-full bg-emerald-400/15 px-2.5 py-1.5 ring-1 ring-emerald-300/40">
            Collectif <strong className="text-emerald-300">
            {collectif}/33 ◆</strong>
          </span>
          <span className="rounded-full bg-white/[0.06] px-2.5 py-1.5 ring-1 ring-white/15">
            Valeur {valeur} · {divisionValeur(valeur)}
          </span>
        </div>
      </div>
      <p className="mt-2 px-1 text-sm text-muted">
        Touche une carte pour voir son collectif et la changer.
        <strong className="text-emerald-300"> ◆ Losanges</strong> =
        collectif dans tout le onze. <strong className="text-amber-200">
        Traits</strong> = entente des voisins.
        {" "}{props.totalPoints} pts d&apos;entraînement.
      </p>

      <div className="relative mx-auto mt-3 h-[452px] max-w-[430px] overflow-hidden rounded-[24px] border border-emerald-800"
        style={{ background:
          "repeating-linear-gradient(0deg,#103a21 0 64px,#154628 64px 128px)" }}>
        <div aria-hidden className="absolute inset-[14px] rounded-2xl border-2 border-white/20" />
        <div aria-hidden className="absolute left-[14px] right-[14px] top-1/2 border-t-2 border-white/20" />
        <div aria-hidden className="absolute left-1/2 top-1/2 h-[104px] w-[104px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white/20" />
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 343 452"
          preserveAspectRatio="none" aria-hidden>
          {liens.map(({ a, b, score }) => {
            const s = styleLien(score);
            return (
              <line key={`${a}-${b}`}
                x1={postes[a].x / 100 * 343} y1={postes[a].y / 100 * 452}
                x2={postes[b].x / 100 * 343} y2={postes[b].y / 100 * 452}
                stroke={s.stroke} strokeWidth={s.width}
                strokeDasharray={s.dash} strokeLinecap="round" />
            );
          })}
        </svg>
        {equipe.titulaires.map((carte, i) => {
          const d = collectifCarte(equipe, carte, i);
          const selectionne = props.slot?.type === "titulaire"
            && props.slot.index === i;
          return (
            <button key={carte.carteId}
              onClick={() => props.setSlot({ type: "titulaire", index: i })}
              aria-label={`${carte.joueur}, ${postes[i].code}, collectif ${d.losanges} sur 3`}
              className="absolute z-[2] w-[58px] -translate-x-1/2 -translate-y-1/2 text-center"
              style={{ left: `${postes[i].x}%`, top: `${postes[i].y}%` }}>
              <span className={`block rounded-[9px] ${
                selectionne ? "outline outline-2 outline-sky-300" : ""}`}>
                <MiniCarte carte={carte} />
              </span>
              <span className="mt-0.5 flex items-center justify-center gap-1">
                <Losanges n={d.losanges} />
                {equipe.leaders.includes(carte.carteId) && (
                  <span title="Leader" className="text-[10px]">👑</span>
                )}
              </span>
            </button>
          );
        })}
      </div>
      <div className="mx-auto mt-2 flex max-w-[430px] flex-wrap gap-x-3 gap-y-1 text-[11px] text-muted">
        <span><i className="mr-1 inline-block w-5 border-t-[5px] border-[#00e68c] align-middle" />Club+pays+champ.</span>
        <span><i className="mr-1 inline-block w-5 border-t-4 border-[#69e58a] align-middle" />Club ou pays+champ.</span>
        <span><i className="mr-1 inline-block w-5 border-t-[3px] border-[#f6c453] align-middle" />Pays ou champ.</span>
        <span><i className="mr-1 inline-block w-5 border-t-2 border-dashed border-white/30 align-middle" />Aucun lien</span>
      </div>

      <div className="mx-auto mt-3 max-w-[430px]">
        <div className="flex items-center justify-between px-1">
          <h2 className="font-display text-lg font-black">
            Remplaçants · 8 cartes
          </h2>
          <span className="text-xs text-muted">5 entrées max, temps 3 à 7</span>
        </div>
        <div className="mt-2 flex gap-2 overflow-x-auto pb-2">
          {equipe.remplacants.map((carte, i) => (
            <button key={carte.carteId}
              onClick={() => props.setSlot({ type: "banc", index: i })}
              className="w-[66px] shrink-0 text-center"
              aria-label={`Remplaçant ${carte.joueur}`}>
              <span className={`block rounded-[9px] ${
                props.slot?.type === "banc" && props.slot.index === i
                  ? "outline outline-2 outline-sky-300" : ""}`}>
                <MiniCarte carte={carte} />
              </span>
              <span className="block truncate text-[10px] font-bold text-muted">
                {COMPOSITION_BANC[i] === "J" ? "Joker"
                  : LIBELLES_POSTE_CODE[COMPOSITION_BANC[i] as PosteCode]}
                {equipe.leaders.includes(carte.carteId) ? " 👑" : ""}
              </span>
              <span className="block truncate text-[10px] font-bold text-amber-200">
                {"★".repeat(carte.niveauCarte)} {nomNiveau(carte)}
              </span>
            </button>
          ))}
        </div>
      </div>

      {carteSlot && detail && (
        <section className="mx-auto mt-2 max-w-[430px] rounded-[1.25rem] bg-surface p-4 ring-1 ring-primary/30">
          <div className="flex gap-3">
            <div className="w-[76px] shrink-0"><MiniCarte carte={carteSlot} /></div>
            <div className="min-w-0 flex-1">
              <h3 className="font-display text-lg font-black">
                {carteSlot.joueur} <Losanges n={detail.losanges} />
              </h3>
              <p className="text-xs text-muted">
                {carteSlot.club} · {carteSlot.pays ?? "—"} ·{" "}
                {carteSlot.championnat} · {STATUTS_COUP[carteSlot.statut].libelle}
                {" "}· ⚡{coutCoup(carteSlot)} coût · 💪{forceBase(carteSlot)} force
                {" "}· ★{carteSlot.niveauCarte} {nomNiveau(carteSlot)}
              </p>
              <ul className="mt-2 space-y-1 text-sm">
                <li>🏟️ Même club ({detail.club.libelle}) :{" "}
                  <strong>{detail.club.compteur} joueurs → +{detail.club.points} ◆</strong>
                  <span className="text-muted"> (seuils 2/4/7)</span></li>
                <li>🌍 Même pays ({detail.pays.libelle}) :{" "}
                  <strong>{detail.pays.compteur} → +{detail.pays.points} ◆</strong>
                  <span className="text-muted"> (seuils 2/5/8)</span></li>
                <li>🏆 Même championnat ({detail.championnat.libelle}) :{" "}
                  <strong>{detail.championnat.compteur} → +{detail.championnat.points} ◆</strong>
                  <span className="text-muted"> (seuils 3/5/8)</span></li>
              </ul>
              {detail.conseil && (
                <p className="mt-2 rounded-xl bg-emerald-400/10 p-2 text-sm text-emerald-200">
                  {detail.conseil}
                </p>
              )}
              <div className="mt-3 flex flex-wrap gap-2">
                <button onClick={() => props.setPickerOuvert(!props.pickerOuvert)}
                  className="cc-bouton min-h-10 rounded-full bg-primary px-4 py-2 text-sm font-black text-black">
                  Changer ce joueur
                </button>
                <button onClick={() => props.onLeader(carteSlot.carteId)}
                  disabled={equipe.leaders.includes(carteSlot.carteId)}
                  className="cc-bouton min-h-10 rounded-full px-4 py-2 text-sm font-bold ring-1 ring-primary/50 disabled:opacity-50">
                  {equipe.leaders.includes(carteSlot.carteId)
                    ? "👑 Leader" : "En faire un leader"}
                </button>
              </div>
              <p className="mt-1 text-[11px] text-muted">
                3 leaders : +1 force s&apos;ils sont niveau 5 ou plus.
              </p>
            </div>
          </div>
        </section>
      )}

      {props.pickerOuvert && props.slot && (
        <section className="mx-auto mt-3 max-w-[430px] rounded-[1.25rem] bg-surface p-4 ring-1 ring-primary/30">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display font-black">Choisir un joueur</h3>
            <input value={props.recherche}
              onChange={e => props.setRecherche(e.target.value)}
              placeholder="Rechercher…" aria-label="Rechercher une carte"
              className="min-h-10 w-36 rounded-full bg-black/40 px-3 text-sm ring-1 ring-white/15" />
          </div>
          <div className="mt-3 grid max-h-80 gap-2 overflow-y-auto">
            {candidats.map(carte => {
              const dansEquipe = props.nomsEquipe.has(
                nomNormalise(carte.joueur));
              return (
                <button key={carte.carteId}
                  onClick={() => props.onChoisir(carte)}
                  className="flex min-h-11 items-center gap-3 rounded-2xl p-2 text-left ring-1 ring-white/10 transition hover:ring-primary/50">
                  <span className="w-10 shrink-0"><MiniCarte carte={carte} /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-bold">{carte.joueur}</span>
                    <span className="block truncate text-xs text-muted">
                      {carte.club} · {carte.pays ?? "—"} · {carte.championnat}
                      {dansEquipe ? " · déjà dans l'équipe (échange)" : ""}
                    </span>
                    <span className="block truncate text-xs text-amber-200">
                      {"★".repeat(carte.niveauCarte)} {nomNiveau(carte)} ·{" "}
                      {STATUTS_COUP[carte.statut].libelle} ·{" "}
                      {LIBELLES_POSTE_CODE[carte.posteCode]}
                    </span>
                  </span>
                  <span className="shrink-0 text-right text-xs font-black">
                    <span className="block text-sky-300">⚡{coutCoup(carte)}</span>
                    <span className="block text-primary-bright">
                      💪{forceBase(carte)}
                    </span>
                  </span>
                </button>
              );
            })}
            {!candidats.length && (
              <p className="text-sm text-muted">Aucune carte trouvée.</p>
            )}
          </div>
        </section>
      )}

      <section className="mx-auto mt-3 max-w-[430px] rounded-[1.25rem] bg-surface p-4 ring-1 ring-white/10">
        <h3 className="font-display font-black">Coach (bonus collectif)</h3>
        {props.coachs.length ? (
          <>
            <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
              <button onClick={() => props.onCoach(null, equipe.coachChoix ?? "championnat")}
                className={`min-h-10 shrink-0 rounded-full px-3 text-sm font-bold ring-1 ${
                  !equipe.coach ? "bg-primary text-black ring-primary"
                    : "ring-white/20"}`}>
                Aucun
              </button>
              {props.coachs.map(coach => (
                <button key={coach.carteId}
                  onClick={() => props.onCoach(coach.carteId,
                    equipe.coachChoix ?? "championnat")}
                  className={`min-h-10 shrink-0 rounded-full px-3 text-sm font-bold ring-1 ${
                    equipe.coach?.carteId === coach.carteId
                      ? "bg-primary text-black ring-primary"
                      : "ring-white/20"}`}>
                  {coach.joueur} · {coach.club}
                </button>
              ))}
            </div>
            {equipe.coach && (
              <div className="mt-2 flex items-center gap-2 text-sm">
                <span className="text-muted">+1 au compteur :</span>
                {(["championnat", "pays"] as const).map(choix => (
                  <button key={choix}
                    onClick={() => props.onCoach(equipe.coach!.carteId, choix)}
                    className={`min-h-9 rounded-full px-3 font-bold ring-1 ${
                      equipe.coachChoix === choix
                        ? "bg-emerald-300 text-black ring-emerald-300"
                        : "ring-white/20"}`}>
                    {choix === "pays"
                      ? `pays (${equipe.coach!.pays ?? "—"})`
                      : `championnat (${equipe.coach!.championnat})`}
                  </button>
                ))}
              </div>
            )}
          </>
        ) : (
          <p className="mt-1 text-sm text-muted">
            Aucune carte Coach dans ta collection : ouvre un sachet Coachs
            pour le bonus de collectif.
          </p>
        )}
      </section>

      <div className="mx-auto mt-4 flex max-w-[430px] gap-2">
        <button onClick={props.onSuggestion}
          className="cc-bouton min-h-12 flex-[0.6] rounded-full px-4 py-3 font-bold ring-1 ring-primary/50">
          Équipe conseillée
        </button>
        <button disabled={props.occupe} onClick={props.onJouer}
          className="cc-bouton min-h-12 flex-1 rounded-full bg-primary px-5 py-3 font-display text-lg font-black text-black disabled:opacity-40">
          {props.occupe ? "Coup d'envoi…" : "Jouer contre l'ordinateur"}
        </button>
      </div>
      <p className="mx-auto mt-2 max-w-[430px] text-center text-xs text-muted">
        {props.demo ? "Démo locale avec de vraies cartes du catalogue. "
          : "Entraînement : aucun argent réel ni mise de cartes. "}
        L&apos;en ligne contre des amis viendra ensuite.
      </p>
    </section>
  );
}
