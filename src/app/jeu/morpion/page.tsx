"use client";
import Link from "next/link";
import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Nav from "@/components/Nav";
import FeuilleInfo from "@/components/FeuilleInfo";
import IconeJeu, { type NomIconeJeu } from "@/components/IconesJeu";
import { choisirCritereMorpion, nouvellePartieMorpion, repondreMorpion, session } from "@/lib/store";
import { logoClub } from "@/lib/logos-clubs";

// Morpion foot refondu (2026-12-26) dans l'esprit des sites de football
// tic-tac-toe : d'abord le DRAFT des critères (chaque joueur choisit tour à
// tour équipe, nation, coupe, « j'ai joué avec » ou poste, jusqu'aux
// 3 colonnes + 3 lignes), puis chaque case croise un critère de ligne et un
// critère de colonne, on tape le nom d'un joueur qui satisfait les deux, un
// joueur ne sert qu'une fois, timer par tour, erreur = tour perdu.
interface Critere {
  type: "club" | "nationalite" | "poste" | "coupe" | "coequipier";
  valeur: string; cle: string;
}
interface Draft { lignes: (Critere | null)[]; colonnes: (Critere | null)[]; etape: number }
interface Emplacement { axe: "colonnes" | "lignes"; index: number; symbole: "X" | "O" }
interface Case { symbole: "X" | "O" | null; joueurPlace: string | null }
interface Config {
  label: string; description: string; secondesParTour: number;
  packVictoire: number; pointsCommuns: number; coinsVictoire: number;
}
interface Fin {
  resultat: string; score: number; packsBonus: number;
  coinsGagnes?: number; pointsGagnes?: number; meilleurScore: number;
}

const MODES = [
  { id: "facile", label: "Facile", desc: "Draft de critères profonds, 45 s par tour, ordinateur distrait. Victoire : 30 Coins." },
  { id: "intermediaire", label: "Intermédiaire", desc: "Draft équipe/nation/coupe/coéquipier, 30 s par tour. Victoire : 1 pack bonus, 60 Coins, +5 Points." },
  { id: "difficile", label: "Difficile", desc: "Draft de critères rares, réponses rares, 20 s par tour. Victoire : 1 pack bonus, 90 Coins, +8 Points." },
] as const;
const ICONES: Record<string, NomIconeJeu> = {
  club: "stade", nationalite: "globe", poste: "boussole", coupe: "coupe", coequipier: "joueurs",
};
const CATEGORIES: Record<string, string> = {
  club: "Équipe", nationalite: "Nation", poste: "Poste",
  coupe: "Coupe", coequipier: "J'ai joué avec",
};
const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
  .toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();

// En-têtes visuels (demande Matteo) : logo du club, drapeau encadré de la
// nation, trophée dessiné pour la coupe, initiales pour « joué avec »,
// pictogramme de poste — toujours avec le libellé en dessous / en aria.
const DRAPEAUX_NATIONS: Record<string, string> = {
  france: "fr", espagne: "es", angleterre: "gb-eng", allemagne: "de",
  portugal: "pt", bresil: "br", italie: "it", "pays bas": "nl",
  belgique: "be", argentine: "ar", danemark: "dk", maroc: "ma",
  suede: "se", croatie: "hr", uruguay: "uy", japon: "jp", suisse: "ch",
  pologne: "pl", senegal: "sn", norvege: "no",
};
const COUPES_VISUEL: Record<string, { sigle: string; couleur: string }> = {
  "ligue-des-champions": { sigle: "LDC", couleur: "#7db4ff" },
  "ligue-europa": { sigle: "UEL", couleur: "#ffb35c" },
  "coupe-du-monde": { sigle: "CDM", couleur: "#f6e27a" },
  euro: { sigle: "EURO", couleur: "#8fe3c0" },
  "ligue-1": { sigle: "L1", couleur: "#d7f75b" },
  "premier-league": { sigle: "PL", couleur: "#c792ff" },
  liga: { sigle: "LIGA", couleur: "#ff9d9d" },
  "serie-a": { sigle: "SA", couleur: "#9dd8ff" },
  bundesliga: { sigle: "BL", couleur: "#ff8f8f" },
  "copa-america": { sigle: "COPA", couleur: "#7de8d8" },
  "ballon-or": { sigle: "BO", couleur: "#ffd700" },
};
function VisuelCritere({ critere, taille = 40 }: { critere: Critere; taille?: number }) {
  const style = { width: taille, height: taille };
  if (critere.type === "club") {
    const logo = logoClub(critere.valeur === "AC Milan" ? "Milan AC" : critere.valeur);
    if (logo) return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={logo} alt="" aria-hidden style={style}
        className="shrink-0 object-contain drop-shadow" loading="lazy" decoding="async" />
    );
  }
  if (critere.type === "nationalite" && DRAPEAUX_NATIONS[critere.cle]) return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={`/drapeaux-encadres/${DRAPEAUX_NATIONS[critere.cle]}.svg`} alt="" aria-hidden
      style={{ width: taille * 1.25, height: taille }}
      className="shrink-0 object-contain" loading="lazy" decoding="async" />
  );
  if (critere.type === "coupe") {
    const v = COUPES_VISUEL[critere.cle] ?? { sigle: "CUP", couleur: "#f6e27a" };
    return (
      <svg viewBox="0 0 48 48" style={style} className="shrink-0" aria-hidden role="img">
        <path d="M14 6h20v6c0 7-4.5 12-10 12S14 19 14 12V6z" fill={v.couleur} opacity="0.92" />
        <path d="M14 9H8c0 7 3.5 11 8 12M34 9h6c0 7-3.5 11-8 12" fill="none"
          stroke={v.couleur} strokeWidth="3" strokeLinecap="round" />
        <path d="M24 24v7M16 38h16M19 31h10l2 7H17l2-7z" fill={v.couleur} />
        <text x="24" y="17" textAnchor="middle" fontSize={v.sigle.length > 3 ? 6.5 : 8}
          fontWeight="900" fill="#171106">{v.sigle}</text>
      </svg>
    );
  }
  if (critere.type === "coequipier") {
    const nom = critere.valeur.replace("Joué avec ", "");
    const initiales = nom.split(" ").map(m => m[0]).slice(0, 2).join("");
    return (
      <span style={style} aria-hidden
        className="flex shrink-0 items-center justify-center rounded-full bg-primary/20 font-display text-sm font-black text-primary-bright ring-1 ring-primary/50">
        {initiales}
      </span>
    );
  }
  return <span style={style} aria-hidden className="flex shrink-0 items-center justify-center text-primary-bright"><IconeJeu nom={ICONES[critere.type]} taille={Math.round(taille * 0.72)} /></span>;
}
function EnteteCritere({ critere, actif }: { critere: Critere | null; actif?: boolean }) {
  return (
    <div role={critere ? "img" : undefined}
      aria-label={critere ? `${CATEGORIES[critere.type]} : ${critere.valeur}` : undefined}
      title={critere?.valeur}
      className={`flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-1 py-2 text-center ${
        actif ? "bg-primary/25 ring-2 ring-primary" : "bg-surface-high"}`}>
      {critere ? (
        <>
          <VisuelCritere critere={critere} taille={38} />
          <span className="w-full break-words font-label text-[10px] font-bold uppercase leading-tight tracking-wide sm:text-[11px]">
            {critere.valeur}
          </span>
        </>
      ) : <span className="py-3 text-lg text-muted">？</span>}
    </div>
  );
}

export default function Morpion() {
  const [mode, setMode] = useState<string>("intermediaire");
  const [adversaire, setAdversaire] = useState<string>("ordinateur");
  const [partieId, setPartieId] = useState<string | null>(null);
  const [config, setConfig] = useState<Config | null>(null);
  const [lignes, setLignes] = useState<(Critere | null)[]>([]);
  const [colonnes, setColonnes] = useState<(Critere | null)[]>([]);
  const [cases, setCases] = useState<Case[]>([]);
  const [tour, setTour] = useState<"X" | "O">("X");
  const [erreurs, setErreurs] = useState({ X: 0, O: 0 });
  const [utilises, setUtilises] = useState<string[]>([]);
  const [nomsJoueurs, setNomsJoueurs] = useState<string[]>([]);
  const [selection, setSelection] = useState<number | null>(null);
  const [saisie, setSaisie] = useState("");
  const [message, setMessage] = useState("");
  const [deadline, setDeadline] = useState<number | null>(null);
  const [secondes, setSecondes] = useState<number | null>(null);
  const [ligneGagnante, setLigneGagnante] = useState<number[] | null>(null);
  const [fin, setFin] = useState<Fin | null>(null);
  const [busy, setBusy] = useState(false);
  const [phase, setPhase] = useState<"draft" | "jeu">("draft");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [propositions, setPropositions] = useState<Critere[]>([]);
  const [emplacement, setEmplacement] = useState<Emplacement | null>(null);
  const timeoutEnvoye = useRef(false);
  // Garde synchrone anti double-soumission : le tap sur une suggestion valide
  // immédiatement (demande Matteo), sans repasser par Entrée ni « Valider ».
  const envoiEnCours = useRef(false);
  const connecte = typeof window !== "undefined" && !!session();

  const demarrer = useCallback(async () => {
    setMessage(""); setFin(null); setSelection(null); setSaisie("");
    setLigneGagnante(null); timeoutEnvoye.current = false;
    try {
      const d = await nouvellePartieMorpion(mode, adversaire);
      setPartieId(d.partieId); setConfig(d.config);
      setPhase(d.phase ?? "jeu"); setDraft(d.draft ?? null);
      setPropositions(d.propositions ?? []); setEmplacement(d.emplacement ?? null);
      setLignes(d.lignes); setColonnes(d.colonnes); setCases(d.cases);
      setTour(d.tour); setErreurs(d.erreurs); setUtilises(d.utilises);
      setNomsJoueurs(d.nomsJoueurs ?? []); setDeadline(d.deadline);
    } catch (e) { setMessage(e instanceof Error ? e.message : "Erreur."); }
  }, [mode, adversaire]);

  const choisirCritere = useCallback(async (critere: Critere) => {
    if (!partieId || busy) return;
    setBusy(true); setMessage("");
    try {
      const d = await choisirCritereMorpion(partieId, critere.type, critere.cle);
      setPhase(d.phase); setDraft(d.draft);
      setPropositions(d.propositions ?? []); setEmplacement(d.emplacement ?? null);
      setLignes(d.lignes); setColonnes(d.colonnes); setCases(d.cases);
      setTour(d.tour); setDeadline(d.deadline);
      const ordi = d.choixOrdi as Critere | null;
      setMessage(d.phase === "jeu"
        ? "Grille complète : à toi de jouer, tape sur une case !"
        : ordi
          ? `L'ordinateur choisit ${CATEGORIES[ordi.type].toLowerCase()} : ${ordi.valeur}. À toi de choisir le prochain critère.`
          : "Critère posé. Au joueur suivant de choisir.");
    } catch (e) { setMessage(e instanceof Error ? e.message : "Erreur."); }
    finally { setBusy(false); }
  }, [partieId, busy]);

  const appliquer = useCallback((d: Record<string, unknown>, joueurTente?: string) => {
    setCases(d.cases as Case[]);
    setTour(d.tour as "X" | "O");
    setErreurs(d.erreurs as { X: number; O: number });
    setUtilises((d.utilises as string[]) ?? []);
    setDeadline((d.deadline as number | null) ?? null);
    setLigneGagnante((d.ligneGagnante as number[] | null) ?? null);
    setSelection(null); setSaisie("");
    timeoutEnvoye.current = false;
    const raisons: Record<string, string> = {
      temps: "Temps écoulé : tour perdu.",
      "deja-utilise": `${joueurTente ?? "Ce joueur"} est déjà sur la grille : un joueur ne sert qu'une fois.`,
      inconnu: `Joueur introuvable dans la base du jeu : tour perdu.`,
      "hors-criteres": (() => {
        const manques = (d.criteresManques as string[] | undefined) ?? [];
        return manques.length
          ? `${joueurTente ?? "Ce joueur"} ne correspond pas à « ${manques.join(" » ni à « ")} » : tour perdu.`
          : `${joueurTente ?? "Ce joueur"} ne correspond pas aux deux critères : tour perdu.`;
      })(),
    };
    let texte = d.correct
      ? `${d.joueurPlace}, bien vu !`
      : raisons[d.raison as string] ?? "Mauvaise réponse : tour perdu.";
    const coupOrdi = d.coupOrdi as { joueur: string } | null;
    if (coupOrdi) texte += ` L'ordinateur répond avec ${coupOrdi.joueur}.`;
    else if (d.ordinateurPasse) texte += " L'ordinateur se trompe et laisse passer son tour !";
    setMessage(texte);
    if (d.terminee) setFin(d as unknown as Fin);
  }, []);

  const envoyer = useCallback(async (
    action: "repondre" | "timeout", caseForcee?: number, nomForce?: string,
  ) => {
    const caseIndex = caseForcee ?? selection;
    const nom = (nomForce ?? saisie).trim();
    if (!partieId || caseIndex === null || busy || fin || envoiEnCours.current) return;
    if (action === "repondre" && !nom) return;
    envoiEnCours.current = true;
    setBusy(true);
    try {
      const d = await repondreMorpion(partieId, caseIndex, nom, action);
      appliquer(d, nom);
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Erreur.");
      timeoutEnvoye.current = false;
    } finally { envoiEnCours.current = false; setBusy(false); }
  }, [partieId, selection, saisie, busy, fin, appliquer]);

  // Compte à rebours du tour ; à zéro, le tour est perdu côté serveur.
  useEffect(() => {
    if (!deadline || fin) return;
    const t = setInterval(() =>
      setSecondes(Math.max(0, Math.ceil((deadline - Date.now()) / 1000))), 200);
    return () => clearInterval(t);
  }, [deadline, fin]);
  useEffect(() => {
    if (secondes === 0 && partieId && !fin && !busy && !timeoutEnvoye.current) {
      timeoutEnvoye.current = true;
      const caseIndex = selection ?? cases.findIndex(c => !c.symbole);
      if (caseIndex >= 0) setTimeout(() => void envoyer("timeout", caseIndex), 0);
    }
  }, [secondes, partieId, fin, busy, selection, cases, envoyer]);

  // Pool élargi (actifs + anciens, plusieurs milliers de noms) : formes
  // normalisées précalculées une fois, pas à chaque frappe.
  const nomsNormalises = useMemo(
    () => nomsJoueurs.map(nom => [nom, norm(nom)] as const), [nomsJoueurs]);
  const suggestions = useMemo(() => {
    const n = norm(saisie);
    if (n.length < 2) return [];
    const deja = new Set(utilises);
    const trouvees: string[] = [];
    for (const [nom, nomNorm] of nomsNormalises) {
      if (deja.has(nomNorm) || !nomNorm.includes(n)) continue;
      trouvees.push(nom);
      if (trouvees.length >= 6) break;
    }
    return trouvees;
  }, [saisie, nomsNormalises, utilises]);

  const nomTour = adversaire === "local"
    ? (tour === "X" ? "Joueur 1 (✕)" : "Joueur 2 (○)")
    : "À toi (✕)";
  const nomDraft = !emplacement ? ""
    : adversaire === "local"
      ? (emplacement.symbole === "X" ? "Joueur 1 (✕)" : "Joueur 2 (○)")
      : "À toi (✕)";

  return (
    <>
      <Nav />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-28 pt-4 lg:pb-10">
        <Link href="/jeu" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-primary"><span className="rotate-180"><IconeJeu nom="fleche" taille={16} /></span> Mini-jeux</Link>
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="flex items-center gap-2.5 font-display text-4xl font-black">
              <span className="text-primary-bright"><IconeJeu nom="morpion" taille={32} /></span> Morpion foot
            </h1>
            <p className="mt-1.5 text-muted">Draft de critères, puis un joueur au croisement.</p>
          </div>
          <FeuilleInfo titre="Règles et barème" libelle="Règles et barème du Morpion foot">
            <p>D&apos;abord, draft des critères : chacun choisit tour à tour une équipe, une nation, une coupe, un « j&apos;ai joué avec » ou un poste, jusqu&apos;aux 3 colonnes et 3 lignes.</p>
            <p>Ensuite, tape sur une case et nomme un joueur qui correspond aux <em>deux</em> critères croisés. Un joueur ne peut servir qu&apos;une fois, une erreur ou le temps écoulé fait perdre le tour, et trois cases alignées gagnent.</p>
            <p>Barème : Facile, victoire 30 Coins. Intermédiaire, 1 pack bonus + 60 Coins + 5 Points. Difficile, 1 pack bonus + 90 Coins + 8 Points. À 2 sur le même écran, pas de récompenses.</p>
          </FeuilleInfo>
        </div>

        {!partieId ? (
          <div className="mt-8 rounded-[var(--radius-card)] bg-surface p-6 ring-1 ring-white/10 sm:p-8">
            <p className="flex justify-center text-primary-bright"><IconeJeu nom="ballon" taille={48} /></p>
            <h2 className="mt-4 font-display text-xl font-bold">Niveau</h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              {MODES.map(m => (
                <button key={m.id} onClick={() => setMode(m.id)}
                  className={`min-h-11 rounded-2xl p-4 text-left ring-1 transition ${
                    mode === m.id ? "bg-primary/15 ring-primary" : "bg-background ring-white/10 hover:ring-primary/60"}`}>
                  <span className="font-display font-bold">{m.label}</span>
                  <span className="mt-1 block text-xs text-muted">{m.desc}</span>
                </button>
              ))}
            </div>
            <h2 className="mt-6 font-display text-xl font-bold">Adversaire</h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {[
                { id: "ordinateur", label: "Contre l'ordinateur", icone: "robot" as NomIconeJeu, desc: "Récompenses en cas de victoire selon le niveau." },
                { id: "local", label: "2 joueurs, même écran", icone: "joueurs" as NomIconeJeu, desc: "Chacun son tour, sans récompenses." },
              ].map(a => (
                <button key={a.id} onClick={() => setAdversaire(a.id)}
                  className={`min-h-11 rounded-2xl p-4 text-left ring-1 transition ${
                    adversaire === a.id ? "bg-primary/15 ring-primary" : "bg-background ring-white/10 hover:ring-primary/60"}`}>
                  <span className="flex items-center gap-2 font-display font-bold"><span className="text-primary-bright"><IconeJeu nom={a.icone} taille={20} /></span>{a.label}</span>
                  <span className="mt-1 block text-xs text-muted">{a.desc}</span>
                </button>
              ))}
            </div>
            <div className="mt-8 text-center">
              {connecte ? (
                <button onClick={demarrer}
                  className="cc-bouton inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-8 py-3 font-semibold text-on-primary">
                  <IconeJeu nom="lecture" taille={18} /> Commencer la partie
                </button>
              ) : (
                <Link href="/inscription"
                  className="cc-bouton inline-flex min-h-11 items-center rounded-full bg-primary px-8 py-3 font-semibold text-on-primary">
                  Créer un compte pour jouer
                </Link>
              )}
              {message && <p className="mt-3 text-sm text-red-400">{message}</p>}
            </div>
          </div>
        ) : (
          <>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-card)] bg-surface px-5 py-4 ring-1 ring-white/10">
              <p className="font-semibold">
                {fin ? "Partie terminée" : phase === "draft" ? `Draft des critères — ${nomDraft}` : nomTour}
                <span className="ml-2 text-sm font-normal text-muted">
                  {config?.label}
                  {phase === "draft"
                    ? ` · critère ${(draft?.etape ?? 0) + 1}/6`
                    : ` · erreurs ✕ ${erreurs.X} / ○ ${erreurs.O}`}
                </span>
              </p>
              {secondes !== null && deadline && !fin && (
                <p className={`font-display text-2xl font-black ${secondes <= 5 ? "text-red-400" : "text-primary-bright"}`}>
                  {secondes}s
                </p>
              )}
            </div>
            {config && !fin && phase === "jeu" && (
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-high">
                <div className="h-full rounded-full bg-primary transition-[width] duration-300"
                  style={{ width: `${Math.min(100, ((secondes ?? config.secondesParTour) / config.secondesParTour) * 100)}%` }} />
              </div>
            )}

            <div className="mt-5 grid grid-cols-[minmax(64px,84px)_repeat(3,minmax(0,1fr))] gap-1.5 sm:gap-2">
              <div />
              {colonnes.map((c, ci) => (
                <EnteteCritere key={`col-${ci}`} critere={c}
                  actif={phase === "draft" && emplacement?.axe === "colonnes" && emplacement.index === ci} />
              ))}
              {lignes.map((ligne, li) => (
                <Fragment key={`ligne-${li}`}>
                  <EnteteCritere critere={ligne}
                    actif={phase === "draft" && emplacement?.axe === "lignes" && emplacement.index === li} />
                  {[0, 1, 2].map(ci => {
                    const i = li * 3 + ci;
                    const c = cases[i];
                    const gagne = ligneGagnante?.includes(i);
                    return (
                      <button key={i} disabled={phase !== "jeu" || !!c?.symbole || !!fin || busy}
                        onClick={() => { setSelection(i); setSaisie(""); }}
                        className={`flex min-h-24 flex-col items-center justify-center rounded-xl p-1.5 text-center ring-1 transition sm:min-h-32 ${
                          gagne ? "bg-primary/30 ring-2 ring-primary"
                          : selection === i ? "bg-primary/20 ring-2 ring-primary"
                          : c?.symbole === "X" ? "bg-primary/15 ring-primary/60"
                          : c?.symbole === "O" ? "bg-red-500/10 ring-red-400/50"
                          : "bg-surface ring-white/10 hover:ring-primary/60"}`}>
                        {c?.symbole ? (
                          <>
                            <span className={`font-display text-3xl font-black ${c.symbole === "X" ? "text-primary-bright" : "text-red-300"}`}>
                              {c.symbole === "X" ? "✕" : "○"}
                            </span>
                            <span className="mt-1 break-words text-[11px] font-semibold leading-tight sm:text-xs">
                              {c.joueurPlace}
                            </span>
                          </>
                        ) : (
                          <span className="text-2xl text-muted">?</span>
                        )}
                      </button>
                    );
                  })}
                </Fragment>
              ))}
            </div>

            {phase === "draft" && emplacement && (
              <div className="mt-6 rounded-[var(--radius-card)] bg-surface p-5 ring-1 ring-primary/40 sm:p-6">
                <p className="text-center font-semibold">
                  {nomDraft} : choisis le critère de la{" "}
                  {emplacement.axe === "colonnes" ? "colonne" : "ligne"} {emplacement.index + 1}
                </p>
                <p className="mt-1 text-center text-sm text-muted">
                  Équipe, nation, coupe, « j&apos;ai joué avec » ou poste — chaque proposition
                  laisse une grille jouable.
                </p>
                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  {propositions.map(c => (
                    <button key={`${c.type}-${c.cle}`} disabled={busy}
                      onClick={() => void choisirCritere(c)}
                      aria-label={`${CATEGORIES[c.type]} : ${c.valeur}`}
                      className="flex min-h-11 items-center gap-3 rounded-2xl bg-background px-4 py-3 text-left ring-1 ring-white/10 transition hover:ring-primary disabled:opacity-40">
                      <VisuelCritere critere={c} taille={42} />
                      <span className="min-w-0">
                        <span className="block text-xs font-bold uppercase tracking-wide text-primary-bright">
                          {CATEGORIES[c.type]}
                        </span>
                        <span className="block break-words font-display font-bold">{c.valeur}</span>
                      </span>
                    </button>
                  ))}
                </div>
                {busy && <p className="mt-3 text-center text-sm text-muted">Choix en cours…</p>}
              </div>
            )}

            {message && <p className="mt-4 text-center font-semibold">{message}</p>}

            {phase === "jeu" && selection !== null && !fin && (
              <div className="mt-6 rounded-[var(--radius-card)] bg-surface p-5 ring-1 ring-primary/40 sm:p-6">
                <p className="text-center font-semibold">
                  <span className="inline-flex flex-wrap items-center justify-center gap-1.5">
                    <span className="text-primary-bright"><IconeJeu nom={ICONES[lignes[Math.floor(selection / 3)]!.type]} taille={18} /></span>
                    {lignes[Math.floor(selection / 3)]!.valeur}
                    <span aria-hidden>×</span>
                    <span className="text-primary-bright"><IconeJeu nom={ICONES[colonnes[selection % 3]!.type]} taille={18} /></span>
                    {colonnes[selection % 3]!.valeur}
                    <span>— qui correspond aux deux ?</span>
                  </span>
                </p>
                <div className="relative mx-auto mt-4 max-w-md">
                  <input value={saisie} autoFocus
                    onChange={e => setSaisie(e.target.value)}
                    onKeyDown={e => { if (e.key === "Enter") void envoyer("repondre"); }}
                    placeholder="Tape le nom d'un joueur…"
                    className="min-h-11 w-full rounded-full bg-background px-5 py-3 font-semibold ring-1 ring-white/15 outline-none placeholder:text-muted focus:ring-primary" />
                  {suggestions.length > 0 && (
                    <ul className="absolute inset-x-0 top-full z-10 mt-2 overflow-hidden rounded-2xl bg-surface-high ring-1 ring-white/15">
                      {suggestions.map(nom => (
                        <li key={nom}>
                          <button type="button" disabled={busy}
                            aria-label={`Choisir et valider ${nom}`}
                            onClick={() => { setSaisie(nom); void envoyer("repondre", undefined, nom); }}
                            className="flex min-h-11 w-full items-center justify-between gap-3 px-5 py-3.5 text-left font-semibold transition hover:bg-primary/15 active:bg-primary/25 disabled:opacity-40">
                            <span className="min-w-0 break-words">{nom}</span>
                            <span aria-hidden
                              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-surface-high text-primary-bright ring-1 ring-primary/50">
                              <IconeJeu nom="coche" taille={16} />
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <div className="mt-4 text-center">
                  <button onClick={() => void envoyer("repondre")} disabled={busy || !saisie.trim()}
                    className="cc-bouton inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-8 py-3 font-semibold text-on-primary disabled:opacity-40">
                    Valider
                  </button>
                  <p className="mt-2 text-xs text-muted">
                    Touche un joueur dans la liste : il est validé tout de suite.
                    Nom de famille accepté s&apos;il est unique. Erreur = tour perdu.
                  </p>
                </div>
              </div>
            )}
            {phase === "jeu" && selection === null && !fin && (
              <p className="mt-6 text-center text-muted">Choisis une case libre pour jouer ton tour.</p>
            )}

            {fin && (
              <div className="mt-6 rounded-[var(--radius-card)] bg-surface p-8 text-center ring-1 ring-primary/40">
                <p className="flex justify-center text-primary-bright">
                  <IconeJeu nom={fin.resultat === "nul" ? "joueurs"
                    : adversaire !== "local" && fin.resultat !== "X" ? "robot" : "coupe"} taille={48} />
                </p>
                <h2 className="mt-3 font-display text-3xl font-black">
                  {fin.resultat === "nul" ? "Match nul"
                    : adversaire === "local"
                      ? `${fin.resultat === "X" ? "Joueur 1 (✕)" : "Joueur 2 (○)"} gagne !`
                      : fin.resultat === "X" ? "Victoire !" : "L'ordinateur gagne"}
                </h2>
                {adversaire !== "local" && (
                  <p className="mt-2 text-muted">{fin.score} points · meilleur score {fin.meilleurScore}</p>
                )}
                {fin.packsBonus > 0 && (
                  <p className="mt-3 flex items-center justify-center gap-1.5 font-semibold text-primary-bright"><IconeJeu nom="pack" taille={18} /> +1 pack bonus !</p>
                )}
                {!!fin.coinsGagnes && (
                  <p className="mt-2 flex items-center justify-center gap-1.5 font-semibold text-primary-bright"><IconeJeu nom="coin" taille={18} /> +{fin.coinsGagnes} Coins gagnés !</p>
                )}
                {!!fin.pointsGagnes && (
                  <p className="mt-2 flex items-center justify-center gap-1.5 font-semibold text-primary-bright">
                    <IconeJeu nom="points" taille={18} /> +{fin.pointsGagnes} Points !
                  </p>
                )}
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <button onClick={demarrer}
                    className="cc-bouton inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-6 py-3 font-semibold text-on-primary">
                    <IconeJeu nom="rejouer" taille={18} /> Rejouer
                  </button>
                  <button onClick={() => { setPartieId(null); setFin(null); setMessage(""); }}
                    className="inline-flex min-h-11 items-center rounded-full bg-surface-high px-6 py-3 font-semibold ring-1 ring-white/10">
                    Changer de niveau
                  </button>
                  <Link href="/"
                    className="inline-flex min-h-11 items-center gap-2 rounded-full bg-surface-high px-6 py-3 font-semibold ring-1 ring-white/10">
                    <IconeJeu nom="accueil" taille={18} /> Accueil
                  </Link>
                  {fin.packsBonus > 0 && (
                    <Link href="/albums"
                      className="inline-flex min-h-11 items-center gap-2 rounded-full bg-surface-high px-6 py-3 font-semibold ring-1 ring-white/10">
                      <IconeJeu nom="pack" taille={18} /> Ouvrir mes packs
                    </Link>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </>
  );
}
